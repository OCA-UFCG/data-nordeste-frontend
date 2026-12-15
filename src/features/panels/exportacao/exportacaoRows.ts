import type { ExportacaoFilters } from "@/features/panels/exportacao/exportacaoFilters";
import { anoMes } from "@/features/panels/periodoMensal";
import {
  buildTerritorialWhere,
  type SqlWhere,
} from "@/features/panels/territorialSql";

// Também lida pela balança comercial (`balancaRows.ts`), com as importações.
export const COMEX_MATVIEW = "relatorios_auto.mv_comex_municipal_mensal";

const MATVIEW = COMEX_MATVIEW;

// Expressão do índice `idx_mv_comex_ano_mes` da matview. DO NOT CHANGE: o
// texto tem de ser idêntico ao do índice para o Postgres usá-lo; fora dele, o
// filtro por mês varre os 482 MB da matview (disco do gamma a ~22 MB/s).
export const COMEX_ANO_MES = "(m.co_ano * 100 + btrim(m.co_mes)::int)";

const ANO_MES = COMEX_ANO_MES;

// As duas operações da matview, no texto que ela grava em `tipo_operacao`.
export type ComexOperacao = "Exportação" | "Importação";

const ALIAS: Record<ComexOperacao, string> = {
  Exportação: "exportacao",
  Importação: "importacao",
};

/**
 * Exportações ou importações por município, mês, país, seção e produto (SH4),
 * com UF e as colunas de área: a matview que o Automatic-Reporting já usa (1,7
 * milhão de linhas, atualizada toda noite), não a `impexp_completa`, que varre
 * a fato de 2,4 GB. Só a área da Sudene (a matview vem da `impexp_completa`,
 * que já filtra `sudene = 'Sim'`). `ano_mes` é AAAAMM. Na importação, `pais` é
 * o país de origem.
 *
 * @example `SELECT SUM(fob) FROM ${comexRows("Importação")} WHERE ano_mes = 202608`
 */
export const comexRows = (
  operacao: ComexOperacao,
): string => `(SELECT m.co_mun AS cd_mun,
    mu.sg_uf AS sigla_uf, e.no_uf AS estado_uf, m.co_ano AS ano,
    ${ANO_MES} AS ano_mes, m.desc_pais_portugues AS pais,
    m.desc_secao AS secao, m.desc_sh4 AS produto,
    m.vl_fob AS fob, m.kg_liquido AS kg,
    a.nordeste, a.semiarido, a.caatinga, a.sudene
  FROM ${MATVIEW} m
  JOIN eco_comercio_exterior.areadeinteresse a ON a.cd_mun = m.co_mun
  JOIN eco_comercio_exterior.municipios mu ON mu.co_mun = m.co_mun
  JOIN eco_comercio_exterior.estados e ON e.sg_uf_mun = mu.sg_uf
  WHERE m.tipo_operacao = '${operacao}') AS ${ALIAS[operacao]}`;

// Exportações: ver `comexRows`.
export const EXPORTACAO_ROWS = comexRows("Exportação");

// INTENTIONAL: as opções de Estado e Município são os que exportaram (ou
// importaram) algo no ano, como a segmentação "MUN_UF" do Power BI (que lê a
// mesma base); um município sem a operação abriria o painel vazio. O nome
// segue a `impexp_completa` (`carac_mun.novos_nomes` antes do nome da SECEX).
export const comexMunicipios = (
  operacao: ComexOperacao,
): string => `(SELECT x.cd_mun,
    COALESCE(nn.nm_mun::text, mu.no_mun_min) || ' (' || mu.sg_uf || ')' AS municipio_uf,
    mu.sg_uf AS sigla_uf, e.no_uf AS estado_uf, x.ano,
    a.nordeste, a.semiarido, a.caatinga, a.sudene
  FROM (SELECT DISTINCT m.co_mun AS cd_mun, m.co_ano AS ano FROM ${MATVIEW} m
    WHERE m.tipo_operacao = '${operacao}') x
  JOIN eco_comercio_exterior.areadeinteresse a ON a.cd_mun = x.cd_mun
  JOIN eco_comercio_exterior.municipios mu ON mu.co_mun = x.cd_mun
  JOIN eco_comercio_exterior.estados e ON e.sg_uf_mun = mu.sg_uf
  LEFT JOIN carac_mun.novos_nomes nn ON btrim(nn.cd_mun::text) = x.cd_mun)
  AS municipios`;

export const EXPORTACAO_MUNICIPIOS = comexMunicipios("Exportação");

/**
 * Prova, pelo índice, cada AAAAMM candidato: devolve os que têm a operação.
 * Uma busca no índice por mês, em vez de um DISTINCT na matview inteira.
 *
 * @example query(comexPeriodosSql("Importação"), [[202607, 202608, 202609]]) // [{ ano_mes: 202607 }, { ano_mes: 202608 }]
 */
export const comexPeriodosSql = (
  operacao: ComexOperacao,
): string => `SELECT v AS ano_mes
  FROM unnest($1::int[]) AS v
  WHERE EXISTS (SELECT 1 FROM ${MATVIEW} m
    WHERE ${ANO_MES} = v AND m.tipo_operacao = '${operacao}')
  ORDER BY v`;

export const EXPORTACAO_PERIODOS_SQL = comexPeriodosSql("Exportação");

// As 22 seções do Sistema Harmonizado, da tabela de produtos (1.274 linhas),
// não da matview: o nome (`no_sec_por`) é o mesmo que a matview guarda.
export const EXPORTACAO_SECOES_SQL = `SELECT DISTINCT co_ncm_secrom AS codigo,
    no_sec_por AS nome
  FROM eco_comercio_exterior.sh4
  WHERE co_ncm_secrom IS NOT NULL ORDER BY nome`;

// Período de cada consulta: o mês escolhido, o mesmo mês em cada ano (série
// anual e fatia de mercado) ou o ano todo (série mensal).
export type ExportacaoPeriodo =
  | { kind: "mes" }
  | { kind: "mesDeCadaAno"; anos: readonly number[] }
  | { kind: "ano" };

export type ExportacaoScope = {
  periodo: ExportacaoPeriodo;

  // Seção do SH escolhida (nome do banco); só as abas Produto e Mercado a usam.
  secao?: string;
  byUf: boolean;
  byMunicipality: boolean;
};

const periodoCondition = (
  filters: ExportacaoFilters,
  periodo: ExportacaoPeriodo,
): { sql: string; value: unknown } => {
  if (periodo.kind === "ano") return { sql: "ano = ", value: filters.ano };
  if (periodo.kind === "mes")
    return { sql: "ano_mes = ", value: anoMes(filters.ano, filters.mes) };

  return {
    sql: "ano_mes = ANY",
    value: periodo.anos.map((ano) => anoMes(ano, filters.mes)),
  };
};

/**
 * WHERE das consultas de exportação: área, período, UF e município (quando o
 * card os usa) e a seção. Os parâmetros seguem a numeração dos territoriais.
 *
 * @example buildExportacaoWhere(filters, { periodo: { kind: "mes" }, byUf: true, byMunicipality: true }).sql // "nordeste = 'Sim' AND ano_mes = $1"
 */
export const buildExportacaoWhere = (
  filters: ExportacaoFilters,
  scope: ExportacaoScope,
): SqlWhere => {
  const territorial = buildTerritorialWhere(
    { ...filters, uf: scope.byUf ? filters.uf : undefined },
    { byYear: false, byMunicipality: scope.byMunicipality },
  );
  const params = [...territorial.params];
  const conditions = [territorial.sql];
  const periodo = periodoCondition(filters, scope.periodo);

  params.push(periodo.value);
  conditions.push(
    scope.periodo.kind === "mesDeCadaAno"
      ? `${periodo.sql}($${params.length})`
      : `${periodo.sql}$${params.length}`,
  );

  if (scope.secao) {
    params.push(scope.secao);
    conditions.push(`secao = $${params.length}`);
  }

  return { sql: conditions.join(" AND "), params };
};

/**
 * Soma por produto com o nome corrigido do SH4 (feedback dos painéis, 12/2026,
 * ponto 12). A matview guarda o nome do Comex Stat, às vezes cortado ou com
 * grafia antiga ("electricamente"); o dicionário corrigido
 * (`dic_sh4_nome_corrigido`) vem pelo código SH4, que a matview não tem: o nome
 * dela casa com `sh4.no_sh4_por` (601 de 602 produtos em agosto de 2026; pelo
 * nome original do dicionário seriam 499). O corrigido vem em minúsculas: a
 * primeira letra sobe. Agrupa de novo porque dois nomes antigos podem virar o
 * mesmo. `somaPorProduto` é o SELECT com `nome`, `fob` e `kg`.
 *
 * @example comNomeSh4Corrigido("SELECT produto AS nome, SUM(fob) AS fob, SUM(kg) AS kg FROM … GROUP BY produto")
 */
export const comNomeSh4Corrigido = (somaPorProduto: string): string =>
  `SELECT COALESCE(upper(left(d.desc_corrigida, 1)) || substr(d.desc_corrigida, 2), g.nome) AS nome,
     SUM(g.fob) AS fob, SUM(g.kg) AS kg
   FROM (${somaPorProduto}) g
   LEFT JOIN (SELECT DISTINCT btrim(no_sh4_por) AS nome, lpad(sh4::text, 4, '0') AS sh4
     FROM eco_comercio_exterior.sh4) k ON k.nome = btrim(g.nome)
   LEFT JOIN eco_comercio_exterior.dic_sh4_nome_corrigido d
     ON lpad(d.sh4::text, 4, '0') = k.sh4
   GROUP BY 1`;

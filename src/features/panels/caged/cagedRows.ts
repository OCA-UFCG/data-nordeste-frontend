import type { CagedFilters } from "@/features/panels/caged/cagedFilters";
import {
  buildTerritorialWhere,
  type SqlWhere,
} from "@/features/panels/territorialSql";

const VIEW = "eco_caged.vw_caged_setor";

// IMPORTANT: a área da Sudene é `ass_21` (dois "s") nesta view, não o
// `aas_21` de outras views do banco; com o nome errado, a consulta quebra.
// As áreas ganham os nomes que o `buildTerritorialWhere` espera.
const AREAS = `s.ne AS nordeste, s.semi_21 AS semiarido,
    s.caat_25 AS caatinga, s.ass_21 AS sudene`;

/**
 * Admissões, desligamentos e saldo por ano, mês, município e seção CNAE, da
 * view agregada (nunca os microdados `mvw_caged_<ano>`, que passam do
 * `statement_timeout`). `cd_mun` é inteiro na view e vira texto, como o
 * `?mun=` dos outros painéis; o nome do estado vem da tabela da Exportação.
 *
 * @example `SELECT SUM(saldo) FROM ${CAGED_ROWS} WHERE ano = 2026 AND mes = 8`
 */
export const CAGED_ROWS = `(SELECT s.ano, s.co_mes AS mes,
    s.cd_mun::text AS cd_mun, s.sigla_uf, e.no_uf AS estado_uf,
    ${AREAS}, s.admissoes, s.desligamentos, s.saldo
  FROM ${VIEW} s
  JOIN eco_comercio_exterior.estados e ON e.sg_uf_mun = s.sigla_uf) AS caged`;

// INTENTIONAL: as opções de Estado e Município são os que tiveram
// movimentação no ano (`DISTINCT` na view: 182 ms para 2026 no Nordeste);
// um município sem movimentação abriria o painel vazio.
export const CAGED_MUNICIPIOS = `(SELECT DISTINCT s.cd_mun::text AS cd_mun,
    s.nm_mun || ' (' || s.sigla_uf || ')' AS municipio_uf,
    s.sigla_uf, e.no_uf AS estado_uf, s.ano, ${AREAS}
  FROM ${VIEW} s
  JOIN eco_comercio_exterior.estados e ON e.sg_uf_mun = s.sigla_uf)
  AS municipios`;

// Período de cada consulta: o ano inteiro (séries mensais), o mês escolhido
// (números e rankings) ou outro ano e mês (dezembro do ano anterior, para a
// variação de janeiro).
export type CagedPeriodo =
  | { kind: "ano" }
  | { kind: "mes" }
  | { kind: "anoMes"; ano: number; mes: number };

export type CagedScope = {
  periodo: CagedPeriodo;
  byUf: boolean;
  byMunicipality: boolean;
};

// Valores de ano e mês do período; no ano inteiro, só o ano.
const periodoValues = (
  filters: CagedFilters,
  periodo: CagedPeriodo,
): number[] => {
  if (periodo.kind === "ano") return [filters.ano];
  if (periodo.kind === "mes") return [filters.ano, filters.mes];

  return [periodo.ano, periodo.mes];
};

/**
 * WHERE das consultas do CAGED: área, UF e município (quando o card os usa) e
 * o período, como `ano = $n AND mes = $m` (a ordem do índice da view). Os
 * parâmetros seguem a numeração dos territoriais.
 *
 * @example buildCagedWhere(filters, { periodo: { kind: "mes" }, byUf: true, byMunicipality: true }).sql // "nordeste = 'Sim' AND ano = $1 AND mes = $2"
 */
export const buildCagedWhere = (
  filters: CagedFilters,
  scope: CagedScope,
): SqlWhere => {
  const territorial = buildTerritorialWhere(
    { ...filters, uf: scope.byUf ? filters.uf : undefined },
    { byYear: false, byMunicipality: scope.byMunicipality },
  );
  const params = [...territorial.params];
  const conditions = [territorial.sql];

  for (const [column, value] of periodoColumns(filters, scope.periodo)) {
    params.push(value);
    conditions.push(`${column} = $${params.length}`);
  }

  return { sql: conditions.join(" AND "), params };
};

const periodoColumns = (
  filters: CagedFilters,
  periodo: CagedPeriodo,
): [string, number][] => {
  const [ano, mes] = periodoValues(filters, periodo);

  return mes === undefined
    ? [["ano", ano]]
    : [
        ["ano", ano],
        ["mes", mes],
      ];
};

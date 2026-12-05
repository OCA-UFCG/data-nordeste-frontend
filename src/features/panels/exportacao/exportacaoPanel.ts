import type { ExportacaoFilters } from "@/features/panels/exportacao/exportacaoFilters";
import {
  type ExportacaoFatiaEstado,
  type ExportacaoGrupo,
  type ExportacaoValorMedio,
  fatiasDeMercado,
  topGrupos,
  valoresMedios,
} from "@/features/panels/exportacao/exportacaoRanking";
import {
  buildExportacaoWhere,
  EXPORTACAO_MUNICIPIOS,
  EXPORTACAO_ROWS,
  type ExportacaoScope,
} from "@/features/panels/exportacao/exportacaoRows";
import {
  mesesDoAno,
  type PeriodosMensais,
} from "@/features/panels/periodoMensal";
import {
  resolveTerritorialSelection,
  type TerritorialSelection,
} from "@/features/panels/territorialOptions";
import {
  type NumericCell,
  type SqlQuery,
  toNumber,
} from "@/features/panels/territorialSql";

// Quantas linhas cada ranking mostra: as do Figma (seis seções, nove
// produtos, quinze valores médios, dez destinos).
export const EXPORTACAO_LIMITES = {
  secoes: 6,
  produtos: 9,
  valorMedio: 15,
  destinos: 10,
} as const;

export type ExportacaoTotais = { fob: number; kg: number };

export type ExportacaoSecaoOpcao = { codigo: string; nome: string };

export type ExportacaoAnoValor = { ano: number; fob: number };

export type ExportacaoMesValor = { mes: number; fob: number };

// `iso`: código numérico ISO 3166 (o da malha do mapa-múndi); null quando a
// SECEX não o tem (ex.: "Provisão de Navios e Aeronaves").
export type ExportacaoPais = { nome: string; iso: string | null; fob: number };

export type ExportacaoEstado = { sigla: string; nome: string; fob: number };

export type ExportacaoMunicipio = { code: string; uf: string; fob: number };

export type ExportacaoGeral = {
  totais: ExportacaoTotais;

  // null: a consulta estourou o tempo (ver `semDerrubarOPainel`).
  serieAnual: ExportacaoAnoValor[] | null;
  paises: ExportacaoPais[];
  estados: ExportacaoEstado[];
  secoesFob: ExportacaoGrupo[];
  secoesKg: ExportacaoGrupo[];
};

export type ExportacaoProduto = {
  totais: ExportacaoTotais;
  serieMensal: ExportacaoMesValor[];
  valorMedio: ExportacaoValorMedio[];
  produtosFob: ExportacaoGrupo[];
  produtosKg: ExportacaoGrupo[];
};

export type ExportacaoMercado = {
  municipios: ExportacaoMunicipio[];

  // null: a consulta estourou o tempo (ver `semDerrubarOPainel`).
  fatias: ExportacaoFatiaEstado[] | null;
  anosFatia: number[];
  destinos: ExportacaoPais[];
};

export type ExportacaoPanelData = Omit<TerritorialSelection, "filters"> & {
  filters: ExportacaoFilters;
  periodos: PeriodosMensais;
  secoes: ExportacaoSecaoOpcao[];
  geral: ExportacaoGeral;
  produto: ExportacaoProduto;
  mercado: ExportacaoMercado;
};

type SomaRow = { fob: NumericCell; kg: NumericCell };

const toTotais = (row?: SomaRow): ExportacaoTotais => ({
  fob: toNumber(row?.fob ?? null),
  kg: toNumber(row?.kg ?? null),
});

// Recorte completo do mês escolhido: área, UF, município e (nas abas Produto
// e Mercado) a seção.
const doMes = (secao?: string): ExportacaoScope => ({
  periodo: { kind: "mes" },
  secao,
  byUf: true,
  byMunicipality: true,
});

const loadTotais = async (
  query: SqlQuery,
  filters: ExportacaoFilters,
  secao?: string,
) => {
  const where = buildExportacaoWhere(filters, doMes(secao));
  const [row] = await query<SomaRow>(
    `SELECT SUM(fob) AS fob, SUM(kg) AS kg
     FROM ${EXPORTACAO_ROWS} WHERE ${where.sql}`,
    where.params,
  );

  return toTotais(row);
};

// IMPORTANT: a série anual e a fatia leem o mesmo mês em todos os anos, e as
// linhas de cada mês estão espalhadas pelos 459 MB da matview (ela não é
// ordenada por data). A frio, cada uma lê ~5 mil páginas soltas do disco e
// passa dos 15 s do pool (02/12/2026: 23 s para maio; 05/12/2026: 12,7 s para
// agosto com metade das páginas na memória); quente, leva ~140 ms. Com 40 s
// ela termina e entra no cache por 24 h, e o pré-carregamento do deploy já a
// faz no mês padrão. WARNING: a página espera por ela, e o Nginx do gamma
// corta em 60 s (`proxy_read_timeout` padrão); não suba sem medir. A correção
// de fato é no banco: gerar a matview ordenada por ano e mês.
const MES_DE_CADA_ANO = { statementTimeoutMs: 40000 };

// O mês escolhido em cada ano da série ("outubro de cada ano"); ano sem o
// mês no banco fica sem coluna.
const loadSerieAnual = async (
  query: SqlQuery,
  filters: ExportacaoFilters,
  anos: readonly number[],
): Promise<ExportacaoAnoValor[]> => {
  const where = buildExportacaoWhere(filters, {
    ...doMes(),
    periodo: { kind: "mesDeCadaAno", anos },
  });
  const rows = await query<{ ano: NumericCell; fob: NumericCell }>(
    `SELECT ano, SUM(fob) AS fob FROM ${EXPORTACAO_ROWS}
     WHERE ${where.sql} GROUP BY ano ORDER BY ano`,
    where.params,
    MES_DE_CADA_ANO,
  );

  return rows.map((row) => ({
    ano: toNumber(row.ano),
    fob: toNumber(row.fob),
  }));
};

const loadSerieMensal = async (
  query: SqlQuery,
  filters: ExportacaoFilters,
): Promise<ExportacaoMesValor[]> => {
  const where = buildExportacaoWhere(filters, {
    ...doMes(filters.secao),
    periodo: { kind: "ano" },
  });
  const rows = await query<{ ano_mes: NumericCell; fob: NumericCell }>(
    `SELECT ano_mes, SUM(fob) AS fob FROM ${EXPORTACAO_ROWS}
     WHERE ${where.sql} GROUP BY ano_mes ORDER BY ano_mes`,
    where.params,
  );

  return rows.map((row) => ({
    mes: toNumber(row.ano_mes) % 100,
    fob: toNumber(row.fob),
  }));
};

// Países de destino, com o código ISO numérico do mapa (o nome da SECEX é o
// mesmo na matview e na tabela de países).
const loadPaises = async (
  query: SqlQuery,
  filters: ExportacaoFilters,
  secao?: string,
): Promise<ExportacaoPais[]> => {
  const where = buildExportacaoWhere(filters, doMes(secao));
  const rows = await query<{
    pais: string;
    iso: string | null;
    fob: NumericCell;
  }>(
    `SELECT x.pais, p.co_pais_ison3 AS iso, x.fob
     FROM (SELECT pais, SUM(fob) AS fob FROM ${EXPORTACAO_ROWS}
       WHERE ${where.sql} GROUP BY pais) x
     LEFT JOIN eco_comercio_exterior.paises p ON p.no_pais_por = x.pais
     WHERE x.fob > 0 ORDER BY x.fob DESC, x.pais`,
    where.params,
  );

  return rows.map((row) => ({
    nome: row.pais,
    iso: row.iso,
    fob: toNumber(row.fob),
  }));
};

// Estados da área (e da UF escolhida). O município não recorta: o card
// compara estados.
const loadEstados = async (
  query: SqlQuery,
  filters: ExportacaoFilters,
): Promise<ExportacaoEstado[]> => {
  const where = buildExportacaoWhere(filters, {
    ...doMes(),
    byMunicipality: false,
  });
  const rows = await query<{
    sigla_uf: string;
    estado_uf: string;
    fob: NumericCell;
  }>(
    `SELECT sigla_uf, estado_uf, SUM(fob) AS fob FROM ${EXPORTACAO_ROWS}
     WHERE ${where.sql} GROUP BY sigla_uf, estado_uf
     HAVING SUM(fob) > 0 ORDER BY fob DESC, estado_uf`,
    where.params,
  );

  return rows.map((row) => ({
    sigla: row.sigla_uf,
    nome: row.estado_uf,
    fob: toNumber(row.fob),
  }));
};

// Soma de valor e peso por seção ou por produto (SH4) no recorte do mês.
const loadGrupos = async (
  query: SqlQuery,
  filters: ExportacaoFilters,
  coluna: "secao" | "produto",
  secao?: string,
): Promise<ExportacaoGrupo[]> => {
  const where = buildExportacaoWhere(filters, doMes(secao));
  const rows = await query<SomaRow & { nome: string }>(
    `SELECT ${coluna} AS nome, SUM(fob) AS fob, SUM(kg) AS kg
     FROM ${EXPORTACAO_ROWS} WHERE ${where.sql} AND ${coluna} IS NOT NULL
     GROUP BY ${coluna}`,
    where.params,
  );

  return rows.map((row) => ({ nome: row.nome, ...toTotais(row) }));
};

// PERF: o mapa recebe todos os municípios da área da Sudene, sem recorte: os
// valores só mudam com ano, mês e seção, e a malha não é refeita a cada
// filtro de lugar (como no destino do lixo).
const loadMunicipios = async (
  query: SqlQuery,
  filters: ExportacaoFilters,
): Promise<ExportacaoMunicipio[]> => {
  const where = buildExportacaoWhere(
    { ...filters, area: "sudene" },
    { ...doMes(filters.secao), byUf: false, byMunicipality: false },
  );
  const rows = await query<{
    cd_mun: string;
    sigla_uf: string;
    fob: NumericCell;
  }>(
    `SELECT cd_mun, sigla_uf, SUM(fob) AS fob FROM ${EXPORTACAO_ROWS}
     WHERE ${where.sql} GROUP BY cd_mun, sigla_uf HAVING SUM(fob) > 0`,
    where.params,
  );

  return rows.map((row) => ({
    code: row.cd_mun,
    uf: row.sigla_uf,
    fob: toNumber(row.fob),
  }));
};

// Estado × ano no mês escolhido, na área inteira (a fatia compara estados:
// UF e município não recortam).
const loadFatias = async (
  query: SqlQuery,
  filters: ExportacaoFilters,
  anos: readonly number[],
) => {
  const where = buildExportacaoWhere(filters, {
    periodo: { kind: "mesDeCadaAno", anos },
    secao: filters.secao,
    byUf: false,
    byMunicipality: false,
  });
  const rows = await query<{
    sigla_uf: string;
    estado_uf: string;
    ano: NumericCell;
    fob: NumericCell;
  }>(
    `SELECT sigla_uf, estado_uf, ano, SUM(fob) AS fob FROM ${EXPORTACAO_ROWS}
     WHERE ${where.sql} GROUP BY sigla_uf, estado_uf, ano`,
    where.params,
    MES_DE_CADA_ANO,
  );

  return fatiasDeMercado(
    rows.map((row) => ({
      sigla: row.sigla_uf,
      nome: row.estado_uf,
      ano: toNumber(row.ano),
      fob: toNumber(row.fob),
    })),
    anos,
  );
};

// Rede de segurança das consultas de `MES_DE_CADA_ANO`: se nem os 40 s
// bastarem, só o card fica com erro e "Tentar de novo"; a consulta cancelada
// já deixou boa parte das páginas no cache do Postgres.
const semDerrubarOPainel = async <Result>(
  card: string,
  load: Promise<Result>,
): Promise<Result | null> => {
  try {
    return await load;
  } catch (error) {
    console.error(
      JSON.stringify({
        event: "exportacao_card_query_failed",
        card,
        message: error instanceof Error ? error.message : String(error),
      }),
    );

    return null;
  }
};

// Anos com o mês escolhido, do mais antigo ao mais recente (eixo das séries).
const anosComMes = (periodos: PeriodosMensais, mes: number): number[] =>
  [...periodos.anos]
    .filter((ano) => mesesDoAno(periodos, ano).includes(mes))
    .sort((a, b) => a - b);

const loadGeral = async (
  query: SqlQuery,
  filters: ExportacaoFilters,
  anos: number[],
): Promise<ExportacaoGeral> => {
  const [totais, serieAnual, paises, estados, secoes] = await Promise.all([
    loadTotais(query, filters),
    semDerrubarOPainel("serieAnual", loadSerieAnual(query, filters, anos)),
    loadPaises(query, filters),
    loadEstados(query, filters),
    loadGrupos(query, filters, "secao"),
  ]);

  return {
    totais,
    serieAnual,
    paises,
    estados,
    secoesFob: topGrupos(secoes, "fob", EXPORTACAO_LIMITES.secoes),
    secoesKg: topGrupos(secoes, "kg", EXPORTACAO_LIMITES.secoes),
  };
};

const loadProduto = async (
  query: SqlQuery,
  filters: ExportacaoFilters,
  geral: Promise<ExportacaoGeral>,
): Promise<ExportacaoProduto> => {
  const { secao } = filters;
  const [totais, serieMensal, produtos] = await Promise.all([
    secao ? loadTotais(query, filters, secao) : geral.then((g) => g.totais),
    loadSerieMensal(query, filters),
    loadGrupos(query, filters, "produto", secao),
  ]);

  return {
    totais,
    serieMensal,
    valorMedio: valoresMedios(produtos, EXPORTACAO_LIMITES.valorMedio),
    produtosFob: topGrupos(produtos, "fob", EXPORTACAO_LIMITES.produtos),
    produtosKg: topGrupos(produtos, "kg", EXPORTACAO_LIMITES.produtos),
  };
};

const loadMercado = async (
  query: SqlQuery,
  filters: ExportacaoFilters,
  anos: number[],
  geral: Promise<ExportacaoGeral>,
): Promise<ExportacaoMercado> => {
  const { secao } = filters;
  const [municipios, fatias, paises] = await Promise.all([
    loadMunicipios(query, filters),
    semDerrubarOPainel("fatia", loadFatias(query, filters, anos)),
    secao ? loadPaises(query, filters, secao) : geral.then((g) => g.paises),
  ]);

  return {
    municipios,
    fatias,
    anosFatia: anos,
    destinos: paises.slice(0, EXPORTACAO_LIMITES.destinos),
  };
};

// O nome da seção escolhida (o que a matview guarda), pelo código romano da
// URL; código desconhecido sai do filtro.
const resolveSecao = (
  filters: ExportacaoFilters,
  secoes: readonly ExportacaoSecaoOpcao[],
) => secoes.find((item) => item.codigo === filters.secao)?.nome;

/**
 * Painel de exportação: as três abas de uma vez (trocar de aba não consulta o
 * banco, como no IDH). A Geral ignora a seção, como no Power BI.
 *
 * @example await loadExportacaoPanel(queryDataDb, filters, periodos, secoes) // { geral: { totais: { fob: 3_010_264_161, kg: 4_747_076_700 }, ... }, ... }
 */
export const loadExportacaoPanel = async (
  query: SqlQuery,
  requested: ExportacaoFilters,
  periodos: PeriodosMensais,
  secoes: ExportacaoSecaoOpcao[],
): Promise<ExportacaoPanelData> => {
  const selection = await resolveTerritorialSelection(
    query,
    EXPORTACAO_MUNICIPIOS,
    requested,
  );
  const secaoNome = resolveSecao(requested, secoes);
  const filters: ExportacaoFilters = {
    ...requested,
    ...selection.filters,
    secao: secaoNome ? requested.secao : undefined,
  };
  const comNome = { ...filters, secao: secaoNome };
  const anos = anosComMes(periodos, filters.mes);
  const geral = loadGeral(query, { ...comNome, secao: undefined }, anos);
  const [geralData, produto, mercado] = await Promise.all([
    geral,
    loadProduto(query, comNome, geral),
    loadMercado(query, comNome, anos, geral),
  ]);

  return {
    ...selection,
    filters,
    periodos,
    secoes,
    geral: geralData,
    produto,
    mercado,
  };
};

const ZERO: ExportacaoTotais = { fob: 0, kg: 0 };

/**
 * Painel sem dados: a página o usa quando a consulta falha, para os cards
 * mostrarem o erro com "Tentar de novo".
 *
 * @example emptyExportacaoPanel(filters, periodos).geral.paises // []
 */
export const emptyExportacaoPanel = (
  filters: ExportacaoFilters,
  periodos: PeriodosMensais,
): ExportacaoPanelData => ({
  filters,
  periodos,
  secoes: [],
  ufs: [],
  municipios: [],
  geral: {
    totais: ZERO,
    serieAnual: [],
    paises: [],
    estados: [],
    secoesFob: [],
    secoesKg: [],
  },
  produto: {
    totais: ZERO,
    serieMensal: [],
    valorMedio: [],
    produtosFob: [],
    produtosKg: [],
  },
  mercado: { municipios: [], fatias: [], anosFatia: [], destinos: [] },
});

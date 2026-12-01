import type {
  TerritorialFilters,
  YearRange,
} from "@/features/panels/territorialFilters";
import {
  resolveTerritorialSelection,
  type TerritorialSelection,
} from "@/features/panels/territorialOptions";
import {
  buildTerritorialWhere,
  toNullableNumber,
  toNumber,
  type NumericCell,
  type SqlQuery,
} from "@/features/panels/territorialSql";

// Os anos de `dem_rua.dados_brutos_pop_rua` (conferido em 30/11/2026).
// IMPORTANT: 2022 a 2025 são a foto de dezembro do CadÚnico; 2026 é a de
// março/2026, um ano ainda parcial. Comparar 2026 com 2025 é comparar meses
// diferentes, não o ano fechado.
export const RUA_YEAR_RANGE: YearRange = {
  first: 2022,
  last: 2026,
  available: [2026, 2025, 2024, 2023, 2022],
};

// `centrosPop` é null quando nenhum município do recorte tem o dado no ano
// (o Centro POP só existe a partir de 07/2023).
export type RuaResumo = { pessoas: number; centrosPop: number | null };

// null = "sem dado" no ano, diferente de zero (ver o IMPORTANT de RUA_VIEW).
export type RuaAno = {
  ano: number;
  pessoas: number | null;
  familias: number | null;
  familiasBolsaFamilia: number | null;
  criancas: number | null;
  pcd: number | null;
  idosos: number | null;
};

// As faixas contam FAMÍLIAS e somam o total de famílias do recorte. A ordem
// é a do protótipo: da maior renda para a menor.
// DO NOT CHANGE: os valores viram nomes de coluna no SQL; nunca use a URL.
const RUA_RENDA_COLUMNS = {
  acimaMeioSalario: "acima_meio_salario",
  baixaRenda: "baixa_renda",
  pobreza: "pobreza",
} as const;

export type RuaFaixaRendaKey = keyof typeof RUA_RENDA_COLUMNS;
export type RuaFaixaRenda = { faixa: RuaFaixaRendaKey; familias: number };

// `nome` já vem com a UF: "Fortaleza (CE)".
export type RuaMunicipio = {
  cdMun: string;
  uf: string;
  nome: string;
  pessoas: number;
};

// `top`: os 5 municípios com mais pessoas; `total`: pessoas do mesmo recorte,
// para a participação de cada um.
export type RuaRanking = { top: RuaMunicipio[]; total: number };

// `resumo` é null quando o recorte não tem dado no ano (zero é dado). `serie` mostra
// todos os anos e segue Área, Estado e Município; `renda` segue todos os
// filtros; `ranking` ignora o Município (top 5 do estado ou da área); `mapa`
// ignora Estado e Município (todos os municípios da área, como no Saúde).
export type RuaPanelData = TerritorialSelection & {
  resumo: RuaResumo | null;
  serie: RuaAno[];
  renda: RuaFaixaRenda[];
  ranking: RuaRanking;
  mapa: RuaMunicipio[];
};

/**
 * Painel sem dados: a página o usa quando a consulta falha, para os cards
 * mostrarem o erro com "Tentar de novo".
 *
 * @example emptyRuaPanel(filters).resumo // null
 */
export const emptyRuaPanel = (filters: TerritorialFilters): RuaPanelData => ({
  filters,
  ufs: [],
  municipios: [],
  resumo: null,
  serie: [],
  renda: [],
  ranking: { top: [], total: 0 },
  mapa: [],
});

// Uma linha por município e ano, com as colunas que `buildTerritorialWhere`
// e `resolveTerritorialSelection` esperam. `auxiliar` tem o `cd_mun` de 7
// dígitos e o nome sem a UF; os dados usam o de 6 (= cd_mun / 10). Aqui a
// coluna SUDENE é `ass_21` (nas outras views, `aas_21`).
// IMPORTANT: não use `dem_rua.vw_pop`: ela faz COALESCE(..., 0) e transforma
// "sem dado" em zero. Aqui o NULL fica, e um SUM só de NULLs volta NULL:
// - Centro POP não tem 2022 (o dado começa em 07/2023);
// - crianças e adolescentes só existem em 2022 e 2025 (outra pesquisa);
// - PCD e idosos vêm do BPC e cobrem só parte dos municípios (300 a 553).
// A grade auxiliar × anos com LEFT JOIN mantém o município que faltar num ano
// (com tudo NULL) em vez de sumir das opções do filtro.
// PERF: ~2 mil municípios × 5 anos; cada consulta volta em menos de 0,5 s.
const RUA_VIEW = `(SELECT a.cd_mun::text AS cd_mun, a.sigla_uf,
    a.uf AS estado_uf, a.nm_mun || ' (' || a.sigla_uf || ')' AS municipio_uf,
    a.ne AS nordeste, a.semi_21 AS semiarido, a.caat_24 AS caatinga,
    a.ass_21 AS sudene, anos.ano,
    n.numero_pessoas_situacao_rua_cadunico AS pessoas,
    n.total_familias_situacao_rua_cadunico AS familias,
    n.familias_situacao_rua_beneficiarias_bolsa_familia AS familias_bolsa_familia,
    n.criancas_adolescentes_situacao_rua AS criancas,
    n.pcd_em_situacao_de_rua AS pcd, n.idosos_em_situacao_de_rua AS idosos,
    n.num_centro_pop AS centros_pop, n.qtd_pobreza AS pobreza,
    n.qtd_baixa_renda AS baixa_renda,
    n.qtd_acima_meio_salario_minimo_cadunico AS acima_meio_salario
  FROM dem_rua.auxiliar a
  CROSS JOIN (SELECT DISTINCT ano FROM dem_rua.dados_brutos_pop_rua) anos
  LEFT JOIN dem_rua.dados_brutos_pop_rua n
    ON n.cd_mun = a.cd_mun / 10 AND n.ano = anos.ano) rua`;

const whereFor = (filters: TerritorialFilters, byYear: boolean) =>
  buildTerritorialWhere(filters, { byYear, byMunicipality: true });

type ResumoRow = { pessoas: NumericCell; centros_pop: NumericCell };

const loadResumo = async (query: SqlQuery, filters: TerritorialFilters) => {
  const where = whereFor(filters, true);
  const [row] = await query<ResumoRow>(
    `SELECT SUM(pessoas) AS pessoas, SUM(centros_pop) AS centros_pop
     FROM ${RUA_VIEW} WHERE ${where.sql}`,
    where.params,
  );

  const pessoas = row ? toNullableNumber(row.pessoas) : null;

  // IMPORTANT: zero é dado, não "sem dado". O CadÚnico grava 0 para o
  // município sem ninguém registrado (981 dos 1.794 do Nordeste em 2026, ex.:
  // Passira-PE); tratar 0 como vazio, como na Saúde, mostrava "não há dados"
  // e só o mapa para mais da metade dos municípios. Vazio é só a soma nula:
  // recorte sem nenhuma linha no banco, como no PIB.
  if (pessoas === null) return null;

  return {
    pessoas,
    centrosPop: toNullableNumber(row.centros_pop),
  };
};

type SerieRow = {
  ano: number;
  pessoas: NumericCell;
  familias: NumericCell;
  familias_bolsa_familia: NumericCell;
  criancas: NumericCell;
  pcd: NumericCell;
  idosos: NumericCell;
};

const toRuaAno = (row: SerieRow): RuaAno => ({
  ano: Number(row.ano),
  pessoas: toNullableNumber(row.pessoas),
  familias: toNullableNumber(row.familias),
  familiasBolsaFamilia: toNullableNumber(row.familias_bolsa_familia),
  criancas: toNullableNumber(row.criancas),
  pcd: toNullableNumber(row.pcd),
  idosos: toNullableNumber(row.idosos),
});

// A evolução mostra todos os anos, qualquer que seja o Ano do filtro.
const loadSerie = async (query: SqlQuery, filters: TerritorialFilters) => {
  const where = whereFor(filters, false);
  const rows = await query<SerieRow>(
    `SELECT ano, SUM(pessoas) AS pessoas, SUM(familias) AS familias,
       SUM(familias_bolsa_familia) AS familias_bolsa_familia,
       SUM(criancas) AS criancas, SUM(pcd) AS pcd, SUM(idosos) AS idosos
     FROM ${RUA_VIEW} WHERE ${where.sql} GROUP BY ano ORDER BY ano`,
    where.params,
  );

  return rows.map(toRuaAno);
};

const RENDA_FAIXAS = Object.keys(RUA_RENDA_COLUMNS) as RuaFaixaRendaKey[];

const RENDA_SUMS = Object.values(RUA_RENDA_COLUMNS)
  .map((column) => `SUM(${column}) AS ${column}`)
  .join(", ");

type RendaRow = Record<
  (typeof RUA_RENDA_COLUMNS)[RuaFaixaRendaKey],
  NumericCell
>;

// Sempre as três faixas, na ordem do protótipo; total zero fica para o card.
const loadRenda = async (query: SqlQuery, filters: TerritorialFilters) => {
  const where = whereFor(filters, true);
  const [row] = await query<RendaRow>(
    `SELECT ${RENDA_SUMS} FROM ${RUA_VIEW} WHERE ${where.sql}`,
    where.params,
  );

  return RENDA_FAIXAS.map((faixa) => ({
    faixa,
    familias: toNumber(row?.[RUA_RENDA_COLUMNS[faixa]] ?? null),
  }));
};

type MunicipioRow = {
  cd_mun: string;
  sigla_uf: string;
  municipio_uf: string;
  pessoas: NumericCell;
};

const toRuaMunicipio = (row: MunicipioRow): RuaMunicipio => ({
  cdMun: row.cd_mun.trim(),
  uf: row.sigla_uf.trim(),
  nome: row.municipio_uf,
  pessoas: toNumber(row.pessoas),
});

const RANKING_SIZE = 5;

// O ranking ignora o Município: com um município escolhido, ainda mostra o
// top 5 do estado ou da área. Município sem pessoas não entra no top.
// `SUM(...) OVER ()` soma antes do LIMIT, sobre todos os municípios com
// pessoas: é o total do recorte (os de zero ou NULL não mudam a soma).
const loadRanking = async (
  query: SqlQuery,
  filters: TerritorialFilters,
): Promise<RuaRanking> => {
  const where = buildTerritorialWhere(filters, {
    byYear: true,
    byMunicipality: false,
  });
  const rows = await query<MunicipioRow & { total: NumericCell }>(
    `SELECT cd_mun, sigla_uf, municipio_uf, pessoas,
       SUM(pessoas) OVER () AS total
     FROM ${RUA_VIEW} WHERE ${where.sql} AND pessoas > 0
     ORDER BY pessoas DESC, municipio_uf LIMIT ${RANKING_SIZE}`,
    where.params,
  );

  return {
    top: rows.map(toRuaMunicipio),
    total: toNumber(rows[0]?.total ?? null),
  };
};

// Como no Saúde, o mapa mostra todos os municípios da área e por isso ignora
// Estado e Município do filtro. Zero é uma classe do mapa ("0") e entra; NULL
// ficaria "sem dado", mas pessoas tem cobertura completa.
const loadMapa = async (query: SqlQuery, filters: TerritorialFilters) => {
  const where = whereFor({ ano: filters.ano, area: filters.area }, true);
  const rows = await query<MunicipioRow>(
    `SELECT cd_mun, sigla_uf, municipio_uf, pessoas
     FROM ${RUA_VIEW} WHERE ${where.sql} AND pessoas IS NOT NULL
     ORDER BY municipio_uf`,
    where.params,
  );

  return rows.map(toRuaMunicipio);
};

/**
 * Dados do painel de população em situação de rua no CadÚnico para os
 * filtros da URL: opções de Estado e Município, os números de destaque, a
 * evolução por ano, as faixas de renda, o top 5 e o mapa por município.
 *
 * @example await loadRuaPanel(queryDataDb, { ano: 2026, area: "nordeste" })
 */
export const loadRuaPanel = async (
  query: SqlQuery,
  requested: TerritorialFilters,
): Promise<RuaPanelData> => {
  // A view já tem uma linha por município e ano, como a seleção espera.
  const selection = await resolveTerritorialSelection(
    query,
    RUA_VIEW,
    requested,
  );
  const { filters } = selection;
  const [resumo, serie, renda, ranking, mapa] = await Promise.all([
    loadResumo(query, filters),
    loadSerie(query, filters),
    loadRenda(query, filters),
    loadRanking(query, filters),
    loadMapa(query, filters),
  ]);

  return { ...selection, resumo, serie, renda, ranking, mapa };
};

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
  toNumber,
  type NumericCell,
  type SqlQuery,
} from "@/features/panels/territorialSql";

// Os anos do CNES na view (conferido no gamma em 30/11/2026): 2010 e de 2020
// a 2025, sem os anos do meio.
export const SAUDE_YEAR_RANGE: YearRange = {
  first: 2010,
  last: 2025,
  available: [2025, 2024, 2023, 2022, 2021, 2020, 2010],
};

// Os três números de destaque além do total, por `cat_estabelecimento`.
// DO NOT CHANGE: os valores viram literais no SQL; nunca use texto da URL.
// "Hospital" junta Hospital Geral, Especializado e Hospital/Dia (2.332 no
// Nordeste em 2025, como no protótipo).
export const SAUDE_CATEGORIAS = {
  hospitais: "Hospital",
  ubs: "Centro de saúde/ Unidade básica",
  postos: "Posto de saúde",
} as const;

export type SaudeCategoria = keyof typeof SAUDE_CATEGORIAS;

export type SaudeResumo = Record<SaudeCategoria | "total", number>;

export type SaudeAno = { ano: number; total: number };
export type SaudeTipo = { tipo: string; total: number };
export type SaudeCategoriaTotal = { categoria: string; total: number };

export type SaudeMunicipio = {
  cdMun: string;
  uf: string;
  nome: string;
  total: number;
};

// `resumo` é null quando o recorte não tem estabelecimento no ano. `serie`,
// `tipos` e `categorias` seguem Estado e Município do filtro; `mapa` não: são todos os
// municípios da área, como no PIB. Contagens se somam: o hover por estado do
// mapa soma os municípios, sem `stateValues`.
export type SaudePanelData = TerritorialSelection & {
  resumo: SaudeResumo | null;
  serie: SaudeAno[];
  tipos: SaudeTipo[];
  categorias: SaudeCategoriaTotal[];
  mapa: SaudeMunicipio[];
};

/**
 * Painel sem dados: a página o usa quando a consulta falha, para os cards
 * mostrarem o erro com "Tentar de novo".
 *
 * @example emptySaudePanel(filters).resumo // null
 */
export const emptySaudePanel = (
  filters: TerritorialFilters,
): SaudePanelData => ({
  filters,
  ufs: [],
  municipios: [],
  resumo: null,
  serie: [],
  tipos: [],
  categorias: [],
  mapa: [],
});

// IMPORTANT: a tabela `estabelecimento_saude` tem as linhas triplicadas (bug
// de ingestão, fora deste repo): somar direto triplica o número. Esta
// subconsulta fica com uma linha por município, ano e tipo (MAX(total) das
// cópias, que são iguais), como a view `estabelecimento_saude_geral`.
// PERF: a view agrupa por 17 colunas e a série do Nordeste levava ~6,6 s; só
// com a chave e as colunas que dependem dela, ~2,4 s, com os mesmos números nos
// 7 anos (gamma, 30/11/2026). O filtro (área, ano, UF) desce para dentro do
// GROUP BY. Se a tabela for corrigida, o MAX de uma linha só continua certo.
// As marcas de área são as de sempre, com `caat_25` no lugar de `caat_24`;
// `nm_mun` já vem com a UF ("Fortaleza (CE)").
const SAUDE_VIEW = `(SELECT TRIM(cd_mun::text) AS cd_mun, sigla_uf,
    uf AS estado_uf, nm_mun AS municipio_uf,
    ne AS nordeste, semi_21 AS semiarido, caat_25 AS caatinga, aas_21 AS sudene,
    ano, tipo_estab, cat_estabelecimento, MAX(total) AS total
  FROM sau_estabelecimento_de_saude.estabelecimento_saude
  GROUP BY cd_mun, sigla_uf, uf, nm_mun, ne, semi_21, caat_25, aas_21, ano,
    tipo_estab, cat_estabelecimento) saude`;

// `resolveTerritorialSelection` lista municípios linha a linha: aqui, uma por
// município e ano (a view tem uma por tipo de estabelecimento).
const SAUDE_TERRITORY_VIEW = `(SELECT DISTINCT cd_mun, sigla_uf, estado_uf,
    municipio_uf, nordeste, semiarido, caatinga, sudene, ano
  FROM ${SAUDE_VIEW}) saude_municipios`;

const whereFor = (filters: TerritorialFilters, byYear: boolean) =>
  buildTerritorialWhere(filters, { byYear, byMunicipality: true });

const CATEGORIA_SUMS = (
  Object.entries(SAUDE_CATEGORIAS) as [SaudeCategoria, string][]
)
  .map(
    ([key, categoria]) =>
      `SUM(total) FILTER (WHERE cat_estabelecimento = '${categoria}') AS ${key}`,
  )
  .join(", ");

type ResumoRow = Record<SaudeCategoria | "total", NumericCell>;

const loadResumo = async (query: SqlQuery, filters: TerritorialFilters) => {
  const where = whereFor(filters, true);
  const [row] = await query<ResumoRow>(
    `SELECT SUM(total) AS total, ${CATEGORIA_SUMS}
     FROM ${SAUDE_VIEW} WHERE ${where.sql}`,
    where.params,
  );

  if (!row || toNumber(row.total) <= 0) return null;

  return {
    total: toNumber(row.total),
    hospitais: toNumber(row.hospitais),
    ubs: toNumber(row.ubs),
    postos: toNumber(row.postos),
  };
};

// A evolução mostra todos os anos, qualquer que seja o Ano do filtro.
const loadSerie = async (query: SqlQuery, filters: TerritorialFilters) => {
  const where = whereFor(filters, false);
  const rows = await query<{ ano: number; total: NumericCell }>(
    `SELECT ano, SUM(total) AS total FROM ${SAUDE_VIEW}
     WHERE ${where.sql} GROUP BY ano ORDER BY ano`,
    where.params,
  );

  return rows.map((row) => ({
    ano: Number(row.ano),
    total: toNumber(row.total),
  }));
};

// Do maior para o menor; tipo sem estabelecimento no recorte fica de fora.
const loadTipos = async (query: SqlQuery, filters: TerritorialFilters) => {
  const where = whereFor(filters, true);
  const rows = await query<{ tipo: string; total: NumericCell }>(
    `SELECT tipo_estab AS tipo, SUM(total) AS total FROM ${SAUDE_VIEW}
     WHERE ${where.sql} GROUP BY tipo_estab HAVING SUM(total) > 0
     ORDER BY total DESC, tipo_estab`,
    where.params,
  );

  return rows.map((row) => ({ tipo: row.tipo, total: toNumber(row.total) }));
};

// As 28 categorias do CNES (`cat_estabelecimento`), do maior para o menor,
// para o "Veja análise": o modelo do time de dados cita as clínicas e a maior
// categoria. O empate sai em ordem alfabética, para o texto não mudar a cada
// carga.
const loadCategorias = async (query: SqlQuery, filters: TerritorialFilters) => {
  const where = whereFor(filters, true);
  const rows = await query<{ categoria: string; total: NumericCell }>(
    `SELECT cat_estabelecimento AS categoria, SUM(total) AS total
     FROM ${SAUDE_VIEW} WHERE ${where.sql} GROUP BY cat_estabelecimento
     HAVING SUM(total) > 0 ORDER BY total DESC, cat_estabelecimento`,
    where.params,
  );

  return rows.map((row) => ({
    categoria: row.categoria,
    total: toNumber(row.total),
  }));
};

type MunicipioRow = {
  cd_mun: string;
  sigla_uf: string;
  municipio_uf: string;
  total: NumericCell;
};

// Como no PIB, o mapa mostra todos os municípios da área e por isso ignora
// Estado e Município do filtro. Município com zero estabelecimento entra.
const loadMapa = async (query: SqlQuery, filters: TerritorialFilters) => {
  const where = whereFor({ ano: filters.ano, area: filters.area }, true);
  const rows = await query<MunicipioRow>(
    `SELECT cd_mun, sigla_uf, municipio_uf, SUM(total) AS total
     FROM ${SAUDE_VIEW} WHERE ${where.sql}
     GROUP BY cd_mun, sigla_uf, municipio_uf ORDER BY municipio_uf`,
    where.params,
  );

  return rows.map((row) => ({
    cdMun: row.cd_mun.trim(),
    uf: row.sigla_uf.trim(),
    nome: row.municipio_uf,
    total: toNumber(row.total),
  }));
};

/**
 * Dados do painel de estabelecimentos de saúde para os filtros da URL: opções
 * de Estado e Município, os quatro números de destaque, a evolução por ano, o
 * total por tipo, por categoria e por município.
 *
 * @example await loadSaudePanel(queryDataDb, { ano: 2025, area: "nordeste" })
 */
export const loadSaudePanel = async (
  query: SqlQuery,
  requested: TerritorialFilters,
): Promise<SaudePanelData> => {
  const selection = await resolveTerritorialSelection(
    query,
    SAUDE_TERRITORY_VIEW,
    requested,
  );
  const { filters } = selection;
  const [resumo, serie, tipos, categorias, mapa] = await Promise.all([
    loadResumo(query, filters),
    loadSerie(query, filters),
    loadTipos(query, filters),
    loadCategorias(query, filters),
    loadMapa(query, filters),
  ]);

  return { ...selection, resumo, serie, tipos, categorias, mapa };
};

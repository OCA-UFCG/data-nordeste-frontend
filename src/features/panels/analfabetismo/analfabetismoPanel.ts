import {
  buildCorIdadeGrid,
  shortPorteLabel,
  type AnalfabetismoFaixaTaxas,
} from "@/features/panels/analfabetismo/analfabetismoGroups";
import { dropFloatNoise } from "@/features/panels/floatNoise";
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

// Os três censos com analfabetismo na vw_analfabetismo (conferido no gamma em
// 30/11/2026).
export const ANALFABETISMO_YEAR_RANGE: YearRange = {
  first: 2000,
  last: 2022,
  available: [2022, 2010, 2000],
};

// `taxa` em % das pessoas de 15 anos ou mais; `mediaNacional` também em %.
// `alfabetizadas` é a coluna da view, não `total - naoAlfabetizadas`: o
// modelo do "Veja análise" cita a coluna (ver TAXA_SQL).
export type AnalfabetismoResumo = {
  naoAlfabetizadas: number;
  alfabetizadas: number;
  total: number;
  taxa: number;
};

// `total` (15 anos ou mais) dá a taxa de cada censo, que o "Veja análise"
// compara com a do ano escolhido.
export type AnalfabetismoAno = {
  ano: number;
  naoAlfabetizadas: number;
  total: number;
};
export type AnalfabetismoEstado = { uf: string; taxa: number };
export type AnalfabetismoPorte = { porte: string; taxa: number };

export type AnalfabetismoMunicipio = {
  cdMun: string;
  uf: string;
  nome: string;
  taxa: number;
};

// `resumo` é null quando o recorte não tem ninguém de 15 anos ou mais no ano.
// `porte`, `corIdade` e `serie` seguem Estado e Município do filtro; `mapa` e
// `estados` não: são todos os municípios e estados da área, como no PIB e na
// Aridez. `estados` é a taxa de cada UF só com os municípios da área (o hover
// por estado do mapa): taxas não se somam.
export type AnalfabetismoPanelData = TerritorialSelection & {
  mediaNacional: number | null;
  resumo: AnalfabetismoResumo | null;
  serie: AnalfabetismoAno[];
  porte: AnalfabetismoPorte[];
  corIdade: AnalfabetismoFaixaTaxas[];
  mapa: AnalfabetismoMunicipio[];
  estados: AnalfabetismoEstado[];
};

/**
 * Painel sem dados: a página o usa quando a consulta falha, para os cards
 * mostrarem o erro com "Tentar de novo".
 *
 * @example emptyAnalfabetismoPanel(filters).resumo // null
 */
export const emptyAnalfabetismoPanel = (
  filters: TerritorialFilters,
): AnalfabetismoPanelData => ({
  filters,
  ufs: [],
  municipios: [],
  mediaNacional: null,
  resumo: null,
  serie: [],
  porte: [],
  corIdade: [],
  mapa: [],
  estados: [],
});

// Uma linha por município, ano, sexo, cor ou raça e faixa etária, com as
// colunas que `buildTerritorialWhere` espera. As marcas de área da view (ne,
// semi_21, caat_24, aas_21) são as mesmas da vw_aridez e da view do PIB.
const ANALFABETISMO_VIEW = `(SELECT TRIM(cd_mun::text) AS cd_mun, sigla_uf,
    uf AS estado_uf, nm_mun || ' (' || sigla_uf || ')' AS municipio_uf,
    ne AS nordeste, semi_21 AS semiarido, caat_24 AS caatinga, aas_21 AS sudene,
    ano, cor_ou_raca, faixa_etaria, porte_municipio, total, alfabetizadas,
    nao_alfabetizadas, media_nacional
  FROM edu_analfabetismo.vw_analfabetismo) analfabetismo`;

// `resolveTerritorialSelection` lista municípios linha a linha: aqui, uma por
// município e ano (a view tem 60 linhas por município e ano).
const ANALFABETISMO_TERRITORY_VIEW = `(SELECT DISTINCT cd_mun, sigla_uf,
    estado_uf, municipio_uf, nordeste, semiarido, caatinga, sudene, ano
  FROM ${ANALFABETISMO_VIEW}) analfabetismo_municipios`;

// IMPORTANT: a taxa é não alfabetizadas ÷ total, como no Automatic-Reporting.
// Em 2000 e 2010, algumas linhas têm alfabetizadas + não alfabetizadas a até 3
// pessoas do total (arredondamento do IBGE); a taxa do Nordeste não muda.
const TAXA_SQL = `100.0 * SUM(nao_alfabetizadas) / NULLIF(SUM(total), 0)`;

const whereFor = (filters: TerritorialFilters, byYear: boolean) =>
  buildTerritorialWhere(filters, { byYear, byMunicipality: true });

const toTaxa = (value: NumericCell): number | null =>
  value === null ? null : toNumber(value);

// A média nacional não depende do recorte: é a mesma em todas as linhas do ano.
const loadMediaNacional = async (query: SqlQuery, ano: number) => {
  const [row] = await query<{ media: NumericCell }>(
    `SELECT MAX(media_nacional) AS media FROM ${ANALFABETISMO_VIEW}
     WHERE ano = $1`,
    [ano],
  );

  // A coluna guarda a fração (0.07); o painel mostra em % (7).
  return row?.media == null ? null : dropFloatNoise(toNumber(row.media) * 100);
};

const loadResumo = async (query: SqlQuery, filters: TerritorialFilters) => {
  const where = whereFor(filters, true);
  const [row] = await query<{
    nao: NumericCell;
    alf: NumericCell;
    total: NumericCell;
  }>(
    `SELECT SUM(nao_alfabetizadas) AS nao, SUM(alfabetizadas) AS alf,
       SUM(total) AS total
     FROM ${ANALFABETISMO_VIEW} WHERE ${where.sql}`,
    where.params,
  );
  const total = toNumber(row?.total ?? null);

  if (!row || total <= 0) return null;

  const naoAlfabetizadas = toNumber(row.nao);

  return {
    naoAlfabetizadas,
    alfabetizadas: toNumber(row.alf),
    total,
    taxa: (100 * naoAlfabetizadas) / total,
  };
};

// A série mostra os três censos, qualquer que seja o ano do filtro.
const loadSerie = async (query: SqlQuery, filters: TerritorialFilters) => {
  const where = whereFor(filters, false);
  const rows = await query<{
    ano: number;
    nao: NumericCell;
    total: NumericCell;
  }>(
    `SELECT ano, SUM(nao_alfabetizadas) AS nao, SUM(total) AS total
     FROM ${ANALFABETISMO_VIEW} WHERE ${where.sql} GROUP BY ano ORDER BY ano`,
    where.params,
  );

  return rows.map((row) => ({
    ano: Number(row.ano),
    naoAlfabetizadas: toNumber(row.nao),
    total: toNumber(row.total),
  }));
};

// Da menor taxa para a maior, como no protótipo.
const loadPorte = async (query: SqlQuery, filters: TerritorialFilters) => {
  const where = whereFor(filters, true);
  const rows = await query<{ porte: string; taxa: NumericCell }>(
    `SELECT porte_municipio AS porte, ${TAXA_SQL} AS taxa
     FROM ${ANALFABETISMO_VIEW} WHERE ${where.sql} AND porte_municipio IS NOT NULL
     GROUP BY porte_municipio HAVING SUM(total) > 0 ORDER BY taxa`,
    where.params,
  );

  return rows.map((row) => ({
    porte: shortPorteLabel(row.porte),
    taxa: toNumber(row.taxa),
  }));
};

const loadCorIdade = async (query: SqlQuery, filters: TerritorialFilters) => {
  const where = whereFor(filters, true);
  const rows = await query<{ faixa: string; cor: string; taxa: NumericCell }>(
    `SELECT faixa_etaria AS faixa, cor_ou_raca AS cor, ${TAXA_SQL} AS taxa
     FROM ${ANALFABETISMO_VIEW} WHERE ${where.sql}
     GROUP BY faixa_etaria, cor_ou_raca`,
    where.params,
  );

  return buildCorIdadeGrid(
    rows.map((row) => ({ ...row, taxa: toTaxa(row.taxa) })),
  );
};

type MunicipioRow = {
  cd_mun: string;
  sigla_uf: string;
  municipio_uf: string;
  taxa: NumericCell;
};

// Como no PIB e na Aridez, o mapa mostra todos os municípios da área e por
// isso ignora Estado e Município do filtro.
const loadMapa = async (query: SqlQuery, filters: TerritorialFilters) => {
  const where = whereFor({ ano: filters.ano, area: filters.area }, true);
  const rows = await query<MunicipioRow>(
    `SELECT cd_mun, sigla_uf, municipio_uf, ${TAXA_SQL} AS taxa
     FROM ${ANALFABETISMO_VIEW} WHERE ${where.sql}
     GROUP BY cd_mun, sigla_uf, municipio_uf HAVING SUM(total) > 0
     ORDER BY municipio_uf`,
    where.params,
  );

  return rows.map((row) => ({
    cdMun: row.cd_mun.trim(),
    uf: row.sigla_uf.trim(),
    nome: row.municipio_uf,
    taxa: toNumber(row.taxa),
  }));
};

const loadEstados = async (query: SqlQuery, filters: TerritorialFilters) => {
  const where = whereFor({ ano: filters.ano, area: filters.area }, true);
  const rows = await query<{ sigla_uf: string; taxa: NumericCell }>(
    `SELECT sigla_uf, ${TAXA_SQL} AS taxa FROM ${ANALFABETISMO_VIEW}
     WHERE ${where.sql} GROUP BY sigla_uf HAVING SUM(total) > 0`,
    where.params,
  );

  return rows.map((row) => ({
    uf: row.sigla_uf.trim(),
    taxa: toNumber(row.taxa),
  }));
};

/**
 * Dados do painel de analfabetismo para os filtros da URL: opções de Estado e
 * Município, média nacional do ano, total e taxa do recorte, série dos três
 * censos, taxa por porte, por faixa etária × cor ou raça, por município e
 * por estado.
 *
 * @example await loadAnalfabetismoPanel(queryDataDb, { ano: 2022, area: "nordeste" })
 */
export const loadAnalfabetismoPanel = async (
  query: SqlQuery,
  requested: TerritorialFilters,
): Promise<AnalfabetismoPanelData> => {
  const selection = await resolveTerritorialSelection(
    query,
    ANALFABETISMO_TERRITORY_VIEW,
    requested,
  );
  const { filters } = selection;
  const [mediaNacional, resumo, serie, porte, corIdade, mapa, estados] =
    await Promise.all([
      loadMediaNacional(query, filters.ano),
      loadResumo(query, filters),
      loadSerie(query, filters),
      loadPorte(query, filters),
      loadCorIdade(query, filters),
      loadMapa(query, filters),
      loadEstados(query, filters),
    ]);

  return {
    ...selection,
    mediaNacional,
    resumo,
    serie,
    porte,
    corIdade,
    mapa,
    estados,
  };
};

import {
  withIdhmMunicipio,
  withIdhmUf,
} from "@/features/panels/idhm/idhmPlace";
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
  type NumericCell,
  type SqlQuery,
  toNumber,
} from "@/features/panels/territorialSql";

// Os três Censos do Atlas do Desenvolvimento Humano (PNUD, Ipea e FJP), na
// área da Sudene inteira: 2.074 municípios por ano (datane, 01/12/2026).
// INTENTIONAL: a área é fixa e o filtro de Área some, como no protótipo. O IDH
// não se agrega para Semiárido ou Caatinga (PR #403), e cada número do painel
// é de um município.
export const IDHM_YEAR_RANGE: YearRange = {
  first: 1991,
  last: 2010,
  available: [2010, 2000, 1991],
  area: "sudene",
};

// Os seis números do município no ano; null quando a fonte não tem o valor.
export type IdhmIndicadores = {
  idhm: number | null;
  educacao: number | null;
  longevidade: number | null;
  renda: number | null;
  gini: number | null;
  rendaPerCapita: number | null;
};

export type IdhmPonto = { ano: number; idhm: number };
export type IdhmMunicipio = { cdMun: string; idhm: number };

// `indicadores` e `serie` são do município escolhido (o painel sempre tem um);
// `mapa` traz todos os municípios da área no ano, como no PIB.
export type IdhmPanelData = TerritorialSelection & {
  indicadores: IdhmIndicadores | null;
  serie: IdhmPonto[];
  mapa: IdhmMunicipio[];
};

/**
 * Painel sem dados: a página o usa quando a consulta falha, para os cards
 * mostrarem o erro com "Tentar de novo".
 *
 * @example emptyIdhmPanel(filters).indicadores // null
 */
export const emptyIdhmPanel = (filters: TerritorialFilters): IdhmPanelData => ({
  filters,
  ufs: [],
  municipios: [],
  indicadores: null,
  serie: [],
  mapa: [],
});

// Uma linha por município e Censo. A view já traz a UF e as marcas de área;
// a da Sudene aqui se chama `ass_21` (nas outras views, `aas_21`).
const IDHM_VIEW = `(SELECT cd_mun::text AS cd_mun, sigla_uf, uf AS estado_uf,
    nm_mun || ' (' || sigla_uf || ')' AS municipio_uf,
    ne AS nordeste, semi_21 AS semiarido, caat_24 AS caatinga,
    ass_21 AS sudene, ano, idhm, idhm_educacao, idhm_longevidade,
    idhm_renda, indice_gini, renda_per_capita
  FROM des_idhm.vw_idhm) idhm`;

type IndicadoresRow = Record<keyof IdhmIndicadores, NumericCell>;

const toNullable = (value: NumericCell): number | null =>
  value === null ? null : Number(value);

const toIndicadores = (row: IndicadoresRow): IdhmIndicadores => ({
  idhm: toNullable(row.idhm),
  educacao: toNullable(row.educacao),
  longevidade: toNullable(row.longevidade),
  renda: toNullable(row.renda),
  gini: toNullable(row.gini),
  rendaPerCapita: toNullable(row.rendaPerCapita),
});

const loadIndicadores = async (
  query: SqlQuery,
  filters: TerritorialFilters,
) => {
  // Sem município (a área não tem nenhum), não há número de quem mostrar.
  if (!filters.mun) return null;
  const where = buildTerritorialWhere(filters, {
    byYear: true,
    byMunicipality: true,
  });
  const [row] = await query<IndicadoresRow>(
    `SELECT idhm, idhm_educacao AS educacao, idhm_longevidade AS longevidade,
       idhm_renda AS renda, indice_gini AS gini,
       renda_per_capita AS "rendaPerCapita"
     FROM ${IDHM_VIEW} WHERE ${where.sql}`,
    where.params,
  );

  return row ? toIndicadores(row) : null;
};

// A série ignora o Ano do filtro: os três Censos do município.
const loadSerie = async (query: SqlQuery, filters: TerritorialFilters) => {
  if (!filters.mun) return [];
  const where = buildTerritorialWhere(filters, {
    byYear: false,
    byMunicipality: true,
  });
  const rows = await query<{ ano: number; idhm: NumericCell }>(
    `SELECT ano, idhm FROM ${IDHM_VIEW}
     WHERE ${where.sql} AND idhm IS NOT NULL ORDER BY ano`,
    where.params,
  );

  return rows.map((row) => ({
    ano: Number(row.ano),
    idhm: toNumber(row.idhm),
  }));
};

// Como no PIB, o mapa mostra todos os municípios da área e ignora Estado e
// Município do filtro; o zoom do mapa é que vai até o município.
const loadMapa = async (query: SqlQuery, filters: TerritorialFilters) => {
  const where = buildTerritorialWhere(
    { ano: filters.ano, area: filters.area },
    { byYear: true, byMunicipality: false },
  );
  const rows = await query<{ cd_mun: string; idhm: NumericCell }>(
    `SELECT cd_mun, idhm FROM ${IDHM_VIEW}
     WHERE ${where.sql} AND idhm IS NOT NULL ORDER BY cd_mun`,
    where.params,
  );

  return rows.map((row) => ({
    cdMun: row.cd_mun.trim(),
    idhm: toNumber(row.idhm),
  }));
};

// Estado inválido na URL (fora da área): volta para o padrão, Pernambuco.
const resolveIdhmSelection = async (
  query: SqlQuery,
  requested: TerritorialFilters,
): Promise<TerritorialSelection> => {
  const selection = await resolveTerritorialSelection(
    query,
    IDHM_VIEW,
    withIdhmUf(requested),
  );
  const resolved = selection.filters.uf
    ? selection
    : await resolveTerritorialSelection(
        query,
        IDHM_VIEW,
        withIdhmUf({ ano: requested.ano, area: requested.area }),
      );

  return withIdhmMunicipio(resolved);
};

/**
 * Dados do painel do IDHM para os filtros da URL: opções de Estado e
 * Município, os seis números do município no Censo, a série dos três Censos e
 * o IDHM de todos os municípios da área para o mapa. Sem Estado ou Município
 * no pedido, completa com Recife (ou a capital do Estado).
 *
 * @example await loadIdhmPanel(queryDataDb, { ano: 2010, area: "sudene" })
 */
export const loadIdhmPanel = async (
  query: SqlQuery,
  requested: TerritorialFilters,
): Promise<IdhmPanelData> => {
  const selection = await resolveIdhmSelection(query, requested);
  const { filters } = selection;
  const [indicadores, serie, mapa] = await Promise.all([
    loadIndicadores(query, filters),
    loadSerie(query, filters),
    loadMapa(query, filters),
  ]);

  return { ...selection, indicadores, serie, mapa };
};

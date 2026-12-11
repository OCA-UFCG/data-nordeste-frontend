import {
  ARIDEZ_CLASSES,
  EMPTY_ARIDEZ_AREAS,
  unclassifiedArea,
  type AridezAreas,
  type AridezClassKey,
} from "@/features/panels/aridez/aridezClasses";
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

// `ano_consolidacao` é o ano seguinte ao fim da normal de 30 anos (2021 =
// 1991–2020), como na antiga vw_aridez. A matview do SEDES tem todos os anos
// de 1991 a 2025 (1995–2024); o painel mantém as décadas e soma a mais
// recente.
export const ARIDEZ_YEAR_RANGE: YearRange = {
  first: 1991,
  last: 2025,
  available: [2025, 2021, 2011, 2001, 1991],
};

// Fonte do índice na matview: o SEDES calcula com BR-DWGD (Xavier et al. 2022,
// a mesma família do dado antigo) e com ERA5-Land.
export const ARIDEZ_SOURCE = "BR-DWGD";

// Ano de comparação do "Veja mais" (o protótipo escreve "1990").
export const ARIDEZ_BASE_YEAR = 1991;

// `uf`: a sigla do estado; o mapa soma as áreas por estado no hover por estado.
// `semDados`: km² do território sem classe (`unclassifiedArea`).
export type AridezMunicipio = {
  cdMun: string;
  uf: string;
  nome: string;
  areas: AridezAreas;
  semDados: number;
};

// Área do território e quantos municípios estão na ASD do PAB. Os dois são do
// município e iguais em todas as linhas e anos (gamma, 04/12/2026); no recorte,
// somas por município. No SEDES não há linha "sem classe" (`dn_uni` nulo, da
// antiga vw_aridez): o "Sem dados" dos gráficos sai do território menos a área
// classificada (`unclassifiedArea`).
export type AridezTerritorio = {
  areaKm2: number;
  municipios: number;
  municipiosPab: number;
};

// `areas` e `baseAreas` são null quando o território não tem área classificada
// no ano (escolhido e de comparação, respectivamente). `porMunicipio` segue o
// Estado e o Município do filtro; `mapa` não: são todos os municípios da área,
// para o número e a legenda do mapa não mudarem a cada zoom. `semDados`: km²
// sem classe no território e ano escolhidos, a soma do `porMunicipio`.
export type AridezPanelData = TerritorialSelection & {
  areas: AridezAreas | null;
  semDados: number;
  baseAreas: AridezAreas | null;
  porMunicipio: AridezMunicipio[];
  mapa: AridezMunicipio[];
  territorio: AridezTerritorio | null;
};

/**
 * Painel sem dados: a página o usa quando a consulta falha, para os cards
 * mostrarem o erro com "Tentar de novo".
 *
 * @example emptyAridezPanel(filters).areas // null
 */
export const emptyAridezPanel = (
  filters: TerritorialFilters,
): AridezPanelData => ({
  filters,
  ufs: [],
  municipios: [],
  areas: null,
  semDados: 0,
  baseAreas: null,
  porMunicipio: [],
  mapa: [],
  territorio: null,
});

// Uma linha por município, ano e classe, com as colunas que
// `buildTerritorialWhere` espera. A matview do SEDES repete as colunas por
// município da antiga vw_aridez (UF, nome, marcas de área, área do território
// e ASD do PAB): sem JOIN, a consulta não varre outra view.
// DO NOT CHANGE: a fonte vem de ARIDEZ_SOURCE (constante), nunca da URL.
const ARIDEZ_VIEW = `(SELECT TRIM(cd_mun::text) AS cd_mun, sigla_uf,
    uf AS estado_uf, nm_mun || ' (' || sigla_uf || ')' AS municipio_uf,
    ne AS nordeste, semi_21 AS semiarido, caat_24 AS caatinga, aas_21 AS sudene,
    ano_consolidacao AS ano, dn_uni::text AS classe, area_km2_classe AS area,
    area_km2_territorio AS territorio, asd_pab
  FROM meio_aridez.mv_aridez_sedes
  WHERE fonte = '${ARIDEZ_SOURCE}') aridez`;

// `resolveTerritorialSelection` lista municípios linha a linha: aqui, uma por
// município e ano.
const ARIDEZ_TERRITORY_VIEW = `(SELECT DISTINCT cd_mun, sigla_uf, estado_uf,
    municipio_uf, nordeste, semiarido, caatinga, sudene, ano
  FROM ${ARIDEZ_VIEW}) aridez_municipios`;

// DO NOT CHANGE: os códigos vêm de ARIDEZ_CLASSES (constante), nunca da URL.
const CLASS_SUMS = ARIDEZ_CLASSES.map(
  ({ key, code }) =>
    `COALESCE(SUM(area) FILTER (WHERE classe = '${code}'), 0) AS ${key}`,
).join(", ");

type ClassRow = Record<AridezClassKey, NumericCell>;

const toAreas = (row: ClassRow): AridezAreas =>
  ARIDEZ_CLASSES.reduce<AridezAreas>(
    (areas, { key }) => ({ ...areas, [key]: toNumber(row[key]) }),
    EMPTY_ARIDEZ_AREAS,
  );

const hasArea = (areas: AridezAreas) =>
  Object.values(areas).some((value) => value > 0);

// O ano escolhido e o de comparação numa consulta só, uma linha por ano.
const loadAreasByYear = async (
  query: SqlQuery,
  filters: TerritorialFilters,
): Promise<Map<number, AridezAreas>> => {
  const where = buildTerritorialWhere(filters, {
    byYear: false,
    byMunicipality: true,
  });
  const years = [...new Set([filters.ano, ARIDEZ_BASE_YEAR])];
  const rows = await query<ClassRow & { ano: number }>(
    `SELECT ano, ${CLASS_SUMS} FROM ${ARIDEZ_VIEW}
     WHERE ${where.sql} AND ano = ANY($${where.params.length + 1})
     GROUP BY ano`,
    [...where.params, years],
  );

  return new Map(rows.map((row) => [Number(row.ano), toAreas(row)]));
};

// INTENTIONAL: `asd_pab` é "Sim" ou vazio (não "Não") na view (gamma,
// 04/12/2026); só "Sim" conta.
const loadTerritorio = async (
  query: SqlQuery,
  filters: TerritorialFilters,
): Promise<AridezTerritorio | null> => {
  const where = buildTerritorialWhere(filters, {
    byYear: true,
    byMunicipality: true,
  });
  const [row] = await query<{
    area: NumericCell;
    municipios: NumericCell;
    pab: NumericCell;
  }>(
    `SELECT SUM(territorio) AS area, COUNT(*) AS municipios,
       COUNT(*) FILTER (WHERE asd_pab = 'Sim') AS pab
     FROM (SELECT DISTINCT cd_mun, territorio, asd_pab
       FROM ${ARIDEZ_VIEW} WHERE ${where.sql}) territorios`,
    where.params,
  );
  const municipios = toNumber(row?.municipios ?? null);

  if (!municipios) return null;

  return {
    areaKm2: toNumber(row.area),
    municipios,
    municipiosPab: toNumber(row.pab),
  };
};

const areasOrNull = (byYear: Map<number, AridezAreas>, ano: number) => {
  const areas = byYear.get(ano);

  return areas && hasArea(areas) ? areas : null;
};

type MunicipioClassRow = ClassRow & {
  cd_mun: string;
  sigla_uf: string;
  municipio_uf: string;
  territorio: NumericCell;
};

const toMunicipio = (row: MunicipioClassRow): AridezMunicipio => {
  const areas = toAreas(row);

  return {
    cdMun: row.cd_mun.trim(),
    uf: row.sigla_uf.trim(),
    nome: row.municipio_uf,
    areas,
    semDados: unclassifiedArea(toNumber(row.territorio), areas),
  };
};

const sumSemDados = (municipios: AridezMunicipio[]) =>
  municipios.reduce((sum, municipio) => sum + municipio.semDados, 0);

const loadMunicipios = async (
  query: SqlQuery,
  filters: TerritorialFilters,
): Promise<AridezMunicipio[]> => {
  const where = buildTerritorialWhere(filters, {
    byYear: true,
    byMunicipality: true,
  });
  const rows = await query<MunicipioClassRow>(
    `SELECT cd_mun, sigla_uf, municipio_uf, MAX(territorio) AS territorio,
       ${CLASS_SUMS} FROM ${ARIDEZ_VIEW}
     WHERE ${where.sql} GROUP BY cd_mun, sigla_uf, municipio_uf
     ORDER BY municipio_uf`,
    where.params,
  );

  return rows.map(toMunicipio).filter((row) => hasArea(row.areas));
};

// Como no PIB: o mapa mostra todos os municípios da área, com ou sem estado no
// filtro, e por isso ignora UF e município. Sem eles no filtro, é a mesma
// consulta de `porMunicipio`.
const loadMapa = (
  query: SqlQuery,
  filters: TerritorialFilters,
  porMunicipio: Promise<AridezMunicipio[]>,
) =>
  filters.uf?.length || filters.mun?.length
    ? loadMunicipios(query, { ano: filters.ano, area: filters.area })
    : porMunicipio;

/**
 * Dados do painel de aridez para os filtros da URL: as opções de Estado e
 * Município, a área por classe no ano escolhido e no de comparação, a divisão
 * de cada município entre as classes e, à parte, a de todos os municípios da
 * área (o mapa).
 *
 * @example await loadAridezPanel(queryDataDb, { ano: 2021, area: "nordeste" })
 */
export const loadAridezPanel = async (
  query: SqlQuery,
  requested: TerritorialFilters,
): Promise<AridezPanelData> => {
  const selection = await resolveTerritorialSelection(
    query,
    ARIDEZ_TERRITORY_VIEW,
    requested,
  );
  const { filters } = selection;
  const byTerritory = loadMunicipios(query, filters);
  const [byYear, porMunicipio, mapa, territorio] = await Promise.all([
    loadAreasByYear(query, filters),
    byTerritory,
    loadMapa(query, filters, byTerritory),
    loadTerritorio(query, filters),
  ]);

  return {
    ...selection,
    areas: areasOrNull(byYear, filters.ano),
    semDados: sumSemDados(porMunicipio),
    baseAreas: areasOrNull(byYear, ARIDEZ_BASE_YEAR),
    porMunicipio,
    mapa,
    territorio,
  };
};

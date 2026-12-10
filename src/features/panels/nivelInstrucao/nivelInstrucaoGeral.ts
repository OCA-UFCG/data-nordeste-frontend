import {
  ADULTOS_SQL,
  NIVEIS,
  NIVEL_SUMS,
  NIVEL_TERRITORY_VIEW,
  NIVEL_VIEW,
  type NivelContagens,
  type NivelKey,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoRows";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";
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

// Um nível na rosca: `total` de adultos e `pct` do total de adultos (0 a 100).
export type NivelTotal = {
  key: NivelKey;
  label: string;
  total: number;
  pct: number;
};

// Adultos de um sexo ("Homens", "Mulheres") em cada nível.
export type NivelSexo = { sexo: string; niveis: NivelContagens };

// `nome` já leva a UF ("Salvador (BA)"). `niveis` são contagens: a barra de
// 100% (ProtoStackedBarList) calcula a parte de cada nível.
export type NivelMunicipio = {
  cdMun: string;
  nome: string;
  adultos: number;
  niveis: NivelContagens;
};

// `niveis` fica vazio quando o recorte não tem adultos no ano. A lista por
// município é `porMunicipio`, como no lixo: `municipios` já são as opções do
// filtro (TerritorialSelection).
export type NivelInstrucaoGeralData = TerritorialSelection & {
  niveis: NivelTotal[];
  sexo: NivelSexo[];
  porMunicipio: NivelMunicipio[];
};

/**
 * Aba Geral sem dados: a página a usa quando a consulta falha, para os cards
 * mostrarem o erro com "Tentar de novo".
 *
 * @example emptyNivelInstrucaoGeral(filters).niveis // []
 */
export const emptyNivelInstrucaoGeral = (
  filters: TerritorialFilters,
): NivelInstrucaoGeralData => ({
  filters,
  ufs: [],
  municipios: [],
  niveis: [],
  sexo: [],
  porMunicipio: [],
});

type ContagensRow = Record<NivelKey, NumericCell>;

/**
 * Converte a linha do banco (números como texto, `SUM` nulo sem linhas) em
 * contagens por nível.
 *
 * @example toNivelContagens({ sem: "10", fund: "2", medio: null, sup: "1" }).medio // 0
 */
export const toNivelContagens = (row?: ContagensRow): NivelContagens =>
  Object.fromEntries(
    NIVEIS.map(({ key }) => [key, toNumber(row?.[key] ?? null)]),
  ) as NivelContagens;

const sumContagens = (contagens: NivelContagens) =>
  NIVEIS.reduce((sum, { key }) => sum + contagens[key], 0);

const whereRecorte = (filters: TerritorialFilters) =>
  buildTerritorialWhere(filters, { byYear: true, byMunicipality: true });

const toNivelTotais = (contagens: NivelContagens): NivelTotal[] => {
  const adultos = sumContagens(contagens);

  if (adultos <= 0) return [];

  return NIVEIS.map(({ key, label }) => ({
    key,
    label,
    total: contagens[key],
    pct: (100 * contagens[key]) / adultos,
  }));
};

const loadNiveis = async (query: SqlQuery, filters: TerritorialFilters) => {
  const where = whereRecorte(filters);
  const [row] = await query<ContagensRow>(
    `SELECT ${NIVEL_SUMS} FROM ${NIVEL_VIEW} WHERE ${where.sql}`,
    where.params,
  );

  return toNivelTotais(toNivelContagens(row));
};

// Homens antes de Mulheres, como no Figma (a ordem alfabética).
const loadSexo = async (query: SqlQuery, filters: TerritorialFilters) => {
  const where = whereRecorte(filters);
  const rows = await query<ContagensRow & { sexo: string }>(
    `SELECT sexo, ${NIVEL_SUMS} FROM ${NIVEL_VIEW} WHERE ${where.sql}
     GROUP BY sexo ORDER BY sexo`,
    where.params,
  );

  return rows.map((row) => ({ sexo: row.sexo, niveis: toNivelContagens(row) }));
};

type MunicipioRow = ContagensRow & {
  cd_mun: string;
  municipio_uf: string;
  adultos: NumericCell;
};

// Do município com mais adultos para o com menos (Salvador, Fortaleza,
// Recife… no Figma); segue Estado e Município do filtro.
const loadPorMunicipio = async (
  query: SqlQuery,
  filters: TerritorialFilters,
): Promise<NivelMunicipio[]> => {
  const where = whereRecorte(filters);
  const rows = await query<MunicipioRow>(
    `SELECT cd_mun, municipio_uf, ${NIVEL_SUMS}, SUM(${ADULTOS_SQL}) AS adultos
     FROM ${NIVEL_VIEW} WHERE ${where.sql}
     GROUP BY cd_mun, municipio_uf HAVING SUM(${ADULTOS_SQL}) > 0
     ORDER BY adultos DESC, municipio_uf`,
    where.params,
  );

  return rows.map((row) => ({
    cdMun: row.cd_mun.trim(),
    nome: row.municipio_uf,
    adultos: toNumber(row.adultos),
    niveis: toNivelContagens(row),
  }));
};

/**
 * Aba Geral do painel de nível de instrução para os filtros da URL: opções de
 * Estado e Município, adultos (25 anos ou mais) por nível, por sexo e nível e
 * por município e nível.
 *
 * @example await loadNivelInstrucaoGeral(queryDataDb, { ano: 2022, area: "nordeste" })
 */
export const loadNivelInstrucaoGeral = async (
  query: SqlQuery,
  requested: TerritorialFilters,
): Promise<NivelInstrucaoGeralData> => {
  const selection = await resolveTerritorialSelection(
    query,
    NIVEL_TERRITORY_VIEW,
    requested,
  );
  const { filters } = selection;
  const [niveis, sexo, porMunicipio] = await Promise.all([
    loadNiveis(query, filters),
    loadSexo(query, filters),
    loadPorMunicipio(query, filters),
  ]);

  return { ...selection, niveis, sexo, porMunicipio };
};

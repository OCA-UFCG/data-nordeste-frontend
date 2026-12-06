import { taxaMortalidadeInfantil } from "@/features/panels/mortalidade/mortalidadeTaxa";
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

// Os anos do DATASUS na view (conferido no gamma em 30/11/2026): 2010 e de
// 2020 a 2025, sem os anos do meio.
export const MORTALIDADE_YEAR_RANGE: YearRange = {
  first: 2010,
  last: 2025,
  available: [2025, 2024, 2023, 2022, 2021, 2020, 2010],
};

// Contagens de um recorte; `taxa` é null sem nascidos vivos.
export type MortalidadeResumo = {
  nascidos: number;
  obitos: number;
  taxa: number | null;
};

// As contagens de cada ano vão junto da taxa: o "Veja análise" cita as de
// 2010, o início da série.
export type MortalidadeAno = MortalidadeResumo & { ano: number };
export type MortalidadeEstado = { uf: string; obitos: number };

// As contagens ficam junto da taxa: a taxa de um estado sai da soma delas
// (`mortalidadeTaxaPorEstado`), nunca da soma das taxas.
export type MortalidadeMunicipio = MortalidadeResumo & {
  cdMun: string;
  uf: string;
  nome: string;
};

// `resumo` é null quando o recorte não tem nascido vivo no ano. `serie` segue
// Estado e Município do filtro; `estados` e `ranking` seguem só o Estado;
// `mapa` são todos os municípios da área, como no PIB. (`municipios`, de
// `TerritorialSelection`, são as opções do filtro, não o ranking.)
export type MortalidadePanelData = TerritorialSelection & {
  resumo: MortalidadeResumo | null;
  serie: MortalidadeAno[];
  estados: MortalidadeEstado[];
  ranking: MortalidadeMunicipio[];
  mapa: MortalidadeMunicipio[];
};

/**
 * Painel sem dados: a página o usa quando a consulta falha, para os cards
 * mostrarem o erro com "Tentar de novo".
 *
 * @example emptyMortalidadePanel(filters).resumo // null
 */
export const emptyMortalidadePanel = (
  filters: TerritorialFilters,
): MortalidadePanelData => ({
  filters,
  ufs: [],
  municipios: [],
  resumo: null,
  serie: [],
  estados: [],
  ranking: [],
  mapa: [],
});

// IMPORTANT: a view tem uma linha "Brasil" (`cd_mun = 0`, marcas de área
// nulas) em todos os anos; somá-la junta o país aos municípios (INC-1 em
// chatbot/docs/inconsistencias-do-banco.md). As marcas nulas já a tiram do
// `= 'Sim'`, mas o filtro explícito não depende disso.
// WARNING: a marca da área de atuação aqui é `ass_21`; nas outras views é
// `aas_21`. `nm_mun` vem sem a UF, então ela é anexada como nas outras views.
// LEGACY: município sem registro vem com `nascidos = 0` (sem taxa), sem
// distinguir de "não houve nascimento" (mesmo documento).
const MORTALIDADE_VIEW = `(SELECT cd_mun::text AS cd_mun, sigla_uf,
    uf AS estado_uf, nm_mun || ' (' || sigla_uf || ')' AS municipio_uf,
    ne AS nordeste, semi_21 AS semiarido, caat_24 AS caatinga, ass_21 AS sudene,
    ano, nascidos, obitos_infantis
  FROM sau_mortalidade.vw_mortalidade WHERE cd_mun <> 0) mortalidade`;

const RANKING_LIMIT = 5;

const whereFor = (
  filters: TerritorialFilters,
  scope: { byYear: boolean; byMunicipality: boolean },
) => buildTerritorialWhere(filters, scope);

type ContagemRow = { nascidos: NumericCell; obitos: NumericCell };

const loadResumo = async (query: SqlQuery, filters: TerritorialFilters) => {
  const where = whereFor(filters, { byYear: true, byMunicipality: true });
  const [row] = await query<ContagemRow>(
    `SELECT SUM(nascidos) AS nascidos, SUM(obitos_infantis) AS obitos
     FROM ${MORTALIDADE_VIEW} WHERE ${where.sql}`,
    where.params,
  );
  const nascidos = toNumber(row?.nascidos ?? null);
  if (nascidos <= 0) return null;

  const obitos = toNumber(row?.obitos ?? null);

  return { nascidos, obitos, taxa: taxaMortalidadeInfantil(obitos, nascidos) };
};

// A taxa de cada ano vem das somas do recorte, não da média das taxas
// municipais (13,11 no Nordeste em 2025, como no Figma). Ignora o Ano.
const loadSerie = async (query: SqlQuery, filters: TerritorialFilters) => {
  const where = whereFor(filters, { byYear: false, byMunicipality: true });
  const rows = await query<ContagemRow & { ano: number }>(
    `SELECT ano, SUM(nascidos) AS nascidos, SUM(obitos_infantis) AS obitos
     FROM ${MORTALIDADE_VIEW} WHERE ${where.sql} GROUP BY ano ORDER BY ano`,
    where.params,
  );

  return rows.map((row) => {
    const nascidos = toNumber(row.nascidos);
    const obitos = toNumber(row.obitos);

    return {
      ano: Number(row.ano),
      nascidos,
      obitos,
      taxa: taxaMortalidadeInfantil(obitos, nascidos),
    };
  });
};

// Do maior para o menor número de óbitos, como no Figma (BA, PE, MA...).
const loadEstados = async (query: SqlQuery, filters: TerritorialFilters) => {
  const where = whereFor(filters, { byYear: true, byMunicipality: false });
  const rows = await query<{ sigla_uf: string; obitos: NumericCell }>(
    `SELECT sigla_uf, SUM(obitos_infantis) AS obitos
     FROM ${MORTALIDADE_VIEW} WHERE ${where.sql}
     GROUP BY sigla_uf ORDER BY obitos DESC, sigla_uf`,
    where.params,
  );

  return rows.map((row) => ({
    uf: row.sigla_uf.trim(),
    obitos: toNumber(row.obitos),
  }));
};

type MunicipioRow = ContagemRow & {
  cd_mun: string;
  sigla_uf: string;
  municipio_uf: string;
};

const toMunicipio = (row: MunicipioRow): MortalidadeMunicipio => {
  const nascidos = toNumber(row.nascidos);
  const obitos = toNumber(row.obitos);

  return {
    cdMun: row.cd_mun.trim(),
    uf: row.sigla_uf.trim(),
    nome: row.municipio_uf,
    nascidos,
    obitos,
    taxa: taxaMortalidadeInfantil(obitos, nascidos),
  };
};

const MUNICIPIO_COLUMNS = `cd_mun, sigla_uf, municipio_uf,
  nascidos, obitos_infantis AS obitos`;

// INTENTIONAL: empate na taxa sai em ordem alfabética (Parari antes de São
// Félix do Piauí, ambos 111,11 em 2025, como no Figma) para a ordem não
// depender do plano do Postgres. Sem nascidos vivos não há taxa para ranquear.
const loadRanking = async (query: SqlQuery, filters: TerritorialFilters) => {
  const where = whereFor(filters, { byYear: true, byMunicipality: false });
  const rows = await query<MunicipioRow>(
    `SELECT ${MUNICIPIO_COLUMNS} FROM ${MORTALIDADE_VIEW}
     WHERE ${where.sql} AND nascidos > 0
     ORDER BY obitos_infantis::numeric / nascidos DESC, municipio_uf
     LIMIT ${RANKING_LIMIT}`,
    where.params,
  );

  return rows.map(toMunicipio);
};

// Como no PIB, o mapa mostra todos os municípios da área e por isso ignora
// Estado e Município do filtro.
const loadMapa = async (query: SqlQuery, filters: TerritorialFilters) => {
  const where = whereFor(
    { ano: filters.ano, area: filters.area },
    { byYear: true, byMunicipality: false },
  );
  const rows = await query<MunicipioRow>(
    `SELECT ${MUNICIPIO_COLUMNS} FROM ${MORTALIDADE_VIEW}
     WHERE ${where.sql} ORDER BY municipio_uf`,
    where.params,
  );

  return rows.map(toMunicipio);
};

/**
 * Dados do painel de mortalidade infantil para os filtros da URL: opções de
 * Estado e Município, os três números de destaque, a série da taxa, os óbitos
 * por estado, os municípios com maior taxa e a taxa de cada município.
 *
 * @example await loadMortalidadePanel(queryDataDb, { ano: 2025, area: "nordeste" })
 */
export const loadMortalidadePanel = async (
  query: SqlQuery,
  requested: TerritorialFilters,
): Promise<MortalidadePanelData> => {
  const selection = await resolveTerritorialSelection(
    query,
    MORTALIDADE_VIEW,
    requested,
  );
  const { filters } = selection;
  const [resumo, serie, estados, ranking, mapa] = await Promise.all([
    loadResumo(query, filters),
    loadSerie(query, filters),
    loadEstados(query, filters),
    loadRanking(query, filters),
    loadMapa(query, filters),
  ]);

  return { ...selection, resumo, serie, estados, ranking, mapa };
};

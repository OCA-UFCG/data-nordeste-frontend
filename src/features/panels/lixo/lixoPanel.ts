import {
  LIXO_DESTINO_SUMS,
  LIXO_DESTINOS,
  LIXO_MUNICIPIOS,
  LIXO_ROWS,
  type LixoDestinoKey,
} from "@/features/panels/lixo/lixoRows";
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

// Domicílios de cada destino do lixo.
export type LixoDestinos = Record<LixoDestinoKey, number>;

// `total`: domicílios particulares permanentes ocupados do recorte.
export type LixoContagem = { total: number; destinos: LixoDestinos };

// `percentual`: domicílios com coleta ÷ total, em % com uma casa.
export type LixoSeriePonto = {
  ano: number;
  total: number;
  coleta: number;
  percentual: number | null;
};

// `name` já leva a UF ("Fortaleza (CE)"), como a lista do Figma.
export type LixoMunicipio = LixoContagem & { code: string; name: string };

export type LixoMapaMunicipio = {
  code: string;
  name: string;
  uf: string;
  percentual: number;
};

export type LixoEstado = { sigla: string; nome: string; percentual: number };

export type LixoPanelData = TerritorialSelection & {
  totais: LixoContagem;
  serie: LixoSeriePonto[];
  porMunicipio: LixoMunicipio[];
  mapa: LixoMapaMunicipio[];
  estados: LixoEstado[];
};

/**
 * Percentual de domicílios, com `casas` decimais. Somas de vários municípios
 * dividem as somas (o percentual agregado), nunca a média dos percentuais.
 * Sem domicílios, não há percentual.
 *
 * @example percentualDomicilios(14_023_339, 18_794_816) // 74.6
 */
export const percentualDomicilios = (
  parte: number,
  total: number,
  casas = 1,
): number | null => {
  if (total <= 0) return null;
  const fator = 10 ** casas;

  return Math.round((100 * fator * parte) / total) / fator;
};

/**
 * Domicílios "com coleta": lixo coletado no domicílio ou depositado em caçamba
 * de serviço de limpeza, o indicador da série e do mapa (o "P_F_Coletado" do
 * Power BI).
 *
 * @example domiciliosComColeta({ coletado: 10, cacamba: 2, queimado: 5, enterrado: 0, jogado: 1, outro: 0 }) // 12
 */
export const domiciliosComColeta = (destinos: LixoDestinos): number =>
  LIXO_DESTINOS.filter(({ coleta }) => coleta).reduce(
    (sum, { key }) => sum + destinos[key],
    0,
  );

type DestinoCells = Record<LixoDestinoKey, NumericCell>;
type ContagemRow = DestinoCells & { total: NumericCell };

/**
 * Converte a linha do banco (números como texto, `SUM` nulo sem linhas) em
 * contagens.
 *
 * @example toLixoContagem({ total: "12", coletado: "10", cacamba: "2", queimado: null, enterrado: null, jogado: null, outro: null }).destinos.coletado // 10
 */
export const toLixoContagem = (row?: ContagemRow): LixoContagem => ({
  total: toNumber(row?.total ?? null),
  destinos: Object.fromEntries(
    LIXO_DESTINOS.map(({ key }) => [key, toNumber(row?.[key] ?? null)]),
  ) as LixoDestinos,
});

const percentualComColeta = ({ total, destinos }: LixoContagem) =>
  percentualDomicilios(domiciliosComColeta(destinos), total);

const whereRecorte = (filters: TerritorialFilters) =>
  buildTerritorialWhere(filters, { byYear: true, byMunicipality: true });

const loadTotais = async (query: SqlQuery, filters: TerritorialFilters) => {
  const where = whereRecorte(filters);
  const [row] = await query<ContagemRow>(
    `SELECT SUM(total) AS total, ${LIXO_DESTINO_SUMS}
     FROM ${LIXO_ROWS} WHERE ${where.sql}`,
    where.params,
  );

  return toLixoContagem(row);
};

// A série é dos dois censos, qualquer que seja o Ano do filtro.
const loadSerie = async (
  query: SqlQuery,
  filters: TerritorialFilters,
): Promise<LixoSeriePonto[]> => {
  const where = buildTerritorialWhere(filters, {
    byYear: false,
    byMunicipality: true,
  });
  const rows = await query<ContagemRow & { ano: NumericCell }>(
    `SELECT ano, SUM(total) AS total, ${LIXO_DESTINO_SUMS}
     FROM ${LIXO_ROWS} WHERE ${where.sql} GROUP BY ano ORDER BY ano`,
    where.params,
  );

  return rows.map((row) => {
    const contagem = toLixoContagem(row);

    return {
      ano: toNumber(row.ano),
      total: contagem.total,
      coleta: domiciliosComColeta(contagem.destinos),
      percentual: percentualComColeta(contagem),
    };
  });
};

type MunicipioRow = ContagemRow & {
  cd_mun: string;
  nm_mun: string;
  sigla_uf: string;
};

// Cada município do recorte, do que tem mais domicílios para o que tem menos.
const loadPorMunicipio = async (
  query: SqlQuery,
  filters: TerritorialFilters,
): Promise<LixoMunicipio[]> => {
  const where = whereRecorte(filters);
  const rows = await query<MunicipioRow>(
    `SELECT cd_mun, nm_mun, sigla_uf, total,
       ${LIXO_DESTINOS.map(({ key }) => key).join(", ")}
     FROM ${LIXO_ROWS} WHERE ${where.sql} AND total > 0
     ORDER BY total DESC, nm_mun`,
    where.params,
  );

  return rows.map((row) => ({
    code: row.cd_mun,
    name: `${row.nm_mun} (${row.sigla_uf})`,
    ...toLixoContagem(row),
  }));
};

// PERF: o mapa recebe todos os municípios do censo, sem recorte: os valores
// só mudam com o ano, e a malha não é refeita a cada filtro.
const loadMapa = async (
  query: SqlQuery,
  ano: number,
): Promise<LixoMapaMunicipio[]> => {
  const rows = await query<MunicipioRow>(
    `SELECT cd_mun, nm_mun, sigla_uf, total, coletado, cacamba
     FROM ${LIXO_ROWS} WHERE ano = $1 AND total > 0`,
    [ano],
  );

  return rows.map((row) => ({
    code: row.cd_mun,
    name: row.nm_mun,
    uf: row.sigla_uf,
    percentual: percentualComColeta(toLixoContagem(row)) ?? 0,
  }));
};

// Percentual com coleta de cada estado da área: o hover do mapa no nível de
// estado e o "Veja análise". O município não recorta: compara estados.
const loadEstados = async (
  query: SqlQuery,
  filters: TerritorialFilters,
): Promise<LixoEstado[]> => {
  const where = buildTerritorialWhere(filters, {
    byYear: true,
    byMunicipality: false,
  });
  const rows = await query<
    ContagemRow & { sigla_uf: string; estado_uf: string }
  >(
    `SELECT sigla_uf, estado_uf, SUM(total) AS total, ${LIXO_DESTINO_SUMS}
     FROM ${LIXO_ROWS} WHERE ${where.sql}
     GROUP BY sigla_uf, estado_uf HAVING SUM(total) > 0
     ORDER BY estado_uf`,
    where.params,
  );

  return rows.map((row) => ({
    sigla: row.sigla_uf,
    nome: row.estado_uf,
    percentual: percentualComColeta(toLixoContagem(row)) ?? 0,
  }));
};

/**
 * Painel de destino do lixo: domicílios por destino no recorte, a série dos
 * censos, cada município do recorte, o mapa (todos os municípios do censo) e
 * os estados.
 *
 * @example await loadLixoPanel(queryDataDb, { ano: 2022, area: "nordeste" }) // { totais: { total: 18_794_816, destinos: { coletado: 14_023_339, ... } }, ... }
 */
export const loadLixoPanel = async (
  query: SqlQuery,
  requested: TerritorialFilters,
): Promise<LixoPanelData> => {
  const selection = await resolveTerritorialSelection(
    query,
    LIXO_MUNICIPIOS,
    requested,
  );
  const { filters } = selection;
  const [totais, serie, porMunicipio, mapa, estados] = await Promise.all([
    loadTotais(query, filters),
    loadSerie(query, filters),
    loadPorMunicipio(query, filters),
    loadMapa(query, filters.ano),
    loadEstados(query, filters),
  ]);

  return { ...selection, totais, serie, porMunicipio, mapa, estados };
};

/**
 * Painel sem dados: a página o usa quando a consulta falha, para os cards
 * mostrarem o erro com "Tentar de novo".
 *
 * @example emptyLixoPanel(filters).porMunicipio // []
 */
export const emptyLixoPanel = (filters: TerritorialFilters): LixoPanelData => ({
  filters,
  ufs: [],
  municipios: [],
  totais: toLixoContagem(),
  serie: [],
  porMunicipio: [],
  mapa: [],
  estados: [],
});

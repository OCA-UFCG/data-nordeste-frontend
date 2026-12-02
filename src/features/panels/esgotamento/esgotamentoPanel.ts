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

// Os três censos da view (conferido no gamma em 01/12/2026).
export const ESGOTAMENTO_YEAR_RANGE: YearRange = {
  first: 2000,
  last: 2022,
  available: [2022, 2010, 2000],
};

export type EsgotamentoCategoria =
  | "rede"
  | "septica"
  | "rudimentar"
  | "vala"
  | "rio"
  | "outra"
  | "semBanheiro";

// Ordem e nomes da legenda do Figma. As sete colunas somam o `total` em todas
// as linhas da view.
// DO NOT CHANGE: `column` vira literal no SQL; nunca use texto da URL.
export const ESGOTAMENTO_CATEGORIAS: readonly {
  key: EsgotamentoCategoria;
  column: string;
  label: string;
}[] = [
  {
    key: "rede",
    column: "rede_geral_ou_pluvial",
    label: "Rede geral ou pluvial",
  },
  {
    key: "septica",
    column: "fossa_septica_ou_fossa_filtro",
    label: "Fossa séptica ou fossa filtro",
  },
  {
    key: "rudimentar",
    column: "fossa_rudimentar_ou_buraco",
    label: "Fossa rudimentar ou buraco",
  },
  { key: "vala", column: "vala", label: "Vala" },
  {
    key: "rio",
    column: "rio_lago_corrego_ou_mar",
    label: "Rio, lago, córrego ou mar",
  },
  { key: "outra", column: "outra_forma", label: "Outra forma" },
  {
    key: "semBanheiro",
    column: "nao_tinham_banheiro_e_ou_sanitario",
    label: "Não tinham banheiro e/ou sanitário",
  },
];

// Contagens de domicílios do recorte e ano; os percentuais saem de `sharePct`.
export type EsgotamentoResumo = Record<EsgotamentoCategoria | "total", number>;

export type EsgotamentoAno = { ano: number; redePct: number };

export type EsgotamentoMunicipio = {
  cdMun: string;
  uf: string;
  nome: string;
  redePct: number;
};

export type EsgotamentoEstado = { uf: string; redePct: number };

export type EsgotamentoRankingItem = { nome: string; semBanheiroPct: number };

// `resumo` é null quando o recorte não tem domicílio no ano. `serie` ignora o
// Ano; `mapa` e `estados` ignoram Estado e Município (todos os municípios da
// área, como no PIB); `ranking` ignora só o Município.
export type EsgotamentoPanelData = TerritorialSelection & {
  resumo: EsgotamentoResumo | null;
  serie: EsgotamentoAno[];
  mapa: EsgotamentoMunicipio[];
  estados: EsgotamentoEstado[];
  ranking: EsgotamentoRankingItem[];
};

// Os 13 municípios do Figma ("Percentual de domicílios sem banheiro…").
export const ESGOTAMENTO_RANKING_SIZE = 13;

/**
 * Percentual de `part` em `total`, de 0 a 100. A regra do painel: soma da
 * categoria ÷ soma do total do recorte, nunca média de percentuais.
 *
 * @example sharePct(7553855, 18794816) // 40.19…
 */
export const sharePct = (part: number, total: number): number =>
  total > 0 ? (part / total) * 100 : 0;

/**
 * Painel sem dados: a página o usa quando a consulta falha, para os cards
 * mostrarem o erro com "Tentar de novo".
 *
 * @example emptyEsgotamentoPanel(filters).resumo // null
 */
export const emptyEsgotamentoPanel = (
  filters: TerritorialFilters,
): EsgotamentoPanelData => ({
  filters,
  ufs: [],
  municipios: [],
  resumo: null,
  serie: [],
  mapa: [],
  estados: [],
  ranking: [],
});

// Uma linha por município e censo, com as colunas que `buildTerritorialWhere`
// e `resolveTerritorialSelection` esperam. Aqui a Caatinga é `caat_24` (a
// Saúde usa `caat_25`) e `nm_mun` vem sem a UF.
const ESGOTAMENTO_VIEW = `(SELECT TRIM(cd_mun::text) AS cd_mun, sigla_uf,
    uf AS estado_uf, nm_mun || ' (' || sigla_uf || ')' AS municipio_uf,
    ne AS nordeste, semi_21 AS semiarido, caat_24 AS caatinga, aas_21 AS sudene,
    ano, total, ${ESGOTAMENTO_CATEGORIAS.map(({ column }) => column).join(", ")}
  FROM infra_esgotamento_sanitario.esgotamento_sanitario_geral) esgotamento`;

const whereFor = (filters: TerritorialFilters, byMunicipality = true) =>
  buildTerritorialWhere(filters, { byYear: true, byMunicipality });

// Só Área e Ano: o mapa e o hover por estado mostram a área inteira.
const areaYear = ({ ano, area }: TerritorialFilters) => ({ ano, area });

const CATEGORY_SUMS = ESGOTAMENTO_CATEGORIAS.map(
  ({ column }) => `SUM(${column}) AS ${column}`,
).join(", ");

const loadResumo = async (query: SqlQuery, filters: TerritorialFilters) => {
  const where = whereFor(filters);
  const [row] = await query<Record<string, NumericCell>>(
    `SELECT SUM(total) AS total, ${CATEGORY_SUMS}
     FROM ${ESGOTAMENTO_VIEW} WHERE ${where.sql}`,
    where.params,
  );

  if (!row || toNumber(row.total) <= 0) return null;

  return ESGOTAMENTO_CATEGORIAS.reduce(
    (resumo, { key, column }) => ({ ...resumo, [key]: toNumber(row[column]) }),
    { total: toNumber(row.total) } as EsgotamentoResumo,
  );
};

type RedeRow = { rede: NumericCell; total: NumericCell };

const redePct = (row: RedeRow) =>
  sharePct(toNumber(row.rede), toNumber(row.total));

// A série mostra os três censos, qualquer que seja o Ano do filtro.
const loadSerie = async (query: SqlQuery, filters: TerritorialFilters) => {
  const where = buildTerritorialWhere(filters, {
    byYear: false,
    byMunicipality: true,
  });
  const rows = await query<RedeRow & { ano: number }>(
    `SELECT ano, SUM(rede_geral_ou_pluvial) AS rede, SUM(total) AS total
     FROM ${ESGOTAMENTO_VIEW} WHERE ${where.sql} GROUP BY ano ORDER BY ano`,
    where.params,
  );

  return rows.map((row) => ({ ano: Number(row.ano), redePct: redePct(row) }));
};

type MunicipioRow = RedeRow & {
  cd_mun: string;
  sigla_uf: string;
  municipio_uf: string;
};

// Uma linha por município e ano na view (1.794 em 2022): sem GROUP BY.
const loadMapa = async (query: SqlQuery, filters: TerritorialFilters) => {
  const where = whereFor(areaYear(filters), false);
  const rows = await query<MunicipioRow>(
    `SELECT cd_mun, sigla_uf, municipio_uf, rede_geral_ou_pluvial AS rede, total
     FROM ${ESGOTAMENTO_VIEW} WHERE ${where.sql} ORDER BY municipio_uf`,
    where.params,
  );

  return rows.map((row) => ({
    cdMun: row.cd_mun.trim(),
    uf: row.sigla_uf.trim(),
    nome: row.municipio_uf,
    redePct: redePct(row),
  }));
};

// Percentual de cada UF só com os municípios da área (hover por estado do
// mapa): percentuais de municípios não se somam.
const loadEstados = async (query: SqlQuery, filters: TerritorialFilters) => {
  const where = whereFor(areaYear(filters), false);
  const rows = await query<RedeRow & { sigla_uf: string }>(
    `SELECT sigla_uf, SUM(rede_geral_ou_pluvial) AS rede, SUM(total) AS total
     FROM ${ESGOTAMENTO_VIEW} WHERE ${where.sql}
     GROUP BY sigla_uf HAVING SUM(total) > 0`,
    where.params,
  );

  return rows.map((row) => ({
    uf: row.sigla_uf.trim(),
    redePct: redePct(row),
  }));
};

// Maior % sem banheiro primeiro; empate pelo nome. Segue Área, Estado e Ano.
const loadRanking = async (query: SqlQuery, filters: TerritorialFilters) => {
  const where = whereFor(filters, false);
  const rows = await query<{
    municipio_uf: string;
    sem: NumericCell;
    total: NumericCell;
  }>(
    `SELECT municipio_uf, nao_tinham_banheiro_e_ou_sanitario AS sem, total
     FROM ${ESGOTAMENTO_VIEW} WHERE ${where.sql} AND total > 0
     ORDER BY nao_tinham_banheiro_e_ou_sanitario::numeric / total DESC,
       municipio_uf
     LIMIT ${ESGOTAMENTO_RANKING_SIZE}`,
    where.params,
  );

  return rows.map((row) => ({
    nome: row.municipio_uf,
    semBanheiroPct: sharePct(toNumber(row.sem), toNumber(row.total)),
  }));
};

/**
 * Dados do painel de esgotamento sanitário para os filtros da URL: opções de
 * Estado e Município, as contagens por tipo, a série da rede geral, o mapa,
 * os estados e o ranking dos municípios sem banheiro.
 *
 * @example await loadEsgotamentoPanel(queryDataDb, { ano: 2022, area: "nordeste" })
 */
export const loadEsgotamentoPanel = async (
  query: SqlQuery,
  requested: TerritorialFilters,
): Promise<EsgotamentoPanelData> => {
  const selection = await resolveTerritorialSelection(
    query,
    ESGOTAMENTO_VIEW,
    requested,
  );
  const { filters } = selection;
  const [resumo, serie, mapa, estados, ranking] = await Promise.all([
    loadResumo(query, filters),
    loadSerie(query, filters),
    loadMapa(query, filters),
    loadEstados(query, filters),
    loadRanking(query, filters),
  ]);

  return { ...selection, resumo, serie, mapa, estados, ranking };
};

import {
  CONSERVACAO_ALL_YEARS,
  type ConservacaoFilters,
} from "@/features/panels/conservacao/conservacaoFilters";
import {
  buildConservacaoWhere,
  CONSERVACAO_PLACES_VIEW,
  CONSERVACAO_VIEW,
  ucsCte,
} from "@/features/panels/conservacao/conservacaoSql";
import {
  resolveTerritorialSelection,
  type TerritorialSelection,
} from "@/features/panels/territorialOptions";
import {
  toNumber,
  type NumericCell,
  type SqlQuery,
} from "@/features/panels/territorialSql";

export type ConservacaoBar = { label: string; areaHa: number };

export type ConservacaoPlano = { sim: number; nao: number; semInfo: number };

export type ConservacaoResumo = { total: number; areaHa: number };

export type ConservacaoAcumulado = { ano: number; areaHa: number };

// Número de UCs distintas de cada grupo de manejo, para o "Veja análise".
export type ConservacaoManejo = { integral: number; sustentavel: number };

// `resumo` é null quando o recorte não tem UC. O acumulado ignora o Ano (a
// série já é "até cada ano"); o resto segue todos os filtros.
// WARNING: `area_ha` é a área inteira da UC. Com Estado ou Município, a UC
// que atravessa a divisa entra com a área toda; a base não tem a área por
// município.
export type ConservacaoPanelData = Omit<TerritorialSelection, "filters"> & {
  filters: ConservacaoFilters;

  // Anos com UC criada na Área, do mais recente ao mais antigo: as opções do
  // Ano, como o slider do Power BI e os pontos do acumulado do Figma.
  anos: number[];
  resumo: ConservacaoResumo | null;
  acumulado: ConservacaoAcumulado[];
  maiores: ConservacaoBar[];
  plano: ConservacaoPlano;
  integral: ConservacaoBar[];
  sustentavel: ConservacaoBar[];
  manejo: ConservacaoManejo;

  // Nomes das UCs em ordem alfabética, só com um município escolhido (até 27
  // UCs); em recortes maiores fica vazio, e o "Veja análise" dá só o número.
  nomes: string[];
};

// As 15 do Figma ("Área por Unidades de Conservação").
export const CONSERVACAO_MAIORES_SIZE = 15;

// DO NOT CHANGE: valores de `grupo_manejo` na view (conferido em 02/12/2026).
const INTEGRAL = "Proteção Integral";
const SUSTENTAVEL = "Uso Sustentável";

/**
 * Painel sem dados: a página o usa quando a consulta falha, para os cards
 * mostrarem o erro com "Tentar de novo".
 *
 * @example emptyConservacaoPanel({ ano: 0, area: "nordeste" }).resumo // null
 */
export const emptyConservacaoPanel = (
  filters: ConservacaoFilters,
): ConservacaoPanelData => ({
  filters,
  ufs: [],
  municipios: [],
  anos: [],
  resumo: null,
  acumulado: [],
  maiores: [],
  plano: { sim: 0, nao: 0, semInfo: 0 },
  integral: [],
  sustentavel: [],
  manejo: { integral: 0, sustentavel: 0 },
  nomes: [],
});

type Where = ReturnType<typeof buildConservacaoWhere>;

const runOnUcs = <Row>(
  query: SqlQuery,
  where: Where,
  tag: string,
  select: string,
) =>
  query<Row>(
    `/* conservacao:${tag} */ ${ucsCte(where)} ${select}`,
    where.params,
  );

const loadResumo = async (query: SqlQuery, where: Where) => {
  const [row] = await runOnUcs<{ total: NumericCell; area_ha: NumericCell }>(
    query,
    where,
    "resumo",
    "SELECT COUNT(*) AS total, SUM(area_ha) AS area_ha FROM ucs",
  );

  if (!row || toNumber(row.total) <= 0) return null;

  return { total: toNumber(row.total), areaHa: toNumber(row.area_ha) };
};

/**
 * Soma corrida da área por ano de criação: um ponto só nos anos em que alguma
 * UC foi criada, como no Power BI e no Figma (o eixo de tempo do gráfico
 * mostra os vãos entre eles).
 *
 * @example accumulateByYear([{ ano: 1946, areaHa: 7 }, { ano: 1948, areaHa: 3 }]) // 1946: 7, 1948: 10
 */
export const accumulateByYear = (
  created: readonly ConservacaoAcumulado[],
): ConservacaoAcumulado[] => {
  let total = 0;

  return created.map(({ ano, areaHa }) => {
    total += areaHa;

    return { ano, areaHa: total };
  });
};

const loadAcumulado = async (query: SqlQuery, where: Where) => {
  const rows = await runOnUcs<{ ano_uc: string; area_ha: NumericCell }>(
    query,
    where,
    "acumulado",
    "SELECT ano_uc, SUM(area_ha) AS area_ha FROM ucs GROUP BY ano_uc ORDER BY ano_uc",
  );

  return accumulateByYear(
    rows.map((row) => ({
      ano: Number(row.ano_uc),
      areaHa: toNumber(row.area_ha),
    })),
  );
};

// IMPORTANT: 18 UCs não têm area_ha no CNUC (14/12/2026). No Postgres, DESC
// põe os nulos primeiro e eles enchiam o top de zeros (Doc de revisão, seção
// 20); num recorte pequeno, virariam barra de 0 ha. Ficam fora do ranking.
const loadMaiores = async (query: SqlQuery, where: Where) => {
  const rows = await runOnUcs<{ nm_uc: string; area_ha: NumericCell }>(
    query,
    where,
    "maiores",
    `SELECT nm_uc, area_ha FROM ucs WHERE area_ha IS NOT NULL
     ORDER BY area_ha DESC, nm_uc
     LIMIT ${CONSERVACAO_MAIORES_SIZE}`,
  );

  return rows.map((row) => ({
    label: row.nm_uc,
    areaHa: toNumber(row.area_ha),
  }));
};

type PlanoRow = Record<"sim" | "nao" | "sem_info", NumericCell>;

const loadPlano = async (query: SqlQuery, where: Where) => {
  const [row] = await runOnUcs<PlanoRow>(
    query,
    where,
    "plano",
    `SELECT COUNT(*) FILTER (WHERE plano_manejo = 'Sim') AS sim,
       COUNT(*) FILTER (WHERE plano_manejo = 'Não') AS nao,
       COUNT(*) FILTER (WHERE plano_manejo = 'Sem informação') AS sem_info
     FROM ucs`,
  );

  return {
    sim: toNumber(row?.sim ?? 0),
    nao: toNumber(row?.nao ?? 0),
    semInfo: toNumber(row?.sem_info ?? 0),
  };
};

type GrupoRow = {
  grupo_manejo: string;
  cat_manejo: string;
  area_ha: NumericCell;
};

// Uma consulta para os dois grupos; a ordem (maior área primeiro) vem do SQL.
const loadGrupos = async (query: SqlQuery, where: Where) => {
  const rows = await runOnUcs<GrupoRow>(
    query,
    where,
    "grupos",
    `SELECT grupo_manejo, cat_manejo, SUM(area_ha) AS area_ha FROM ucs
     GROUP BY grupo_manejo, cat_manejo ORDER BY SUM(area_ha) DESC, cat_manejo`,
  );
  const barsOf = (grupo: string) =>
    rows
      .filter((row) => row.grupo_manejo === grupo)
      .map((row) => ({ label: row.cat_manejo, areaHa: toNumber(row.area_ha) }));

  return { integral: barsOf(INTEGRAL), sustentavel: barsOf(SUSTENTAVEL) };
};

type ManejoRow = Record<"integral" | "sustentavel", NumericCell>;

const loadManejo = async (query: SqlQuery, where: Where) => {
  const [row] = await runOnUcs<ManejoRow>(
    query,
    where,
    "manejo",
    `SELECT COUNT(*) FILTER (WHERE grupo_manejo = '${INTEGRAL}') AS integral,
       COUNT(*) FILTER (WHERE grupo_manejo = '${SUSTENTAVEL}') AS sustentavel
     FROM ucs`,
  );

  return {
    integral: toNumber(row?.integral ?? 0),
    sustentavel: toNumber(row?.sustentavel ?? 0),
  };
};

// WARNING: o ORDER BY do banco gamma põe "Área…" depois de "Parque…" (a
// collation não ignora o acento; visto em 06/12/2026). A ordem alfabética
// sai daqui, em português.
const NOMES_ORDER = new Intl.Collator("pt-BR");

// INTENTIONAL: o modelo do time de dados (06/12/2026) lista os nomes das UCs,
// mas o Nordeste tem mais de 800. A lista só sai com um município escolhido
// (decisão de 06/12/2026); sem isso, a consulta nem roda.
const loadNomes = async (
  query: SqlQuery,
  where: Where,
  filters: ConservacaoFilters,
): Promise<string[]> => {
  if (filters.mun?.length !== 1) return [];
  const rows = await runOnUcs<{ nm_uc: string }>(
    query,
    where,
    "nomes",
    "SELECT nm_uc FROM ucs",
  );

  return rows.map((row) => row.nm_uc).sort(NOMES_ORDER.compare);
};

// Só a Área: a lista não muda ao trocar Estado, Município ou Esfera, e um
// ano escolhido não some dela.
const loadAnos = async (
  query: SqlQuery,
  area: ConservacaoFilters["area"],
): Promise<number[]> => {
  const where = buildConservacaoWhere(
    { ano: CONSERVACAO_ALL_YEARS, area },
    { byYear: false },
  );
  const rows = await query<{ ano: NumericCell }>(
    `/* conservacao:anos */ SELECT DISTINCT ano_uc::int AS ano
     FROM ${CONSERVACAO_VIEW} WHERE ${where.sql} ORDER BY ano DESC`,
    where.params,
  );

  return rows.map((row) => toNumber(row.ano));
};

// A URL pode trazer anos sem UC criada na Área; só ficam os que existem nas
// opções, e se nenhum sobra é "Todos" (como `keepKnown` faz com Estado e
// Município). `[]` pedido de propósito (`?ano=nenhum`) continua `[]`.
const keepCreationYears = (
  requested: readonly number[] | undefined,
  known: readonly number[],
): number[] | undefined => {
  if (requested?.length === 0) return [];
  const kept = requested?.filter((ano) => known.includes(ano));

  return kept?.length ? kept : undefined;
};

/**
 * Dados da Visão geral do painel de Unidades de Conservação para os filtros
 * da URL: opções de Estado e Município, números de destaque, acumulado,
 * maiores UCs, plano de manejo, área por categoria de cada grupo e, para o
 * "Veja análise", o número de UCs por grupo e os nomes (um município só).
 *
 * @example await loadConservacaoPanel(queryDataDb, { ano: 0, area: "nordeste" })
 */
export const loadConservacaoPanel = async (
  query: SqlQuery,
  requested: ConservacaoFilters,
): Promise<ConservacaoPanelData> => {
  const { anos: requestedAnos, esfera, ...places } = requested;
  const [selection, anos] = await Promise.all([
    resolveTerritorialSelection(query, CONSERVACAO_PLACES_VIEW, {
      ...places,
      ano: CONSERVACAO_ALL_YEARS,
    }),
    loadAnos(query, places.area),
  ]);
  const kept = keepCreationYears(requestedAnos, anos);
  const filters: ConservacaoFilters = {
    ...selection.filters,
    ...(kept ? { anos: kept } : {}),
    ...(esfera ? { esfera } : {}),
  };
  const where = buildConservacaoWhere(filters, { byYear: true });
  const [resumo, acumulado, maiores, plano, grupos, manejo, nomes] =
    await Promise.all([
      loadResumo(query, where),
      loadAcumulado(query, buildConservacaoWhere(filters, { byYear: false })),
      loadMaiores(query, where),
      loadPlano(query, where),
      loadGrupos(query, where),
      loadManejo(query, where),
      loadNomes(query, where, filters),
    ]);

  return {
    ...selection,
    filters,
    anos,
    resumo,
    acumulado,
    maiores,
    plano,
    ...grupos,
    manejo,
    nomes,
  };
};

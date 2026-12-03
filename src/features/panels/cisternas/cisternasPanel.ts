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
  type SqlWhere,
} from "@/features/panels/territorialSql";

// Os anos da view de cisternas (conferido no banco, gamma, 01/12/2026): 2010 e
// 2020 a 2026. Ordem do mais recente ao mais antigo, como nas outras listas.
export const CISTERNAS_YEAR_RANGE: YearRange = {
  first: 2010,
  last: 2026,
  available: [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2010],
};

// Quantos municípios entram no ranking "Mais cisternas".
export const CISTERNAS_TOP_MUNICIPIOS = 8;

export type CisternasUsos = {
  abastecimento: number;
  producao: number;
  escolares: number;
};

export type CisternasResumo = CisternasUsos & { total: number };

// O resumo do recorte separa a 1ª água por quem implementou (MDS ou parceiros),
// como pede o texto do "Veja análise". Só o resumo tem esse detalhe: cards,
// mapa e ranking usam a 1ª água inteira.
export type CisternasResumoRecorte = CisternasResumo & {
  abastecimentoMds: number;
  abastecimentoOutros: number;
};

export type CisternasAno = { ano: number; total: number };

export type CisternasMunicipio = CisternasResumo & {
  cdMun: string;
  uf: string;
  nome: string;
};

// `resumo` é null quando o recorte não tem cisterna (total 0). `serie` segue
// Estado e Município do filtro, mas não o Ano: vai do primeiro ano até o
// escolhido. `mapa` ignora Estado e Município, como no PIB, para a legenda
// não mudar a cada filtro. `porMunicipio` segue todo o filtro.
// `mesReferencia`: último mês carregado no Ano (12 no ano fechado; 4 em 2026,
// carga até abril no gamma em 01/12/2026), ou null sem referência.
export type CisternasPanelData = TerritorialSelection & {
  resumo: CisternasResumoRecorte | null;
  serie: CisternasAno[];
  mapa: CisternasMunicipio[];
  porMunicipio: CisternasMunicipio[];
  mesReferencia: number | null;
};

/**
 * Painel sem dados: a página o usa quando a consulta falha, para os cards
 * mostrarem o erro com "Tentar de novo".
 *
 * @example emptyCisternasPanel(filters).resumo // null
 */
export const emptyCisternasPanel = (
  filters: TerritorialFilters,
): CisternasPanelData => ({
  filters,
  ufs: [],
  municipios: [],
  resumo: null,
  serie: [],
  mapa: [],
  porMunicipio: [],
  mesReferencia: null,
});

// Uma linha por município e ano, com as áreas já prontas (ne, semi_21, caat_24,
// aas_21), como nas outras views de painel. Conferido no banco (gamma) em
// 01/12/2026: sem JOIN, a consulta não toca a view do PIB.
const CISTERNAS_VIEW = `(SELECT cd_mun::text AS cd_mun, sigla_uf,
    uf AS estado_uf, nm_mun || ' (' || sigla_uf || ')' AS municipio_uf,
    ne AS nordeste, semi_21 AS semiarido, caat_24 AS caatinga,
    aas_21 AS sudene, ano, i_agua_total, i_agua_mds, i_agua_outros, ii_agua,
    escolares, tot_cisternas
  FROM hidr_cisternas.view_cisternas_todos_anos) cisternas`;

// IMPORTANT: os valores são estoque acumulado até o ano, não entregas do ano;
// por isso a soma é por recorte de um ano só, e a série não soma os anos.
// `total` é `tot_cisternas`, igual a i_agua_total + ii_agua + escolares.
const CISTERNAS_SUMS = `SUM(i_agua_total) AS abastecimento,
  SUM(ii_agua) AS producao, SUM(escolares) AS escolares,
  SUM(tot_cisternas) AS total`;

// i_agua_mds + i_agua_outros = i_agua_total.
const RESUMO_SUMS = `${CISTERNAS_SUMS},
  SUM(i_agua_mds) AS abastecimento_mds,
  SUM(i_agua_outros) AS abastecimento_outros`;

const MUNICIPIO_COLUMNS = `cd_mun, sigla_uf, municipio_uf,
  i_agua_total AS abastecimento, ii_agua AS producao,
  escolares, tot_cisternas AS total`;

type UsosRow = Record<keyof CisternasResumo, NumericCell>;

const toUsos = (row: UsosRow): CisternasResumo => ({
  abastecimento: toNumber(row.abastecimento),
  producao: toNumber(row.producao),
  escolares: toNumber(row.escolares),
  total: toNumber(row.total),
});

// Igual ao `whereFor` da Saúde: o Ano vai no SQL, salvo na série, que mostra
// todos os anos até o escolhido.
const whereFor = (filters: TerritorialFilters, byYear = true): SqlWhere =>
  buildTerritorialWhere(filters, { byYear, byMunicipality: true });

type ResumoRow = UsosRow & {
  abastecimento_mds: NumericCell;
  abastecimento_outros: NumericCell;
};

const toResumo = (row: ResumoRow): CisternasResumoRecorte => ({
  ...toUsos(row),
  abastecimentoMds: toNumber(row.abastecimento_mds),
  abastecimentoOutros: toNumber(row.abastecimento_outros),
});

const loadResumo = async (
  query: SqlQuery,
  filters: TerritorialFilters,
): Promise<CisternasResumoRecorte | null> => {
  const where = whereFor(filters);
  const [row] = await query<ResumoRow>(
    `SELECT ${RESUMO_SUMS} FROM ${CISTERNAS_VIEW} WHERE ${where.sql}`,
    where.params,
  );

  return row && toNumber(row.total) > 0 ? toResumo(row) : null;
};

type AnoRow = { ano: NumericCell; total: NumericCell };

// Sem filtro de Ano: `ano <= $n` no lugar do `ano = $n`, para a série ir até o
// ano escolhido. Sem o `ano = ANY` de sempre, `byYear` fica false.
const loadSerie = async (
  query: SqlQuery,
  filters: TerritorialFilters,
): Promise<CisternasAno[]> => {
  const where = whereFor(filters, false);
  const params = [...where.params, filters.ano];
  const rows = await query<AnoRow>(
    `SELECT ano, SUM(tot_cisternas) AS total FROM ${CISTERNAS_VIEW}
     WHERE ${where.sql} AND ano <= $${params.length}
     GROUP BY ano ORDER BY ano`,
    params,
  );

  return rows.map((row) => ({
    ano: Number(row.ano),
    total: toNumber(row.total),
  }));
};

type MunicipioRow = UsosRow & {
  cd_mun: string;
  sigla_uf: string;
  municipio_uf: string;
};

const toMunicipio = (row: MunicipioRow): CisternasMunicipio => ({
  ...toUsos(row),
  cdMun: row.cd_mun.trim(),
  uf: row.sigla_uf.trim(),
  nome: row.municipio_uf,
});

// Como no PIB, o mapa mostra todos os municípios da área e ignora Estado e
// Município do filtro.
const loadMapa = async (
  query: SqlQuery,
  filters: TerritorialFilters,
): Promise<CisternasMunicipio[]> => {
  const where = whereFor({ ano: filters.ano, area: filters.area });
  const rows = await query<MunicipioRow>(
    `SELECT ${MUNICIPIO_COLUMNS} FROM ${CISTERNAS_VIEW}
     WHERE ${where.sql} ORDER BY municipio_uf`,
    where.params,
  );

  return rows.map(toMunicipio);
};

// Só municípios com cisterna; o LIMIT é constante, nunca vem da URL.
const loadPorMunicipio = async (
  query: SqlQuery,
  filters: TerritorialFilters,
): Promise<CisternasMunicipio[]> => {
  const where = whereFor(filters);
  const rows = await query<MunicipioRow>(
    `SELECT ${MUNICIPIO_COLUMNS} FROM ${CISTERNAS_VIEW}
     WHERE ${where.sql} AND tot_cisternas > 0
     ORDER BY total DESC, municipio_uf LIMIT ${CISTERNAS_TOP_MUNICIPIOS}`,
    where.params,
  );

  return rows.map(toMunicipio);
};

type ReferenciaRow = { mes: NumericCell };

// A view do painel não traz a data da carga; ela vem da tabela que alimenta a
// view (mesmo cd_mun e ano). Conferido no gamma em 01/12/2026: 2010 a 2025
// fecham em dezembro e 2026 vai até abril (carga mensal da SESAN).
// TODO: ler da view quando a equipe de dados expuser `ref_total_fonte` em
// view_cisternas_todos_anos.
const loadMesReferencia = async (
  query: SqlQuery,
  ano: number,
): Promise<number | null> => {
  const [row] = await query<ReferenciaRow>(
    `SELECT EXTRACT(MONTH FROM MAX(ref_total_fonte))::int AS mes
     FROM hidr_cisternas.final_tecnologias_sociais_de_acesso_a_agua
     WHERE ano = $1`,
    [ano],
  );

  return row?.mes == null ? null : toNumber(row.mes);
};

/**
 * Dados do painel de cisternas para os filtros da URL: opções de Estado e
 * Município, o total e os usos do recorte, a série até o ano, o mapa da área,
 * os municípios com mais cisternas e o último mês carregado no ano.
 *
 * @example await loadCisternasPanel(queryDataDb, { ano: 2026, area: "nordeste" })
 */
export const loadCisternasPanel = async (
  query: SqlQuery,
  requested: TerritorialFilters,
): Promise<CisternasPanelData> => {
  const selection = await resolveTerritorialSelection(
    query,
    CISTERNAS_VIEW,
    requested,
  );
  const { filters } = selection;
  const [resumo, serie, mapa, porMunicipio, mesReferencia] = await Promise.all([
    loadResumo(query, filters),
    loadSerie(query, filters),
    loadMapa(query, filters),
    loadPorMunicipio(query, filters),
    loadMesReferencia(query, filters.ano),
  ]);

  return { ...selection, resumo, serie, mapa, porMunicipio, mesReferencia };
};

import {
  FAIXAS_DECENAIS,
  type PopulacaoPorFaixa,
} from "@/features/panels/demografia/demografiaPanel";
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

// Só o Censo 2022 tem a pergunta sobre quilombolas (gamma, 01/12/2026).
export const QUILOMBOLA_YEAR_RANGE: YearRange = {
  first: 2022,
  last: 2022,
  available: [2022],
};

// `populacaoGeral`: toda a população do recorte, quilombola ou não.
export type QuilombolaResumo = {
  populacao: number;
  populacaoGeral: number;
  mulheres: number;
  homens: number;
  emTerritorio: number;
  foraTerritorio: number;
};

// `percentual`: pessoas quilombolas sobre a população do município, em %.
export type QuilombolaMunicipio = {
  cdMun: string;
  uf: string;
  nome: string;
  populacao: number;
  percentual: number;
};

export type QuilombolaEstado = { uf: string; percentual: number };

// `resumo` é null quando o recorte não tem pessoa quilombola. `ranking`
// segue Área e Estado do filtro, mas não o Município, e traz só quem tem
// população quilombola (os dois rankings saem dela; o de percentual aplica o
// Município no cliente); `mapa` e `estados` são todos os municípios e estados
// da área, como no PIB.
export type QuilombolaPanelData = TerritorialSelection & {
  resumo: QuilombolaResumo | null;
  piramide: PopulacaoPorFaixa[];
  ranking: QuilombolaMunicipio[];
  mapa: QuilombolaMunicipio[];
  estados: QuilombolaEstado[];
};

/**
 * Painel sem dados: a página o usa quando a consulta falha, para os cards
 * mostrarem o erro com "Tentar de novo".
 *
 * @example emptyQuilombolaPanel(filters).resumo // null
 */
export const emptyQuilombolaPanel = (
  filters: TerritorialFilters,
): QuilombolaPanelData => ({
  filters,
  ufs: [],
  municipios: [],
  resumo: null,
  piramide: [],
  ranking: [],
  mapa: [],
  estados: [],
});

const AREA_COLUMNS = `ne AS nordeste, semi_21 AS semiarido,
    caat_24 AS caatinga, aas_21 AS sudene`;

// Uma linha por município (2.074 na área da Sudene). `nm_mun` vem sem a UF.
const QUILOMBOLA_VIEW = `(SELECT cd_mun::text AS cd_mun, sigla_uf,
    uf AS estado_uf, nm_mun || ' (' || sigla_uf || ')' AS municipio_uf,
    ${AREA_COLUMNS}, ano, populacao_total_geral,
    populacao_total_quilombola,
    em_territorio_quilombola, fora_territorio_quilombola,
    total_homens_quilombolas, total_mulheres_quilombolas
  FROM dem_demografia_quilombola.vw_demografia_quilombola_faixas_agrupadas
  ) quilombola`;

// A view das faixas não tem `ano`: é só o Censo 2022, e o filtro de Ano o pede.
// `ordem_idade` 0 é o total do município; 1 a 21 são as faixas de 5 anos
// (21 = 100 anos ou mais). `(ordem + 1) / 2` junta duas em uma década, e de
// 80 anos em diante tudo vai para a 9ª ("80+ anos"), como no Perfil.
const FAIXAS_VIEW = `(SELECT cd_mun::text AS cd_mun, sigla_uf, ${AREA_COLUMNS},
    2022 AS ano, LEAST((ordem_idade + 1) / 2, 9) AS decada, homens, mulheres
  FROM dem_demografia_quilombola.vw_quilombolas_fxetaria
  WHERE ordem_idade > 0) faixas`;

const whereFor = (filters: TerritorialFilters) =>
  buildTerritorialWhere(filters, { byYear: true, byMunicipality: true });

type ResumoRow = Record<keyof QuilombolaResumo, NumericCell>;

// WARNING: em 17 municípios do Nordeste (11.233 pessoas, como Caetité-BA) a
// fonte tem população quilombola mas "em" e "fora do território" zerados; a
// soma dos dois fica abaixo de `populacao`. O protótipo calcula a rosca sobre
// essa soma (89.395 + 805.709), e o card faz igual. Correção é na fonte.
const loadResumo = async (query: SqlQuery, filters: TerritorialFilters) => {
  const where = whereFor(filters);
  const [row] = await query<ResumoRow>(
    `SELECT SUM(populacao_total_quilombola) AS populacao,
       SUM(populacao_total_geral) AS "populacaoGeral",
       SUM(total_mulheres_quilombolas) AS mulheres,
       SUM(total_homens_quilombolas) AS homens,
       SUM(em_territorio_quilombola) AS "emTerritorio",
       SUM(fora_territorio_quilombola) AS "foraTerritorio"
     FROM ${QUILOMBOLA_VIEW} WHERE ${where.sql}`,
    where.params,
  );

  return row && toNumber(row.populacao) > 0 ? toResumo(row) : null;
};

const toResumo = (row: ResumoRow): QuilombolaResumo => ({
  populacao: toNumber(row.populacao),
  populacaoGeral: toNumber(row.populacaoGeral),
  mulheres: toNumber(row.mulheres),
  homens: toNumber(row.homens),
  emTerritorio: toNumber(row.emTerritorio),
  foraTerritorio: toNumber(row.foraTerritorio),
});

const loadPiramide = async (query: SqlQuery, filters: TerritorialFilters) => {
  const where = whereFor(filters);
  const rows = await query<{
    decada: number;
    mulheres: NumericCell;
    homens: NumericCell;
  }>(
    `SELECT decada, SUM(mulheres) AS mulheres, SUM(homens) AS homens
     FROM ${FAIXAS_VIEW} WHERE ${where.sql} GROUP BY decada ORDER BY decada`,
    where.params,
  );

  return rows.map((row) => ({
    faixa: FAIXAS_DECENAIS[Number(row.decada) - 1],
    mulheres: toNumber(row.mulheres),
    homens: toNumber(row.homens),
  }));
};

type MunicipioRow = {
  cd_mun: string;
  sigla_uf: string;
  municipio_uf: string;
  populacao: NumericCell;
  percentual: NumericCell;
};

const toMunicipio = (row: MunicipioRow): QuilombolaMunicipio => ({
  cdMun: row.cd_mun.trim(),
  uf: row.sigla_uf.trim(),
  nome: row.municipio_uf,
  populacao: toNumber(row.populacao),
  percentual: toNumber(row.percentual),
});

// IMPORTANT: o percentual sai das contagens, não de
// `porcentagem_populacao_quilombola`: a coluna vem arredondada em 2 casas, e 14
// municípios do Nordeste com população quilombola tinham 0.00 e caíam em
// "Sem registro" no mapa (gamma, 01/12/2026).
const MUNICIPIO_COLUMNS = `cd_mun, sigla_uf, municipio_uf,
  populacao_total_quilombola AS populacao,
  100.0 * populacao_total_quilombola / NULLIF(populacao_total_geral, 0)
    AS percentual`;

// Os rankings: só municípios com população quilombola, do maior para o menor.
// O "Ranking municipal" ignora o Município do filtro (feedback dos painéis,
// 10/12/2026, como no perfil): a consulta vai sem `mun`.
const loadRanking = async (query: SqlQuery, filters: TerritorialFilters) => {
  const where = whereFor({
    ano: filters.ano,
    area: filters.area,
    uf: filters.uf,
  });
  const rows = await query<MunicipioRow>(
    `SELECT ${MUNICIPIO_COLUMNS} FROM ${QUILOMBOLA_VIEW}
     WHERE ${where.sql} AND populacao_total_quilombola > 0
     ORDER BY populacao DESC, municipio_uf`,
    where.params,
  );

  return rows.map(toMunicipio);
};

// Como no PIB, o mapa mostra todos os municípios da área e ignora Estado e
// Município do filtro. Município sem pessoa quilombola entra, com 0%.
const loadMapa = async (query: SqlQuery, filters: TerritorialFilters) => {
  const where = whereFor({ ano: filters.ano, area: filters.area });
  const rows = await query<MunicipioRow>(
    `SELECT ${MUNICIPIO_COLUMNS} FROM ${QUILOMBOLA_VIEW}
     WHERE ${where.sql} ORDER BY municipio_uf`,
    where.params,
  );

  return rows.map(toMunicipio);
};

// Percentual não se soma: o hover por estado do mapa usa a razão das somas.
const loadEstados = async (query: SqlQuery, filters: TerritorialFilters) => {
  const where = whereFor({ ano: filters.ano, area: filters.area });
  const rows = await query<{ sigla_uf: string; percentual: NumericCell }>(
    `SELECT sigla_uf, 100.0 * SUM(populacao_total_quilombola)
       / NULLIF(SUM(populacao_total_geral), 0) AS percentual
     FROM ${QUILOMBOLA_VIEW} WHERE ${where.sql} GROUP BY sigla_uf`,
    where.params,
  );

  return rows.map((row) => ({
    uf: row.sigla_uf.trim(),
    percentual: toNumber(row.percentual),
  }));
};

/**
 * Dados do painel da população quilombola para os filtros da URL: opções de
 * Estado e Município, o total por sexo e território, a pirâmide etária, os
 * municípios do recorte e o percentual por município e estado da área.
 *
 * @example await loadQuilombolaPanel(queryDataDb, { ano: 2022, area: "nordeste" })
 */
export const loadQuilombolaPanel = async (
  query: SqlQuery,
  requested: TerritorialFilters,
): Promise<QuilombolaPanelData> => {
  const selection = await resolveTerritorialSelection(
    query,
    QUILOMBOLA_VIEW,
    requested,
  );
  const { filters } = selection;
  const [resumo, piramide, ranking, mapa, estados] = await Promise.all([
    loadResumo(query, filters),
    loadPiramide(query, filters),
    loadRanking(query, filters),
    loadMapa(query, filters),
    loadEstados(query, filters),
  ]);

  return { ...selection, resumo, piramide, ranking, mapa, estados };
};

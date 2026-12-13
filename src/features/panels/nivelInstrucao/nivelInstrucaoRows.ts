import type { YearRange } from "@/features/panels/territorialFilters";

// Os três censos da edu_nivel_de_instrucao.niveis_instrucao_geral (conferido
// no gamma em 07/12/2026).
export const NIVEL_INSTRUCAO_YEAR_RANGE: YearRange = {
  first: 2000,
  last: 2022,
  available: [2022, 2010, 2000],
};

// Níveis de instrução das pessoas de 25 anos ou mais (os "adultos"), na ordem
// da rosca e da legenda do Figma. `column` é a coluna da view (literal fixo
// no SQL, nunca valor vindo da URL); no painel, cada uma vira o alias `key`.
export const NIVEIS = [
  {
    key: "sem",
    label: "Fundamental incompleto",
    column: "sem_instrucao_fund_incomp",
  },
  {
    key: "fund",
    label: "Fundamental completo",
    column: "fund_comp_medio_incomp",
  },
  {
    key: "medio",
    label: "Médio completo",
    column: "medio_comp_superior_incomp",
  },
  { key: "sup", label: "Superior completo", column: "superior_completo" },
] as const;

export type NivelKey = (typeof NIVEIS)[number]["key"];

// Uma contagem de adultos por nível.
export type NivelContagens = Record<NivelKey, number>;

// Adultos de uma linha: os quatro níveis somados (a view não tem nulos).
export const ADULTOS_SQL = NIVEIS.map(({ key }) => key).join(" + ");

// As somas de cada nível na ordem de NIVEIS, para os SELECTs.
export const NIVEL_SUMS = NIVEIS.map(({ key }) => `SUM(${key}) AS ${key}`).join(
  ", ",
);

// Colunas de recorte que buildTerritorialWhere e a malha do mapa esperam.
// `nm_mun` já vem com a UF ("Salvador (BA)"); a Caatinga está em `caat_25`.
const TERRITORIAL_COLUMNS = `cd_mun::text AS cd_mun, sigla_uf,
    uf AS estado_uf, nm_mun AS municipio_uf, ne AS nordeste,
    semi_21 AS semiarido, caat_25 AS caatinga, aas_21 AS sudene, ano`;

const NIVEL_COLUMNS = NIVEIS.map(({ key, column }) => `${column} AS ${key}`);

const nivelRows = (partition: string, alias: string) =>
  `(SELECT ${TERRITORIAL_COLUMNS}, cor_ou_raca, faixa_etaria, sexo,
    ${NIVEL_COLUMNS.join(", ")}
  FROM edu_nivel_de_instrucao.niveis_instrucao_geral
  WHERE ${partition}) ${alias}`;

/**
 * Linhas da view no formato do painel, para totais, sexo e municípios.
 * IMPORTANT: em 2000 a view junta duas tabelas do Censo com as mesmas
 * pessoas: uma por sexo (cor_ou_raca nula) e outra por cor ou raça (sexo
 * nulo). Somar as duas dobra o ano (superior completo no Nordeste: 1.560.033
 * em vez de 779.993; conferido no gamma em 07/12/2026). Esta subconsulta fica
 * só com a tabela por sexo, a que bate com o gráfico de sexo; em 2010 e 2022
 * toda linha tem sexo e cor, e nada muda.
 *
 * @example `SELECT ${NIVEL_SUMS} FROM ${NIVEL_VIEW} WHERE ano = 2022`
 */
export const NIVEL_VIEW = nivelRows("sexo IS NOT NULL", "nivel");

/**
 * Como NIVEL_VIEW, mas com a tabela por cor ou raça de 2000 (a outra metade
 * da view; ver o IMPORTANT acima). Só o gráfico de faixa etária × cor ou raça
 * a usa.
 *
 * @example `SELECT cor_ou_raca, SUM(sup) FROM ${NIVEL_RACA_VIEW} GROUP BY 1`
 */
export const NIVEL_RACA_VIEW = nivelRows(
  "cor_ou_raca IS NOT NULL",
  "nivel_raca",
);

// `resolveTerritorialSelection` lista municípios linha a linha: aqui, uma por
// município e ano (a view tem dezenas de linhas por município e ano).
export const NIVEL_TERRITORY_VIEW = `(SELECT DISTINCT cd_mun, sigla_uf,
    estado_uf, municipio_uf, nordeste, semiarido, caatinga, sudene, ano
  FROM ${NIVEL_VIEW}) nivel_municipios`;

/**
 * Adultos com superior completo por área de formação, com as mesmas colunas
 * de recorte. WARNING: a soma não bate com o superior completo (Nordeste
 * 2022: 4,78 Mi contra 4,49 Mi; Alagoas 2022: 114%) por dois motivos.
 * (1) É outra tabela do Censo (graduados por área), sem faixa etária, e só
 * tem os municípios com amostra (1.794 em 2022). (2) As tabelas de origem
 * (area_formacao_2022 e area_formacao_2000) têm várias linhas diferentes
 * para o mesmo município e área: Campestre (AL, 2701357) em 2022 tem
 * "Saúde e bem-estar" em 6 linhas (40, 741, 59, 239, 607 e 19.110) com só
 * 316 adultos com superior completo; são 124 pares município × área assim
 * no Nordeste em 2022 e 26 em 2000. Avisado à equipe de dados em
 * 07/12/2026. INTENTIONAL: o front não deduplica, porque as linhas
 * repetidas diferem e não há como saber qual é a certa.
 *
 * @example `SELECT area_formacao, SUM(total) FROM ${AREA_VIEW} GROUP BY 1`
 */
export const AREA_VIEW = `(SELECT ${TERRITORIAL_COLUMNS}, area_formacao, total
  FROM edu_nivel_de_instrucao.vw_area_formacao_geral) area`;

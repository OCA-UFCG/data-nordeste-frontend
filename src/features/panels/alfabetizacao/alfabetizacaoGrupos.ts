import type { YearRange } from "@/features/panels/territorialFilters";

/**
 * As populações com painel de alfabetização. As views do banco têm as mesmas
 * contagens (15 anos ou mais, por município e faixa etária), com nomes de
 * coluna diferentes.
 */
export type AlfabetizacaoGrupoId = "quilombola" | "indigena";

// Contagens que o painel lê, com o nome da coluna na view de cada população.
type ColunasContagem = Record<
  | "grupo_pop"
  | "grupo_alf"
  | "grupo_nalf"
  | "homens_pop"
  | "homens_alf"
  | "mulheres_pop"
  | "mulheres_alf"
  | "geral_pop"
  | "geral_alf"
  | "geral_nalf",
  string
>;

/**
 * Uma barra do card "Faixa etária e sexo": o rótulo e as faixas do banco que
 * ela soma. Ex.: `{ faixa: "15 a 24 anos", idades: ["20 a 24 anos", "15 a 19 anos"] }`.
 */
export type FaixaEtaria = { faixa: string; idades: readonly string[] };

const faixaDoBanco = (idade: string): FaixaEtaria => ({
  faixa: idade,
  idades: [idade],
});

// As faixas do banco a partir de 25 anos, da mais velha para a mais nova (de
// cima para baixo no card, como no Figma). As duas views têm as mesmas.
const FAIXAS_25_MAIS: readonly FaixaEtaria[] = [
  "65 anos ou mais",
  "55 a 64 anos",
  "45 a 54 anos",
  "35 a 44 anos",
  "25 a 34 anos",
].map(faixaDoBanco);

export type AlfabetizacaoGrupo = {
  id: AlfabetizacaoGrupoId;

  // Entrada "panels" do Contentful com os textos (a do Power BI que este substitui).
  panelId: string;
  years: YearRange;

  // Como os textos gerados chamam a população ("pessoas quilombolas").
  pessoas: string;
  view: string;

  // Coluna da Caatinga: a view indígena já usa a delimitação de 2025.
  caatinga: string;
  colunas: ColunasContagem;

  // Barras do card de faixa etária, de cima para baixo.
  faixas: readonly FaixaEtaria[];
};

const QUILOMBOLA: AlfabetizacaoGrupo = {
  id: "quilombola",
  panelId: "alfabetizacao_quilombola",

  // Só o Censo 2022 conta a população quilombola; o painel não tem filtro de Ano.
  years: { first: 2022, last: 2022, available: [2022] },
  pessoas: "pessoas quilombolas",
  view: "edu_alfabetizacao_quilombola.vw_alfabetizacao_quilombola",
  caatinga: "caat_24",
  colunas: {
    grupo_pop: "total_populacao_quilombola_15_mais",
    grupo_alf: "total_quilombolas_alfabetizados_15_mais",
    grupo_nalf: "total_quilombolas_nao_alfabetizados_15_mais",
    homens_pop: "total_homens_quilombolas_15_mais",
    homens_alf: "homens_quilombolas_alfabetizados_15_mais",
    mulheres_pop: "total_mulheres_quilombolas_15_mais",
    mulheres_alf: "mulheres_quilombolas_alfabetizadas_15_mais",
    geral_pop: "total_populacao_geral_15_mais",
    geral_alf: "populacao_geral_alfabetizados",
    geral_nalf: "populacao_geral_nao_alfabetizados",
  },

  // WARNING: o Figma quilombola separa "15 a 17" e "18 e 19 anos", mas o banco
  // só tem "15 a 19 anos". O card mostra o que o banco tem.
  faixas: [
    ...FAIXAS_25_MAIS,
    faixaDoBanco("20 a 24 anos"),
    faixaDoBanco("15 a 19 anos"),
  ],
};

const INDIGENA: AlfabetizacaoGrupo = {
  id: "indigena",
  panelId: "alfabetizacao_indigena",

  // A view tem os Censos 2010 e 2022 (conferido no gamma em 30/11/2026).
  years: { first: 2010, last: 2022, available: [2022, 2010] },
  pessoas: "pessoas indígenas",
  view: "edu_alfabetizacao_indigena.vw_alfabetizacao_indigena",
  caatinga: "caat_25",
  colunas: {
    grupo_pop: "total_populacao_indigena_15_mais",
    grupo_alf: "total_indigenas_alfabetizados_15_mais",
    grupo_nalf: "total_indigenas_nao_alfabetizados_15_mais",
    homens_pop: "total_homens_indigenas_15_mais",
    homens_alf: "homens_indigenas_alfabetizados_15_mais",
    mulheres_pop: "total_mulheres_indigenas_15_mais",
    mulheres_alf: "mulheres_indigenas_alfabetizadas_15_mais",
    geral_pop: "total_populacao_geral_15_mais",
    geral_alf: "total_geral_alfabetizados_15_mais",
    geral_nalf: "total_geral_nao_alfabetizados_15_mais",
  },

  // O Figma e o Power BI indígenas juntam "15 a 24 anos"; o banco tem as duas
  // faixas, e o card soma as contagens antes de calcular a taxa.
  faixas: [
    ...FAIXAS_25_MAIS,
    { faixa: "15 a 24 anos", idades: ["20 a 24 anos", "15 a 19 anos"] },
  ],
};

export const ALFABETIZACAO_GRUPOS: Record<
  AlfabetizacaoGrupoId,
  AlfabetizacaoGrupo
> = { quilombola: QUILOMBOLA, indigena: INDIGENA };

/**
 * Com mais de um censo, o painel tem filtro de Ano e o card da série histórica.
 *
 * @example temSerieHistorica(ALFABETIZACAO_GRUPOS.indigena) // true
 */
export const temSerieHistorica = ({ years }: AlfabetizacaoGrupo) =>
  (years.available?.length ?? years.last - years.first + 1) > 1;

/**
 * Subconsulta com as linhas da view no formato do painel: os mesmos nomes de
 * coluna para qualquer população.
 * IMPORTANT: nas views, `cd_mun` e `ano` são texto (e o código pode vir com
 * espaço); o TRIM e o cast dão a eles o formato que buildTerritorialWhere e a
 * malha do mapa esperam. Uma linha por município, ano e faixa etária, mais a
 * linha "Total" (15 anos ou mais), que é a soma das faixas.
 *
 * @example alfabetizacaoRows(ALFABETIZACAO_GRUPOS.indigena) // "(SELECT TRIM(cd_mun) AS cd_mun, ... FROM edu_alfabetizacao_indigena.vw_alfabetizacao_indigena) AS alfabetizacao"
 */
export const alfabetizacaoRows = ({
  view,
  caatinga,
  colunas,
}: AlfabetizacaoGrupo) => {
  const contagens = Object.entries(colunas)
    .map(([alias, coluna]) => `${coluna} AS ${alias}`)
    .join(", ");

  return `(SELECT TRIM(cd_mun) AS cd_mun, nm_mun, sigla_uf,
    uf AS estado_uf, ano::int AS ano, ne AS nordeste, semi_21 AS semiarido,
    ${caatinga} AS caatinga, aas_21 AS sudene, idade, ${contagens}
  FROM ${view}) AS alfabetizacao`;
};

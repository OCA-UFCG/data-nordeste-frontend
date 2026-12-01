// Textos do painel de população em situação de rua, do protótipo (`RU_INFO`
// e `ruaContent`). Fora dos componentes para a página (servidor) e o painel
// (cliente) lerem a mesma redação.

// Fallback da capa quando o Contentful não tem a entrada.
export const RUA_LEAD =
  "Veja quantas pessoas em situação de rua estão no Cadastro Único, onde vivem, qual a renda das famílias e como esses números mudaram ao longo dos anos.";

// Fonte da imagem baixada; na página, ela fica só na seção "Fonte dos dados".
export const RUA_CARD_SOURCE = "Fonte: MDS, Cadastro Único · Data Nordeste";

export const RUA_CARD_TITLES = {
  familiasPessoas: "Famílias e pessoas em situação de rua",
  perfil: "Crianças, PCDs e idosos em situação de rua",
  bolsaFamilia: "Famílias em situação de rua beneficiárias do Bolsa Família",
  map: "Pessoas em situação de rua",
  renda: "Famílias em situação de rua por faixa de renda",
  ranking: "Top 5 cidades com mais pessoas em situação de rua",
} as const;

export const RUA_BIG_NUMBER_LABELS = {
  pessoas: "Pessoas em situação de rua",
  centrosPop:
    "Nº de Centros de Referência Especializados para População em Situação de Rua",
} as const;

// IMPORTANT: 2026 é a foto de março do CadÚnico, não a de dezembro (ver
// RUA_YEAR_RANGE). Todo card pode mostrar 2026, então todo texto avisa.
const PARTIAL_2026 =
  "Os números de 2022 a 2025 são de dezembro; os de 2026, de março (ano ainda em andamento).";

const withPartialYear = (text: string) => `${text} ${PARTIAL_2026}`;

export const RUA_CARD_INFO = {
  pessoas: withPartialYear(
    "Pessoas em situação de rua inscritas no Cadastro Único.",
  ),
  centrosPop: withPartialYear(
    "Centros de Referência Especializados para População em Situação de Rua (Centros POP). O dado começa em julho de 2023: 2022 fica sem dado.",
  ),
  familiasPessoas: withPartialYear(
    "Famílias e pessoas em situação de rua inscritas no Cadastro Único, em cada ano.",
  ),
  perfil: withPartialYear(
    "Crianças, pessoas com deficiência e idosos em situação de rua inscritos no Cadastro Único, em cada ano. Crianças e adolescentes só têm dado em 2022 e 2025. PCDs e idosos vêm dos registros do BPC, que não cobrem todos os municípios.",
  ),
  bolsaFamilia: withPartialYear(
    "Famílias em situação de rua que recebem o Bolsa Família, em cada ano.",
  ),
  map: withPartialYear(
    "Número de pessoas em situação de rua inscritas no Cadastro Único em cada município.",
  ),
  renda: withPartialYear(
    "Famílias em situação de rua por faixa de renda declarada no Cadastro Único.",
  ),
  ranking: withPartialYear(
    "Os cinco municípios com mais pessoas em situação de rua. Com um município escolhido, o ranking continua sendo o do estado ou da área.",
  ),
} as const;

// Rótulos do número no tooltip dos gráficos e do mapa (`data-lb` do protótipo).
export const RUA_VALUE_LABELS = {
  pessoas: "Pessoas",
  emSituacaoDeRua: "Em situação de rua",
  beneficiarias: "Famílias beneficiárias",
  familias: "Famílias",
} as const;

export const RUA_SERIES_LABELS = {
  familias: "Famílias",
  pessoas: "Pessoas",
  criancas: "Crianças",
  pcd: "PCDs",
  idosos: "Idosos",
  acimaMeioSalario: "Acima de meio salário mínimo",
  baixaRenda: "Baixa renda",
  pobreza: "Pobreza",
} as const;

export const RUA_SAIBA_MAIS_TITLE =
  "Saiba mais sobre a população em situação de rua";

export const RUA_SAIBA_MAIS_SUMMARY =
  "O Cadastro Único reúne informações das famílias de baixa renda, entre elas as que estão em situação de rua, e é a porta de entrada para programas sociais.";

export const RUA_SAIBA_MAIS_PARAGRAPHS = [
  "A análise permite comparar municípios, perfis e faixas de renda e acompanhar a mudança ao longo dos anos.",
  "As informações ajudam a identificar os grupos mais vulneráveis e a orientar ações de assistência social, acolhimento e garantia de direitos.",
] as const;

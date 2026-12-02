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
    "Centro de Referência Especializado à População em Situação de Rua",
} as const;

// IMPORTANT: 2026 é a foto de março do CadÚnico, não a de dezembro (ver
// RUA_YEAR_RANGE). Todo card pode mostrar 2026, então todo texto avisa.
// Os textos da revisão (PDF "Texto base (i) painéis 2.0", 02/12/2026) já
// trazem o aviso do jeito deles ou omitem; só os cards sem texto revisado
// (mapa e ranking) ganham a frase abaixo.
const PARTIAL_2026 =
  "Os números de 2022 a 2025 são de dezembro; os de 2026, de março (ano ainda em andamento).";

const withPartialYear = (text: string) => `${text} ${PARTIAL_2026}`;

// INTENTIONAL: textos da revisão copiados como vieram (PDF "Texto base (i)
// painéis 2.0").
export const RUA_CARD_INFO = {
  pessoas:
    "Número de pessoas em situação de rua inscritas no Cadastro Único para Programas Sociais do Governo Federal (CadÚnico) no território e no período selecionados. O indicador abrange pessoas que utilizam espaços públicos ou áreas degradadas para moradia e sustento, bem como aquelas que recorrem a unidades de acolhimento temporário.",
  centrosPop:
    "Número de unidades públicas de assistência social que atendem pessoas em situação de rua no território e no ano selecionados. Essas unidades oferecem apoio, acesso a serviços de higiene e alimentação e encaminhamentos para outros serviços da rede de atendimento.",
  familiasPessoas:
    "Número de famílias e de pessoas em situação de rua registradas no CadÚnico, de 2022 a março de 2026. A contagem de famílias considera cada unidade familiar uma vez, enquanto a de pessoas considera seus integrantes individualmente. Uma família pode ser formada por pessoas que vivem juntas e compartilham renda ou despesas, ou por uma única pessoa. Os dados de 2026 vão até março.",
  perfil:
    "Número de pessoas em situação de rua registradas em cada um desses grupos, de 2022 a março de 2026. Para crianças, os dados disponíveis são de apenas em 2022 e 2025.",
  bolsaFamilia:
    "Número de famílias em situação de rua inscritas no CadÚnico que recebiam o Bolsa Família no território selecionado. A contagem inclui famílias unipessoais, formadas por uma única pessoa. Os dados de 2026 vão até março.",
  map: withPartialYear(
    "Número de pessoas em situação de rua inscritas no Cadastro Único em cada município.",
  ),
  renda:
    "Número e percentual de famílias em situação de rua inscritas no CadÚnico em cada faixa de renda mensal por pessoa. A faixa de pobreza inclui famílias com renda por pessoa até o limite de entrada do Bolsa Família. A faixa de baixa renda vai de valores acima desse limite até meio salário mínimo. A terceira faixa reúne as famílias com renda por pessoa superior a meio salário mínimo.",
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

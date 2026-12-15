import type { ProtoInfoText } from "@/components/ProtoPanel/ProtoRichParagraphs";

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
// Os textos da revisão (PDF "Texto base (i) painéis 2.0", 02/12/2026, e o
// documento de feedback dos painéis, 12/2026) já trazem o aviso do jeito
// deles ou omitem; só o ranking, sem texto revisado, ganha a frase abaixo.
const PARTIAL_2026 =
  "Os números de 2022 a 2025 são de dezembro; os de 2026, de março (ano ainda em andamento).";

const withPartialYear = (text: string) => `${text} ${PARTIAL_2026}`;

// INTENTIONAL: textos da revisão copiados como vieram (PDF "Texto base (i)
// painéis 2.0"); mapa, famílias e pessoas, perfil e Bolsa Família vêm do
// documento de feedback dos painéis (12/2026, aba População em situação de
// rua). O ⓘ da renda, com a lista das faixas, fica em `ruaInfo.tsx`.
export const RUA_CARD_INFO = {
  pessoas:
    "Número de pessoas em situação de rua inscritas no Cadastro Único para Programas Sociais do Governo Federal (CadÚnico) no território e no período selecionados. O indicador abrange pessoas que utilizam espaços públicos ou áreas degradadas para moradia e sustento, bem como aquelas que recorrem a unidades de acolhimento temporário.",
  centrosPop:
    "Número de unidades públicas de assistência social que atendem pessoas em situação de rua no território e no ano selecionados. Essas unidades oferecem apoio, acesso a serviços de higiene e alimentação e encaminhamentos para outros serviços da rede de atendimento.",
  familiasPessoas:
    "Número de famílias e de pessoas em situação de rua registradas no CadÚnico, de 2022 a março de 2026. A contagem de famílias considera cada unidade familiar, enquanto a de pessoas considera seus integrantes individualmente. Uma família pode ser formada por pessoas que vivem juntas e compartilham renda ou despesas, ou por uma única pessoa.",
  perfil: [
    [
      "Número de crianças, pessoas com deficiência (PcD) e pessoas idosas em situação de rua, considerando diferentes registros administrativos da assistência social.",
    ],
    [
      "Os dados referentes às crianças são provenientes do Sistema de Informações do Serviço de Convivência e Fortalecimento de Vínculos (SISC), enquanto os dados relativos às pessoas com deficiência e às pessoas idosas correspondem aos beneficiários do Benefício de Prestação Continuada (BPC).",
    ],
    [
      "O BPC é um benefício assistencial que garante o pagamento mensal de um salário mínimo às pessoas idosas com 65 anos ou mais de idade e às pessoas com deficiência, independentemente da idade, que atendam aos critérios de elegibilidade estabelecidos na legislação.",
    ],
    [
      "Os dados de 2022 a 2025 têm como referência o mês de dezembro de cada ano, enquanto os de 2026 correspondem ao mês de março. Para o grupo de crianças, há dados disponíveis apenas para 2022 e 2025.",
    ],
  ],
  bolsaFamilia:
    "O indicador apresenta o número de famílias em situação de rua inscritas no Cadastro Único (CadÚnico) e beneficiárias do Programa Bolsa Família no território selecionado. A contagem inclui famílias unipessoais, ou seja, constituídas por uma única pessoa. Os dados de 2022 a 2025 têm como referência o mês de dezembro de cada ano, enquanto os de 2026 correspondem ao mês de março.",
  map: "O mapa apresenta a distribuição espacial das pessoas em situação de rua inscritas no Cadastro Único (CadÚnico) por município. Os dados de 2022 a 2025 têm como referência o mês de dezembro de cada ano, enquanto os de 2026 correspondem ao mês de março.",
  ranking: withPartialYear(
    "Os cinco municípios com mais pessoas em situação de rua. Com um município escolhido, o ranking continua sendo o do estado ou da área.",
  ),
} as const satisfies Record<string, ProtoInfoText>;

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

// Feedback dos painéis (12/2026, aba População em situação de rua, ajustes
// gerais 1 e 8): título curto e o texto novo em quatro parágrafos, sempre
// aberto.
export const RUA_SAIBA_MAIS_TITLE = "Saiba mais";

export const RUA_SAIBA_MAIS_SUMMARY =
  "A População em Situação de Rua corresponde ao grupo de pessoas que vivenciam condições de extrema vulnerabilidade social, caracterizadas pela ausência de moradia convencional regular e pela utilização de espaços públicos, unidades de acolhimento ou outras formas precárias de abrigo como local de moradia e sustento.";

export const RUA_SAIBA_MAIS_PARAGRAPHS = [
  "Esse grupo é composto por indivíduos com trajetórias marcadas por diferentes fatores sociais, econômicos e familiares, que podem influenciar suas condições de vida e acesso a direitos básicos. A partir do Cadastro Único para Programas Sociais do Governo Federal (CadÚnico), instrumento de identificação e caracterização socioeconômica das famílias de baixa renda, é possível ter informações sobre a população em situação de rua cadastrada no sistema.",
  "Por meio dessas informações, é possível identificar características da população em situação de rua que estão cadastrados no CadÚnico, compreender sua distribuição nos municípios abrangidos pelo Data Nordeste e analisar aspectos relacionados ao acesso a serviços públicos, proteção social e condições de subsistência.",
  "A disponibilização desses conteúdos contribui para expandir o conhecimento sobre essa população, apoiando o monitoramento das condições sociais dos territórios e subsidiando a elaboração de ações e políticas públicas voltadas à inclusão e à garantia de direitos dessa população.",
] as const;

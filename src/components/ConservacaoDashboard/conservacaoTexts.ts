import {
  CONSERVACAO_ACUMULADO_INFO,
  CONSERVACAO_INTEGRAL_INFO,
  CONSERVACAO_PLANO_INFO,
  CONSERVACAO_SUSTENTAVEL_INFO,
} from "@/components/ConservacaoDashboard/conservacaoInfo";
import { UC_CNUC_EDICAO } from "@/features/panels/conservacao/conservacaoUnidadePanel";

// Textos da casca do painel de Unidades de Conservação. "Saiba mais" do
// protótipo navegável (`ucContent()`). Fora dos componentes para a página
// (servidor) e o `loading.tsx` lerem a mesma redação.

// INTENTIONAL: texto da capa definido em 02/12/2026; a página o usa sempre,
// no lugar do `abovePanelDescription` do Contentful.
export const CONSERVACAO_LEAD =
  "O painel de Unidades de Conservação reúne informações sobre áreas protegidas destinadas à conservação da biodiversidade e dos recursos naturais nos territórios abrangidos pelo Data Nordeste. São disponibilizados dados sobre quantidade, área, categoria, esfera administrativa, grupo de manejo, instrumentos de gestão e distribuição territorial das unidades de conservação, além de informações detalhadas para cada unidade cadastrada. Tais conteúdos auxiliam na compreensão da dinâmica das áreas protegidas e subsidiam ações voltadas à conservação ambiental, à proteção da biodiversidade e ao desenvolvimento sustentável.";

// Enquanto a aba aberta não tem conteúdo (cada visão entra no seu PR).
export const CONSERVACAO_VISAO_EM_PREPARACAO =
  "Esta visão do painel está em preparação.";

// Doc de revisão dos painéis, seção 20 (14/12/2026): título só "Saiba mais"
// e o texto todo aberto, sem "Ler mais" (`alwaysOpen` na moldura).
export const CONSERVACAO_SAIBA_MAIS_TITLE = "Saiba mais";

export const CONSERVACAO_SAIBA_MAIS_SUMMARY =
  "As Unidades de Conservação (UCs) são áreas protegidas criadas pelo poder público para conservar ecossistemas, espécies da fauna e da flora, recursos hídricos e outros elementos importantes do patrimônio natural. Além de contribuírem para a preservação da biodiversidade, essas áreas desempenham papel fundamental na manutenção dos serviços ambientais que beneficiam a sociedade, como a proteção dos solos, das nascentes e da qualidade da água.";

export const CONSERVACAO_SAIBA_MAIS_PARAGRAPHS = [
  "No Brasil, as UCs são organizadas pelo Sistema Nacional de Unidades de Conservação (SNUC) em dois grandes grupos, de acordo com os seus objetivos de manejo. O primeiro é o de Proteção Integral, voltado principalmente à preservação da natureza, permitindo apenas usos que não impliquem consumo ou exploração direta dos recursos naturais. O segundo é o de Uso Sustentável, que busca conciliar a conservação ambiental com atividades humanas desenvolvidas de forma compatível com a manutenção dos ecossistemas.",
  "A gestão dessas áreas é orientada por instrumentos específicos, entre eles o plano de manejo, que é um documento técnico fundamentado nos objetivos gerais da unidade de conservação. Esse instrumento estabelece o zoneamento, as normas de uso da área e as diretrizes para o manejo dos recursos naturais, além de orientar a instalação das estruturas necessárias à gestão da unidade. A existência do plano de manejo contribui para o planejamento das ações de proteção, o uso adequado dos recursos naturais e a conservação ambiental no território.",
  "A análise das UCs permite compreender como a proteção ambiental está distribuída no território, identificar as diferentes categorias de conservação, que são as de Proteção Integral e de Uso Sustentável, e acompanhar a expansão dessas áreas ao longo do tempo. Essas informações contribuem para o monitoramento da proteção dos ecossistemas, auxiliam na gestão dos recursos naturais e apoiam iniciativas voltadas à conservação da biodiversidade e ao desenvolvimento sustentável.",
] as const;

// Visão geral. Títulos do Figma (desktop `22:2400`, mobile `22:2532`); ⓘ do
// protótipo navegável (`UC_INFO`).

// INTENTIONAL: texto da tabela "Fontes dos painéis" do Feedback dos painéis
// (PDF de 12/2026), que vale para as 2 páginas do painel, com a edição
// confirmada pelo time de dados: tabelas do CNUC baixadas em dezembro de 2026.
export const CONSERVACAO_CREDIT =
  "Cadastro Nacional de Unidades de Conservação - CNUC (dezembro de 2026)";

// A mesma fonte com a edição curta ("dez/2026"), para as imagens baixadas.
export const CONSERVACAO_CREDIT_SHORT = `Cadastro Nacional de Unidades de Conservação - CNUC (${UC_CNUC_EDICAO})`;

// Linha "Fonte dos dados" no rodapé das duas abas.
export const CONSERVACAO_SOURCE = `Fonte dos dados: ${CONSERVACAO_CREDIT}.`;

// Fonte da imagem baixada de cada card.
export const CONSERVACAO_CARD_SOURCE = `Fonte: ${CONSERVACAO_CREDIT_SHORT} · Data Nordeste`;

export const CONSERVACAO_BIG_NUMBER_LABELS = {
  total: "Número de Unidades de Conservação",
  area: "Área das Unidades de Conservação (ha)",
} as const;

// `mobile`: o título do Figma mobile, quando difere do desktop.
export const CONSERVACAO_CARD_TITLES = {
  acumulado: { title: "Acumulado das áreas de Unidades de Conservação" },
  maiores: {
    title: "Área por Unidades de Conservação",
    mobile: "Área das Unidades de Conservação",
  },
  plano: { title: "Existência de Plano de Manejo" },
  integral: { title: "Área por Grupo Proteção Integral" },
  sustentavel: { title: "Área por Grupo Uso Sustentável" },
} as const;

export const CONSERVACAO_CARD_INFO = {
  total:
    "Quantidade de Unidades de Conservação cadastradas no recorte selecionado.",
  area: "Soma da área das Unidades de Conservação, em hectares.",
  acumulado: CONSERVACAO_ACUMULADO_INFO,
  maiores:
    "Unidades de Conservação com as maiores áreas no recorte selecionado, em hectares.",
  plano: CONSERVACAO_PLANO_INFO,
  integral: CONSERVACAO_INTEGRAL_INFO,
  sustentavel: CONSERVACAO_SUSTENTAVEL_INFO,
} as const;

// Rótulos do número no balão dos gráficos.
export const CONSERVACAO_AREA_LABEL = "Área em hectares";
export const CONSERVACAO_ACUMULADO_LABEL = "Área acumulada";
export const CONSERVACAO_PLANO_LABEL = "Unidades de Conservação";

export const CONSERVACAO_PLANO_LABELS = {
  sim: "Sim",
  nao: "Não",
  semInfo: "Sem informação",
} as const;

import type { ProtoIconName } from "@/components/ProtoPanel/ProtoIcon";

// Textos do FNE no modelo novo (Figma "Novos painéis" → FNE). Fora do módulo
// "use client": a página server, o `loading.tsx` e o painel usam.

// Entrada do painel no Contentful (`/data-panel/fundo_financiamento`).
export const FNE_PANEL_ID = "fundo_financiamento";

export const FNE_TITLE =
  "Fundo Constitucional de Financiamento do Nordeste (FNE)";

// Nome curto na barra de filtros e no resumo do celular.
export const FNE_SHORT_TITLE = "FNE";

// Sem o Contentful, a capa diz "Painel de Instrumentos da Sudene", como o Figma.
export const FNE_MACROTHEME = "Instrumentos da Sudene";

export const FNE_LEAD =
  "Veja quantas contratações o FNE fez, quanto elas somam e quais setores, portes e lugares mais receberam crédito.";

export const FNE_ICON_NAME: ProtoIconName = "fneGrowth";

export const FNE_SOURCE_LINE = "Fonte dos dados: Banco do Nordeste (BNB).";

export const FNE_SAIBA_MAIS_TITLE = "Saiba mais sobre o FNE";

export const FNE_SAIBA_MAIS_SUMMARY =
  "O FNE é um fundo federal que financia atividades produtivas na área de atuação da Sudene.";

// Textos do ArcGIS (Experience e tela "Sobre" do dashboard).
export const FNE_ABOUT_PANEL = [
  "Este painel apresenta informações sobre as contratações realizadas no âmbito do Fundo Constitucional de Financiamento do Nordeste (FNE), com o objetivo de apoiar a visualização e o acompanhamento da distribuição territorial dos recursos.",
  "Os dados apresentados são provenientes da base de contratações do Banco do Nordeste (BNB) e abrangem o período de 2021 a 2025. A base é encaminhada mensalmente, em formato agregado, contendo o acumulado das contratações realizadas entre janeiro e dezembro de cada ano de referência.",
  "As informações disponibilizadas neste painel têm caráter informativo e analítico, permitindo analisar a distribuição espacial e temporal das contratações do FNE.",
  "Utilize os filtros e ferramentas de navegação para explorar os dados por diferentes recortes territoriais e temporais.",
];

export const FNE_WHAT_IS = [
  "O Fundo Constitucional de Financiamento do Nordeste (FNE) é um dos principais instrumentos de desenvolvimento regional do Brasil, voltado ao financiamento de atividades produtivas na região Nordeste. Atendendo a mais de 2 mil municípios, o FNE integra a Política Nacional de Desenvolvimento Regional (PNDR) e é um dos pilares do Plano Regional de Desenvolvimento do Nordeste (PRDNE).",
  "Como um dos instrumentos de ação da Sudene, o FNE desempenha papel estratégico na execução das políticas de desenvolvimento regional. A atuação da autarquia orienta a aplicação dos recursos do fundo, garantindo alinhamento com as prioridades regionais e com as diretrizes de redução das desigualdades econômicas e sociais. A operacionalização financeira é realizada pelo Banco do Nordeste.",
  "Seu principal objetivo é fomentar o desenvolvimento econômico e social por meio da oferta de crédito com condições diferenciadas para empreendedores, empresas e produtores rurais. O fundo estimula a geração de emprego e renda, fortalece setores produtivos e contribui para a interiorização do desenvolvimento, reduzindo as disparidades interregionais e intrarregionais.",
  "Com foco em inclusão produtiva e inovação, o FNE apoia projetos estratégicos em áreas como infraestrutura, agronegócio, indústria, turismo e energia renovável, consolidando-se como uma ferramenta essencial para o fortalecimento da economia nordestina.",
];

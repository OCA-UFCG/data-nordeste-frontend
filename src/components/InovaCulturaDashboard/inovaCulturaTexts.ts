// Textos do painel Inova Cultura. Ficam fora dos componentes para a página
// (servidor) e o painel (cliente) lerem a mesma redação.

// Entrada "panels" do Contentful: o título é o id do Power BI que este substitui.
export const INOVA_CULTURA_PANEL_ID = "inova_cultura";

export const INOVA_CULTURA_BRAND = "Inova Cultura";

// Texto de abertura (fallback da capa).
export const INOVA_CULTURA_LEAD =
  "Veja quantos projetos se inscreveram no edital, quantos foram habilitados e selecionados e quanto o edital soma.";

export const INOVA_CULTURA_IMAGE_SOURCE = "Fonte: Sudene · Data Nordeste";

export const INOVA_CULTURA_CARD_TITLES = {
  inscritos: "Inscritos por Estado",
  selecionados: "Selecionados por Estado",
  funil: "Fluxo de afunilamento do edital Inova Cultura",
} as const;

// Textos dos ⓘ: o que cada número mede. Valores são somas dos projetos
// selecionados; subvenção e contrapartida são os dois recursos do edital.
export const INOVA_CULTURA_INFO = {
  valorTotal:
    "Soma dos valores dos projetos selecionados: subvenção mais contrapartida.",
  subvencao: "Recurso da Sudene destinado aos projetos selecionados.",
  contrapartida:
    "Recurso do proponente, oferecido junto a cada projeto selecionado.",
  inscritos: "Quantidade de projetos inscritos no edital.",
  habilitados: "Projetos inscritos que atenderam às exigências do edital.",
  selecao:
    "Projetos selecionados dividido pelos projetos habilitados, em porcentagem.",
  funil:
    "Quantos projetos passaram por cada etapa do edital: inscrição, habilitação e seleção.",
} as const;

// WHY chaveado pelo modo do mapa: a aba categoria desenha bolhas (o valor está
// no tamanho do círculo), e a aba estados pinta faixas de cor. O ⓘ tem de
// descrever o que o leitor vê na tela.
export const INOVA_CULTURA_INFO_MAPA = {
  classes: {
    inscritos: "A cor indica a faixa de projetos inscritos em cada estado.",
    selecionados:
      "A cor indica a faixa de projetos selecionados em cada estado.",
  },
  bolhas: {
    inscritos:
      "O tamanho do círculo indica quantos projetos da categoria se inscreveram em cada estado.",
    selecionados:
      "O tamanho do círculo indica quantos projetos da categoria foram selecionados em cada estado.",
  },
} as const;

export const INOVA_CULTURA_LEGENDA_BOLHAS = {
  inscritos: "Quanto maior o círculo, mais projetos inscritos",
  selecionados: "Quanto maior o círculo, mais projetos selecionados",
} as const;

// Chaveado pela aba ativa: o botão abre a lista da outra dimensão.
export const INOVA_CULTURA_DETALHE = {
  estados: {
    botao: "Detalhar cada categoria",
    titulo: "Seleção por categoria",
  },
  categoria: { botao: "Detalhar cada estado", titulo: "Seleção por estado" },
} as const;

export const INOVA_CULTURA_SAIBA_MAIS_TITLE =
  "Saiba mais sobre o Inova Cultura";

export const INOVA_CULTURA_SAIBA_MAIS_SUMMARY =
  "O Inova Cultura é um edital de apoio a projetos culturais na área de atuação da Sudene.";

export const INOVA_CULTURA_SAIBA_MAIS_PARAGRAPHS = [
  "O painel mostra o resultado de cada etapa do edital: inscrição, habilitação e seleção dos projetos, por estado e por categoria cultural.",
  "Os valores somam as subvenções e as contrapartidas dos projetos selecionados.",
] as const;

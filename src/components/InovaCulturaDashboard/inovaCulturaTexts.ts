// Textos do painel Inova Cultura. Ficam fora dos componentes para a página
// (servidor) e o painel (cliente) lerem a mesma redação.

// Entrada "panels" do Contentful: o título é o id do Power BI que este substitui.
export const INOVA_CULTURA_PANEL_ID = "inova_cultura";

export const INOVA_CULTURA_BRAND = "Inova Cultura";

// Texto de abertura (fallback da capa).
export const INOVA_CULTURA_LEAD =
  "Veja quantos projetos se inscreveram no edital, quantos foram habilitados e selecionados e quanto o edital soma.";

// Linha "Fonte dos dados" acima do botão do catálogo, com a redação que a
// Sudene enviou em 15/12/2026.
export const INOVA_CULTURA_SOURCE =
  "Fonte dos dados: SUDENE/MinC, com base no edital de chamamento público SUDENE nº 07/2025 – Inova Cultura, nov. 2025.";

export const INOVA_CULTURA_IMAGE_SOURCE = "Fonte: SUDENE/MinC · Data Nordeste";

export const INOVA_CULTURA_CARD_TITLES = {
  inscritos: "Inscritos por Estado",
  selecionados: "Selecionados por Estado",
  funil: "Fluxo de afunilamento do edital Inova Cultura",
} as const;

// Textos dos ⓘ: o que cada número mede. Valores são somas dos projetos
// selecionados; subvenção e contrapartida são os dois recursos do edital. O da
// seleção entre habilitados leva os números do recorte: `inovaSelecaoInfo`.
export const INOVA_CULTURA_INFO = {
  valorTotal:
    "Soma dos valores dos projetos selecionados: subvenção mais contrapartida.",
  subvencao: "Recurso da Sudene destinado aos projetos selecionados.",
  contrapartida:
    "Recurso do proponente, oferecido junto a cada projeto selecionado.",
  inscritos: "Quantidade de projetos inscritos no edital.",
  habilitados: "Projetos inscritos que atenderam às exigências do edital.",
  funil:
    "Quantos projetos passaram por cada etapa do edital: inscrição, habilitação e seleção.",
} as const;

// O ⓘ dos selecionados é chaveado pela aba: "da categoria" só faz sentido onde
// há uma categoria escolhida.
export const INOVA_CULTURA_INFO_MAPA = {
  inscritos: "A cor indica a faixa de projetos inscritos em cada estado.",
  selecionados: {
    estados:
      "O tamanho do círculo indica quantos projetos foram selecionados em cada estado.",
    categoria:
      "O tamanho do círculo indica quantos projetos da categoria foram selecionados em cada estado.",
  },
} as const;

export const INOVA_CULTURA_LEGENDA_BOLHAS = {
  selecionados: "Quanto maior o círculo, mais projetos selecionados",

  // Com um estado escolhido, os círculos vão para os municípios e o tamanho
  // passa a ser o valor total (revisão, item 2).
  valorTotal: "Quanto maior o círculo, maior o valor total",
} as const;

// Chaveado pela aba ativa: o botão abre a lista da outra dimensão.
export const INOVA_CULTURA_DETALHE = {
  estados: {
    botao: "Detalhar cada categoria",
    titulo: "Seleção por categoria",
  },
  categoria: { botao: "Detalhar cada estado", titulo: "Seleção por estado" },
} as const;

export const INOVA_CULTURA_SAIBA_MAIS_TITLE = "Saiba mais";

export const INOVA_CULTURA_SAIBA_MAIS_SUMMARY =
  "A diversidade cultural se manifesta por meio da música, da dança, da literatura, do artesanato, das festas populares e de outras expressões culturais. Essas manifestações refletem a contribuição histórica de diferentes povos e comunidades, incluindo povos indígenas, populações afro-brasileiras e comunidades tradicionais, que participam da formação e da preservação do patrimônio cultural regional.";

export const INOVA_CULTURA_SAIBA_MAIS_PARAGRAPHS = [
  "As políticas públicas de fomento à cultura desempenham um papel importante na valorização dessas expressões, por meio do financiamento de projetos, do incentivo à produção artística e do fortalecimento das atividades culturais. Nesse contexto, destaca-se o Edital de Chamamento Público SUDENE nº 07/2025 - Inova Cultura, lançado em novembro de 2025, como resultado de um Acordo de Cooperação Técnica entre a Superintendência do Desenvolvimento do Nordeste (Sudene) e o Ministério da Cultura (MinC).",
  "O Inova Cultura é uma iniciativa de fomento voltada ao apoio de projetos em diferentes áreas culturais, incluindo artes cênicas, artes visuais, audiovisual, culturas indígenas e afro-brasileiras, culturas tradicionais e populares, além de atividades relacionadas à economia criativa. O acompanhamento dos resultados do edital permite conhecer a distribuição territorial dos projetos, os recursos financeiros envolvidos e a participação das diferentes categorias culturais nas etapas de inscrição, habilitação e seleção.",
  "Por meio dessas informações, é possível compreender a abrangência territorial do edital, identificar a participação das diferentes categorias culturais e analisar os resultados do processo de seleção. Os dados contribuem para o acompanhamento das iniciativas de fomento à cultura, a elaboração de diagnósticos territoriais e o planejamento de políticas públicas voltadas ao fortalecimento da produção cultural, à valorização da diversidade e ao desenvolvimento regional.",
] as const;

import type { ProtoRichRun } from "@/components/ProtoPanel/ProtoRichParagraphs";

// Textos do painel de exportação (Figma "Exportação", Power BI "exportacao" e
// a entrada "exportacao" do Contentful). Ficam fora dos componentes para a
// página (servidor) e o painel (cliente) lerem a mesma redação.

// Selo da capa quando o Contentful não responde.
export const EXPORTACAO_MACROTHEME = "Economia e Renda";

// Entrada "panels" do Contentful com os textos (a do Power BI que este substitui).
export const EXPORTACAO_PANEL_ID = "exportacao";

export const EXPORTACAO_TITLE = "Exportação";

// Fallback da capa: o texto de abertura do Figma.
export const EXPORTACAO_LEAD =
  "Veja quanto o Nordeste exporta, quais produtos saem, para quais países vão e como cada estado participa.";

// Fonte da imagem baixada. INTENTIONAL: a página não repete a linha "Fonte dos
// dados" acima do botão do catálogo, que o Figma tem (pedido da equipe para os
// painéis novos, 30/11/2026).
export const EXPORTACAO_SOURCE =
  "Fonte: Secretaria de Comércio Exterior (SECEX) · Data Nordeste";

// Linha "Fonte dos dados" acima do botão do catálogo, do feedback dos painéis
// (12/2026), como na imunização e no IDHM.
export const EXPORTACAO_DATA_SOURCE =
  "Fonte dos dados: Secretaria de Comércio Exterior (SECEX).";

export const EXPORTACAO_VALUE_LABELS = {
  fob: "Valor líquido FOB (US$)",
  kg: "Quilograma líquido (Kg)",
  valorMedio: "Valor médio (US$/Kg)",
  parte: "Parte do valor exportado pela área",
} as const;

// Títulos dos cards, na ordem do Figma. O primeiro número da aba Geral diz
// "considerando o domicílio fiscal da empresa", como no Power BI: o município
// é o do estabelecimento que registrou a venda, não o da produção.
export const EXPORTACAO_CARD_TITLES = {
  fobGeral:
    "Valor líquido FOB (US$), considerando o domicílio fiscal da empresa",
  fob: "Valor líquido FOB (US$)",
  kg: "Peso líquido das exportações (Kg)",
  mundo: "Destino das exportações por valor líquido FOB (US$)",
  serieAnual: "Dinâmica temporal do valor líquido FOB exportado (US$)",
  estados: "Valor líquido FOB das exportações por estado (US$)",
  secoesFob: "Seções de produtos exportados por valor líquido FOB (US$)",
  secoesKg: "Seções de produtos por quilograma líquido exportado (Kg)",
  serieMensal: "Dinâmica mensal do valor líquido FOB exportado (US$)",
  valorMedio: "Valor médio das exportações por produto (US$/kg)",
  produtosFob: "Produtos exportados por valor líquido FOB (US$)",

  // Feedback da aba Produto (12/2026), ponto 20: o mesmo nome do big number.
  produtosKg: "Peso líquido das exportações (Kg)",
  mapa: "Origem das exportações por valor líquido FOB (US$)",
  fatia: "Fatia de mercado dos estados nas exportações",
  destinos: "Top 10 destinos das exportações por valor líquido FOB (US$)",
} as const;

// "valor líquido *Free on Board* (FOB)" em negrito, com o termo estrangeiro em
// itálico, como a equipe de conteúdo marcou no PDF da revisão (12/2026).
const fobTermo = (inicio: string): ProtoRichRun[] => [
  { bold: `${inicio} ` },
  { bold: "Free on Board", italic: true },
  { bold: " (FOB)" },
];

const DOMICILIO_FISCAL =
  "A atribuição geográfica das exportações considera o domicílio fiscal da empresa exportadora, que não corresponde necessariamente ao local de produção das mercadorias.";

const SISTEMA_HARMONIZADO =
  "O SH é uma nomenclatura internacional utilizada para a classificação de mercadorias comercializadas entre países. Está organizado em 21 seções e 97 capítulos, agrupando os produtos de acordo com suas características, natureza e grau de elaboração.";

// Textos dos ⓘ. Os da aba Geral vêm do feedback de conteúdo (12/2026), em
// parágrafos com negrito; os da aba Produto, do mesmo feedback (pontos 14 a 21).
export const EXPORTACAO_INFO = {
  fobProduto: [
    [
      "O ",
      ...fobTermo("valor líquido"),
      ", expresso em dólares americanos (US$), corresponde ao valor das mercadorias exportadas no mês e ano de referência, considerando seu preço no ponto de embarque no país de origem, sem incluir os custos de frete e seguro internacionais.",
    ],
    [DOMICILIO_FISCAL],
  ],
  fobGeral: [
    [
      "O ",
      ...fobTermo("valor líquido"),
      ", expresso em dólares americanos (US$), corresponde ao valor das mercadorias exportadas no mês de referência, considerando seu preço no ponto de embarque no país de origem, sem incluir os custos de frete e seguro internacionais.",
    ],
    [DOMICILIO_FISCAL],
  ],

  // Peso dos big numbers das abas Geral e Produto (mesmo texto nas duas).
  kgBigNumber: [
    [
      { bold: "Peso líquido total" },
      " das mercadorias exportadas no mês de referência, expresso em quilogramas (kg), sem considerar o peso das embalagens e dos demais materiais utilizados no acondicionamento e transporte das mercadorias.",
    ],
  ],
  mundo:
    "Valor FOB exportado pelo recorte para cada país no mês. O Brasil aparece como destino por causa do registro do comércio exterior: vendas a empresas estrangeiras com pagamento em moeda estrangeira em que o produto fica no país, mercadorias entregues no Brasil para compor outros produtos exportados, abastecimento de aviões e navios ou falhas em registros manuais. Países muito pequenos para a escala do mapa (como Singapura) não aparecem nele.",
  serieAnual: [
    [
      "Dinâmica temporal do ",
      ...fobTermo("valor líquido"),
      ", expresso em dólares americanos (US$), corresponde ao valor das mercadorias exportadas no mês de referência, considerando seu preço no ponto de embarque no país de origem, sem incluir os custos de frete e seguro internacionais.",
    ],
    [DOMICILIO_FISCAL],
  ],

  estados: [
    [
      ...fobTermo("Valor líquido"),
      ", expresso em dólares americanos (US$), corresponde ao valor das mercadorias exportadas por cada estado pertencente à área de interesse selecionada, em dólares americanos (US$), considerando o mês e o ano de referência. Os estados são ordenados de forma decrescente, permitindo identificar aqueles com os maiores valores de exportação.",
    ],
    [DOMICILIO_FISCAL],
  ],
  secoesFob: [
    [
      ...fobTermo("Valor líquido"),
      ", expresso em dólares americanos (US$), corresponde ao valor das mercadorias exportadas por seção de produtos do Sistema Harmonizado (SH), considerando o mês, o ano e o recorte geográfico selecionados.",
    ],
    [SISTEMA_HARMONIZADO],
    [
      `As seções são ordenadas de forma decrescente pelo valor FOB, permitindo identificar os grupos de produtos com maior participação no valor das exportações. ${DOMICILIO_FISCAL}`,
    ],
  ],
  secoesKg: [
    [
      { bold: "Peso líquido das mercadorias exportadas" },
      ", expresso em quilogramas (kg), por seção de produtos do Sistema Harmonizado (SH), considerando o mês, o ano e o recorte geográfico selecionados. O peso líquido corresponde ao peso das mercadorias, sem incluir suas embalagens.",
    ],
    [SISTEMA_HARMONIZADO],
    [
      `As seções são ordenadas de forma decrescente pelo peso líquido exportado, permitindo identificar os grupos de produtos com maior participação no volume físico das exportações. ${DOMICILIO_FISCAL}`,
    ],
  ],
  serieMensal: [
    [
      "O ",
      ...fobTermo("valor líquido"),
      `, expresso em dólares americanos (US$), corresponde ao valor das mercadorias exportadas, considerando seu preço no ponto de embarque no país de origem, sem incluir os custos de frete e seguro internacionais. ${DOMICILIO_FISCAL}`,
    ],
    [
      "A comparação entre os meses permite identificar as variações no valor das exportações ao longo do ano.",
    ],
  ],

  // "selecionado", não o "seleccionado" que veio no feedback (grafia de
  // Portugal).
  valorMedio: [
    [
      "O ",
      { bold: "valor médio das exportações por produto" },
      ", classificadas segundo as posições do Sistema Harmonizado (SH4), considerando o mês, o ano e o recorte geográfico selecionado. Esse indicador é calculado dividindo-se o valor líquido ",
      { italic: "Free on Board" },
      " (FOB) total das exportações de cada produto pelo respectivo peso líquido exportado, sendo expresso em dólares americanos por quilograma (US$/kg).",
    ],
    [
      "Os produtos foram ordenados de forma decrescente pelo valor médio por quilograma. O gráfico utiliza uma escala logarítmica para facilitar a visualização de produtos com valores de diferentes ordens de grandeza.",
    ],
    [DOMICILIO_FISCAL],
  ],
  produtosFob: [
    [
      "Os ",
      { bold: "produtos exportados por " },
      ...fobTermo("valor líquido"),
      ", considerando o mês, o ano e o recorte geográfico selecionados. Esses foram ordenados de forma decrescente pelo valor FOB, permitindo identificar aqueles com maior contribuição para o valor total das exportações.",
    ],
    [
      `O valor FOB corresponde ao preço das mercadorias no ponto de embarque no país de origem, sem incluir os custos de frete e seguro internacionais. Os produtos foram classificados segundo as posições do Sistema Harmonizado (SH4). ${DOMICILIO_FISCAL}`,
    ],
  ],
  produtosKg: [
    [
      "Os produtos são apresentados por peso líquido exportado, expresso em quilogramas (kg), considerando o mês, o ano e o recorte geográfico selecionados. Os produtos são classificados segundo as posições do Sistema Harmonizado (SH4), sendo que o peso líquido corresponde ao peso das mercadorias exportadas, sem considerar o peso das embalagens.",
    ],
    [
      "Os produtos foram ordenados de forma decrescente pelo peso líquido exportado, permitindo identificar aqueles com maior representatividade em termos de massa nas exportações.",
    ],
    [DOMICILIO_FISCAL],
  ],
  mapa: [
    [
      "Distribuição espacial do ",
      ...fobTermo("valor líquido"),
      " das mercadorias exportadas por município, expresso em dólares americanos (US$), considerando o mês, o ano e a área de interesse selecionados. O valor FOB corresponde ao valor das mercadorias no ponto de embarque no país de origem, sem incluir os custos de frete e seguro internacionais.",
    ],
    [DOMICILIO_FISCAL],
  ],
  fatia: [
    [
      "Participação percentual de cada estado no ",
      ...fobTermo("valor líquido"),
      " total das exportações da área de interesse selecionada, considerando o mesmo mês de referência em cada ano disponível (2010 e a partir de 2020).",
    ],
    [
      "O percentual é calculado dividindo-se o valor FOB das exportações de cada estado pelo valor FOB total das exportações da área de interesse, no respectivo mês e ano, e multiplicando-se o resultado por 100.",
    ],
    [
      "As diferentes cores representam os anos analisados, permitindo identificar mudanças na participação de cada estado no valor total das exportações ao longo do tempo.",
    ],
  ],
  destinos: [
    [
      "Os dez países de destino das exportações com os maiores valores ",
      ...fobTermo("líquidos"),
      ", expressos em dólares americanos (US$), considerando o mês, o ano e o recorte geográfico selecionados. Os países são ordenados de forma decrescente pelo valor FOB, permitindo identificar os principais mercados de destino das mercadorias exportadas.",
    ],
    [
      `O valor FOB corresponde ao valor das mercadorias no ponto de embarque no país de origem, sem incluir os custos de frete e seguro internacionais. ${DOMICILIO_FISCAL}`,
    ],
  ],
} as const;

export const EXPORTACAO_SAIBA_MAIS_TITLE = "Saiba mais";

// Resumo do Figma; os parágrafos são o "Saiba mais" da entrada "exportacao"
// do Contentful (02/12/2026).
export const EXPORTACAO_SAIBA_MAIS_SUMMARY =
  "Exportação é a venda de mercadorias para outros países. O valor FOB considera o preço da mercadoria no ponto de embarque, sem frete e seguro internacionais.";

export const EXPORTACAO_SAIBA_MAIS_PARAGRAPHS = [
  "A exportação consiste na venda de bens e serviços para outros países, permitindo que produtos gerados em determinado território sejam comercializados no mercado internacional. Além de gerar receitas e movimentar a economia, as exportações contribuem para a inserção de estados e municípios nas cadeias globais de produção e comércio, revelando características importantes da estrutura produtiva regional.",
  "O desempenho das exportações revela características da estrutura produtiva dos territórios, evidenciando os setores econômicos com maior capacidade de inserção internacional e as principais relações comerciais estabelecidas com outros países. A análise dessas informações permite identificar os produtos mais exportados, os principais mercados de destino e as transformações ocorridas no perfil exportador ao longo do tempo.",
  "Para garantir a comparabilidade das informações em escala internacional, os produtos exportados são classificados segundo o Sistema Harmonizado (SH), uma nomenclatura utilizada por diversos países para classificar mercadorias de acordo com suas seções e categorias.",
  [
    "Entre os indicadores utilizados para analisar as exportações estão o valor líquido FOB e o quilograma líquido exportado. O valor FOB (",
    { italic: "Free on Board" },
    ") representa o valor da mercadoria no país de origem, sem incluir custos de transporte e seguro internacional, sendo amplamente utilizado para avaliar o desempenho comercial e a competitividade dos produtos. Já o quilograma líquido exportado corresponde à quantidade física efetivamente comercializada, desconsiderando embalagens e materiais que não integram o produto.",
  ],
  "Os dados disponibilizados pela Secretaria de Comércio Exterior (SECEX) permitem compreender a participação dos territórios abrangidos pelo Data Nordeste no comércio internacional, identificar especializações produtivas e acompanhar a diversificação das exportações. Se apropriar dessas informações é relevante para elaboração de estudos, diagnósticos territoriais e estratégias voltadas ao desenvolvimento regional, à diversificação econômica e ao fortalecimento da competitividade dos territórios.",
] as const;

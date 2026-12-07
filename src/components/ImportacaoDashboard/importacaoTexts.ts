// Textos do painel de importação (seção "importacao" do protótipo navegável,
// "i" das seções 18 e 19 do Doc "Texto base (i) painéis 2.0", versão de
// 04/12/2026). Ficam fora dos componentes para a página (servidor) e o painel
// (cliente) lerem a mesma redação.

// Selo da capa quando o Contentful não responde.
export const IMPORTACAO_MACROTHEME = "Economia e Renda";

// Entrada "panels" do Contentful (o link do protótipo é
// "/data-panel/importacao"). Sem a entrada, a página usa os textos daqui e não
// mostra relacionados.
export const IMPORTACAO_PANEL_ID = "importacao";

export const IMPORTACAO_TITLE = "Importação";

// Fallback da capa: o texto de abertura do protótipo.
export const IMPORTACAO_LEAD =
  "Veja quanto o Nordeste importa, de quais países vêm os produtos e quais municípios mais compram.";

// Fonte da imagem baixada (a mesma da exportação: SECEX).
export const IMPORTACAO_SOURCE =
  "Fonte: Secretaria de Comércio Exterior (SECEX) · Data Nordeste";

export const IMPORTACAO_VALUE_LABELS = {
  fob: "Valor líquido FOB (US$)",
  kg: "Quilograma líquido (Kg)",
  valorMedio: "Valor médio (US$/kg)",
} as const;

// Títulos dos cards, na ordem do protótipo; os do Doc quando diferem (a
// série é "Dinâmica temporal", como nos outros painéis do Figma).
export const IMPORTACAO_CARD_TITLES = {
  fobGeral:
    "Valor líquido FOB (US$), considerando o domicílio fiscal da empresa",
  kgGeral: "Quilograma líquido importado (Kg)",
  serieAnual: "Dinâmica temporal do valor líquido FOB importado (US$)",
  mapa: "Destinos das importações no Brasil por valor líquido FOB (US$)",
  paises: "Países de origem das importações por valor líquido FOB (US$)",
  secoes: "Valor líquido FOB importado por seção de produto (US$)",
  fob: "Valor líquido FOB (US$)",
  kg: "Quilograma do produto (Kg)",
  serieValorMedio: "Dinâmica mensal do valor médio importado (US$/kg)",
  valorMedio: "Valor médio das importações por produto (US$/kg)",
  municipios: "Maiores municípios importadores por valor líquido FOB (US$)",
  produtosFob: "Produtos importados por valor líquido FOB (US$)",
  produtosKg: "Produtos importados por quilograma líquido (Kg)",
} as const;

// Textos dos ⓘ (Doc, seções 18 e 19).
export const IMPORTACAO_INFO = {
  fobGeral:
    "Valor total das mercadorias importadas, em dólares dos Estados Unidos, no local de embarque no exterior. FOB (Free on Board) considera o valor da mercadoria até o embarque e exclui o frete e o seguro internacionais. No painel, esse valor é atribuído ao município onde a empresa importadora está registrada para fins fiscais.",
  kgGeral:
    "Peso total das mercadorias importadas no território e no período selecionados, em quilogramas, descontado o peso das embalagens.",
  serieAnual:
    "Valor das mercadorias importadas pelo território selecionado, em dólares dos Estados Unidos, sem incluir o frete e o seguro internacionais. A comparação usa o mesmo mês em todos os anos exibidos.",
  mapa: "Valor das importações no território e no período selecionados, em dólares dos Estados Unidos, por município de domicílio fiscal da empresa importadora. A cor de cada município indica a faixa de valor importado. O valor FOB corresponde ao valor das mercadorias no local de embarque no exterior, sem incluir o frete e o seguro internacionais.",
  paises:
    "Valor das importações do território e do período selecionados, em dólares dos Estados Unidos, por país de origem. Os países são ordenados do maior para o menor valor importado. Role a lista para consultar os demais países.",
  secoes:
    "Valor das importações de cada seção de produtos no território e no período selecionados, em dólares dos Estados Unidos, sem incluir o frete e o seguro internacionais. As seções representam grandes grupos de mercadorias. Role a lista para consultar todas as seções.",
  fob: "Valor das mercadorias importadas no território e no período selecionados, em dólares dos Estados Unidos. A sigla FOB (Free on Board) indica que o valor é medido no local de embarque no exterior, sem incluir o frete e o seguro internacionais. O filtro de Seção permite consultar o valor importado de um grupo específico de produtos.",
  kg: "Peso das mercadorias importadas no território e no período selecionados, em quilogramas, descontado o peso das embalagens. O filtro de Seção permite consultar o peso importado de um grupo específico de produtos.",
  serieValorMedio:
    "Evolução, mês a mês, do valor médio por quilograma das mercadorias importadas no território e no ano selecionados. Em cada mês, o indicador é calculado dividindo o valor FOB total pelo peso líquido total importado. O filtro de Seção permite acompanhar essa evolução para um grupo específico de produtos.",
  valorMedio:
    "Valor médio por quilograma de cada produto importado no território e no período selecionados, calculado dividindo o valor FOB pelo peso líquido importado. O filtro de Seção permite consultar os produtos de uma seção específica.",
  municipios:
    "Municípios com os maiores valores de importação no território e no período selecionados, em dólares dos Estados Unidos. O valor FOB exclui o frete e o seguro internacionais e é atribuído ao município de domicílio fiscal da empresa importadora. O filtro de Seção permite consultar os maiores importadores de um grupo específico de produtos.",
  produtosFob:
    "Valor das importações de cada produto no território e no período selecionados, em dólares dos Estados Unidos, sem incluir o frete e o seguro internacionais. O filtro de Seção permite comparar os valores dos produtos de uma seção específica.",
  produtosKg:
    "Peso líquido importado de cada produto no território e no período selecionados, em quilogramas, descontado o peso das embalagens. O filtro de Seção permite comparar o peso importado dos produtos de uma seção específica.",
} as const;

export const IMPORTACAO_SAIBA_MAIS_TITLE = "Saiba mais sobre as importações";

// Resumo e parágrafos do protótipo; quando a entrada do Contentful existir,
// conferir se o "Saiba mais" dela é mais completo (como na exportação).
export const IMPORTACAO_SAIBA_MAIS_SUMMARY =
  "Importação é a compra de mercadorias de outros países. O valor FOB considera o preço da mercadoria no ponto de embarque, sem frete e seguro internacionais.";

export const IMPORTACAO_SAIBA_MAIS_PARAGRAPHS = [
  "O painel permite comparar países de origem, produtos e municípios ao longo do tempo.",
  "As informações ajudam a entender do que a economia do Nordeste depende do exterior.",
] as const;

export const IMPORTACAO_EMPTY_RANKING = "Sem importação neste recorte.";

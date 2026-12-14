// Textos do painel de importação (seção "importacao" do protótipo navegável;
// os ⓘ ficam em `importacaoInfo.tsx`). Ficam fora dos componentes para a página (servidor) e o painel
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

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

// Linha "Fonte dos dados" acima do botão do catálogo, da linha "Importação"
// da aba "Fontes dos painéis" do Doc de revisão dos painéis (12/2026).
export const IMPORTACAO_DATA_SOURCE =
  "Fonte dos dados: Secretaria de Comércio Exterior (SECEX).";

// "Saiba mais" da revisão (seção 19 do Doc): só "Saiba mais" no título e o
// texto inteiro à vista, sem "Ler mais".
export const IMPORTACAO_SAIBA_MAIS_TITLE = "Saiba mais";

export const IMPORTACAO_SAIBA_MAIS_SUMMARY =
  "Importação corresponde à entrada de bens e serviços provenientes de outros países para abastecer o mercado interno. Esse processo faz parte das relações comerciais internacionais e permite que empresas, governos e consumidores tenham acesso a produtos, insumos, máquinas, tecnologias e matérias-primas do exterior.";

export const IMPORTACAO_SAIBA_MAIS_PARAGRAPHS = [
  "Os dados de importação permitem identificar os principais produtos adquiridos no exterior, analisar a participação dos territórios no comércio internacional e acompanhar mudanças nos fluxos comerciais ao longo do tempo. Para acompanhar essas movimentações, os produtos importados são classificados segundo o Sistema Harmonizado (SH), uma nomenclatura adotada internacionalmente que organiza as mercadorias em diferentes seções e categorias, facilitando a comparação entre países e territórios.",
  "Entre os indicadores utilizados para analisar as importações estão o valor líquido FOB e o quilograma líquido importado. O valor FOB (Free on Board) considera apenas o valor da mercadoria no país de origem, sem incluir custos de transporte e seguro internacional, possibilitando uma análise mais precisa do valor comercial dos produtos. Já o quilograma líquido importado representa a quantidade física efetivamente comercializada, desconsiderando embalagens e outros materiais que não fazem parte do produto.",
  "Os dados de importação disponibilizados pela Secretaria de Comércio Exterior (SECEX) contribuem para compreender a inserção dos territórios no comércio internacional, identificar a dependência de determinados produtos ou mercados fornecedores e acompanhar transformações nas atividades econômicas. Essas informações são importantes para estudos sobre desenvolvimento econômico, competitividade, estrutura produtiva e planejamento de políticas voltadas ao fortalecimento das economias regionais.",
] as const;

export const IMPORTACAO_EMPTY_RANKING = "Sem importação neste recorte.";

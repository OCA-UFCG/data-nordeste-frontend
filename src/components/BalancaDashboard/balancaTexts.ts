// Textos do painel Exportação vs. Importação (seção "balanca" do protótipo
// navegável dos painéis, 09/11/2026). Ficam fora dos componentes para a
// página (servidor) e o painel (cliente) lerem a mesma redação.

// Selo da capa quando o Contentful não responde.
export const BALANCA_MACROTHEME = "Economia e Renda";

// Entrada "panels" do Contentful com os textos da capa e os relacionados.
// IMPORTANT: o título da entrada no Contentful é "importacao_exportacao",
// nessa ordem (mesmo id do post em EXPERIMENTAL_PANELS); sem a entrada, a
// página usa os textos daqui e não mostra relacionados.
export const BALANCA_PANEL_ID = "importacao_exportacao";

export const BALANCA_TITLE = "Exportação vs. Importação";

// Fallback da capa: o texto de abertura do protótipo.
export const BALANCA_LEAD =
  "Compare o que o Nordeste vende e compra de outros países, por mês, por ano e por município.";

// Fonte da imagem baixada dos cards.
export const BALANCA_SOURCE =
  "Fonte: Secretaria de Comércio Exterior (SECEX) · Data Nordeste";

// Linha "Fonte dos dados" acima do botão do catálogo, da aba "Fontes dos
// painéis" e do Power BI (revisão de conteúdo, Jéssica, 11/12/2026).
export const BALANCA_DATA_SOURCE =
  "Fonte dos dados: Secretaria de Comércio Exterior (SECEX).";

export const BALANCA_SERIES_LABELS = {
  saldo: "Saldo da balança comercial",
  exportacao: "Exportação",
  importacao: "Importação",
  corrente: "Corrente comercial (US$)",
} as const;

// Títulos dos cards, na ordem do protótipo.
export const BALANCA_CARD_TITLES = {
  saldo: "Saldo da balança comercial (US$)",
  corrente: "Corrente comercial (US$)",
  mapa: "Corrente comercial (US$)",
  saldoMensal:
    "Saldo mensal da balança comercial (US$): Exportação − Importação",
  saldoAnual: "Saldo anual da balança comercial (US$): Exportação − Importação",
  correnteMensal: "Corrente comercial mensal (US$): Exportação + Importação",
  correnteAnual: "Corrente comercial anual (US$): Exportação + Importação",
} as const;

// Textos dos ⓘ: seção "17) Exportação vs. Importação" do "Texto base (i)
// painéis 2.0" (versão de 04/12/2026). O ponto final que faltava em "corrente"
// e "mapa" no documento foi acrescentado.
export const BALANCA_INFO = {
  saldo:
    "Diferença entre o valor das exportações e o das importações no território e no período selecionados. O saldo é positivo (superávit) quando as exportações superam as importações e negativo (déficit) quando as importações superam as exportações.",
  corrente:
    "Soma dos valores das exportações e das importações no território e no período selecionados. Indica o valor total das trocas comerciais com o exterior, representando a inserção da economia no comércio internacional.",
  mapa: "Soma dos valores das exportações e das importações de cada município no período selecionado, em dólares dos Estados Unidos. As operações são atribuídas ao município de domicílio fiscal da empresa exportadora ou importadora. Indica a inserção da economia no comércio internacional.",
  saldoMensal:
    "Diferença, mês a mês, entre os valores das exportações e das importações do território selecionado. O mês registra superávit quando as exportações superam as importações, déficit quando ocorre o inverso e saldo zero quando os valores são iguais.",
  saldoAnual:
    "Diferença entre o valor das exportações e o das importações do território selecionado em cada ano. Valores positivos indicam superávit e valores negativos indicam déficit.",
  correnteMensal:
    "Soma dos valores das exportações e das importações em cada mês do período selecionado, em dólares dos Estados Unidos. Os valores de exportação e importação são apresentados separadamente para mostrar quanto cada operação representa no total mensal das trocas comerciais com o exterior.",
  correnteAnual:
    "Soma dos valores das exportações e das importações do território selecionado em cada ano apresentado, em dólares dos Estados Unidos. Os dois valores são apresentados separadamente para mostrar quanto cada um representa no total anual.",
} as const;

// Título curto e texto da revisão de conteúdo (Jéssica, 11/12/2026): o 1º
// parágrafo é o resumo e os outros dois vêm logo abaixo, sem "Ler mais"
// (`alwaysOpen` na página).
export const BALANCA_SAIBA_MAIS_TITLE = "Saiba mais";

export const BALANCA_SAIBA_MAIS_SUMMARY =
  "A relação entre importações e exportações permite compreender como estados e municípios participam do comércio internacional. Enquanto as exportações correspondem à venda de bens e serviços para outros países, as importações representam a entrada desses produtos e serviços provenientes do exterior. Em conjunto, esses fluxos revelam o grau de integração dos territórios com os mercados globais e sua inserção nas dinâmicas econômicas internacionais.";

export const BALANCA_SAIBA_MAIS_PARAGRAPHS = [
  "Além dos valores do que é comercializado, a balança comercial indica a diferença entre o valor exportado e o valor importado em determinado período, o que permite identificar situações de superávit ou déficit comercial. Já a corrente comercial representa a soma das exportações e importações, sendo utilizada para medir o volume total das trocas realizadas com o mercado externo.",
  "Em conjunto, essas informações contribuem para a análise da competitividade econômica, da estrutura produtiva e das relações comerciais dos territórios, subsidiando o fomento de estudos e criação de estratégias voltadas ao desenvolvimento econômico e à inserção internacional das economias locais.",
] as const;

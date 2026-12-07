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

// Fonte da imagem baixada (o painel não repete a linha "Fonte dos dados"
// acima do botão do catálogo, regra dos painéis novos de 30/11/2026).
export const BALANCA_SOURCE =
  "Fonte: Secretaria de Comércio Exterior (SECEX) · Data Nordeste";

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

export const BALANCA_SAIBA_MAIS_TITLE = "Saiba mais sobre a balança comercial";

export const BALANCA_SAIBA_MAIS_SUMMARY =
  "A balança comercial é a diferença entre exportações e importações. A corrente comercial é a soma das duas.";

export const BALANCA_SAIBA_MAIS_PARAGRAPHS = [
  "Quando as exportações superam as importações, há superávit. Quando acontece o contrário, há déficit.",
  "A corrente comercial indica o tamanho das trocas com outros países.",
] as const;

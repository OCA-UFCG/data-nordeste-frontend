// Textos do painel Exportação vs. Importação (seção "balanca" do protótipo
// navegável dos painéis, 09/11/2026). Ficam fora dos componentes para a
// página (servidor) e o painel (cliente) lerem a mesma redação.

// Selo da capa quando o Contentful não responde.
export const BALANCA_MACROTHEME = "Economia e Renda";

// Entrada "panels" do Contentful com os textos da capa e os relacionados.
// IMPORTANT: id provisório, a conferir no Contentful; sem a entrada, a página
// usa os textos daqui e não mostra relacionados.
export const BALANCA_PANEL_ID = "exportacao_importacao";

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

// Textos dos ⓘ: os dos gráficos e do mapa são os do protótipo (o PDF "Texto
// base (i) painéis 2.0" não tem este painel); os dos números seguem a mesma
// redação.
export const BALANCA_INFO = {
  saldo:
    "Exportações menos importações no mês, em valor FOB (US$). Valor negativo indica déficit.",
  corrente: "Exportações somadas às importações no mês, em valor FOB (US$).",
  mapa: "Soma das exportações e importações de cada município, em dólares.",
  saldoMensal:
    "Exportações menos importações em cada mês do ano. Barras abaixo de zero indicam déficit.",
  saldoAnual:
    "Exportações menos importações em cada ano. Barras abaixo de zero indicam déficit.",
  correnteMensal: "Exportações somadas às importações em cada mês do ano.",
  correnteAnual: "Exportações somadas às importações em cada ano.",
} as const;

export const BALANCA_SAIBA_MAIS_TITLE = "Saiba mais sobre a balança comercial";

export const BALANCA_SAIBA_MAIS_SUMMARY =
  "A balança comercial é a diferença entre exportações e importações. A corrente comercial é a soma das duas.";

export const BALANCA_SAIBA_MAIS_PARAGRAPHS = [
  "Quando as exportações superam as importações, há superávit. Quando acontece o contrário, há déficit.",
  "A corrente comercial indica o tamanho das trocas com outros países.",
] as const;

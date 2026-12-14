import type { QgisClass } from "@/features/panelMap/geodataTypes";

// Faixas de desenvolvimento humano do PNUD (`ID_CL` do protótipo). O IDHM tem
// três casas, então "até 0,499" e "de 0,500" não deixam valor de fora.
// Semântica do QGIS: a 1ª fechada nos dois lados, as demais abertas embaixo.
// Rótulos no padrão da legenda do IDH, pedido do feedback dos painéis
// (12/2026, aba IDHM, mapa item 2). INTENTIONAL: o IDH escreve "≤ 0,5"; aqui
// é "< 0,5" porque no PNUD um IDHM de 0,500 já é "Baixo".
export const IDHM_CLASSES: readonly QgisClass[] = [
  { lower: 0, upper: 0.499, label: "Muito baixo (< 0,5)", color: "#BF1621" },
  {
    lower: 0.499,
    upper: 0.599,
    label: "Baixo (≥ 0,5 - < 0,6)",
    color: "#F5791A",
  },
  {
    lower: 0.599,
    upper: 0.699,
    label: "Médio (≥ 0,6 - < 0,7)",
    color: "#FFBE20",
  },
  {
    lower: 0.699,
    upper: 0.799,
    label: "Alto (≥ 0,7 - < 0,8)",
    color: "#00BD47",
  },
  { lower: 0.799, upper: 1, label: "Muito alto (≥ 0,8)", color: "#769FFF" },
];

/**
 * Faixa de desenvolvimento de um IDHM, com a mesma regra do mapa: o limite de
 * cima é inclusivo.
 *
 * @example classifyIdhm(0.772).label // "Alto (≥ 0,7 - < 0,8)"
 */
export const classifyIdhm = (idhm: number): QgisClass =>
  IDHM_CLASSES.find(({ upper }) => idhm <= upper) ??
  IDHM_CLASSES[IDHM_CLASSES.length - 1];

import type { QgisClass } from "@/features/panelMap/geodataTypes";

// Faixas de desenvolvimento humano do PNUD (`ID_CL` do protótipo). O IDHM tem
// três casas, então "até 0,499" e "de 0,500" não deixam valor de fora.
// Semântica do QGIS: a 1ª fechada nos dois lados, as demais abertas embaixo.
export const IDHM_CLASSES: readonly QgisClass[] = [
  { lower: 0, upper: 0.499, label: "Muito baixo", color: "#BF1621" },
  { lower: 0.499, upper: 0.599, label: "Baixo", color: "#F5791A" },
  { lower: 0.599, upper: 0.699, label: "Médio", color: "#FFBE20" },
  { lower: 0.699, upper: 0.799, label: "Alto", color: "#00BD47" },
  { lower: 0.799, upper: 1, label: "Muito alto", color: "#769FFF" },
];

/**
 * Faixa de desenvolvimento de um IDHM, com a mesma regra do mapa: o limite de
 * cima é inclusivo.
 *
 * @example classifyIdhm(0.772).label // "Alto"
 */
export const classifyIdhm = (idhm: number): QgisClass =>
  IDHM_CLASSES.find(({ upper }) => idhm <= upper) ??
  IDHM_CLASSES[IDHM_CLASSES.length - 1];

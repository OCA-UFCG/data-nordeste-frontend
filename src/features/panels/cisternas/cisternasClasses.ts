import type { QgisClass } from "@/features/panelMap/geodataTypes";

// Classes do mapa de cisternas (Figma), pelo total de cisternas do município.
// Semântica do QGIS: a 1ª fechada nos dois lados, as demais abertas embaixo;
// por isso "1 a 1.000" começa acima de zero e só o 0 cai em "0".
// WARNING: o topo é MAX_SAFE_INTEGER e não Infinity, como em saudeClasses: a
// condição vira expressão de estilo do MapLibre, que não aceita Infinity em JSON.
// Conferido no banco (Nordeste 2026, gamma, 01/12/2026): 528 municípios com 0
// cisternas, 791 com 1 a 1.000, 408 com 1.001 a 3.000 e 67 acima de 3.000. O
// maior é Itapipoca (CE), com 12.789.
export const CISTERNAS_MAP_CLASSES: readonly QgisClass[] = [
  { lower: 0, upper: 0, label: "0", color: "#ADE5F4" },
  { lower: 0, upper: 1000, label: "1 a 1.000", color: "#35B2DB" },
  { lower: 1000, upper: 3000, label: "1.001 a 3.000", color: "#1995C1" },
  {
    lower: 3000,
    upper: Number.MAX_SAFE_INTEGER,
    label: "Mais de 3.000",
    color: "#1A6184",
  },
];

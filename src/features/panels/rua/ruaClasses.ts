import type { QgisClass } from "@/features/panelMap/geodataTypes";

// Faixas do mapa do protótipo (`RU_CL`), em pessoas em situação de rua por
// município. Zero é uma classe de verdade (981 dos 1.794 municípios do
// Nordeste em março/2026), não "sem dado". A última fica aberta: Fortaleza,
// o maior, tinha 11.966 em 2026.
// Semântica do QGIS: a 1ª fechada nos dois lados, as demais abertas embaixo;
// com contagens inteiras, "1 a 10" é (0, 10].
export const RUA_MAP_CLASSES: readonly QgisClass[] = [
  { lower: 0, upper: 0, label: "0", color: "#EFB2CC" },
  { lower: 0, upper: 10, label: "1 a 10", color: "#E482A9" },
  { lower: 10, upper: 50, label: "11 a 50", color: "#D65384" },
  { lower: 50, upper: 100, label: "51 a 100", color: "#C53D69" },
  { lower: 100, upper: 500, label: "101 a 500", color: "#8D2744" },
  {
    lower: 500,
    upper: Number.MAX_SAFE_INTEGER,
    label: "Mais de 500",
    color: "#47101F",
  },
];

import type { QgisClass } from "@/features/panelMap/geodataTypes";

// Classes do mapa do protótipo (`CLASSES`), em % de pessoas quilombolas sobre a
// população do município. "Sem registro" é o 0% exato: 914 dos 1.794
// municípios do Nordeste (gamma, 01/12/2026).
// Semântica do QGIS: a 1ª fechada nos dois lados, as demais abertas embaixo;
// por isso "0% a 5%" começa acima de zero. "> 50%" no lugar de "Mais de
// 50%" (feedback dos painéis, 10/12/2026).
export const QUILOMBOLA_MAP_CLASSES: readonly QgisClass[] = [
  { lower: 0, upper: 0, label: "Sem registro", color: "#DCDBDC" },
  { lower: 0, upper: 5, label: "0% a 5%", color: "#F6D4E3" },
  { lower: 5, upper: 20, label: "5,01% a 20%", color: "#E482A9" },
  { lower: 20, upper: 50, label: "20,01% a 50%", color: "#AA2C51" },
  { lower: 50, upper: 100, label: "> 50%", color: "#76253C" },
];

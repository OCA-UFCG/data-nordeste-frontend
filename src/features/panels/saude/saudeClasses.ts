import type { QgisClass } from "@/features/panelMap/geodataTypes";

// Faixas do mapa do protótipo (`SA_CL`), em número de estabelecimentos por
// município. O protótipo fecha a última em 8.000; aqui ela fica aberta
// ("> 3.000", pedido do feedback dos painéis, 12/2026), para um município acima disso não virar "sem dado".
// Fortaleza, o maior, tinha 7.162 em 2025 (gamma, 30/11/2026).
// Semântica do QGIS: a 1ª fechada nos dois lados, as demais abertas embaixo.
export const SAUDE_MAP_CLASSES: readonly QgisClass[] = [
  { lower: 0, upper: 100, label: "0 a 100", color: "#FFC8CC" },
  { lower: 100, upper: 500, label: "101 a 500", color: "#FFA2A8" },
  { lower: 500, upper: 1500, label: "501 a 1.500", color: "#FD6C76" },
  { lower: 1500, upper: 3000, label: "1.501 a 3.000", color: "#F53E4A" },
  {
    lower: 3000,
    upper: Number.MAX_SAFE_INTEGER,
    label: "> 3.000",
    color: "#BF1621",
  },
];

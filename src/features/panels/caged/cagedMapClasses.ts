import type { QgisClass } from "@/features/panelMap/geodataTypes";

// Limites de fora das faixas extremas: nenhum município passa de 10 mil
// vagas de saldo num mês (conferido no gamma, 2025–2026).
const PISO = -1e7;
const TETO = 1e7;

/**
 * Classes do mapa do saldo por município (aba Demografia): as seis faixas e
 * as cores da camada "Legenda do mapa" do Figma, da mais clara (perdeu mais
 * vagas) à mais escura (ganhou mais). Semântica do QGIS: a 1ª fechada nos
 * dois lados, as outras abertas embaixo. As faixas das pontas com "<" e ">"
 * (feedback dos painéis, 12/2026, CAGED, mapa 1).
 *
 * @example CAGED_MAP_CLASSES[2].label // "0 a 50"
 */
export const CAGED_MAP_CLASSES: readonly QgisClass[] = [
  { lower: PISO, upper: -50, label: "< -50", color: "#FEEED5" },
  { lower: -50, upper: 0, label: "-50 a 0", color: "#FABD76" },
  { lower: 0, upper: 50, label: "0 a 50", color: "#F5791A" },
  { lower: 50, upper: 100, label: "50 a 100", color: "#BE4610" },
  { lower: 100, upper: 500, label: "100 a 500", color: "#7A3015" },
  { lower: 500, upper: TETO, label: "> 500", color: "#421508" },
];

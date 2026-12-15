import type { QgisClass } from "@/features/panelMap/geodataTypes";

/**
 * Tabela base dos mapas do comércio exterior: as faixas do Power BI e as cores
 * da camada "Legenda" do Figma. Exportação e Importação derivam dela os
 * rótulos da revisão ("≤ $ 10 mil" … "> $ 1 Bi"); a Balança tem faixas próprias.
 * Semântica do QGIS: a 1ª fechada nos dois lados, as outras abertas embaixo.
 * A última vai até 15 Bi, como no Power BI.
 *
 * @example COMEX_MAP_CLASSES[3].label // "1 Mi – 100 Mi"
 */
export const COMEX_MAP_CLASSES: readonly QgisClass[] = [
  { lower: 0, upper: 1e4, label: "0 – 10 mil", color: "#FFF7ED" },
  { lower: 1e4, upper: 5e5, label: "10 mil – 500 mil", color: "#FCD9AC" },
  { lower: 5e5, upper: 1e6, label: "500 mil – 1 Mi", color: "#F79339" },
  { lower: 1e6, upper: 1e8, label: "1 Mi – 100 Mi", color: "#E65E10" },
  { lower: 1e8, upper: 5e8, label: "100 Mi – 500 Mi", color: "#BE4610" },
  { lower: 5e8, upper: 1e9, label: "500 Mi – 1 Bi", color: "#7A3014" },
  { lower: 1e9, upper: 1.5e10, label: "1 Bi – 15 Bi", color: "#421608" },
];

// Feedback do painel de Exportação (12/2026): rótulos com ≤, > e "$" em
// cada valor, na ordem das faixas de COMEX_MAP_CLASSES.
const EXPORTACAO_LABELS = [
  "≤ $ 10 mil",
  "> $ 10 mil a ≤ $ 500 mil",
  "> $ 500 mil a ≤ $ 1 Mi",
  "> $ 1 Mi a ≤ $ 100 Mi",
  "> $ 100 Mi a ≤ $ 500 Mi",
  "> $ 500 Mi a ≤ $ 1 Bi",
  "> $ 1 Bi",
] as const;

// "> $ 1 Bi" não tem teto: com os 15 Bi do Power BI, o valor acima ficaria sem
// cor. MAX_SAFE_INTEGER como nas outras faixas abertas (cisternas, saúde).
const SEM_TETO = Number.MAX_SAFE_INTEGER;

/**
 * Classes dos dois mapas da exportação (destino por país e origem por
 * município): as faixas e cores do comércio exterior, com os rótulos da
 * Exportação e a última faixa aberta.
 *
 * @example EXPORTACAO_MAP_CLASSES[3].label // "> $ 1 Mi a ≤ $ 100 Mi"
 */
export const EXPORTACAO_MAP_CLASSES: readonly QgisClass[] =
  COMEX_MAP_CLASSES.map((item, index) => ({
    ...item,
    label: EXPORTACAO_LABELS[index],
    upper: index === COMEX_MAP_CLASSES.length - 1 ? SEM_TETO : item.upper,
  }));

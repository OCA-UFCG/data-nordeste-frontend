import type { ChartPoint } from "@/features/panels/chartOptions";
import type { FneBreakdown } from "@/features/panels/fne/fneBreakdowns";
import type { FneVisao } from "@/features/panels/fne/fneFilters";
import { NO_RIDE } from "@/features/panels/fne/fneLabels";
import type { FnePanelData } from "@/features/panels/fne/fnePanel";

export type FneChartKey =
  | "setores"
  | "portes"
  | "estados"
  | "semiarido"
  | "portesPopulacionais"
  | "tipologias"
  | "rides";

type FneOrder = "label" | "value" | readonly string[];

// Ordem do Figma: setores, portes e estados em ordem alfabética; Semiárido e
// porte populacional na ordem das categorias; tipologia e RIDE do maior para
// o menor, com "Fora de RIDE" por último.
const FNE_CHART_ORDER: Record<FneChartKey, FneOrder> = {
  setores: "label",
  portes: "label",
  estados: "label",
  semiarido: ["Dentro do semiárido", "Fora do semiárido"],
  portesPopulacionais: ["Pequeno porte", "Médio porte", "Grande porte"],
  tipologias: "value",
  rides: "value",
};

// Rótulo fora da lista fixa vai para o fim.
const rankIn = (order: readonly string[], label: string) => {
  const rank = order.indexOf(label);

  return rank === -1 ? order.length : rank;
};

const compareBy =
  (order: FneOrder) =>
  (a: ChartPoint, b: ChartPoint): number => {
    const last = Number(a.label === NO_RIDE) - Number(b.label === NO_RIDE);

    if (last) return last;
    if (order === "label") return a.label.localeCompare(b.label, "pt-BR");
    if (order === "value") return b.value - a.value;

    return rankIn(order, a.label) - rankIn(order, b.label);
  };

/**
 * Linhas de um gráfico do FNE na métrica da aba, na ordem do Figma.
 *
 * @example fneChartRows(panel, "rides", "valor").at(-1)?.label // "Fora de RIDE"
 */
export const fneChartRows = (
  data: Pick<FnePanelData, FneChartKey>,
  chart: FneChartKey,
  visao: FneVisao,
): ChartPoint[] =>
  data[chart]
    .map((item: FneBreakdown) => ({ label: item.label, value: item[visao] }))
    .sort(compareBy(FNE_CHART_ORDER[chart]));

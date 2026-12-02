import type { PanelCardState } from "@/features/panels/panelCardState";
import type { UcUnidade } from "@/features/panels/ucs/ucUnidadePanel";

// O que todo card da aba por unidade recebe: a UC escolhida e o estado dela.
export type UcCardProps = {
  unidade: UcUnidade;
  state: PanelCardState;
  onRetry: () => void;
};

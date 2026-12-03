import type { PanelCardState } from "@/features/panels/panelCardState";
import type { UcUnidade } from "@/features/panels/conservacao/conservacaoUnidadePanel";

// O que todo card da aba por unidade recebe: a UC escolhida e o estado dela.
export type ConservacaoUnidadeCardProps = {
  unidade: UcUnidade;
  state: PanelCardState;
  onRetry: () => void;
};

import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import type { CisternasPanelData } from "@/features/panels/cisternas/cisternasPanel";

/**
 * O que cada card do painel de cisternas recebe: os dados, o nome do território
 * (já formatado) e o estado de carregamento do card.
 *
 * @example <CisternasUsoCard data={panel} place="Nordeste" state="ok" onRetry={retry} />
 */
export type CisternasCardProps = {
  data: CisternasPanelData;
  place: string;
  state: ProtoCardState;
  onRetry: () => void;
};

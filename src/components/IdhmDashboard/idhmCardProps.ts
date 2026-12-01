import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import type { IdhmPanelData } from "@/features/panels/idhm/idhmPanel";

/**
 * O que cada card do painel do IDHM recebe: os dados, o nome do município (já
 * formatado) e o estado de carregamento do card.
 *
 * @example <IdhmSerieCard data={panel} place="Recife (PE)" state="ok" onRetry={retry} />
 */
export type IdhmCardProps = {
  data: IdhmPanelData;
  place: string;
  state: ProtoCardState;
  onRetry: () => void;
};

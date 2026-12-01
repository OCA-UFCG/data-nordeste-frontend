import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import type { QuilombolaPanelData } from "@/features/panels/quilombola/quilombolaPanel";

/**
 * O que cada card do painel da população quilombola recebe: os dados, o nome
 * do território (já formatado) e o estado de carregamento do card.
 *
 * @example <QuilombolaTerritorioCard data={panel} place="Nordeste · Maranhão" state="ok" onRetry={retry} />
 */
export type QuilombolaCardProps = {
  data: QuilombolaPanelData;
  place: string;
  state: ProtoCardState;
  onRetry: () => void;
};

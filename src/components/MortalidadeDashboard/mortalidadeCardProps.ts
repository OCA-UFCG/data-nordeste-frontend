import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import type { MortalidadePanelData } from "@/features/panels/mortalidade/mortalidadePanel";

/**
 * O que cada card do painel de mortalidade infantil recebe: os dados, o nome
 * do território (já formatado) e o estado de carregamento do card.
 *
 * @example <MortalidadeEstadosCard data={panel} place="Nordeste" state="ok" onRetry={retry} />
 */
export type MortalidadeCardProps = {
  data: MortalidadePanelData;
  place: string;
  state: ProtoCardState;
  onRetry: () => void;
};

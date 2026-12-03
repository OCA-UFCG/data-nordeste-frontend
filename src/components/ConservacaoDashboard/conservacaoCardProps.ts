import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import type { ConservacaoPanelData } from "@/features/panels/conservacao/conservacaoPanel";

/**
 * O que cada card do painel de Unidades de Conservação recebe: os dados, o
 * nome do território (já formatado) e o estado de carregamento do card.
 *
 * @example <ConservacaoPlanoCard data={panel} place="Nordeste" state="ok" onRetry={retry} />
 */
export type ConservacaoCardProps = {
  data: ConservacaoPanelData;
  place: string;
  state: ProtoCardState;
  onRetry: () => void;
};

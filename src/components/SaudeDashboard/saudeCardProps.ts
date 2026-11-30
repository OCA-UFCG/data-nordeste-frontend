import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import type { SaudePanelData } from "@/features/panels/saude/saudePanel";

/**
 * O que cada card do painel de estabelecimentos de saúde recebe: os dados, o
 * nome do território (já formatado) e o estado de carregamento do card.
 *
 * @example <SaudeTiposCard data={panel} place="Nordeste · Pernambuco" state="ok" onRetry={retry} />
 */
export type SaudeCardProps = {
  data: SaudePanelData;
  place: string;
  state: ProtoCardState;
  onRetry: () => void;
};

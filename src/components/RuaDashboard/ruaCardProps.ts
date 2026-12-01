import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import type { RuaPanelData } from "@/features/panels/rua/ruaPanel";

/**
 * O que cada card do painel de população em situação de rua recebe: os dados,
 * o nome do território (já formatado) e o estado de carregamento do card.
 *
 * @example <RuaRendaCard data={panel} place="Nordeste · Ceará" state="ok" onRetry={retry} />
 */
export type RuaCardProps = {
  data: RuaPanelData;
  place: string;
  state: ProtoCardState;
  onRetry: () => void;
};

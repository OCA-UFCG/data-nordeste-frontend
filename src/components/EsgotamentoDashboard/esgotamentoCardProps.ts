import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import type { EsgotamentoPanelData } from "@/features/panels/esgotamento/esgotamentoPanel";

/**
 * O que cada card do painel de esgotamento sanitário recebe: os dados, o nome
 * do território (já formatado) e o estado de carregamento do card.
 *
 * @example <EsgotamentoTiposCard data={panel} place="Nordeste · Ceará" state="ok" onRetry={retry} />
 */
export type EsgotamentoCardProps = {
  data: EsgotamentoPanelData;
  place: string;
  state: ProtoCardState;
  onRetry: () => void;
};

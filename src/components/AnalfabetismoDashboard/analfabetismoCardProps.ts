import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import type { AnalfabetismoPanelData } from "@/features/panels/analfabetismo/analfabetismoPanel";

/**
 * O que cada card do painel de analfabetismo recebe: os dados, o nome do
 * território (já formatado) e o estado de carregamento do card.
 *
 * @example <AnalfabetismoPorteCard data={panel} place="Nordeste · Pernambuco" state="ok" onRetry={retry} />
 */
export type AnalfabetismoCardProps = {
  data: AnalfabetismoPanelData;
  place: string;
  state: ProtoCardState;
  onRetry: () => void;
};

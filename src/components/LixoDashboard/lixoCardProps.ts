import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import type { LixoPanelData } from "@/features/panels/lixo/lixoPanel";

/**
 * O que cada card do destino do lixo recebe do painel: os dados, o nome do
 * território (já formatado, "Nordeste") e o estado de carregamento do card.
 * Cada card põe o ano (ou os censos) no próprio subtítulo.
 *
 * @example <LixoDestinosCard data={panel} place="Nordeste" state="ok" onRetry={retry} />
 */
export type LixoCardProps = {
  data: LixoPanelData;
  place: string;
  state: ProtoCardState;
  onRetry: () => void;
};

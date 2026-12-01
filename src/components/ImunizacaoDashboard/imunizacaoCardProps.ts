import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import type { ImunizacaoPanelData } from "@/features/panels/imunizacao/imunizacaoPanel";

/**
 * O que cada card da imunização recebe do painel: os dados, o nome do
 * território com o ano (já formatado, "Nordeste · 2025") e o estado de
 * carregamento do card.
 *
 * @example <ImunizacaoVacinasCard data={panel} place="Nordeste · 2025" state="ok" onRetry={retry} />
 */
export type ImunizacaoCardProps = {
  data: ImunizacaoPanelData;
  place: string;
  state: ProtoCardState;
  onRetry: () => void;
};

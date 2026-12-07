import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import type { ImportacaoPanelData } from "@/features/panels/importacao/importacaoPanel";

/**
 * O que cada card do painel de importação recebe: os dados, o lugar já
 * formatado ("Nordeste"), o período do mês ("agosto de 2026") e o estado de
 * carregamento do card.
 *
 * @example <ImportacaoSerieAnualCard data={panel} place="Nordeste" periodo="agosto de 2026" state="ok" onRetry={retry} />
 */
export type ImportacaoCardProps = {
  data: ImportacaoPanelData;
  place: string;
  periodo: string;
  state: ProtoCardState;
  onRetry: () => void;
};

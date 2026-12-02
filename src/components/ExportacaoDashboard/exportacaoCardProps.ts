import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import type { ExportacaoPanelData } from "@/features/panels/exportacao/exportacaoPanel";

/**
 * O que cada card do painel de exportação recebe: os dados, o lugar já
 * formatado ("Nordeste"), o período do mês ("agosto de 2026") e o estado de
 * carregamento do card.
 *
 * @example <ExportacaoSerieAnualCard data={panel} place="Nordeste" periodo="agosto de 2026" state="ok" onRetry={retry} />
 */
export type ExportacaoCardProps = {
  data: ExportacaoPanelData;
  place: string;
  periodo: string;
  state: ProtoCardState;
  onRetry: () => void;
};

/**
 * Subtítulo com a seção escolhida, nas abas Produto e Mercado ("… · Seção V").
 *
 * @example withSecaoSubtitle("Nordeste · agosto de 2026", panel) // "Nordeste · agosto de 2026 · Seção V"
 */
export const withSecaoSubtitle = (
  subtitle: string,
  data: Pick<ExportacaoPanelData, "secoes" | "filters">,
): string => {
  const secao = data.secoes.find((item) => item.codigo === data.filters.secao);

  return secao ? `${subtitle} · Seção ${secao.codigo}` : subtitle;
};

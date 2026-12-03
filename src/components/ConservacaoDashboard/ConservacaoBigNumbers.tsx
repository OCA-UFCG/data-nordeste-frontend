"use client";

import {
  CONSERVACAO_BIG_NUMBER_LABELS,
  CONSERVACAO_CARD_INFO,
} from "@/components/ConservacaoDashboard/conservacaoTexts";
import { CONSERVACAO_ICON } from "@/components/ConservacaoDashboard/conservacaoTheme";
import type { ConservacaoCardProps } from "@/components/ConservacaoDashboard/conservacaoCardProps";
import {
  ProtoStatCards,
  type ProtoStatCell,
} from "@/components/ProtoPanel/ProtoStatCards";
import { describeConservacaoPlaceYear } from "@/features/panels/conservacao/conservacaoPlace";
import type { ConservacaoPanelData } from "@/features/panels/conservacao/conservacaoPanel";
import { formatNumber } from "@/features/panels/format";

const BIG_NUMBERS = ["total", "area"] as const;

const valueOf = (
  { resumo }: ConservacaoPanelData,
  key: (typeof BIG_NUMBERS)[number],
): string | null => {
  if (!resumo) return null;

  return formatNumber(key === "total" ? resumo.total : resumo.areaHa);
};

/**
 * Os dois números do Figma: quantas UCs e quantos hectares no recorte, com o
 * inteiro por extenso ("25.058.850").
 *
 * @example conservacaoBigNumbers(panel, "Nordeste")[1].value // "25.058.850"
 */
export const conservacaoBigNumbers = (
  data: ConservacaoPanelData,
  place: string,
): ProtoStatCell[] =>
  BIG_NUMBERS.map((key) => ({
    icon: CONSERVACAO_ICON,
    label: CONSERVACAO_BIG_NUMBER_LABELS[key],
    caption: describeConservacaoPlaceYear(place, data.filters.anos),
    info: CONSERVACAO_CARD_INFO[key],
    value: valueOf(data, key),
  }));

/**
 * Números de destaque: dois cards lado a lado, em carrossel no celular.
 *
 * @example <ConservacaoBigNumbers data={panel} place="Nordeste" state="ok" onRetry={retry} />
 */
export const ConservacaoBigNumbers = ({
  data,
  place,
  state,
  onRetry,
}: ConservacaoCardProps) => (
  <ProtoStatCards
    label="Números das Unidades de Conservação"
    variant="pair"
    cells={conservacaoBigNumbers(data, place)}
    state={state}
    onRetry={onRetry}
  />
);

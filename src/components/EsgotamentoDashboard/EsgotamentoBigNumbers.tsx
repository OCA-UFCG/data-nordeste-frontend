"use client";

import {
  ESGOTAMENTO_BIG_NUMBER_LABELS,
  ESGOTAMENTO_CARD_INFO,
} from "@/components/EsgotamentoDashboard/esgotamentoTexts";
import { ESGOTAMENTO_ICON } from "@/components/EsgotamentoDashboard/esgotamentoTheme";
import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import {
  ProtoStatCards,
  type ProtoStatCell,
} from "@/components/ProtoPanel/ProtoStatCards";
import {
  type EsgotamentoPanelData,
  sharePct,
} from "@/features/panels/esgotamento/esgotamentoPanel";
import { formatPercent } from "@/features/panels/format";
import { describeTerritorialSelection } from "@/features/panels/territorialOptions";

// Os dois números do Figma, na ordem dele: só o % e o lugar · ano.
const BIG_NUMBERS = ["rede", "semBanheiro"] as const;

/**
 * Os dois números de destaque do recorte e ano: % de domicílios na rede geral
 * ou pluvial e % sem banheiro e/ou sanitário. Sem domicílio no recorte, os
 * valores ficam vazios.
 *
 * @example esgotamentoBigNumbers(panel)[0].value // "40,2%"
 */
export const esgotamentoBigNumbers = (
  data: EsgotamentoPanelData,
): ProtoStatCell[] => {
  const caption = describeTerritorialSelection(data, true);
  const { resumo } = data;

  return BIG_NUMBERS.map((key) => ({
    icon: ESGOTAMENTO_ICON,
    label: ESGOTAMENTO_BIG_NUMBER_LABELS[key],
    caption,
    info: ESGOTAMENTO_CARD_INFO[key],
    value: resumo ? formatPercent(sharePct(resumo[key], resumo.total)) : null,
  }));
};

/**
 * Números de destaque do painel: dois cards lado a lado, em carrossel no
 * celular (Figma).
 *
 * @example <EsgotamentoBigNumbers data={panel} state="ok" onRetry={retry} />
 */
export const EsgotamentoBigNumbers = ({
  data,
  state,
  onRetry,
}: {
  data: EsgotamentoPanelData;
  state: ProtoCardState;
  onRetry: () => void;
}) => (
  <ProtoStatCards
    label="Números do esgotamento sanitário"
    variant="pair"
    cells={esgotamentoBigNumbers(data)}
    state={state}
    onRetry={onRetry}
  />
);

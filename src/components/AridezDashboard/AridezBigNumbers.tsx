"use client";

import { ARIDEZ_BIG_NUMBER_INFO } from "@/components/AridezDashboard/aridezTexts";
import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import {
  ProtoStatCards,
  type ProtoStatCell,
} from "@/components/ProtoPanel/ProtoStatCards";
import { asdArea, asdShare } from "@/features/panels/aridez/aridezClasses";
import { formatAreaKm2 } from "@/features/panels/aridez/aridezFormat";
import type { AridezPanelData } from "@/features/panels/aridez/aridezPanel";
import { formatPercent } from "@/features/panels/format";
import { describeTerritorialSelection } from "@/features/panels/territorialOptions";

const ICON_CLASS = "rounded-full bg-[#e1eda9] text-[#49581c]";

// O ⓘ dos números: o nome em negrito e a definição (feedback dos painéis,
// 10/12/2026: "as duas primeiras caixas estão sem o i").
const bigNumberInfo = ({
  term,
  text,
}: (typeof ARIDEZ_BIG_NUMBER_INFO)[keyof typeof ARIDEZ_BIG_NUMBER_INFO]) => (
  <p>
    <b>{term}</b>
    {text}
  </p>
);

/**
 * Os dois números de destaque da aridez: a área suscetível à desertificação
 * em km² e em % da área classificada. Sem área classificada, os valores
 * ficam vazios.
 *
 * @example aridezBigNumbers(panel)[1].value // "65%"
 */
export const aridezBigNumbers = (data: AridezPanelData): ProtoStatCell[] => {
  const caption = describeTerritorialSelection(data, true);
  const { areas } = data;

  return [
    {
      icon: "area",
      label: "Área suscetível à desertificação (km²)",
      caption,
      value: areas ? formatAreaKm2(asdArea(areas)) : null,
      info: bigNumberInfo(ARIDEZ_BIG_NUMBER_INFO.km2),
    },
    {
      icon: "pct",
      label: "Área suscetível à desertificação (%)",
      caption: `da área classificada · ${caption}`,
      value: areas ? formatPercent(asdShare(areas), 0) : null,
      info: bigNumberInfo(ARIDEZ_BIG_NUMBER_INFO.pct),
    },
  ];
};

/**
 * Números de destaque da aridez (`.arid .bns` do protótipo): dois cards lado
 * a lado, em carrossel no celular.
 *
 * @example <AridezBigNumbers data={panel} state="ok" onRetry={retry} />
 */
export const AridezBigNumbers = ({
  data,
  state,
  onRetry,
}: {
  data: AridezPanelData;
  state: ProtoCardState;
  onRetry: () => void;
}) => (
  <ProtoStatCards
    label="Números da aridez"
    variant="pair"
    iconClassName={ICON_CLASS}
    cells={aridezBigNumbers(data)}
    state={state}
    onRetry={onRetry}
  />
);

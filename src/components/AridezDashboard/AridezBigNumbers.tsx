"use client";

import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import {
  ProtoStatCards,
  type ProtoStatCell,
} from "@/components/ProtoPanel/ProtoStatCards";
import {
  asdArea,
  asdShare,
  classifiedArea,
} from "@/features/panels/aridez/aridezClasses";
import { formatAreaKm2 } from "@/features/panels/aridez/aridezFormat";
import type { AridezPanelData } from "@/features/panels/aridez/aridezPanel";
import { formatPercent } from "@/features/panels/format";
import { describeTerritorialSelection } from "@/features/panels/territorialOptions";

const ICON_CLASS = "rounded-full bg-[#e1eda9] text-[#49581c]";

/**
 * Os dois números de destaque da aridez: a área suscetível à desertificação
 * em km² e em % da área classificada. Sem área classificada, os valores
 * ficam vazios.
 *
 * @example aridezBigNumbers(panel)[1].value // "65%"
 */
export const aridezBigNumbers = (data: AridezPanelData): ProtoStatCell[] => {
  const caption = describeTerritorialSelection(data, true);
  const areas =
    data.areas && classifiedArea(data.areas) > 0 ? data.areas : null;

  return [
    {
      icon: "area",
      info: (
        <p>
          <b>Áreas suscetíveis à desertificação (km²)</b> corresponde à extensão
          territorial, em quilômetros quadrados (km²), com Índice de Aridez (IA)
          inferior a 0,65, abrangendo as classes hiperárida, árida, semiárida e
          subúmida seca, consideradas climaticamente suscetíveis à
          desertificação. As áreas sem dados não são consideradas no cálculo.
        </p>
      ),
      label: "Área suscetível à desertificação (km²)",
      caption,
      value: areas ? formatAreaKm2(asdArea(areas)) : null,
    },
    {
      icon: "pct",
      info: (
        <p>
          <b>Área suscetível à desertificação (%)</b> corresponde ao percentual
          da área territorial classificada com Índice de Aridez (IA) inferior a
          0,65 em relação à área total com dados disponíveis para o recorte
          geográfico selecionado. As áreas sem dados não são consideradas no
          cálculo.
        </p>
      ),
      label: "Área suscetível à desertificação (%)",
      caption: `da área classificada · ${caption}`,
      value: areas ? formatPercent(asdShare(areas), 0) : null,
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

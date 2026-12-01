"use client";

import type { QuilombolaCardProps } from "@/components/QuilombolaDashboard/quilombolaCardProps";
import {
  QUILOMBOLA_CARD_INFO,
  QUILOMBOLA_CARD_TITLES,
  QUILOMBOLA_VALUE_LABEL,
} from "@/components/QuilombolaDashboard/quilombolaTexts";
import { QUILOMBOLA_TERRITORIO_COLORS } from "@/components/QuilombolaDashboard/quilombolaTheme";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import {
  ProtoDonutChart,
  type ProtoDonutSlice,
} from "@/components/ProtoPanel/ProtoDonutChart";
import { formatPercent, formatPessoas } from "@/features/panels/format";
import type { QuilombolaResumo } from "@/features/panels/quilombola/quilombolaPanel";
import { withYear } from "@/features/panels/territorialFilters";

const TITLE = QUILOMBOLA_CARD_TITLES.territorio;

// As partes vêm de "em" e "fora do território", não da população total: ver o
// WARNING de `loadResumo` (municípios com os dois zerados na fonte).
const territorioSlices = (
  resumo: QuilombolaResumo | null,
): ProtoDonutSlice[] => [
  {
    key: "em",
    label: "Em território",
    value: resumo?.emTerritorio ?? 0,
    ...QUILOMBOLA_TERRITORIO_COLORS.em,
  },
  {
    key: "fora",
    label: "Fora do território",
    value: resumo?.foraTerritorio ?? 0,
    ...QUILOMBOLA_TERRITORIO_COLORS.fora,
  },
];

// "9,99%": duas casas na legenda e no tooltip, como no protótipo.
const formatShare = (share: number) => formatPercent(share, 2);

/**
 * Card "Residência em território quilombola": rosca com quem vive dentro e
 * fora de territórios quilombolas delimitados, e o número de dentro no furo.
 *
 * @example <QuilombolaTerritorioCard data={panel} place="Nordeste" state="ok" onRetry={retry} />
 */
export const QuilombolaTerritorioCard = ({
  data,
  place,
  ...status
}: QuilombolaCardProps) => {
  const chart = useSvgChart();

  return (
    <ProtoCard
      {...status}
      title={TITLE}
      subtitle={withYear(place, data.filters.ano)}
      kind="line"
      bodyClassName="flex flex-col justify-center"
      actions={
        <>
          <ProtoCardInfo title={TITLE} text={QUILOMBOLA_CARD_INFO.territorio} />
          <ProtoCardMenu title={TITLE} chart={chart} />
        </>
      }
    >
      <ProtoDonutChart
        variant="center"
        label={TITLE}
        slices={territorioSlices(data.resumo)}
        centerValue={formatPessoas(data.resumo?.emTerritorio ?? 0)}
        centerCaption="em território"
        valueLabel={QUILOMBOLA_VALUE_LABEL}
        formatValue={formatPessoas}
        formatShare={formatShare}
        svgRef={chart.ref}
      />
    </ProtoCard>
  );
};

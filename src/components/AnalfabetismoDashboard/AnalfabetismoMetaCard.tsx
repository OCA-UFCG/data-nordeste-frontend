"use client";

import type { AnalfabetismoCardProps } from "@/components/AnalfabetismoDashboard/analfabetismoCardProps";
import {
  ANALFABETISMO_CARD_INFO,
  ANALFABETISMO_CARD_TITLES,
} from "@/components/AnalfabetismoDashboard/analfabetismoTexts";
import { ANALFABETISMO_COLORS } from "@/components/AnalfabetismoDashboard/analfabetismoTheme";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoGauge } from "@/components/ProtoPanel/ProtoGauge";
import { formatTaxa } from "@/features/panels/analfabetismo/analfabetismoFormat";
import { withYear } from "@/features/panels/territorialFilters";

const TITLE = ANALFABETISMO_CARD_TITLES.meta;

/**
 * Card "Progresso da meta de alfabetização": a parte alfabetizada das pessoas
 * de 15 anos ou mais (100% − taxa de analfabetismo), num medidor até 100%.
 *
 * @example <AnalfabetismoMetaCard data={panel} place="Nordeste" state="ok" onRetry={retry} />
 */
export const AnalfabetismoMetaCard = ({
  data,
  place,
  ...status
}: AnalfabetismoCardProps) => {
  const chart = useSvgChart();
  const alfabetizadas = data.resumo ? 100 - data.resumo.taxa : 0;
  const valueText = formatTaxa(alfabetizadas);

  return (
    <ProtoCard
      {...status}
      title={TITLE}
      subtitle={withYear(place, data.filters.ano)}
      kind="rank"
      bodyClassName="flex flex-col justify-center"
      actions={
        <>
          <ProtoCardInfo title={TITLE} text={ANALFABETISMO_CARD_INFO.meta} />
          <ProtoCardMenu title={TITLE} chart={chart} />
        </>
      }
    >
      <ProtoGauge
        label={`${TITLE}: ${valueText} alfabetizadas, meta de 100%`}
        value={alfabetizadas}
        max={100}
        color={ANALFABETISMO_COLORS.meta}
        valueText={valueText}
        minText="0%"
        maxText="100%"
        svgRef={chart.ref}
      />
    </ProtoCard>
  );
};

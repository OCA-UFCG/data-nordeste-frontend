"use client";

import type { AnalfabetismoCardProps } from "@/components/AnalfabetismoDashboard/analfabetismoCardProps";
import {
  ANALFABETISMO_CARD_INFO,
  ANALFABETISMO_CARD_TITLES,
  ANALFABETISMO_VALUE_LABEL,
} from "@/components/AnalfabetismoDashboard/analfabetismoTexts";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoHBarChart } from "@/components/ProtoPanel/ProtoHBarChart";
import { protoInfoContent } from "@/components/ProtoPanel/ProtoRichParagraphs";
import {
  classifyAnalfabetismo,
  formatMediaNacional,
} from "@/features/panels/analfabetismo/analfabetismoClasses";
import { formatTaxa } from "@/features/panels/analfabetismo/analfabetismoFormat";
import type { AnalfabetismoPanelData } from "@/features/panels/analfabetismo/analfabetismoPanel";
import type { HBarRow } from "@/features/panels/hbarChart";
import { withYear } from "@/features/panels/territorialFilters";

const TITLE = ANALFABETISMO_CARD_TITLES.porte;

// Cada barra na cor da classe da taxa, como no mapa (`AN_PORTE` do protótipo).
const porteRows = ({
  porte,
  mediaNacional,
}: AnalfabetismoPanelData): HBarRow[] =>
  porte.map((item) => ({
    label: item.porte,
    value: item.taxa,
    color: classifyAnalfabetismo(item.taxa, mediaNacional ?? 0).color,
  }));

const referenceOf = ({ mediaNacional }: AnalfabetismoPanelData) =>
  mediaNacional === null
    ? undefined
    : {
        value: mediaNacional,
        caption: `Taxa média nacional de analfabetismo: ${formatMediaNacional(mediaNacional)}`,
      };

/**
 * Card "Taxa de analfabetismo por porte municipal": uma barra por faixa de
 * habitantes, da menor taxa para a maior, com a linha da média nacional.
 *
 * @example <AnalfabetismoPorteCard data={panel} place="Nordeste" state="ok" onRetry={retry} />
 */
export const AnalfabetismoPorteCard = ({
  data,
  place,
  ...status
}: AnalfabetismoCardProps) => {
  const chart = useSvgChart();

  return (
    <ProtoCard
      {...status}
      title={TITLE}
      subtitle={withYear(place, data.filters.ano)}
      kind="rank"
      bodyClassName="flex flex-col justify-center"
      actions={
        <>
          <ProtoCardInfo
            title={TITLE}
            text={protoInfoContent(ANALFABETISMO_CARD_INFO.porte)}
          />
          <ProtoCardMenu title={TITLE} chart={chart} />
        </>
      }
    >
      <ProtoHBarChart
        label={TITLE}
        rows={porteRows(data)}
        describeRow={(row) =>
          `Municípios com ${row.label.toLowerCase()} habitantes`
        }
        valueLabel={ANALFABETISMO_VALUE_LABEL}
        formatValue={formatTaxa}
        reference={referenceOf(data)}
        svgRef={chart.ref}
      />
    </ProtoCard>
  );
};

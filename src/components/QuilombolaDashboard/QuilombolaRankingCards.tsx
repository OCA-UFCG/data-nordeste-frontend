"use client";

import type { QuilombolaCardProps } from "@/components/QuilombolaDashboard/quilombolaCardProps";
import {
  QUILOMBOLA_CARD_INFO,
  QUILOMBOLA_CARD_TITLES,
  QUILOMBOLA_PERCENTUAL_SUBTITLE,
  QUILOMBOLA_SHARE_LABEL,
  QUILOMBOLA_VALUE_LABEL,
} from "@/components/QuilombolaDashboard/quilombolaTexts";
import { QUILOMBOLA_BAR_COLOR } from "@/components/QuilombolaDashboard/quilombolaTheme";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoHBarChart } from "@/components/ProtoPanel/ProtoHBarChart";
import { formatPercent, formatPessoas } from "@/features/panels/format";
import type { QuilombolaMunicipio } from "@/features/panels/quilombola/quilombolaPanel";
import {
  topByPercentual,
  topByPopulacao,
} from "@/features/panels/quilombola/quilombolaRanking";
import { describeSelectedTerritory } from "@/features/panels/territorialOptions";
import { withYear } from "@/features/panels/territorialFilters";

// Nomes com a UF ("Vitória da Conquista (BA)", 25 letras): mais largos que o
// padrão. O card de municípios fica na coluna de 360 px e usa sempre o estreito.
const LABEL_WIDTH = { wide: 180, narrow: 168 } as const;

const formatShare = (value: number) => formatPercent(value, 2);

const barRows = (
  items: QuilombolaMunicipio[],
  value: (item: QuilombolaMunicipio) => number,
) =>
  items.map((item) => ({
    label: item.nome,
    value: value(item),
    color: QUILOMBOLA_BAR_COLOR,
  }));

/** Os dois rankings compartilham rolagem e tooltip, inclusive no celular.
 * @example <QuilombolaRankingCard {...props} metric="municipios" />
 */
const QuilombolaRankingCard = ({
  data,
  place,
  metric,
  ...status
}: QuilombolaCardProps & { metric: "municipios" | "percentual" }) => {
  const chart = useSvgChart();
  const title = QUILOMBOLA_CARD_TITLES[metric];
  const count = metric === "municipios";
  const territory = count
    ? describeSelectedTerritory({
        ...data,
        filters: { ...data.filters, mun: [] },
      })
    : place;
  const rows = count
    ? barRows(
        topByPopulacao(data.mapa, data.filters.uf),
        (item) => item.populacao,
      )
    : barRows(topByPercentual(data.ranking), (item) => item.percentual);

  return (
    <ProtoCard
      {...status}
      title={title}
      subtitle={withYear(
        count ? territory : QUILOMBOLA_PERCENTUAL_SUBTITLE,
        data.filters.ano,
      )}
      kind="rank"
      bodyClassName="relative flex min-h-[320px] flex-1 flex-col"
      actions={
        <>
          <ProtoCardInfo title={title} text={QUILOMBOLA_CARD_INFO[metric]} />
          <ProtoCardMenu title={title} chart={chart} />
        </>
      }
    >
      <div
        tabIndex={0}
        role="region"
        aria-label={`${title} em ${territory}. Role para ver mais.`}
        className="absolute inset-0 overflow-y-auto pr-2 [scrollbar-width:thin] max-[1000px]:static max-[1000px]:max-h-[360px]"
      >
        <ProtoHBarChart
          label={title}
          rows={rows}
          labelWidth={LABEL_WIDTH}
          valueLabel={count ? QUILOMBOLA_VALUE_LABEL : QUILOMBOLA_SHARE_LABEL}
          formatValue={count ? formatPessoas : formatShare}
          svgRef={chart.ref}
        />
      </div>
    </ProtoCard>
  );
};

export const QuilombolaMunicipiosCard = (props: QuilombolaCardProps) => (
  <QuilombolaRankingCard {...props} metric="municipios" />
);
export const QuilombolaPercentualCard = (props: QuilombolaCardProps) => (
  <QuilombolaRankingCard {...props} metric="percentual" />
);

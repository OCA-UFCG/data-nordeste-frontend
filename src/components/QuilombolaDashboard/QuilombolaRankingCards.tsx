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

/**
 * Card "População por município" (`c-mun` do protótipo): os municípios com
 * mais pessoas quilombolas no recorte.
 *
 * @example <QuilombolaMunicipiosCard data={panel} place="Nordeste" state="ok" onRetry={retry} />
 */
export const QuilombolaMunicipiosCard = ({
  data,
  place,
  ...status
}: QuilombolaCardProps) => {
  const chart = useSvgChart();
  const title = QUILOMBOLA_CARD_TITLES.municipios;

  return (
    <ProtoCard
      {...status}
      title={title}
      subtitle={withYear(place, data.filters.ano)}
      kind="rank"
      bodyClassName="flex flex-col justify-center"
      actions={
        <>
          <ProtoCardInfo title={title} text={QUILOMBOLA_CARD_INFO.municipios} />
          <ProtoCardMenu title={title} chart={chart} />
        </>
      }
    >
      <ProtoHBarChart
        label={title}
        rows={barRows(topByPopulacao(data.ranking), (item) => item.populacao)}
        labelWidth={LABEL_WIDTH}
        valueLabel={QUILOMBOLA_VALUE_LABEL}
        formatValue={formatPessoas}
        svgRef={chart.ref}
      />
    </ProtoCard>
  );
};

/**
 * Card "Municípios com maior porcentagem (%)" (`c-pct` do protótipo): onde
 * as pessoas quilombolas pesam mais na população, com rolagem. A imagem
 * baixada leva a lista inteira.
 *
 * @example <QuilombolaPercentualCard data={panel} place="Nordeste" state="ok" onRetry={retry} />
 */
export const QuilombolaPercentualCard = ({
  data,
  place,
  ...status
}: QuilombolaCardProps) => {
  const chart = useSvgChart();
  const title = QUILOMBOLA_CARD_TITLES.percentual;

  return (
    <ProtoCard
      {...status}
      title={title}
      subtitle={withYear(QUILOMBOLA_PERCENTUAL_SUBTITLE, data.filters.ano)}
      kind="rank"
      bodyClassName="relative flex min-h-[320px] flex-1 flex-col"
      actions={
        <>
          <ProtoCardInfo title={title} text={QUILOMBOLA_CARD_INFO.percentual} />
          <ProtoCardMenu title={title} chart={chart} />
        </>
      }
    >
      <div
        tabIndex={0}
        role="region"
        aria-label={`Municípios com maior porcentagem em ${place}. Role para ver mais.`}
        className="absolute inset-0 overflow-y-auto pr-2 [scrollbar-width:thin] max-[1000px]:static max-[1000px]:max-h-[360px]"
      >
        <ProtoHBarChart
          label={title}
          rows={barRows(
            topByPercentual(data.ranking),
            (item) => item.percentual,
          )}
          labelWidth={LABEL_WIDTH}
          valueLabel={QUILOMBOLA_SHARE_LABEL}
          formatValue={formatShare}
          svgRef={chart.ref}
        />
      </div>
    </ProtoCard>
  );
};

"use client";

import { useMemo } from "react";
import type { QuilombolaCardProps } from "@/components/QuilombolaDashboard/quilombolaCardProps";
import {
  QUILOMBOLA_CARD_INFO,
  QUILOMBOLA_CARD_TITLES,
  QUILOMBOLA_PERCENTUAL_SUBTITLE,
  QUILOMBOLA_SHARE_LABEL,
} from "@/components/QuilombolaDashboard/quilombolaTexts";
import { QUILOMBOLA_BAR_COLOR } from "@/components/QuilombolaDashboard/quilombolaTheme";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoHBarChart } from "@/components/ProtoPanel/ProtoHBarChart";
import { ProtoInfoParagraphs } from "@/components/ProtoPanel/ProtoInfoParagraphs";
import { ProtoMunicipiosRankList } from "@/components/ProtoPanel/ProtoMunicipiosRankList";
import { formatPercent, formatPessoas } from "@/features/panels/format";
import type { QuilombolaMunicipio } from "@/features/panels/quilombola/quilombolaPanel";
import {
  quilombolaRankingMunicipal,
  topByPercentual,
} from "@/features/panels/quilombola/quilombolaRanking";
import { withYear } from "@/features/panels/territorialFilters";
import {
  describeTerritorialPlace,
  dropSelectedMunicipios,
} from "@/features/panels/territorialPlace";

// Nomes com a UF ("Vitória da Conquista (BA)", 25 letras): mais largos que o
// padrão.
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
 * Card "Ranking municipal" (antes "População por município", `c-mun` do
 * protótipo): todos os municípios com pessoas quilombolas da Área e do
 * Estado, do maior para o menor, com rolagem dentro do card. Como o do
 * perfil, ignora o Município do filtro e não o nomeia no subtítulo (feedback
 * dos painéis, 10/12/2026). A lista é HTML, então o menu não baixa imagem.
 *
 * @example <QuilombolaMunicipiosCard data={panel} state="ok" onRetry={retry} />
 */
export const QuilombolaMunicipiosCard = ({
  data,
  ...status
}: Omit<QuilombolaCardProps, "place">) => {
  const title = QUILOMBOLA_CARD_TITLES.municipios;
  const subtitle = withYear(
    describeTerritorialPlace(dropSelectedMunicipios(data)),
    data.filters.ano,
  );
  const items = useMemo(
    () => quilombolaRankingMunicipal(data.ranking),
    [data.ranking],
  );

  return (
    <ProtoCard
      {...status}
      title={title}
      subtitle={subtitle}
      kind="rank"
      bodyClassName="flex min-h-0 flex-col"
      actions={
        <>
          <ProtoCardInfo
            title={title}
            text={
              <ProtoInfoParagraphs
                paragraphs={QUILOMBOLA_CARD_INFO.municipios}
              />
            }
          />
          <ProtoCardMenu title={title} />
        </>
      }
    >
      <ProtoMunicipiosRankList
        items={items}
        formatValue={formatPessoas}
        label={`${title} em ${subtitle}. Role para ver mais.`}
      />
    </ProtoCard>
  );
};

/**
 * Card "Percentual da população quilombola por município" (`c-pct` do
 * protótipo): onde as pessoas quilombolas pesam mais na população, com
 * rolagem. Segue o Município do filtro. A imagem baixada leva a lista inteira.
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
        aria-label={`${title} em ${place}. Role para ver mais.`}
        className="absolute inset-0 overflow-y-auto pr-2 [scrollbar-width:thin] max-[1000px]:static max-[1000px]:max-h-[360px]"
      >
        <ProtoHBarChart
          label={title}
          rows={barRows(
            topByPercentual(data.ranking, data.filters.mun),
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

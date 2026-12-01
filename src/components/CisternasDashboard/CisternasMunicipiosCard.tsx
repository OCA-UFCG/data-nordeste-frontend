"use client";

import type { CisternasCardProps } from "@/components/CisternasDashboard/cisternasCardProps";
import {
  CISTERNAS_CARD_INFO,
  CISTERNAS_CARD_TITLES,
  CISTERNAS_USO_LABELS,
} from "@/components/CisternasDashboard/cisternasTexts";
import { CISTERNAS_USO_SERIES } from "@/components/CisternasDashboard/cisternasTheme";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import {
  ProtoStackedHBarChart,
  type ProtoStackedHBarChartProps,
} from "@/components/ProtoPanel/ProtoStackedHBarChart";
import { formatNumberAxis, formatPessoas } from "@/features/panels/format";
import type { CisternasMunicipio } from "@/features/panels/cisternas/cisternasPanel";
import { withYear } from "@/features/panels/territorialFilters";

const TITLE = CISTERNAS_CARD_TITLES.municipios;

// Legenda das barras: as mesmas cores da rosca, com o rótulo da finalidade.
const USO_SERIES = CISTERNAS_USO_SERIES.map((serie) => ({
  ...serie,
  label: CISTERNAS_USO_LABELS[serie.key],
}));

// Figma mobile: "Campo Formoso (BA)" e "Quixeramobim (CE)" cabem inteiros numa
// coluna de ~116 px; o padrão de 104 px no celular truncava os nomes.
const LABEL_WIDTH = { wide: 128, narrow: 120 } as const;

// Uma barra por município, com as três finalidades como segmentos.
const municipioRows = (
  municipios: readonly CisternasMunicipio[],
): ProtoStackedHBarChartProps["rows"] =>
  municipios.map((municipio) => ({
    label: municipio.nome,
    values: {
      abastecimento: municipio.abastecimento,
      producao: municipio.producao,
      escolares: municipio.escolares,
    },
  }));

/**
 * Card "Cisternas entregues por município": os municípios com mais cisternas
 * do recorte, cada barra dividida pelas três finalidades.
 *
 * @example <CisternasMunicipiosCard data={panel} place="Nordeste" state="ok" onRetry={retry} />
 */
export const CisternasMunicipiosCard = ({
  data,
  place,
  ...status
}: CisternasCardProps) => {
  const chart = useSvgChart();

  return (
    <ProtoCard
      {...status}
      title={TITLE}
      subtitle={withYear(`Municípios · ${place}`, data.filters.ano)}
      kind="rank"
      actions={
        <>
          <ProtoCardInfo title={TITLE} text={CISTERNAS_CARD_INFO.municipios} />
          <ProtoCardMenu title={TITLE} chart={chart} />
        </>
      }
    >
      <ProtoStackedHBarChart
        label={TITLE}
        rows={municipioRows(data.porMunicipio)}
        series={USO_SERIES}
        formatValue={formatPessoas}
        formatTick={formatNumberAxis}
        labelWidth={LABEL_WIDTH}
        svgRef={chart.ref}
      />
    </ProtoCard>
  );
};

"use client";

import { useMemo } from "react";
import type { NivelGeralCardProps } from "@/components/NivelInstrucaoDashboard/nivelGeralCardProps";
import { NIVEL_GERAL_INFO } from "@/components/NivelInstrucaoDashboard/nivelGeralInfo";
import {
  NIVEL_GERAL_CARD_TITLES,
  NIVEL_INSTRUCAO_VALUE_LABEL,
} from "@/components/NivelInstrucaoDashboard/nivelInstrucaoTexts";
import { NIVEL_COLORS } from "@/components/NivelInstrucaoDashboard/nivelInstrucaoTheme";
import { NivelNiveisLegend } from "@/components/NivelInstrucaoDashboard/NivelNiveisLegend";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoHBarChart } from "@/components/ProtoPanel/ProtoHBarChart";
import type { HBarRow } from "@/features/panels/hbarChart";
import { formatNumber } from "@/features/panels/format";
import type { NivelSexo } from "@/features/panels/nivelInstrucao/nivelInstrucaoGeral";
import { NIVEIS } from "@/features/panels/nivelInstrucao/nivelInstrucaoRows";
import { withYear } from "@/features/panels/territorialFilters";

const TITLE = NIVEL_GERAL_CARD_TITLES.sexo;

// Coluna dos nomes só para "Homens" e "Mulheres" (o nome de cada barra é a
// cor, na legenda); à direita, espaço para "7.896.667" em negrito.
const LABEL_WIDTH = { wide: 72, narrow: 64 } as const;
const VALUE_ROOM = { wide: 72, narrow: 72 } as const;

// Barras grossas, quase coladas, como no Figma (quatro por sexo).
const BAR_SIZE = { row: 52, bar: 46 } as const;

// Um grupo por sexo (`HBarRow.group`), com uma barra por nível.
const sexoRows = (sexo: NivelSexo[]): HBarRow[] =>
  sexo.flatMap(({ sexo: group, niveis }) =>
    NIVEIS.map(({ key, label }) => ({
      group,
      label,
      value: niveis[key],
      color: NIVEL_COLORS[key].color,
    })),
  );

const formatAdultos = (value: number) => formatNumber(value);

/**
 * Card "Adultos por sexo e nível de instrução": para homens e para mulheres,
 * uma barra por nível com o número de adultos, num só SVG (o "Baixar imagem"
 * leva os dois grupos). No celular, o nome do sexo vai em cima das barras.
 *
 * @example <NivelSexoCard data={geral} place="Nordeste" state="ok" onRetry={retry} />
 */
export const NivelSexoCard = ({
  data,
  place,
  ...status
}: NivelGeralCardProps) => {
  const chart = useSvgChart();
  const rows = useMemo(() => sexoRows(data.sexo), [data.sexo]);

  return (
    <ProtoCard
      {...status}
      title={TITLE}
      subtitle={withYear(place, data.filters.ano)}
      kind="rank"
      actions={
        <>
          <ProtoCardInfo title={TITLE} text={NIVEL_GERAL_INFO.sexo} />
          <ProtoCardMenu title={TITLE} chart={chart} />
        </>
      }
    >
      <ProtoHBarChart
        label={TITLE}
        rows={rows}
        valueLabel={NIVEL_INSTRUCAO_VALUE_LABEL}
        formatValue={formatAdultos}
        labelWidth={LABEL_WIDTH}
        valueRoom={VALUE_ROOM}
        size={BAR_SIZE}
        labelsAboveNarrow
        svgRef={chart.ref}
      />
      <NivelNiveisLegend />
    </ProtoCard>
  );
};

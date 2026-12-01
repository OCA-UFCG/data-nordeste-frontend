"use client";

import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoColumnChart } from "@/components/ProtoPanel/ProtoColumnChart";
import type { ProtoLegendSeries } from "@/components/ProtoPanel/ProtoSeriesLegend";
import type { RuaCardProps } from "@/components/RuaDashboard/ruaCardProps";
import {
  formatRuaColumnLabel,
  RUA_COUNT_MIN_MAX,
} from "@/components/RuaDashboard/ruaFormat";
import {
  RUA_CARD_INFO,
  RUA_CARD_TITLES,
  RUA_SERIES_LABELS,
  RUA_VALUE_LABELS,
} from "@/components/RuaDashboard/ruaTexts";
import { RUA_COLORS } from "@/components/RuaDashboard/ruaTheme";
import { formatNumberAxis, formatPessoas } from "@/features/panels/format";
import type { RuaAno } from "@/features/panels/rua/ruaPanel";
import { withPeriod } from "@/features/panels/territorialFilters";

type RuaColumnsConfig = {
  series: readonly ProtoLegendSeries<string>[];

  // Rótulo do número no tooltip.
  valueLabel: string;

  // Os valores de um ano, na ordem de `series`; null = sem dado.
  pick: (ano: RuaAno) => (number | null)[];
};

// Os dois cards de colunas da série do CadÚnico. A chave é a mesma de
// `RUA_CARD_TITLES` e `RUA_CARD_INFO`, que dão o título e o "i" do card.
const RUA_COLUMNS = {
  // Famílias, depois pessoas, lado a lado em cada ano (`RU_FP`).
  familiasPessoas: {
    series: [
      {
        key: "familias",
        label: RUA_SERIES_LABELS.familias,
        color: RUA_COLORS.familias,
      },
      {
        key: "pessoas",
        label: RUA_SERIES_LABELS.pessoas,
        color: RUA_COLORS.pessoas,
      },
    ],
    valueLabel: RUA_VALUE_LABELS.emSituacaoDeRua,
    pick: (ano) => [ano.familias, ano.pessoas],
  },

  // Uma coluna por ano, na largura toda.
  bolsaFamilia: {
    series: [
      {
        key: "bolsaFamilia",
        label: RUA_VALUE_LABELS.beneficiarias,
        color: RUA_COLORS.bolsaFamilia,
      },
    ],
    valueLabel: RUA_VALUE_LABELS.beneficiarias,
    pick: (ano) => [ano.familiasBolsaFamilia],
  },
} as const satisfies Record<string, RuaColumnsConfig>;

export type RuaColumnsKey = keyof typeof RUA_COLUMNS;

/**
 * Card de colunas da série do CadÚnico ("Famílias e pessoas em situação de
 * rua" ou "… beneficiárias do Bolsa Família"): uma coluna por série em cada
 * ano, qualquer que seja o Ano do filtro.
 *
 * @example <RuaColumnsCard chartKey="bolsaFamilia" data={panel} place="Nordeste" state="ok" onRetry={retry} />
 */
export const RuaColumnsCard = ({
  chartKey,
  data,
  place,
  ...status
}: RuaCardProps & { chartKey: RuaColumnsKey }) => {
  const chart = useSvgChart();
  const config: RuaColumnsConfig = RUA_COLUMNS[chartKey];
  const title = RUA_CARD_TITLES[chartKey];

  return (
    <ProtoCard
      {...status}
      title={title}
      subtitle={withPeriod(
        place,
        data.serie.map((ano) => ano.ano),
      )}
      kind="line"
      actions={
        <>
          <ProtoCardInfo title={title} text={RUA_CARD_INFO[chartKey]} />
          <ProtoCardMenu title={title} chart={chart} />
        </>
      }
    >
      <ProtoColumnChart
        label={title}
        groups={data.serie.map((ano) => ({
          label: String(ano.ano),
          values: config.pick(ano),
        }))}
        series={config.series}
        valueLabel={config.valueLabel}
        formatValue={formatPessoas}
        formatLabel={formatRuaColumnLabel}
        formatTick={formatNumberAxis}
        minMax={RUA_COUNT_MIN_MAX}
        showValues
        height={250}
        svgRef={chart.ref}
      />
    </ProtoCard>
  );
};

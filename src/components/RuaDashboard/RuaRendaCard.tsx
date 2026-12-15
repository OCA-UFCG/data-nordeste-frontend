"use client";

import { ProtoCard, ProtoCardNotice } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoDonutChart } from "@/components/ProtoPanel/ProtoDonutChart";
import type { RuaCardProps } from "@/components/RuaDashboard/ruaCardProps";
import { RUA_RENDA_INFO } from "@/components/RuaDashboard/ruaInfo";
import {
  RUA_CARD_TITLES,
  RUA_SERIES_LABELS,
  RUA_VALUE_LABELS,
} from "@/components/RuaDashboard/ruaTexts";
import { RUA_COLORS } from "@/components/RuaDashboard/ruaTheme";
import { formatPercent, formatPessoas } from "@/features/panels/format";
import type { RuaPanelData } from "@/features/panels/rua/ruaPanel";
import { withYear } from "@/features/panels/territorialFilters";

const TITLE = RUA_CARD_TITLES.renda;

// "8,65%", com as duas casas do protótipo (`ru2`).
const formatShare = (share: number) => formatPercent(share, 2);

const rendaSlices = ({ renda }: RuaPanelData) =>
  renda.map(({ faixa, familias }) => ({
    key: faixa,
    label: RUA_SERIES_LABELS[faixa],
    value: familias,
    color: RUA_COLORS[faixa],
  }));

const hasFamilias = ({ renda }: RuaPanelData) =>
  renda.some(({ familias }) => familias > 0);

/**
 * Card "Famílias em situação de rua por faixa de renda": a rosca das três
 * faixas do CadÚnico no recorte e ano. Sem família com faixa declarada, a
 * rosca não tem o que desenhar e o card mostra o aviso.
 *
 * @example <RuaRendaCard data={panel} place="Nordeste" state="ok" onRetry={retry} />
 */
export const RuaRendaCard = ({ data, place, ...status }: RuaCardProps) => {
  const chart = useSvgChart();
  const subtitle = withYear(place, data.filters.ano);

  return (
    <ProtoCard
      {...status}
      title={TITLE}
      subtitle={subtitle}
      kind="rank"
      bodyClassName="flex flex-col justify-center"
      actions={
        <>
          <ProtoCardInfo title={TITLE} text={RUA_RENDA_INFO} />
          <ProtoCardMenu title={TITLE} chart={chart} />
        </>
      }
    >
      {hasFamilias(data) ? (
        <ProtoDonutChart
          variant="list"
          label={TITLE}
          slices={rendaSlices(data)}
          valueLabel={RUA_VALUE_LABELS.familias}
          formatValue={formatPessoas}
          formatShare={formatShare}
          svgRef={chart.ref}
        />
      ) : (
        <ProtoCardNotice tone="warn">
          Não há famílias com faixa de renda declarada para <b>{subtitle}</b>.
        </ProtoCardNotice>
      )}
    </ProtoCard>
  );
};

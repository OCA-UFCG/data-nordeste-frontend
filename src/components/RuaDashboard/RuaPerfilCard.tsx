"use client";

import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import {
  ProtoLineChart,
  type ProtoLineSeries,
} from "@/components/ProtoPanel/ProtoLineChart";
import { protoInfoContent } from "@/components/ProtoPanel/ProtoRichParagraphs";
import type { RuaCardProps } from "@/components/RuaDashboard/ruaCardProps";
import { RUA_COUNT_MIN_MAX } from "@/components/RuaDashboard/ruaFormat";
import {
  RUA_CARD_INFO,
  RUA_CARD_TITLES,
  RUA_SERIES_LABELS,
  RUA_VALUE_LABELS,
} from "@/components/RuaDashboard/ruaTexts";
import { RUA_COLORS } from "@/components/RuaDashboard/ruaTheme";
import { formatNumberAxis, formatPessoas } from "@/features/panels/format";
import type { RuaAno, RuaPanelData } from "@/features/panels/rua/ruaPanel";
import { withPeriod } from "@/features/panels/territorialFilters";

const TITLE = RUA_CARD_TITLES.perfil;

// As três linhas do protótipo (`RU_LN`), na ordem dele.
const PERFIL_KEYS = ["criancas", "pcd", "idosos"] as const;

// null fica null: o ano sem dado vira um buraco na linha, não um zero
// (crianças só têm 2022 e 2025; PCD e idosos vêm do BPC, parcial).
const perfilSeries = ({ serie }: RuaPanelData): ProtoLineSeries[] =>
  PERFIL_KEYS.map((key) => ({
    key,
    label: RUA_SERIES_LABELS[key],
    color: RUA_COLORS[key],
    values: serie.map((ano: RuaAno) => ano[key]),
  }));

/**
 * Card "Crianças, PCDs e idosos em situação de rua": uma linha por grupo ao
 * longo dos anos do CadÚnico, com buracos nos anos sem dado.
 *
 * @example <RuaPerfilCard data={panel} place="Nordeste" state="ok" onRetry={retry} />
 */
export const RuaPerfilCard = ({ data, place, ...status }: RuaCardProps) => {
  const chart = useSvgChart();

  return (
    <ProtoCard
      {...status}
      title={TITLE}
      subtitle={withPeriod(
        place,
        data.serie.map((ano) => ano.ano),
      )}
      kind="line"
      actions={
        <>
          <ProtoCardInfo
            title={TITLE}
            text={protoInfoContent(RUA_CARD_INFO.perfil)}
          />
          <ProtoCardMenu title={TITLE} chart={chart} />
        </>
      }
    >
      <ProtoLineChart
        label={TITLE}
        categories={data.serie.map((ano) => String(ano.ano))}
        series={perfilSeries(data)}
        valueLabel={RUA_VALUE_LABELS.emSituacaoDeRua}
        formatValue={formatPessoas}
        formatTick={formatNumberAxis}
        minMax={RUA_COUNT_MIN_MAX}
        height={250}
        svgRef={chart.ref}
      />
    </ProtoCard>
  );
};

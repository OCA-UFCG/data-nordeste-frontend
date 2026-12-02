"use client";

import type { SaudeCardProps } from "@/components/SaudeDashboard/saudeCardProps";
import {
  SAUDE_CARD_INFO,
  SAUDE_CARD_TITLES,
  SAUDE_VALUE_LABEL,
} from "@/components/SaudeDashboard/saudeTexts";
import { SAUDE_BAR_COLOR } from "@/components/SaudeDashboard/saudeTheme";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoHBarChart } from "@/components/ProtoPanel/ProtoHBarChart";
import { formatPessoas } from "@/features/panels/format";
import type { SaudePanelData } from "@/features/panels/saude/saudePanel";
import { withYear } from "@/features/panels/territorialFilters";

const TITLE = SAUDE_CARD_TITLES.tipos;

// Coluna dos nomes do protótipo (`.sa-r`: 150 px, 112 no celular), um pouco
// mais larga: aqui o nome não quebra linha, ganha "…".
const LABEL_WIDTH = { wide: 200, narrow: 120 } as const;

const tipoRows = ({ tipos }: SaudePanelData) =>
  tipos.map((item) => ({
    label: item.tipo,
    value: item.total,
    color: SAUDE_BAR_COLOR,
  }));

/**
 * Card "Distribuição por tipo de estabelecimento de saúde": uma barra por tipo de unidade do CNES, do
 * maior para o menor, com rolagem (`.sa-scroll` do protótipo). Na tela larga,
 * a lista ocupa a altura do mapa ao lado; a imagem baixada leva todos os tipos.
 *
 * @example <SaudeTiposCard data={panel} place="Nordeste" state="ok" onRetry={retry} />
 */
export const SaudeTiposCard = ({ data, place, ...status }: SaudeCardProps) => {
  const chart = useSvgChart();

  return (
    <ProtoCard
      {...status}
      title={TITLE}
      subtitle={withYear(place, data.filters.ano)}
      kind="rank"
      bodyClassName="relative flex min-h-[360px] flex-1 flex-col"
      actions={
        <>
          <ProtoCardInfo title={TITLE} text={SAUDE_CARD_INFO.tipos} />
          <ProtoCardMenu title={TITLE} chart={chart} />
        </>
      }
    >
      <div
        tabIndex={0}
        role="region"
        aria-label="Todos os tipos de estabelecimento, com rolagem"
        className="absolute inset-0 overflow-y-auto pr-2 [scrollbar-width:thin] max-[1000px]:static max-[1000px]:max-h-[360px]"
      >
        <ProtoHBarChart
          label={TITLE}
          rows={tipoRows(data)}
          labelWidth={LABEL_WIDTH}
          valueLabel={SAUDE_VALUE_LABEL}
          formatValue={formatPessoas}
          svgRef={chart.ref}
        />
      </div>
    </ProtoCard>
  );
};

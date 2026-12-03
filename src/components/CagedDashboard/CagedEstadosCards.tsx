"use client";

import type { ReactNode, Ref } from "react";
import {
  areaComPreposicao,
  avisoSaldoNegativo,
  CAGED_CARD_TITLES,
  CAGED_INFO,
  CAGED_SERIES_LABELS,
  CAGED_VALUE_LABEL,
} from "@/components/CagedDashboard/cagedTexts";
import { corDoSaldo } from "@/components/CagedDashboard/cagedTheme";
import {
  ProtoCard,
  ProtoCardNotice,
  type ProtoCardState,
} from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoHBarChart } from "@/components/ProtoPanel/ProtoHBarChart";
import { PROTO_GAP } from "@/components/ProtoPanel/protoStyles";
import { percentuaisDosEstados } from "@/features/panels/caged/cagedIndicadores";
import type { CagedPanelData } from "@/features/panels/caged/cagedPanel";
import { formatNumber, formatPercent } from "@/features/panels/format";
import type { HBarRow } from "@/features/panels/hbarChart";
import { describeMesAno } from "@/features/panels/periodoMensal";
import {
  describeTerritorialPlace,
  dropSelectedMunicipios,
} from "@/features/panels/territorialPlace";

export type CagedEstadosCardsProps = {
  data: CagedPanelData;
  state: ProtoCardState;
  onRetry: () => void;
};

// Os dois rankings lado a lado; uma coluna até 1100 px (`al-c` do protótipo).
const ROW = `grid grid-cols-2 ${PROTO_GAP} max-[1100px]:grid-cols-1`;

const formatPercentual = (value: number) => formatPercent(value, 2);

const formatSaldo = (value: number) => formatNumber(value);

type RankingProps = {
  title: string;
  subtitle: string;
  info: string;
  state: ProtoCardState;
  onRetry: () => void;
  children: (svgRef: Ref<SVGSVGElement>) => ReactNode;
};

const RankingCard = ({ title, info, children, ...card }: RankingProps) => {
  const chart = useSvgChart();

  return (
    <div className="flex min-w-0 flex-col [&>*]:flex-1">
      <ProtoCard
        {...card}
        title={title}
        kind="rank"
        actions={
          <>
            <ProtoCardInfo title={title} text={info} />
            <ProtoCardMenu title={title} chart={chart} />
          </>
        }
      >
        {children(chart.ref)}
      </ProtoCard>
    </div>
  );
};

const SemMovimentacao = () => (
  <p className="py-6 text-center text-sm text-grey-800">
    Sem movimentação neste recorte.
  </p>
);

const Barras = ({
  title,
  rows,
  valueLabel,
  formatValue,
  svgRef,
}: {
  title: string;
  rows: HBarRow[];
  valueLabel: string;
  formatValue: (value: number) => string;
  svgRef: Ref<SVGSVGElement>;
}) =>
  rows.length ? (
    <ProtoHBarChart
      label={title}
      rows={rows}
      valueLabel={valueLabel}
      formatValue={formatValue}
      wrapLabels="narrow"
      svgRef={svgRef}
    />
  ) : (
    <SemMovimentacao />
  );

// O ranking ignora o município: o subtítulo não o nomeia.
const rankingSubtitle = (data: CagedPanelData) =>
  `${describeTerritorialPlace(dropSelectedMunicipios(data))} · ${describeMesAno(data.filters.mes, data.filters.ano)}`;

const AbsolutoCard = ({ data, ...status }: CagedEstadosCardsProps) => {
  const title = CAGED_CARD_TITLES.estadosAbsoluto;
  const rows = data.geral.estados.map((estado) => ({
    label: estado.nome,
    value: estado.saldo,
    color: corDoSaldo(estado.saldo),
  }));

  return (
    <RankingCard
      {...status}
      title={title}
      subtitle={rankingSubtitle(data)}
      info={CAGED_INFO.estadosAbsoluto}
    >
      {(svgRef) => (
        <Barras
          title={title}
          rows={rows}
          valueLabel={CAGED_VALUE_LABEL}
          formatValue={formatSaldo}
          svgRef={svgRef}
        />
      )}
    </RankingCard>
  );
};

// IMPORTANT: com o saldo da área ≤ 0, o percentual inverteria o sinal; o card
// mostra o aviso no lugar das barras (decisão de 03/12/2026).
const PercentualCard = ({ data, ...status }: CagedEstadosCardsProps) => {
  const title = CAGED_CARD_TITLES.estadosPercentual;
  const { area, mes, ano } = data.filters;
  const estados = percentuaisDosEstados(
    data.geral.estados,
    data.geral.saldoArea,
  );
  const negativo = estados === null && data.geral.estados.length > 0;
  const rows = (estados ?? []).map((estado) => ({
    label: estado.nome,
    value: estado.percentual,
    color: corDoSaldo(estado.saldo),
  }));

  return (
    <RankingCard
      {...status}
      title={title}
      subtitle={`${rankingSubtitle(data)} · % do saldo ${areaComPreposicao(area)}`}
      info={CAGED_INFO.estadosPercentual}
    >
      {(svgRef) =>
        negativo ? (
          <ProtoCardNotice tone="warn">
            {avisoSaldoNegativo(area, describeMesAno(mes, ano))}
          </ProtoCardNotice>
        ) : (
          <Barras
            title={title}
            rows={rows}
            valueLabel={CAGED_SERIES_LABELS.participacao}
            formatValue={formatPercentual}
            svgRef={svgRef}
          />
        )
      }
    </RankingCard>
  );
};

/**
 * Os dois rankings dos estados da Visão Geral: saldo absoluto e parte de cada
 * estado no saldo da área. Barras negativas em terracota, para a esquerda.
 *
 * @example <CagedEstadosCards data={panel} state="ok" onRetry={retry} />
 */
export const CagedEstadosCards = (props: CagedEstadosCardsProps) => (
  <div className={ROW}>
    <AbsolutoCard {...props} />
    <PercentualCard {...props} />
  </div>
);

"use client";

import {
  CAGED_CARD_TITLES,
  CAGED_INFO,
  CAGED_SERIES_LABELS,
  CAGED_VALUE_LABEL,
} from "@/components/CagedDashboard/cagedTexts";
import {
  CAGED_COLORS,
  corDoSaldo,
} from "@/components/CagedDashboard/cagedTheme";
import {
  ProtoCard,
  type ProtoCardState,
} from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoColumnChart } from "@/components/ProtoPanel/ProtoColumnChart";
import { ProtoLineChart } from "@/components/ProtoPanel/ProtoLineChart";
import type { CagedPanelData } from "@/features/panels/caged/cagedPanel";
import {
  escalaDoSaldo,
  maiorSaldoAbsoluto,
} from "@/features/panels/caged/cagedFormat";
import type { ColumnChartLook } from "@/features/panels/columnChart";
import {
  formatEscala,
  formatNumber,
  formatNumberAxis,
} from "@/features/panels/format";
import { describeMeses, mesCurto } from "@/features/panels/periodoMensal";
import { describeTerritorialPlace } from "@/features/panels/territorialPlace";

export type CagedSerieCardProps = {
  data: CagedPanelData;
  state: ProtoCardState;
  onRetry: () => void;
};

// Altura do miolo, a mesma das séries da Exportação.
const CHART_HEIGHT = 240;

// INTENTIONAL: no celular, doze colunas com o valor escrito em cada uma não
// cabem com o eixo à esquerda; o eixo sai e o valor encolhe. O valor vai na
// escala do maior mês ("45,7" para 45.732), com a nota abaixo, como na
// Exportação: com o número inteiro, os rótulos de 2025 se tocavam a 393 px.
const SALDO_LOOK: ColumnChartLook = {
  narrow: { hideValueAxis: true, valueFontSize: 9, groupFontSize: 10 },
};

const EscalaNote = ({ saldos }: { saldos: readonly number[] }) => {
  const escala = escalaDoSaldo(saldos);

  return escala ? (
    <p className="mt-1 text-center text-xs text-grey-800">
      Valores sobre as colunas em {escala}.
    </p>
  ) : null;
};

const formatContagem = (value: number) => formatNumber(value);

// "Nordeste · janeiro a agosto de 2026": do primeiro ao último mês da série.
const serieSubtitle = (data: CagedPanelData) =>
  `${describeTerritorialPlace(data)} · ${describeMeses(
    data.geral.serie.map((item) => item.mes),
    data.filters.ano,
  )}`;

const SerieCard = ({
  title,
  info,
  data,
  chart,
  children,
  ...status
}: CagedSerieCardProps & {
  title: string;
  info: string;
  chart: ReturnType<typeof useSvgChart>;
  children: React.ReactNode;
}) => (
  <ProtoCard
    {...status}
    title={title}
    subtitle={serieSubtitle(data)}
    kind="line"
    actions={
      <>
        <ProtoCardInfo title={title} text={info} />
        <ProtoCardMenu title={title} chart={chart} />
      </>
    }
  >
    {children}
  </ProtoCard>
);

/**
 * Card "Evolução mensal das admissões e desligamentos": duas linhas, um ponto
 * por mês com dado no ano.
 *
 * @example <CagedFluxoCard data={panel} state="ok" onRetry={retry} />
 */
export const CagedFluxoCard = (props: CagedSerieCardProps) => {
  const chart = useSvgChart();
  const title = CAGED_CARD_TITLES.fluxo;
  const { serie } = props.data.geral;

  return (
    <SerieCard {...props} title={title} info={CAGED_INFO.fluxo} chart={chart}>
      <ProtoLineChart
        label={title}
        categories={serie.map((item) => mesCurto(item.mes))}
        series={[
          {
            key: "admissoes",
            label: CAGED_SERIES_LABELS.admissoes,
            color: CAGED_COLORS.admissoes,
            values: serie.map((item) => item.admissoes),
          },
          {
            key: "desligamentos",
            label: CAGED_SERIES_LABELS.desligamentos,
            color: CAGED_COLORS.desligamentos,
            values: serie.map((item) => item.desligamentos),
          },
        ]}
        valueLabel={CAGED_SERIES_LABELS.admissoes}
        formatValue={formatContagem}
        formatTick={formatNumberAxis}
        height={CHART_HEIGHT}
        svgRef={chart.ref}
      />
    </SerieCard>
  );
};

/**
 * Card "Evolução mensal do saldo de empregos": uma coluna por mês, negativa
 * para baixo em terracota.
 *
 * @example <CagedSaldoMensalCard data={panel} state="ok" onRetry={retry} />
 */
export const CagedSaldoMensalCard = (props: CagedSerieCardProps) => {
  const chart = useSvgChart();
  const title = CAGED_CARD_TITLES.saldoMensal;
  const { serie } = props.data.geral;
  const saldos = serie.map((item) => item.saldo);
  const maior = maiorSaldoAbsoluto(saldos);

  return (
    <SerieCard
      {...props}
      title={title}
      info={CAGED_INFO.saldoMensal}
      chart={chart}
    >
      <ProtoColumnChart
        label={title}
        groups={serie.map((item) => ({
          label: mesCurto(item.mes),
          values: [item.saldo],
          color: corDoSaldo(item.saldo, CAGED_COLORS.saldo),
        }))}
        series={[
          { key: "saldo", label: CAGED_VALUE_LABEL, color: CAGED_COLORS.saldo },
        ]}
        valueLabel={CAGED_VALUE_LABEL}
        formatValue={formatContagem}
        formatTick={formatNumberAxis}
        formatLabel={(value) => formatEscala(value, maior, 1)}
        showValues
        look={SALDO_LOOK}
        height={CHART_HEIGHT}
        svgRef={chart.ref}
      />
      <EscalaNote saldos={saldos} />
    </SerieCard>
  );
};

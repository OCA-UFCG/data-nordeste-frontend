"use client";

import {
  BALANCA_CARD_TITLES,
  BALANCA_INFO,
  BALANCA_SERIES_LABELS,
} from "@/components/BalancaDashboard/balancaTexts";
import { BALANCA_COLORS } from "@/components/BalancaDashboard/balancaTheme";
import {
  ProtoCard,
  type ProtoCardState,
} from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import {
  ProtoStackedColumnChart,
  type ProtoStackedSeries,
} from "@/components/ProtoPanel/ProtoStackedColumnChart";
import {
  formatSaldoDolares,
  formatSaldoDolaresAxis,
  formatSaldoEscala,
} from "@/features/panels/balanca/balancaFormat";
import { saldoComercial } from "@/features/panels/balanca/balancaPanel";
import type { BalancaPonto } from "@/features/panels/balanca/balancaPeriodos";
import { escalaDe } from "@/features/panels/exportacao/exportacaoFormat";
import type { StackedColumnGroup } from "@/features/panels/stackedColumnChart";

// Altura do gráfico no protótipo (o desenho de 300 px tem os rótulos).
const CHART_HEIGHT = 280;

const SALDO: ProtoStackedSeries[] = [
  {
    key: "saldo",
    label: BALANCA_SERIES_LABELS.saldo,
    color: BALANCA_COLORS.saldo,
  },
];

// Exportação embaixo, importação em cima, como no protótipo.
const CORRENTE: ProtoStackedSeries[] = [
  {
    key: "exportacao",
    label: BALANCA_SERIES_LABELS.exportacao,
    ...BALANCA_COLORS.exportacao,
  },
  {
    key: "importacao",
    label: BALANCA_SERIES_LABELS.importacao,
    ...BALANCA_COLORS.importacao,
  },
];

export type BalancaSerieCardProps = {
  pontos: readonly BalancaPonto[];
  subtitle: string;
  state: ProtoCardState;
  onRetry: () => void;
};

const saldoGroups = (pontos: readonly BalancaPonto[]): StackedColumnGroup[] =>
  pontos.map(({ label, shortLabel, title, ...valores }) => ({
    label,
    shortLabel,
    title,
    values: [saldoComercial(valores)],
  }));

const correnteGroups = (
  pontos: readonly BalancaPonto[],
): StackedColumnGroup[] =>
  pontos.map(({ label, shortLabel, title, exportacao, importacao }) => ({
    label,
    shortLabel,
    title,
    values: [exportacao, importacao],
  }));

// O maior número escrito nas colunas, em módulo: fixa a escala dos rótulos.
const maiorValor = (groups: readonly StackedColumnGroup[]) =>
  Math.max(
    0,
    ...groups.flatMap((group) => group.values.map((value) => Math.abs(value))),
  );

// Nota da escala dos rótulos ("Valores em US$ bilhões."): os rótulos levam só
// o número, para caberem no celular.
const EscalaNote = ({ maior }: { maior: number }) => {
  const escala = escalaDe(maior);

  return escala ? (
    <p className="mt-1 text-center text-xs text-grey-800">
      Valores em US$ {escala}.
    </p>
  ) : null;
};

const SerieCard = ({
  title,
  info,
  groups,
  series,
  subtitle,
  state,
  onRetry,
}: Omit<BalancaSerieCardProps, "pontos"> & {
  title: string;
  info: string;
  groups: StackedColumnGroup[];
  series: ProtoStackedSeries[];
}) => {
  const chart = useSvgChart();
  const maior = maiorValor(groups);

  return (
    <ProtoCard
      state={state}
      onRetry={onRetry}
      title={title}
      subtitle={subtitle}
      kind="line"
      actions={
        <>
          <ProtoCardInfo title={title} text={info} />
          <ProtoCardMenu title={title} chart={chart} />
        </>
      }
    >
      <ProtoStackedColumnChart
        label={title}
        groups={groups}
        series={series}
        formatValue={formatSaldoDolares}
        formatTick={formatSaldoDolaresAxis}
        formatLabel={(value) => formatSaldoEscala(value, maior)}
        height={CHART_HEIGHT}
        svgRef={chart.ref}
      />
      <EscalaNote maior={maior} />
    </ProtoCard>
  );
};

/**
 * Saldo da balança (exportação − importação) por mês ou por ano: colunas
 * para cima no superávit e para baixo no déficit.
 *
 * @example <BalancaSaldoCard periodo="mensal" pontos={meses} subtitle="Nordeste · janeiro a agosto de 2026" state="ok" onRetry={retry} />
 */
export const BalancaSaldoCard = ({
  periodo,
  pontos,
  ...props
}: BalancaSerieCardProps & { periodo: "mensal" | "anual" }) => (
  <SerieCard
    {...props}
    title={
      periodo === "mensal"
        ? BALANCA_CARD_TITLES.saldoMensal
        : BALANCA_CARD_TITLES.saldoAnual
    }
    info={
      periodo === "mensal" ? BALANCA_INFO.saldoMensal : BALANCA_INFO.saldoAnual
    }
    groups={saldoGroups(pontos)}
    series={SALDO}
  />
);

/**
 * Corrente comercial (exportação + importação) por mês ou por ano, com as
 * duas operações empilhadas na mesma coluna.
 *
 * @example <BalancaCorrenteCard periodo="anual" pontos={anos} subtitle="Nordeste · 2010 e 2020 a 2026 (2026 até agosto)" state="ok" onRetry={retry} />
 */
export const BalancaCorrenteCard = ({
  periodo,
  pontos,
  ...props
}: BalancaSerieCardProps & { periodo: "mensal" | "anual" }) => (
  <SerieCard
    {...props}
    title={
      periodo === "mensal"
        ? BALANCA_CARD_TITLES.correnteMensal
        : BALANCA_CARD_TITLES.correnteAnual
    }
    info={
      periodo === "mensal"
        ? BALANCA_INFO.correnteMensal
        : BALANCA_INFO.correnteAnual
    }
    groups={correnteGroups(pontos)}
    series={CORRENTE}
  />
);

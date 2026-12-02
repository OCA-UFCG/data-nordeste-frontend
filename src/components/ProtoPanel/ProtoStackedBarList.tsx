"use client";

import { memo, useState, type PointerEvent } from "react";
import {
  ProtoTooltip,
  type TooltipAt,
} from "@/components/ProtoPanel/ProtoTooltip";
import { useProgressiveRows } from "@/components/ProtoPanel/useProgressiveRows";
import { formatPercent } from "@/features/panels/format";
import { stackedShares } from "@/features/panels/stackedShares";

// Uma parte da barra: `ink` é a cor do % escrito dentro do trecho.
export type StackedBarSeries = {
  key: string;
  label: string;
  color: string;
  ink: string;
};

// `values` na ordem de `series` (contagens; a barra mostra a parte de cada).
export type StackedBarRow = {
  id: string;
  label: string;
  values: readonly number[];
};

export type ProtoStackedBarListProps = {
  label: string;
  series: readonly StackedBarSeries[];
  rows: readonly StackedBarRow[];

  // Rótulo e formato da contagem no tooltip ("Domicílios", "12.345").
  valueLabel: string;
  formatValue: (value: number) => string;
};

// O % só aparece dentro do trecho quando cabe (12% para cima, como na Aridez).
const MIN_LABELED_SHARE = 12;

const AXIS_TICKS = [0, 20, 40, 60, 80, 100];

// Rótulo à esquerda da barra; no celular, em cima dela.
const ROW_GRID =
  "grid grid-cols-[minmax(110px,170px)_1fr] items-center gap-3 max-[700px]:grid-cols-1 max-[700px]:gap-1";

// `shrink-0`: a lista é uma coluna flex com altura máxima; sem ele, no celular
// (rótulo em cima, ~41 px por linha) as linhas encolhiam até o `min-h` e a
// barra ficava com 4 px.
const ROW_CLASS = `${ROW_GRID} min-h-[26px] shrink-0 [contain-intrinsic-size:auto_26px] [content-visibility:auto] max-[700px]:[contain-intrinsic-size:auto_41px]`;

const formatShare = (share: number) => formatPercent(share, 1);

const describeRow = (series: readonly StackedBarSeries[], row: StackedBarRow) =>
  stackedShares(row.values)
    .flatMap((share, index) =>
      share > 0 ? [`${series[index].label} ${formatShare(share)}`] : [],
    )
    .join(", ");

const Segments = ({
  series,
  row,
}: {
  series: readonly StackedBarSeries[];
  row: StackedBarRow;
}) =>
  stackedShares(row.values).map((share, index) =>
    share > 0 ? (
      <i
        key={series[index].key}
        data-row={row.id}
        data-series={index}
        className="flex min-w-0.5 items-center justify-center overflow-hidden text-[11px] leading-none whitespace-nowrap not-italic"
        style={{
          flex: `${share} 1 0`,
          background: series[index].color,
          color: series[index].ink,
        }}
      >
        {share >= MIN_LABELED_SHARE ? (
          <b className="font-semibold tabular-nums">{formatShare(share)}</b>
        ) : null}
      </i>
    ) : null,
  );

const BarRow = ({
  series,
  row,
}: {
  series: readonly StackedBarSeries[];
  row: StackedBarRow;
}) => (
  <li
    className={ROW_CLASS}
    aria-label={`${row.label}: ${describeRow(series, row)}`}
  >
    <span className="text-right text-[11.5px] leading-[14px] max-[700px]:text-left max-[700px]:text-[13px] max-[700px]:leading-[17px]">
      {row.label}
    </span>
    <span
      aria-hidden="true"
      className="flex h-[22px] overflow-hidden rounded-[2px] bg-grey-200 max-[700px]:h-5"
    >
      <Segments series={series} row={row} />
    </span>
  </li>
);

type SegmentHover = { id: string; series: number } & TooltipAt;

const segmentAt = (event: PointerEvent<HTMLElement>): SegmentHover | null => {
  const segment = (event.target as HTMLElement).closest<HTMLElement>(
    "[data-row]",
  );

  if (!segment?.dataset.row) return null;

  return {
    id: segment.dataset.row,
    series: Number(segment.dataset.series),
    x: event.clientX,
    y: event.clientY,
  };
};

// PERF: a área da Sudene tem ~2.000 municípios; o memo evita refazer a lista
// quando só o estado do card muda (esmaecido → normal) ou a dica se move. Um
// só ouvinte na lista (delegação), não um por trecho. As linhas entram aos
// poucos, conforme a rolagem (useProgressiveRows).
const BarList = memo(function BarList({
  series,
  rows,
  label,
  onHover,
}: Pick<ProtoStackedBarListProps, "series" | "rows" | "label"> & {
  onHover: (hover: SegmentHover | null) => void;
}) {
  const { listRef, visibleRows, onScroll } = useProgressiveRows<
    StackedBarRow,
    HTMLUListElement
  >(rows);

  return (
    <ul
      ref={listRef}
      onScroll={onScroll}
      onPointerMove={(event) => onHover(segmentAt(event))}
      onPointerLeave={() => onHover(null)}
      tabIndex={0}
      aria-label={label}
      className="flex max-h-[430px] flex-col gap-2 overflow-y-auto pr-1.5 max-[700px]:max-h-[380px]"
    >
      {visibleRows.map((row) => (
        <BarRow key={row.id} series={series} row={row} />
      ))}
    </ul>
  );
});

// Eixo de 0 a 100% embaixo das barras, na coluna delas.
const ShareAxis = () => (
  <div aria-hidden="true" className={`${ROW_GRID} mt-1 pr-1.5`}>
    <span className="max-[700px]:hidden" />
    <span className="flex justify-between text-[11px] text-grey-800 tabular-nums">
      {AXIS_TICKS.map((tick) => (
        <span key={tick}>{tick}%</span>
      ))}
    </span>
  </div>
);

const SeriesLegend = ({ series }: { series: readonly StackedBarSeries[] }) => (
  <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[12px] leading-[18px] text-grey-1100">
    {series.map((item) => (
      <li key={item.key} className="flex items-center gap-1.5">
        <span
          aria-hidden="true"
          className="size-2.5 shrink-0 rounded-full"
          style={{ background: item.color }}
        />
        {item.label}
      </li>
    ))}
  </ul>
);

const SegmentTooltip = ({
  hover,
  ...props
}: Omit<ProtoStackedBarListProps, "label"> & { hover: SegmentHover }) => {
  const row = props.rows.find((item) => item.id === hover.id);
  const item = props.series[hover.series];

  if (!row || !item) return null;
  const share = stackedShares(row.values)[hover.series];

  return (
    <ProtoTooltip
      at={hover}
      title={row.label}
      rows={[
        { color: item.color, label: item.label, value: formatShare(share) },
        {
          color: "transparent",
          label: props.valueLabel,
          value: props.formatValue(row.values[hover.series]),
        },
      ]}
    />
  );
};

/**
 * Lista de barras de 100%, uma por linha (município), com a parte de cada
 * série escrita no trecho quando cabe, o eixo de 0 a 100% e a legenda
 * embaixo. A lista rola dentro do card. Passe o mouse num trecho para ver a
 * parte e a contagem. É HTML, sem imagem para baixar (como a da Aridez, que
 * ainda tem a própria cópia).
 *
 * @example <ProtoStackedBarList label="Municípios" series={series} rows={[{ id: "2304400", label: "Fortaleza (CE)", values: [818_051, 38_783] }]} valueLabel="Domicílios" formatValue={formatNumber} />
 */
export const ProtoStackedBarList = (props: ProtoStackedBarListProps) => {
  const [hover, setHover] = useState<SegmentHover | null>(null);

  return (
    <div className="flex flex-col">
      <BarList
        series={props.series}
        rows={props.rows}
        label={props.label}
        onHover={setHover}
      />
      <ShareAxis />
      <SeriesLegend series={props.series} />
      {hover ? <SegmentTooltip {...props} hover={hover} /> : null}
    </div>
  );
};

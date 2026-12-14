"use client";

import { type Ref, useState } from "react";
import {
  ProtoTooltip,
  type TooltipAt,
} from "@/components/ProtoPanel/ProtoTooltip";
import { PROTO_CHART_FONT } from "@/components/ProtoPanel/protoStyles";
import { selectableMarkProps } from "@/components/ProtoPanel/selectableMark";
import { AXIS_COLOR } from "@/features/panels/chartBase";
import { useElementWidth } from "@/components/ProtoPanel/useElementWidth";
import {
  buildHBarGeometry,
  HBAR_ABOVE_LINE_HEIGHT,
  fitHBarLabel,
  wrapHBarLabel,
  type HBarGeometry,
  type HBarGroupLabel,
  type HBarSize,
  type HBarRow,
} from "@/features/panels/hbarChart";

// Literais: a imagem baixada não enxerga as variáveis CSS do painel.
const INK = "#1b1a1c";
const REFERENCE = "#49454a";
const MUTED = "#595557";

// Coluna dos nomes: o protótipo encurta os rótulos no celular.
const LABEL_WIDTH = { wide: 132, narrow: 104 } as const;
export const HBAR_NARROW_WIDTH = 520;

export type HBarLabelWidth = { wide: number; narrow: number };

export type ProtoHBarChartProps = {
  label: string;
  rows: readonly HBarRow[];

  // Rótulo de cada linha no tooltip e no eixo ("Municípios com 2 mil a 5 mil
  // habitantes"); sem ele, o `label` da linha.
  describeRow?: (row: HBarRow) => string;
  valueLabel: string;
  formatValue: (value: number) => string;

  // Largura da coluna dos nomes, larga e no celular; nome mais longo ganha
  // "…" e aparece inteiro no tooltip. Padrão: 132 e 104 px.
  labelWidth?: HBarLabelWidth;

  // Linha tracejada e a frase dela abaixo do gráfico (vai na imagem baixada).
  reference?: { value: number; caption: string };

  // Valor que a escala sempre alcança, sem linha nem frase (ex.: 100 na
  // cobertura vacinal, para 60% não encher a largura toda).
  scaleFloor?: number;

  // Texto mais leve depois do valor (ex.: "(Meta: 95%)" na imunização); com
  // ele, passe `valueRoom` para a nota caber à direita da barra mais longa.
  // Um número vale só no gráfico largo (a nota some no estreito). Com
  // `{ wide, narrow }`, o espaço é do próprio valor e vale nos dois (valores
  // longos como "$990,83 Mi", na exportação).
  note?: (row: HBarRow) => string | null;
  valueRoom?: number | HBarValueRoom;

  // Nome longo em até duas linhas, quebrando entre palavras ("Cedro de São
  // João" / "(SE)"), em vez de cortado com "…". Para nomes de município, que
  // no celular perdem a UF no corte.
  // `"narrow"`: só no gráfico estreito (celular); no largo, uma linha com "…".
  wrapLabels?: boolean | "narrow";

  // Escala do comprimento das barras (`HBarChartInput.scale`); padrão linear.
  scale?: "linear" | "log";

  // Altura da linha e da barra (`HBarSize`); sem ela, as barras finas padrão.
  size?: HBarSize;

  // No gráfico estreito (celular), o nome em cima da barra, à esquerda, e a
  // barra a partir da borda (`HBarChartInput.labelsAbove`, que ignora `size`).
  labelsAboveNarrow?: boolean;
  svgRef?: Ref<SVGSVGElement>;

  // Clicar (ou Enter) numa barra escolhe a linha dela, pelo `label`: o
  // detalhamento do setor no CAGED. Sem ele, as barras não são botões.
  onSelectRow?: (label: string) => void;
  describeSelect?: (row: HBarRow) => string;
};

// Entrelinha do nome em duas linhas (fonte de 12 px).
const LABEL_LINE_HEIGHT = 14;

// O nome (o `shortLabel` no gráfico estreito, se houver) em uma linha cortada
// com "…" ou, com `wrap`, em até duas linhas centradas na barra.
// INTENTIONAL: numa linha só, o mesmo `<text>` de antes (sem `<tspan>`), para
// o SVG dos outros painéis não mudar.
// Nome em cima da barra (`labelsAbove`): à esquerda, uma linha por `tspan`.
const AboveLabel = ({
  above,
}: {
  above: NonNullable<HBarGeometry["above"]>;
}) => (
  <text x={0} y={above.y} textAnchor="start" fontSize={12} fill={INK}>
    {above.lines.length === 1
      ? above.lines[0]
      : above.lines.map((line, index) => (
          <tspan key={line} x={0} dy={index === 0 ? 0 : HBAR_ABOVE_LINE_HEIGHT}>
            {line}
          </tspan>
        ))}
  </text>
);

const RowLabel = ({
  row,
  labelWidth,
  narrow,
  wrap,
}: {
  row: HBarGeometry;
  labelWidth: number;
  narrow: boolean;
  wrap: boolean;
}) => {
  const label = narrow ? row.shortLabel ?? row.label : row.label;
  const lines = wrap
    ? wrapHBarLabel(label, labelWidth)
    : [fitHBarLabel(label, labelWidth)];
  const y = row.centerY + 4 - ((lines.length - 1) * LABEL_LINE_HEIGHT) / 2;
  const textProps = {
    x: row.labelX,
    y,
    textAnchor: "end",
    fontSize: 12,
    fill: INK,
  } as const;

  if (lines.length === 1) return <text {...textProps}>{lines[0]}</text>;

  return (
    <text {...textProps}>
      {lines.map((line, index) => (
        <tspan
          key={line}
          x={row.labelX}
          dy={index === 0 ? 0 : LABEL_LINE_HEIGHT}
        >
          {line}
        </tspan>
      ))}
    </text>
  );
};

// Um nome por grupo de linhas (`HBarRow.group`), na coluna dos nomes e
// centrado na altura do grupo, no lugar do nome de cada linha.
const GroupLabels = ({
  groups,
  labelWidth,
}: {
  groups: HBarGroupLabel[];
  labelWidth: number;
}) =>
  groups.map((group) => (
    <text
      key={`${group.label}-${group.centerY}`}
      x={group.x}
      y={group.centerY + 4}
      textAnchor="end"
      fontSize={12}
      fill={INK}
    >
      {fitHBarLabel(group.label, labelWidth)}
    </text>
  ));

// O nome da linha: em cima da barra (`above`), nenhum (linha de um grupo, que
// tem o nome do grupo em `GroupLabels`) ou à esquerda dela.
const RowName = (props: {
  row: HBarGeometry;
  labelWidth: number;
  narrow: boolean;
  wrap: boolean;
}) => {
  if (props.row.above) return <AboveLabel above={props.row.above} />;
  if (props.row.group) return null;

  return <RowLabel {...props} />;
};

type HBarHover = { row: HBarGeometry } & TooltipAt;

// Contorno branco atrás do valor: a linha de referência passa por baixo do
// número sem cortá-lo (o "Valor" do Figma da imunização tem fundo branco).
const VALUE_HALO = {
  stroke: "#ffffff",
  strokeWidth: 3,
  strokeLinejoin: "round",
  paintOrder: "stroke",
} as const;

const HBarRows = ({
  rows,
  labelWidth,
  formatValue,
  note,
  narrow,
  wrap,
  onHover,
  select,
}: {
  rows: HBarGeometry[];
  labelWidth: number;
  formatValue: (value: number) => string;
  note?: (row: HBarRow) => string | null;
  narrow: boolean;
  wrap: boolean;
  onHover: (hover: HBarHover | null) => void;
  select?: Pick<ProtoHBarChartProps, "onSelectRow" | "describeSelect">;
}) => (
  <>
    {rows.map((row) => (
      <g
        key={`${row.group ?? ""}|${row.label}`}
        {...rowSelect(row, select)}
        onPointerEnter={(event) =>
          onHover({ row, x: event.clientX, y: event.clientY })
        }
        onPointerMove={(event) =>
          onHover({ row, x: event.clientX, y: event.clientY })
        }
        onPointerLeave={() => onHover(null)}
      >
        <RowName
          row={row}
          labelWidth={labelWidth}
          narrow={narrow}
          wrap={wrap}
        />
        <rect
          x={row.barX}
          y={row.y}
          width={Math.max(1, row.barWidth)}
          height={row.barHeight}
          rx={2}
          fill={row.color}
        />
        <text
          x={row.valueX}
          y={row.centerY + 4}
          textAnchor={row.valueAnchor}
          fontSize={12}
          fontWeight={600}
          fill={INK}
          {...VALUE_HALO}
        >
          {formatValue(row.value)}
          <ValueNote text={note?.(row) ?? null} />
        </text>
      </g>
    ))}
  </>
);

// Nome da linha no balão e no leitor de tela. Linha de grupo leva o grupo
// antes ("Homens · Médio completo"): o nome dela não aparece no gráfico.
const hbarRowName = (row: HBarRow): string =>
  row.group ? `${row.group} · ${row.label}` : row.label;

// Linha clicável só quando o gráfico tem `onSelectRow`. Sem ele, a linha de
// grupo ganha um nome acessível (o leitor de tela lia "Homens Mulheres
// 7.896.667 …", sem o nível). INTENTIONAL: linha sem grupo fica sem
// atributos, para o SVG dos outros painéis não mudar.
const rowSelect = (
  row: HBarRow,
  select?: Pick<ProtoHBarChartProps, "onSelectRow" | "describeSelect">,
) => {
  const onSelectRow = select?.onSelectRow;

  if (onSelectRow) {
    return selectableMarkProps(
      select?.describeSelect?.(row) ?? hbarRowName(row),
      () => onSelectRow(row.label),
    );
  }
  if (!row.group) return {};

  return { "role": "group", "aria-label": hbarRowName(row) } as const;
};

// Na mesma linha do valor, sem negrito e em cinza.
const ValueNote = ({ text }: { text: string | null }) =>
  text ? (
    <tspan fontWeight={400} fill={MUTED}>
      {` ${text}`}
    </tspan>
  ) : null;

// Linha do zero, só quando alguma barra é negativa: sem ela, as barras
// partem todas da mesma borda e o desenho fica o de sempre.
const ZeroLine = ({
  rows,
  height,
}: {
  rows: HBarGeometry[];
  height: number;
}) =>
  rows.some((row) => row.value < 0) ? (
    <line
      x1={rows[0].zeroX}
      x2={rows[0].zeroX}
      y1={0}
      y2={height}
      stroke={AXIS_COLOR}
      strokeWidth={1}
    />
  ) : null;

// A frase da referência fica abaixo das barras, dentro do SVG.
const CAPTION_ROOM = 28;

const ReferenceLine = ({
  x,
  height,
  width,
  caption,
}: {
  x: number;
  height: number;
  width: number;
  caption: string;
}) => (
  <>
    <line
      x1={x}
      x2={x}
      y1={0}
      y2={height}
      stroke={REFERENCE}
      strokeWidth={1.5}
      strokeDasharray="4 3"
    />
    <text
      x={width / 2}
      y={height + 20}
      textAnchor="middle"
      fontSize={12}
      fill={REFERENCE}
    >
      {caption}
    </text>
  </>
);

export type HBarValueRoom = { wide: number; narrow: number };

// INTENTIONAL: no gráfico estreito (celular) a nota sai da linha e fica só no
// balão; com ela, as barras não teriam espaço ao lado dos nomes.
const valueRoomFor = (
  room: ProtoHBarChartProps["valueRoom"],
  narrow: boolean,
): number | undefined => {
  if (typeof room === "object") return narrow ? room.narrow : room.wide;

  return narrow ? undefined : room;
};

const useHBarLayout = (props: ProtoHBarChartProps) => {
  const { ref, width } = useElementWidth();
  const narrow = width < HBAR_NARROW_WIDTH;
  const labels = props.labelWidth ?? LABEL_WIDTH;
  const labelWidth = narrow ? labels.narrow : labels.wide;
  const geometry = width
    ? buildHBarGeometry({
        width,
        labelWidth,
        rows: props.rows,
        reference: props.reference?.value,
        scaleFloor: props.scaleFloor,
        valueRoom: valueRoomFor(props.valueRoom, narrow),
        scale: props.scale,
        size: props.size,
        labelsAbove: narrow && props.labelsAboveNarrow,
      })
    : null;

  return { ref, narrow, labelWidth, geometry };
};

const wrapsLabels = (
  wrapLabels: ProtoHBarChartProps["wrapLabels"],
  narrow: boolean,
): boolean => (wrapLabels === "narrow" ? narrow : wrapLabels ?? false);

// Título do balão: a linha (ou a descrição dela) e a nota, se houver; linha
// de grupo leva o grupo antes (`hbarRowName`).
const tooltipTitle = (props: ProtoHBarChartProps, row: HBarRow) => {
  const title = props.describeRow?.(row) ?? hbarRowName(row);
  const note = props.note?.(row);

  return note ? `${title} ${note}` : title;
};

/**
 * Barras horizontais em SVG dos painéis, com cor por barra, o valor depois de
 * cada uma e uma linha de referência opcional (ex.: a média nacional). O
 * `svgRef` vai para o "Baixar imagem" do card (`useSvgChart`).
 *
 * @example <ProtoHBarChart label="Taxa por porte" rows={[{ label: "Mais de 500 mil", value: 5.6, color: "#FFD65A" }]} valueLabel="Taxa de analfabetismo" formatValue={formatPercent} reference={{ value: 7, caption: "Taxa média nacional: 7%" }} />
 */
export const ProtoHBarChart = ({ svgRef, ...props }: ProtoHBarChartProps) => {
  const { ref, narrow, labelWidth, geometry } = useHBarLayout(props);
  const [hover, setHover] = useState<HBarHover | null>(null);
  const captionRoom = props.reference ? CAPTION_ROOM : 0;

  return (
    <div ref={ref} className="relative min-w-0">
      {geometry ? (
        <svg
          ref={svgRef}
          viewBox={`0 0 ${geometry.width} ${geometry.height + captionRoom}`}
          height={geometry.height + captionRoom}
          role="group"
          aria-label={props.label}
          fontFamily={PROTO_CHART_FONT}
          className="block w-full overflow-visible [font-variant-numeric:tabular-nums]"
        >
          {geometry.reference && props.reference ? (
            <ReferenceLine
              x={geometry.reference.x}
              height={geometry.height}
              width={geometry.width}
              caption={props.reference.caption}
            />
          ) : null}
          <ZeroLine rows={geometry.rows} height={geometry.height} />
          <GroupLabels groups={geometry.groups} labelWidth={labelWidth} />
          <HBarRows
            rows={geometry.rows}
            labelWidth={labelWidth}
            formatValue={props.formatValue}
            note={narrow ? undefined : props.note}
            narrow={narrow}
            wrap={wrapsLabels(props.wrapLabels, narrow)}
            onHover={setHover}
            select={props}
          />
        </svg>
      ) : null}
      {hover ? (
        <ProtoTooltip
          at={hover}
          title={tooltipTitle(props, hover.row)}
          rows={[
            {
              color: hover.row.color,
              label: props.valueLabel,
              value: props.formatValue(hover.row.value),
            },
          ]}
        />
      ) : null}
    </div>
  );
};

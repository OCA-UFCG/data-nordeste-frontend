import type { Ref } from "react";
import { PROTO_CHART_FONT } from "@/components/ProtoPanel/protoStyles";
import {
  GAUGE_CENTER,
  GAUGE_RADIUS,
  GAUGE_TRACK_PATH,
  GAUGE_VIEWBOX,
  gaugeDashArray,
} from "@/features/panels/gaugeArc";

// Literais: a imagem baixada não enxerga as variáveis CSS do painel.
const TRACK = "#edebec";
const INK = "#1b1a1c";
const MUTED = "#595557";
const STROKE = 40;

export type ProtoGaugeProps = {
  value: number;

  // Leitura para leitores de tela ("Progresso da meta de alfabetização: 85,8%").
  label: string;
  max: number;
  color: string;

  // Texto no centro e nas pontas ("85,8%", "0%", "100%").
  valueText: string;
  minText: string;
  maxText: string;
  svgRef?: Ref<SVGSVGElement>;
};

/**
 * Medidor em meia-lua (`anGaugeBody` do protótipo): o arco pinta `value / max`
 * a partir da esquerda, com o valor no centro e os limites nas pontas.
 *
 * @example <ProtoGauge label="Meta: 85,8%" value={85.8} max={100} color="#FFBE20" valueText="85,8%" minText="0%" maxText="100%" />
 */
export const ProtoGauge = ({ svgRef, ...props }: ProtoGaugeProps) => (
  <div className="flex justify-center py-2">
    <svg
      ref={svgRef}
      viewBox={`0 0 ${GAUGE_VIEWBOX.width} ${GAUGE_VIEWBOX.height}`}
      role="img"
      aria-label={props.label}
      fontFamily={PROTO_CHART_FONT}
      className="h-auto w-[min(100%,460px)] [font-variant-numeric:tabular-nums]"
    >
      <path
        d={GAUGE_TRACK_PATH}
        fill="none"
        stroke={TRACK}
        strokeWidth={STROKE}
      />
      <path
        d={GAUGE_TRACK_PATH}
        fill="none"
        stroke={props.color}
        strokeWidth={STROKE}
        strokeDasharray={gaugeDashArray(props.value, props.max)}
      />
      <text
        x={GAUGE_CENTER.x}
        y={GAUGE_CENTER.y - 2}
        textAnchor="middle"
        fontSize={34}
        fontWeight={700}
        fill={INK}
      >
        {props.valueText}
      </text>
      <text
        x={GAUGE_CENTER.x - GAUGE_RADIUS}
        y={GAUGE_VIEWBOX.height - 4}
        textAnchor="middle"
        fontSize={11}
        fill={MUTED}
      >
        {props.minText}
      </text>
      <text
        x={GAUGE_CENTER.x + GAUGE_RADIUS}
        y={GAUGE_VIEWBOX.height - 4}
        textAnchor="middle"
        fontSize={11}
        fill={MUTED}
      >
        {props.maxText}
      </text>
    </svg>
  </div>
);

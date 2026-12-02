// Literais: a imagem baixada não enxerga as variáveis CSS do painel.
const GRID = "#e6e3e4";
const BASELINE = "#bdbabc";
const MUTED = "#595557";
export const PROTO_CHART_INK = "#292829";

export type ProtoChartAxisGeometry = {
  base: number;
  plot: { x1: number; x2: number };
  ticks: readonly { y: number; value: number }[];

  // Rótulos das categorias (anos, faixas), centrados no vão de cada uma.
  labels: readonly { x: number; label: string }[];
};

/**
 * Grade horizontal, valores do eixo y e rótulos das categorias abaixo da
 * base, comuns aos gráficos por categoria (`ProtoColumnChart`,
 * `ProtoLineChart`). A linha do zero é mais forte: é a base dos dados.
 * `showGrid={false}` deixa só a linha do zero (o protótipo do Cisternas),
 * mantendo os valores do eixo.
 *
 * @example <ProtoChartAxis geometry={{ ...geometry, labels: geometry.groups }} formatTick={formatNumberAxis} />
 */
export const ProtoChartAxis = ({
  geometry,
  formatTick,
  showGrid = true,
}: {
  geometry: ProtoChartAxisGeometry;
  formatTick: (value: number) => string;
  showGrid?: boolean;
}) => (
  <>
    {geometry.ticks.map((tick) => (
      <g key={tick.value}>
        {showGrid || tick.value === 0 ? (
          <line
            x1={geometry.plot.x1}
            x2={geometry.plot.x2}
            y1={tick.y}
            y2={tick.y}
            stroke={tick.value === 0 ? BASELINE : GRID}
            strokeWidth={tick.value === 0 ? 1.5 : 1}
          />
        ) : null}
        <text
          x={geometry.plot.x1 - 8}
          y={tick.y + 4}
          textAnchor="end"
          fontSize={11}
          fill={MUTED}
        >
          {formatTick(tick.value)}
        </text>
      </g>
    ))}
    {geometry.labels.map((category) => (
      <text
        key={category.label}
        x={category.x}
        y={geometry.base + 18}
        textAnchor="middle"
        fontSize={12}
        fill={PROTO_CHART_INK}
      >
        {category.label}
      </text>
    ))}
  </>
);

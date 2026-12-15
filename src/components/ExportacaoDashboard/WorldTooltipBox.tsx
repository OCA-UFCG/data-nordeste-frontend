import type { WorldTooltip } from "@/features/panels/exportacao/worldMapItems";
import type {
  WorldPoint,
  WorldSize,
} from "@/features/panels/exportacao/worldProjection";

/**
 * Tooltip do país no mapa-múndi (Mapa e Globo), no estilo do TOOLTIP_BASE dos
 * gráficos; vira para a esquerda perto da borda direita.
 *
 * @example <WorldTooltipBox tooltip={{ title: "China", value: "Valor FOB: $1,2 Bi" }} point={[40, 30]} size={{ width: 600, height: 400 }} />
 */
export const WorldTooltipBox = ({
  tooltip,
  point,
  size,
}: {
  tooltip: WorldTooltip;
  point: WorldPoint;
  size: WorldSize;
}) => {
  const flip = point[0] > size.width - 220;

  return (
    <div
      role="tooltip"
      className="pointer-events-none absolute z-30 max-w-[240px] rounded-[8px] border border-grey-200 bg-white px-3 py-2 shadow-[0_4px_16px_rgba(41,40,41,0.12)]"
      style={{
        top: Math.min(point[1] + 12, size.height - 56),
        ...(flip
          ? { right: size.width - point[0] + 12 }
          : { left: point[0] + 12 }),
      }}
    >
      <div className="text-[13px] text-grey-700">{tooltip.title}</div>
      <div className="text-[15px] font-bold text-grey-900">{tooltip.value}</div>
    </div>
  );
};

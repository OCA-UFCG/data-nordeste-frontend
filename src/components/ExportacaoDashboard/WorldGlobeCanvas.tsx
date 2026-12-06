"use client";

import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";
import { drawWorld } from "@/components/ExportacaoDashboard/worldCanvasDraw";
import { cn } from "@/lib/utils";
import type {
  WorldMapPaint,
  WorldTooltip,
} from "@/features/panels/exportacao/worldMapItems";
import {
  dragWorldView,
  initialWorldView,
  pickWorldFeature,
  worldProjection,
  zoomWorldView,
  type WorldFeature,
  type WorldPoint,
  type WorldSize,
  type WorldView,
} from "@/features/panels/exportacao/worldProjection";

// Arrasto menor que isso (px) é toque/clique: mostra o tooltip do país.
const TAP_SLOP = 4;

// Roda do mouse: cada 100 px de rolagem aproxima ~22%.
const WHEEL_ZOOM_RATE = 0.002;

type Hover = { iso: string; point: WorldPoint };

const useBoxSize = (ref: RefObject<HTMLDivElement | null>) => {
  const [size, setSize] = useState<WorldSize>({ width: 0, height: 0 });

  useEffect(() => {
    const element = ref.current;

    if (!element) return;
    const observer = new ResizeObserver(([entry]) =>
      setSize({
        width: Math.round(entry.contentRect.width),
        height: Math.round(entry.contentRect.height),
      }),
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [ref]);

  return size;
};

const localPoint = (
  event: { clientX: number; clientY: number },
  element: HTMLElement,
): WorldPoint => {
  const rect = element.getBoundingClientRect();

  return [event.clientX - rect.left, event.clientY - rect.top];
};

type GestureContext = {
  size: WorldSize;
  features: readonly WorldFeature[];
  view: WorldView;
};

// Dois dedos: a razão entre as distâncias vira zoom (o globo aproxima pelo
// centro).
const pinchFactor = (
  pointers: Map<number, WorldPoint>,
  id: number,
  next: WorldPoint,
) => {
  const [a, b] = [...pointers.entries()].map(([key, point]) =>
    key === id ? next : point,
  );
  const [oldA, oldB] = [...pointers.values()];

  return (
    Math.hypot(a[0] - b[0], a[1] - b[1]) /
    Math.max(1, Math.hypot(oldA[0] - oldB[0], oldA[1] - oldB[1]))
  );
};

/**
 * Arrastar (gira), pinçar e rolar a roda (zoom), passar o mouse ou
 * tocar (tooltip) e duplo clique (volta à vista inicial).
 */
const useWorldGestures = (
  canvasRef: RefObject<HTMLCanvasElement | null>,
  context: GestureContext,
  setView: (update: (view: WorldView) => WorldView) => void,
  setHover: (hover: Hover | null) => void,
) => {
  const latest = useRef(context);
  const pointers = useRef(new Map<number, WorldPoint>());
  const travel = useRef(0);

  useEffect(() => {
    latest.current = context;
  });

  const hoverAt = (point: WorldPoint) => {
    const { view, size, features } = latest.current;
    const feature = pickWorldFeature(view, size, features, point);

    setHover(feature ? { iso: feature.properties.name, point } : null);
  };

  useWheelZoom(canvasRef, setView);

  const move = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const point = localPoint(event, event.currentTarget);
    const previous = pointers.current.get(event.pointerId);

    if (!previous) {
      if (event.pointerType === "mouse") hoverAt(point);

      return;
    }
    const { size } = latest.current;

    if (pointers.current.size === 2) {
      const factor = pinchFactor(pointers.current, event.pointerId, point);

      setView((view) => zoomWorldView(view, factor));
    } else {
      // INTENTIONAL: no toque, o vertical é da página (touch-action: pan-y).
      const dy = event.pointerType === "touch" ? 0 : point[1] - previous[1];
      const dx = point[0] - previous[0];

      travel.current += Math.abs(dx) + Math.abs(dy);
      setView((view) => dragWorldView(view, dx, dy, size));
      setHover(null);
    }
    pointers.current.set(event.pointerId, point);
  };

  const down = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    pointers.current.set(
      event.pointerId,
      localPoint(event, event.currentTarget),
    );
    travel.current = 0;
  };

  const up = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    pointers.current.delete(event.pointerId);
    if (travel.current < TAP_SLOP) {
      hoverAt(localPoint(event, event.currentTarget));
    }
  };

  const cancel = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    pointers.current.delete(event.pointerId);
  };

  return { move, down, up, cancel };
};

// A roda precisa de ouvinte não passivo para não rolar a página junto.
const useWheelZoom = (
  canvasRef: RefObject<HTMLCanvasElement | null>,
  setView: (update: (view: WorldView) => WorldView) => void,
) => {
  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const factor = Math.exp(-event.deltaY * WHEEL_ZOOM_RATE);

      setView((view) => zoomWorldView(view, factor));
    };

    canvas.addEventListener("wheel", onWheel, { passive: false });

    return () => canvas.removeEventListener("wheel", onWheel);
  }, [canvasRef, setView]);
};

const useWorldDrawing = (
  canvasRef: RefObject<HTMLCanvasElement | null>,
  context: GestureContext & { paint: WorldMapPaint; hoveredIso: string | null },
) => {
  const { view, size, features, paint, hoveredIso } = context;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");

    if (!canvas || !ctx || !size.width || !size.height) return;
    const pixelRatio = window.devicePixelRatio || 1;

    canvas.width = Math.round(size.width * pixelRatio);
    canvas.height = Math.round(size.height * pixelRatio);
    drawWorld(ctx, {
      projection: worldProjection(view, size),
      features,
      colorOf: paint.colorOf,
      hoveredIso,
      size,
      pixelRatio,
    });
  }, [canvasRef, view, size, features, paint, hoveredIso]);
};

// Tooltip no estilo do TOOLTIP_BASE dos gráficos; vira para a esquerda perto
// da borda direita.
const WorldTooltipBox = ({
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

export type WorldGlobeCanvasProps = {
  features: readonly WorldFeature[];
  paint: WorldMapPaint;
  tooltipOf: (iso: string) => WorldTooltip | null;
  label: string;
  className?: string;
};

/**
 * Globo em canvas com o d3-geo (projeção ortográfica). O mapa plano do card
 * é o WorldMapChart, do ECharts.
 *
 * @example <WorldGlobeCanvas features={features} paint={paint} tooltipOf={tooltipOf} label="Mapa-múndi" />
 */
export const WorldGlobeCanvas = ({
  features,
  paint,
  tooltipOf,
  label,
  className,
}: WorldGlobeCanvasProps) => {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useBoxSize(boxRef);
  const [view, setView] = useState(initialWorldView);
  const [hover, setHover] = useState<Hover | null>(null);
  const gestures = useWorldGestures(
    canvasRef,
    { view, size, features },
    setView,
    setHover,
  );
  const tooltip = hover ? tooltipOf(hover.iso) : null;

  useWorldDrawing(canvasRef, {
    view,
    size,
    features,
    paint,
    hoveredIso: hover?.iso ?? null,
  });

  return (
    <div ref={boxRef} className={cn("relative overflow-hidden", className)}>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={label}
        className="absolute inset-0 h-full w-full cursor-grab touch-pan-y active:cursor-grabbing"
        onPointerDown={gestures.down}
        onPointerMove={gestures.move}
        onPointerUp={gestures.up}
        onPointerCancel={gestures.cancel}
        onPointerLeave={(event) => {
          if (event.pointerType === "mouse") setHover(null);
        }}
        onDoubleClick={() => setView(initialWorldView())}
      />
      {tooltip && hover ? (
        <WorldTooltipBox tooltip={tooltip} point={hover.point} size={size} />
      ) : null}
    </div>
  );
};

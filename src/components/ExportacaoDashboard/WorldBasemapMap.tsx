"use client";

import {
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { WorldTooltipBox } from "@/components/ExportacaoDashboard/WorldTooltipBox";
import { BasemapSwitch } from "@/components/PanelMap/BasemapSwitch";
import { ENGINE_UNAVAILABLE } from "@/components/PanelMap/panelMapTexts";
import type { QgisClass } from "@/features/panelMap/geodataTypes";
import {
  worldFillColorExpression,
  type WorldMapItem,
  type WorldTooltip,
} from "@/features/panels/exportacao/worldMapItems";
import type { BasemapKind } from "@/lib/panelMap/basemaps";
import {
  createWorldMapEngine,
  type WorldMapEngine,
  type WorldMapHover,
} from "@/lib/worldMapEngine";
import { cn } from "@/lib/utils";

// País sob o ponteiro e o tamanho do quadro na hora (o tooltip vira perto da
// borda direita). O tamanho é lido no evento, não no render.
type WorldHoverState = WorldMapHover & { width: number; height: number };

// `failed`: o MapLibre não carregou ou não criou o mapa (ex.: sem WebGL).
type WorldEngineState = { engine: WorldMapEngine | null; failed: boolean };

/**
 * Monta o motor uma vez por componente: `cooperative`, o basemap inicial e a
 * fábrica valem pela vida dele (como o usePanelMapEngine dos mapas municipais).
 */
function useWorldMapEngine(
  mount: Pick<WorldBasemapMapProps, "cooperative" | "basemap"> & {
    createEngine: typeof createWorldMapEngine;
  },
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef(mount);
  const [state, setState] = useState<WorldEngineState>({
    engine: null,
    failed: false,
  });

  useEffect(() => {
    const container = containerRef.current;

    if (!container) return;
    const { cooperative, basemap, createEngine } = mountRef.current;

    return createEngine(container, {
      basemap,
      cooperative,
      onReady: (engine) => setState({ engine, failed: false }),
      onError: () => setState({ engine: null, failed: true }),
    });
  }, []);

  return { containerRef, ...state };
}

// Malha, cores, basemap e hover espelhados no motor quando ele fica pronto.
function useWorldMapSync(
  engine: WorldMapEngine | null,
  props: WorldBasemapMapProps,
  onHover: (hover: WorldMapHover | null) => void,
) {
  const { features, items, classes, basemap } = props;

  useEffect(() => {
    engine?.setCountries({
      type: "FeatureCollection",
      features: features as GeoJSON.Feature[],
    });
  }, [engine, features]);
  useEffect(() => {
    engine?.setFillColor(worldFillColorExpression(items, classes));
  }, [engine, items, classes]);
  useEffect(() => engine?.setBasemap(basemap), [engine, basemap]);
  useEffect(() => engine?.onHover(onHover), [engine, onHover]);
}

// O hover do motor com o tamanho do quadro, lido no evento.
function useWorldHover(container: RefObject<HTMLDivElement | null>) {
  const [hover, setHover] = useState<WorldHoverState | null>(null);
  const onHover = useCallback(
    (next: WorldMapHover | null) =>
      setHover(
        next && {
          ...next,
          width: container.current?.clientWidth ?? 0,
          height: container.current?.clientHeight ?? 0,
        },
      ),
    [container],
  );

  return { hover, onHover };
}

// `features`: países da malha mundial (`WORLD_MESH_URL`), ISO em `name`.
export type WorldBasemapMapProps = {
  features: readonly object[];
  items: readonly WorldMapItem[];
  classes: readonly QgisClass[];
  tooltipOf: (iso: string) => WorldTooltip | null;
  label: string;

  // Gestos cooperativos: no card, sim; na tela cheia, não.
  cooperative: boolean;

  // O card guarda o basemap: o mesmo no card e na tela cheia, e o crédito
  // da imagem baixada segue ele.
  basemap: BasemapKind;
  onBasemapChange: (kind: BasemapKind) => void;
  className?: string;
  createEngine?: typeof createWorldMapEngine;
};

/**
 * O "Mapa" do card de destino das exportações: o mapa-múndi no MapLibre, com
 * os basemaps Padrão e Satélite, os botões, o zoom e os gestos dos mapas
 * municipais (feedback do painel, 12/2026). Antes era um plano lon/lat no
 * ECharts, escolhido em 06/12/2026 ao lado do "Globo" (WorldGlobeCanvas), que
 * segue sem basemap: o MapLibre 4 não tem projeção de globo.
 *
 * @example <WorldBasemapMap features={features} items={items} classes={EXPORTACAO_MAP_CLASSES} tooltipOf={tooltipOf} label="Mapa-múndi" cooperative basemap={basemap} onBasemapChange={setBasemap} />
 */
export const WorldBasemapMap = (props: WorldBasemapMapProps) => {
  const { label, className, tooltipOf, basemap, onBasemapChange } = props;
  const { containerRef, engine, failed } = useWorldMapEngine({
    cooperative: props.cooperative,
    basemap,
    createEngine: props.createEngine ?? createWorldMapEngine,
  });
  const { hover, onHover } = useWorldHover(containerRef);
  const tooltip = hover ? tooltipOf(hover.iso) : null;

  useWorldMapSync(engine, props, onHover);
  if (failed) {
    return (
      <div
        className={cn(
          "flex items-center justify-center bg-grey-100 p-6 text-center text-sm text-grey-800",
          className,
        )}
      >
        <p>{ENGINE_UNAVAILABLE}</p>
      </div>
    );
  }

  // WARNING: `isolate` segura o aviso do gesto cooperativo do MapLibre
  // (z-index 99999) dentro do card, como no PanelMap.
  return (
    <div
      role="region"
      aria-label={label}
      className={cn("relative isolate overflow-hidden", className)}
    >
      {/* IMPORTANT: o maplibre-gl.css força `position: relative` no contêiner;
          o inline devolve o `absolute inset-0` (ver PanelMap). */}
      <div
        ref={containerRef}
        className="absolute inset-0 h-full w-full"
        style={{ position: "absolute" }}
      />
      <BasemapSwitch value={basemap} onChange={onBasemapChange} />
      {tooltip && hover ? (
        <WorldTooltipBox
          tooltip={tooltip}
          point={[hover.x, hover.y]}
          size={{ width: hover.width, height: hover.height }}
        />
      ) : null}
    </div>
  );
};

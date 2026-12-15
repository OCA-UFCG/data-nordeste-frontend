"use client";

import type { FeatureCollection } from "geojson";
import { useEffect, useMemo } from "react";

import { type MapBubble, placeBubbles } from "@/features/panelMap/mapBubbles";
import { stateLabelsFor } from "@/features/panelMap/stateLabels";
import type { TerritorialArea } from "@/features/panels/territorialFilters";
import type { PanelMapEngine } from "@/lib/panelMapEngine";

/** Círculos pedidos pelo painel, por `code` da feição (sigla ou IBGE). */
export type PanelMapBubbles = {
  items: ReadonlyMap<string, MapBubble>;
  color: string;
};

/**
 * Círculos do painel no mapa: põe cada um no lugar do seu código (sigla no
 * ponto da sigla do estado, município no centro dele) e manda ao motor.
 * Sem `bubbles`, não chama o motor (os outros painéis não mudam).
 *
 * @example usePanelMapBubbles(engine, { items, color: "#993F35" }, "sudene", geodata.features)
 */
export function usePanelMapBubbles(
  engine: PanelMapEngine | null,
  bubbles: PanelMapBubbles | undefined,
  area: TerritorialArea,
  features: FeatureCollection,
) {
  const placed = useMemo(
    () =>
      bubbles
        ? placeBubbles(bubbles.items, {
            states: stateLabelsFor(area),
            features,
          })
        : null,
    [bubbles, area, features],
  );
  const color = bubbles?.color;

  useEffect(() => {
    if (!engine || !placed || !color) return;
    engine.setBubbles?.({ bubbles: placed, color });

    return () => engine.setBubbles?.(null);
  }, [engine, placed, color]);
}

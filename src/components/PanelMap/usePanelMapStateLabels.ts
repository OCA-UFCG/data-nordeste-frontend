"use client";

import { useEffect } from "react";

import { stateLabelsFor } from "@/features/panelMap/stateLabels";
import type { TerritorialArea } from "@/features/panels/territorialFilters";
import type { PanelMapEngine } from "@/lib/panelMapEngine";

/**
 * Siglas dos estados no mapa chapado: manda as siglas da área ao motor quando
 * ele fica pronto ou a área muda. Fora do chapado não chama o motor.
 *
 * @example usePanelMapStateLabels(engine, true, "nordeste")
 */
export function usePanelMapStateLabels(
  engine: PanelMapEngine | null,
  flat: boolean,
  area: TerritorialArea,
) {
  useEffect(() => {
    if (!flat || !engine) return;

    engine.setStateLabels(stateLabelsFor(area));
  }, [engine, flat, area]);
}

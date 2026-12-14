"use client";

import { useEffect } from "react";

import {
  stateLabelsFor,
  withLightOnDark,
} from "@/features/panelMap/stateLabels";
import type { TerritorialArea } from "@/features/panels/territorialFilters";
import type { PanelMapEngine } from "@/lib/panelMapEngine";

/**
 * Siglas dos estados (no chapado, ou quando o painel as pede): manda as siglas
 * da área ao motor quando ele fica pronto ou a área muda. Com `colorOf`, a
 * sigla de um estado de cor escura sai clara. Sem siglas, não chama o motor.
 *
 * @example usePanelMapStateLabels(engine, true, "nordeste")
 */
export function usePanelMapStateLabels(
  engine: PanelMapEngine | null,
  show: boolean,
  area: TerritorialArea,
  colorOf?: (uf: string) => string | null,
) {
  useEffect(() => {
    if (!show || !engine) return;
    const labels = stateLabelsFor(area);

    engine.setStateLabels(colorOf ? withLightOnDark(labels, colorOf) : labels);
  }, [engine, show, area, colorOf]);
}

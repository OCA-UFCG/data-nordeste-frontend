"use client";

import { useMemo, useState } from "react";

import type { ReadyGeodata } from "@/components/PanelMap/useGeodata";
import type {
  PanelIndicator,
  QgisClass,
} from "@/features/panelMap/geodataTypes";
import {
  sameClasses,
  sameValues,
  withPanelValues,
} from "@/features/panelMap/panelValues";

const NO_VALUES: ReadonlyMap<string, number> = new Map();
const NO_CLASSES: readonly QgisClass[] = [];

/**
 * O mesmo objeto enquanto o conteúdo não muda (como o `useStableRecorte` do
 * `usePanelMapLayers`): o painel monta arrays e Maps novos a cada resposta.
 */
function useStableBy<Value>(
  value: Value,
  same: (a: Value, b: Value) => boolean,
): Value {
  const [stable, setStable] = useState(value);

  if (!same(stable, value)) setStable(value);

  return same(stable, value) ? stable : value;
}

export type PanelValuesGeodataArgs = {
  indicator: PanelIndicator;
  ano: number;
  values?: ReadonlyMap<string, number>;
  classes?: readonly QgisClass[];
  noDataLabel?: string;
  missingValue?: number;
};

/**
 * Geodados do mapa com os números e as classes do painel quando o indicador é
 * `valores`; nos outros, os geodados como vieram. WHY a comparação por
 * conteúdo: geodados novos trocam as fontes do motor, e fonte nova reenquadra
 * o mapa. Trocar só o Estado do filtro não muda as taxas por município.
 *
 * @example const ready = usePanelValuesGeodata(geodata, { indicator: "valores", ano: 2022, values: taxas, classes });
 */
export function usePanelValuesGeodata(
  geodata: ReadyGeodata,
  {
    indicator,
    ano,
    values,
    classes,
    noDataLabel,
    missingValue,
  }: PanelValuesGeodataArgs,
): ReadyGeodata {
  const stableValues = useStableBy(values ?? NO_VALUES, sameValues);
  const stableClasses = useStableBy(classes ?? NO_CLASSES, sameClasses);

  return useMemo(() => {
    if (indicator !== "valores") return geodata;
    const input = {
      ano,
      values: stableValues,
      classes: stableClasses,
      noDataLabel,
      missingValue,
    };

    return { ...geodata, ...withPanelValues(geodata, input) };
  }, [
    geodata,
    indicator,
    ano,
    stableValues,
    stableClasses,
    noDataLabel,
    missingValue,
  ]);
}

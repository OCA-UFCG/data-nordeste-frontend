"use client";

import { useMemo } from "react";
import { EChart } from "@/components/EChart/EChart";
import { useMousePointer } from "@/components/Panel/charts/mapParts";
import { EXPORTACAO_MAP_CLASSES } from "@/features/panels/exportacao/exportacaoMapClasses";
import { buildWorldMapOption } from "@/features/panels/exportacao/worldMapEchartsOption";
import type { WorldMapItem } from "@/features/panels/exportacao/worldMapItems";
import { registerChartMapFeatures } from "@/lib/echarts";

// LEGACY: "Antigo mapa", só para a equipe comparar com o d3-geo. Ver
// worldMapEchartsOption.ts.
const MAP_NAME = "exportacao-mundo";

export type WorldMapLegacyChartProps = {
  features: object[];
  items: readonly WorldMapItem[];
  formatValue: (value: number) => string;
  valueLabel: string;
  label: string;
  className?: string;
};

/**
 * O mapa-múndi antigo, no ECharts (plano lon/lat, arrasta e aproxima).
 *
 * @example <WorldMapLegacyChart features={features} items={items} formatValue={formatDolares} valueLabel="Valor FOB" label="Mapa-múndi" />
 */
export const WorldMapLegacyChart = ({
  features,
  items,
  formatValue,
  valueLabel,
  label,
  className,
}: WorldMapLegacyChartProps) => {
  const canPan = useMousePointer();
  const option = useMemo(
    () =>
      buildWorldMapOption({
        mapName: MAP_NAME,
        items,
        classes: EXPORTACAO_MAP_CLASSES,
        formatValue,
        valueLabel,
        canPan,
      }),
    [items, formatValue, valueLabel, canPan],
  );

  // Registra a malha no render: o efeito do EChart (filho) roda antes de um
  // efeito aqui, como no `useRegionMap` dos mapas municipais.
  registerChartMapFeatures(MAP_NAME, features);

  return (
    <EChart
      option={option}
      label={label}
      className={className}
      renderer="canvas"
      morph={false}
    />
  );
};

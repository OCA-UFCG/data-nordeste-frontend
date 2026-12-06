"use client";

import { useMemo } from "react";
import { EChart } from "@/components/EChart/EChart";
import { useMousePointer } from "@/components/Panel/charts/mapParts";
import { EXPORTACAO_MAP_CLASSES } from "@/features/panels/exportacao/exportacaoMapClasses";
import { buildWorldMapOption } from "@/features/panels/exportacao/worldMapEchartsOption";
import type { WorldMapItem } from "@/features/panels/exportacao/worldMapItems";
import { registerChartMapFeatures } from "@/lib/echarts";

// O "Mapa" do card (plano lon/lat); o "Globo" é o WorldGlobeCanvas (d3-geo).
const MAP_NAME = "exportacao-mundo";

export type WorldMapChartProps = {
  features: object[];
  items: readonly WorldMapItem[];
  formatValue: (value: number) => string;
  valueLabel: string;
  label: string;
  className?: string;
};

/**
 * O mapa-múndi plano, no ECharts (lon/lat, arrasta e aproxima).
 *
 * @example <WorldMapChart features={features} items={items} formatValue={formatDolares} valueLabel="Valor FOB" label="Mapa-múndi" />
 */
export const WorldMapChart = ({
  features,
  items,
  formatValue,
  valueLabel,
  label,
  className,
}: WorldMapChartProps) => {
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

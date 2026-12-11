import {
  ARIDEZ_CHART_CLASSES,
  chartShares,
  type AridezAreas,
  type AridezChartClass,
} from "@/features/panels/aridez/aridezClasses";
import { areaUnit, type AreaUnit } from "@/features/panels/aridez/aridezFormat";
import { buildZeroAxis, type ZeroAxis } from "@/features/panels/zeroAxis";

// `height`: altura da coluna, de 0 a 1 do eixo; `percent`: % da área total
// (classificada mais "Sem dados").
export type AridezColumn = {
  item: AridezChartClass;
  area: number;
  height: number;
  percent: number;
};

export type AridezColumns = {
  columns: AridezColumn[];
  unit: AreaUnit;

  // Eixo na unidade de `unit` (ex.: 0 a 0,8 para "Mi").
  axis: ZeroAxis;
};

/**
 * Colunas do card "Área por classe de índice de aridez": uma por classe, na
 * ordem do índice, e o "Sem dados" por último, com o eixo a partir de zero na
 * unidade que o maior valor pede.
 *
 * @example buildAridezColumns({ arido: 0, semiarido: 774_000, subumido: 230_000, umido: 540_000 }, 7_900).axis.ticks // [0, 0.2, 0.4, 0.6, 0.8]
 */
export const buildAridezColumns = (
  classes: AridezAreas,
  semDados: number,
): AridezColumns => {
  const areas = { ...classes, semDados };
  const highest = Math.max(
    ...ARIDEZ_CHART_CLASSES.map(({ key }) => areas[key]),
    0,
  );
  const unit = areaUnit(highest);
  const axis = buildZeroAxis(highest / unit.divisor);
  const shares = chartShares(areas);

  return {
    unit,
    axis,
    columns: ARIDEZ_CHART_CLASSES.map((item) => ({
      item,
      area: areas[item.key],
      height: axis.max > 0 ? areas[item.key] / unit.divisor / axis.max : 0,
      percent: shares[item.key],
    })),
  };
};

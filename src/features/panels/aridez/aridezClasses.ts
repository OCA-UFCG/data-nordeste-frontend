import { NO_DATA_COLOR } from "@/features/panelMap/qgisPaint";

// Classes do índice de aridez, da mais seca para a mais úmida. `code` é o
// `dn_uni` de meio_aridez.vw_aridez, o mesmo que o Automatic-Reporting lê
// (relatorios_auto.ambiente): 2 árido, 3 semiárido, 4 subúmido seco, 5 úmido.
// As cores são as do protótipo (`CL` em aridez.html); `ink` é o texto sobre a cor.
export const ARIDEZ_CLASSES = [
  { key: "arido", code: "2", label: "Árido", color: "#bf1621", ink: "#fff" },
  {
    key: "semiarido",
    code: "3",
    label: "Semiárido",
    color: "#f5791a",
    ink: "#1b1a1c",
  },
  {
    key: "subumido",
    code: "4",
    label: "Subúmido seco",
    color: "#cce076",
    ink: "#1b1a1c",
  },
  { key: "umido", code: "5", label: "Úmido", color: "#1995c1", ink: "#fff" },
] as const;

export type AridezClass = (typeof ARIDEZ_CLASSES)[number];

export type AridezClassKey = AridezClass["key"];

// Área em km² de cada classe num território.
export type AridezAreas = Record<AridezClassKey, number>;

// IMPORTANT: Área Suscetível à Desertificação (ASD) é árido + semiárido +
// subúmido seco, índice abaixo de 0,65 (critério da UNCCD). O úmido fica fora.
const ASD_KEYS: readonly AridezClassKey[] = ["arido", "semiarido", "subumido"];

export const EMPTY_ARIDEZ_AREAS: AridezAreas = {
  arido: 0,
  semiarido: 0,
  subumido: 0,
  umido: 0,
};

/**
 * Área classificada: a soma das quatro classes, base dos percentuais.
 *
 * @example classifiedArea({ arido: 1, semiarido: 2, subumido: 3, umido: 4 }) // 10
 */
export const classifiedArea = (areas: AridezAreas): number =>
  ARIDEZ_CLASSES.reduce((sum, item) => sum + areas[item.key], 0);

/**
 * Área suscetível à desertificação, em km².
 *
 * @example asdArea({ arido: 1, semiarido: 2, subumido: 3, umido: 4 }) // 6
 */
export const asdArea = (areas: AridezAreas): number =>
  ASD_KEYS.reduce((sum, key) => sum + areas[key], 0);

/**
 * Parte da área classificada que é suscetível à desertificação, de 0 a 100.
 * Sem área classificada, 0.
 *
 * @example asdShare({ arido: 1, semiarido: 2, subumido: 3, umido: 4 }) // 60
 */
export const asdShare = (areas: AridezAreas): number => {
  const total = classifiedArea(areas);

  return total > 0 ? (asdArea(areas) / total) * 100 : 0;
};

/**
 * Parte da área classificada em cada classe, de 0 a 100.
 *
 * @example classShares({ arido: 0, semiarido: 1, subumido: 0, umido: 3 }).umido // 75
 */
export const classShares = (areas: AridezAreas): AridezAreas => {
  const total = classifiedArea(areas);
  const share = (value: number) => (total > 0 ? (value / total) * 100 : 0);

  return {
    arido: share(areas.arido),
    semiarido: share(areas.semiarido),
    subumido: share(areas.subumido),
    umido: share(areas.umido),
  };
};

type RankedAridezClass = { item: AridezClass; area: number };

/**
 * Classes com área, da maior para a menor; empate fica na ordem das classes.
 *
 * @example rankAridezClasses({ arido: 0, semiarido: 5, subumido: 2, umido: 0 })[0].item.label // "Semiárido"
 */
export const rankAridezClasses = (areas: AridezAreas): RankedAridezClass[] =>
  ARIDEZ_CLASSES.map((item) => ({ item, area: areas[item.key] }))
    .filter((entry) => entry.area > 0)
    .sort((a, b) => b.area - a.area);

// "Sem dados" dos dois gráficos (feedback dos painéis, 10/12/2026): a parte do
// território que o raster não classifica, quase toda água no litoral (Cururupu
// e Cajapió, no MA, chegam a 28% e 64%). Não é classe do índice: fica fora da
// ASD e dos percentuais dos números de destaque, que são da área classificada.
export const ARIDEZ_SEM_DADOS = {
  key: "semDados",
  label: "Sem dados",
  color: NO_DATA_COLOR,
  ink: "#1b1a1c",
} as const;

// As classes do índice e, por último, o "Sem dados": as colunas e as barras.
export const ARIDEZ_CHART_CLASSES = [...ARIDEZ_CLASSES, ARIDEZ_SEM_DADOS];

export type AridezChartClass = (typeof ARIDEZ_CHART_CLASSES)[number];

export type AridezChartKey = AridezChartClass["key"];

// Área em km² de cada classe e do "Sem dados" num território.
export type AridezChartAreas = Record<AridezChartKey, number>;

/**
 * Área sem classe de um município: o território menos a área classificada.
 * O raster e a malha medem a área de jeitos diferentes, e a classificada passa
 * do território em ~600 municípios (gamma, 11/12/2026): aí, 0.
 *
 * @example unclassifiedArea(10, { arido: 1, semiarido: 2, subumido: 3, umido: 0 }) // 4
 */
export const unclassifiedArea = (
  territorio: number,
  areas: AridezAreas,
): number => Math.max(0, territorio - classifiedArea(areas));

/**
 * Parte da área total (classificada mais "Sem dados") em cada classe e no
 * "Sem dados", de 0 a 100. Sem área, 0.
 *
 * @example chartShares({ arido: 0, semiarido: 3, subumido: 0, umido: 0, semDados: 1 }).semDados // 25
 */
export const chartShares = (areas: AridezChartAreas): AridezChartAreas => {
  const total = ARIDEZ_CHART_CLASSES.reduce(
    (sum, { key }) => sum + areas[key],
    0,
  );
  const share = (key: AridezChartKey) =>
    total > 0 ? (areas[key] / total) * 100 : 0;

  return {
    arido: share("arido"),
    semiarido: share("semiarido"),
    subumido: share("subumido"),
    umido: share("umido"),
    semDados: share("semDados"),
  };
};

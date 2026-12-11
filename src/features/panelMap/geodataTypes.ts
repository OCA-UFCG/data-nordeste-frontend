/** Indicadores com classes graduadas no styles.json e anos no manifest. */
export type FileChoroplethIndicator = "pib" | "demografia" | "idh";

/**
 * Indicador pintado com os números e as classes do próprio painel, sobre a
 * malha municipal (`municipios`): não está no styles.json nem no manifest. O
 * `PanelMap` grava os `values` em `v<ano>` e as `classes` no estilo dele
 * (`withPanelValues`), e o resto do mapa o trata como os outros.
 */
export type PanelValuesIndicator = "valores";

/** Indicadores com classes graduadas, do styles.json ou do painel. */
export type ChoroplethIndicator =
  | FileChoroplethIndicator
  | PanelValuesIndicator;

/**
 * Indicador do mapa. A aridez não tem classes por feição: o raster da década
 * é a camada principal e as feições são a malha municipal (`municipios`).
 */
export type PanelIndicator = ChoroplethIndicator | "aridez";

/** Classe graduada do qgz, como veio do styles.json (limites podem estar invertidos). */
export type QgisClass = {
  lower: number;
  upper: number;
  label: string;
  color: string;
};

export type QgisOutline = { color: string; widthPx: number };

export type IndicatorStyle = {
  attribute: string;
  classes: QgisClass[];
  outline: QgisOutline;

  // Rótulo da pílula das feições sem classe; sem ele, `NO_DATA_LABEL`
  // ("Sem dado"). Só o indicador `valores` o recebe, do painel.
  noDataLabel?: string;
};

/** Classe da paleta do raster da aridez (`indice_aridez.qgz`). */
export type AridezPaletteEntry = {
  value: number;
  color: string;
  label: string;
};

export type GeodataStyles = {
  stateOutline: QgisOutline;
  aridez: AridezPaletteEntry[];

  // O styles.json só traz os FileChoroplethIndicator; o `valores` entra no
  // `PanelMap` (`withPanelValues`). Leia com `indicatorStyle`.
  indicators: Record<FileChoroplethIndicator, IndicatorStyle> &
    Partial<Record<PanelValuesIndicator, IndicatorStyle>>;
};

export type GeodataManifest = {
  generatedAt: string;
  years: Record<FileChoroplethIndicator, number[]>;
  aridez: { years: number[]; bounds: [[number, number], [number, number]] };
};

/**
 * Propriedades das feições de vector/*.geojson. `v<ano>` é ausente quando o
 * arquivo não tem o ano e `null` quando o ano existe sem valor.
 */
export type MapFeatureProps = {
  code: string;
  name: string;
  uf: string;
  nordeste?: number;
  semiarido?: number;
  caatinga?: number;
  sudene?: number;
  [year: `v${number}`]: number | null;
};

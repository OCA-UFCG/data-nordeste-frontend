import { buildSignedAxis, buildZeroAxis } from "@/features/panels/zeroAxis";

// `shortLabel`: o nome no gráfico estreito (celular), quando o inteiro não cabe.
// `group`: linhas seguidas com o mesmo grupo dividem um só nome, o do grupo
// (`HBarChartGeometry.groups`), no lugar do nome de cada linha, e ganham um
// espaço a mais antes do grupo seguinte. Opcional: sem ele, nada muda.
// INTENTIONAL: o card de sexo × nível do Nível de Instrução (Figma
// `19429:209438`) mostra "Homens" e "Mulheres" com quatro barras cada; num
// SVG só, o "Baixar imagem" leva os dois grupos juntos.
export type HBarRow = {
  label: string;
  shortLabel?: string;
  value: number;
  color: string;
  group?: string;
};

export type HBarChartInput = {
  width: number;
  rows: readonly HBarRow[];

  // Linha tracejada vertical (ex.: a média nacional). Entra no eixo.
  reference?: number;

  // Valor que o eixo sempre alcança, sem linha desenhada (ex.: 100 na
  // cobertura vacinal): com todas as barras abaixo dele, a maior não enche o
  // trilho e parece completa.
  scaleFloor?: number;

  // Largura da coluna dos nomes, à esquerda das barras.
  labelWidth: number;

  // Espaço à direita da barra mais longa para o valor (e a nota dele, se
  // houver). Sem ele, `VALUE_ROOM`.
  valueRoom?: number;

  // O nome em cima da barra, à esquerda, em até duas linhas, e a barra a
  // partir da borda (Figma mobile das Unidades de Conservação). Ignora
  // `labelWidth` e `size`.
  labelsAbove?: boolean;

  // `log`: comprimento pelo logaritmo do valor, a partir de 1 (ou da potência
  // de 10 abaixo do menor valor, se ele for menor que 1). Para rankings em
  // que o primeiro é dezenas de vezes o segundo (o ouro no valor médio da
  // exportação): na escala linear, as outras barras sumiriam.
  scale?: "linear" | "log";

  // Altura da linha e da barra. Sem ele, 34 e 22; as Unidades de Conservação
  // usam as barras grossas do Figma (92 e 76) para só três linhas.
  size?: HBarSize;
};

export type HBarSize = { row: number; bar: number };

export type HBarGeometry = HBarRow & {
  y: number;

  // Só com `labelsAbove`: as linhas do nome e a linha de base da primeira.
  above?: { lines: string[]; y: number };
  barX: number;
  barWidth: number;
  barHeight: number;
  labelX: number;
  valueX: number;
  centerY: number;

  // x do zero, de onde a barra parte. Barra negativa vai para a esquerda e
  // termina nele; o valor fica à esquerda dela, alinhado pelo fim ("end").
  zeroX: number;
  valueAnchor: "start" | "end";
};

// Nome de um grupo de linhas (`HBarRow.group`) na coluna dos nomes, alinhado
// pelo fim em `x` e centrado na altura do grupo.
export type HBarGroupLabel = { label: string; x: number; centerY: number };

// `groups` fica vazio sem `HBarRow.group` e com `labelsAbove`: nele, o nome
// do grupo vai em cima da primeira barra do grupo (`above`).
export type HBarChartGeometry = {
  width: number;
  height: number;
  rows: HBarGeometry[];
  groups: HBarGroupLabel[];
  reference: { x: number; y1: number; y2: number } | null;
};

const DEFAULT_SIZE: HBarSize = { row: 34, bar: 22 };
const LABEL_GAP = 10;

// Espaço à direita para o rótulo do valor depois da barra mais longa.
const VALUE_ROOM = 52;
const TOP = 4;

// Espaço a mais entre dois grupos de linhas (`HBarRow.group`).
const GROUP_GAP = 16;

// `barX`: o x do zero, de onde as barras partem.
type HBarScale = {
  barX: number;
  labelX: number;
  xOf: (value: number) => number;
};

// Fração do trilho de cada valor: linear a partir de zero (`buildZeroAxis`)
// ou logarítmica entre o piso e o maior valor.
const trackFraction = (
  input: HBarChartInput,
  highest: number,
): ((value: number) => number) => {
  if (input.scale !== "log") {
    const axis = buildZeroAxis(highest);

    return (value) => value / axis.max;
  }
  const positives = input.rows.map((row) => row.value).filter((v) => v > 0);
  const floor = Math.min(
    1,
    10 ** Math.floor(Math.log10(Math.min(...positives, 1))),
  );
  const span = Math.log10(Math.max(highest, floor * 10) / floor);

  return (value) => (value <= floor ? 0 : Math.log10(value / floor) / span);
};

const highestOf = (input: HBarChartInput): number =>
  Math.max(
    input.reference ?? 0,
    input.scaleFloor ?? 0,
    ...input.rows.map((row) => row.value),
  );

const lowestOf = (input: HBarChartInput): number =>
  Math.min(0, ...input.rows.map((row) => row.value));

// Com valor negativo (escala linear), o eixo passa pelo zero
// (`buildSignedAxis`) e o espaço do valor fica dos dois lados do trilho: o da
// barra negativa vai à esquerda dela.
const signedScale = (input: HBarChartInput, lowest: number): HBarScale => {
  const axis = buildSignedAxis(lowest, highestOf(input));
  const room = input.valueRoom ?? VALUE_ROOM;
  const start = (input.labelsAbove ? 0 : input.labelWidth + LABEL_GAP) + room;
  const track = Math.max(1, input.width - start - room);
  const xOf = (value: number) =>
    start + (track * (value - axis.min)) / (axis.max - axis.min);

  return { barX: xOf(0), labelX: input.labelWidth, xOf };
};

const hbarScale = (input: HBarChartInput): HBarScale => {
  const lowest = lowestOf(input);
  if (lowest < 0 && input.scale !== "log") return signedScale(input, lowest);
  const fraction = trackFraction(input, highestOf(input));
  const barX = input.labelsAbove ? 0 : input.labelWidth + LABEL_GAP;
  const track = Math.max(
    1,
    input.width - barX - (input.valueRoom ?? VALUE_ROOM),
  );

  return {
    barX,
    labelX: input.labelWidth,
    xOf: (value) => barX + track * fraction(value),
  };
};

type HBarSpan = Pick<
  HBarGeometry,
  "barX" | "barWidth" | "valueX" | "zeroX" | "valueAnchor"
>;

// Onde a barra começa e termina e onde vai o valor: a partir do zero para a
// direita, ou, negativa, do valor até o zero, com o valor à esquerda.
const barSpan = (value: number, scale: HBarScale): HBarSpan => {
  const zeroX = scale.barX;
  const end = scale.xOf(value);

  if (value >= 0 || end >= zeroX) {
    return {
      barX: zeroX,
      barWidth: end - zeroX,
      valueX: end + 6,
      zeroX,
      valueAnchor: "start",
    };
  }

  return {
    barX: end,
    barWidth: zeroX - end,
    valueX: end - 6,
    zeroX,
    valueAnchor: "end",
  };
};

// Deslocamento de cada linha pelos grupos que começaram antes dela: cada
// troca de `group` empurra as seguintes `GROUP_GAP` para baixo. Sem `group`
// (undefined === undefined), tudo zero e a geometria de sempre.
const groupOffsets = (rows: readonly HBarRow[]): number[] => {
  let offset = 0;

  return rows.map((row, index) => {
    if (index > 0 && row.group !== rows[index - 1].group) offset += GROUP_GAP;

    return offset;
  });
};

// A última linha do grupo que começa em `start`.
const groupEnd = (rows: HBarGeometry[], start: number): HBarGeometry => {
  let end = start;

  while (rows[end + 1]?.group === rows[start].group) end += 1;

  return rows[end];
};

// Um nome por grupo, centrado entre o topo da primeira barra e o pé da última.
const groupLabels = (rows: HBarGeometry[]): HBarGroupLabel[] =>
  rows.flatMap((row, index) => {
    if (!row.group || rows[index - 1]?.group === row.group) return [];
    const last = groupEnd(rows, index);

    return [
      {
        label: row.group,
        x: row.labelX,
        centerY: (row.y + last.y + last.barHeight) / 2,
      },
    ];
  });

const hbarRow = (
  row: HBarRow,
  index: number,
  scale: HBarScale,
  size: HBarSize,
  offset: number,
): HBarGeometry => {
  const y = TOP + offset + size.row * index + (size.row - size.bar) / 2;

  return {
    ...row,
    y,
    ...barSpan(row.value, scale),
    barHeight: size.bar,
    labelX: scale.labelX,
    centerY: y + size.bar / 2,
  };
};

/**
 * Geometria SVG de barras horizontais, uma por linha, com o valor depois da
 * barra e uma linha de referência opcional. O eixo começa em zero e cobre o
 * maior valor e a referência (`buildZeroAxis`); com valor negativo, passa pelo
 * zero (`buildSignedAxis`) e a barra negativa vai para a esquerda.
 *
 * @example buildHBarGeometry({ width: 500, labelWidth: 120, rows: [{ label: "Mais de 500 mil", value: 5.6, color: "#FFD65A" }], reference: 7 }).reference?.x
 */
export const buildHBarGeometry = (input: HBarChartInput): HBarChartGeometry => {
  if (input.labelsAbove) return buildLabelsAboveGeometry(input);
  const scale = hbarScale(input);
  const size = input.size ?? DEFAULT_SIZE;
  const offsets = groupOffsets(input.rows);
  const height = TOP * 2 + size.row * input.rows.length + (offsets.at(-1) ?? 0);
  const { reference } = input;
  const rows = input.rows.map((row, index) =>
    hbarRow(row, index, scale, size, offsets[index]),
  );

  return {
    width: input.width,
    height,
    rows,
    groups: groupLabels(rows),
    reference:
      reference === undefined
        ? null
        : { x: scale.xOf(reference), y1: 0, y2: height },
  };
};

// Largura média de um caractere a 12 px na fonte dos gráficos (Inter).
const LABEL_CHAR_WIDTH = 6.4;
const LABEL_FONT_SIZE = 12;

/**
 * O nome da barra cortado com "…" para caber em `maxWidth` px: texto em SVG
 * não quebra linha. A estimativa usa a largura média de um caractere; o nome
 * inteiro fica no tooltip.
 *
 * @example fitHBarLabel("Central de Gestão em Saúde", 120) // "Central de Gestão …"
 */
export const fitHBarLabel = (
  label: string,
  maxWidth: number,
  fontSize = LABEL_FONT_SIZE,
): string => {
  const charWidth = (LABEL_CHAR_WIDTH * fontSize) / LABEL_FONT_SIZE;
  const maxChars = Math.floor(maxWidth / charWidth);

  if (label.length <= maxChars) return label;

  return `${label.slice(0, Math.max(1, maxChars - 1)).trimEnd()}…`;
};

const maxCharsFor = (maxWidth: number, fontSize: number) =>
  Math.floor(maxWidth / ((LABEL_CHAR_WIDTH * fontSize) / LABEL_FONT_SIZE));

// Palavras inteiras na 1ª linha enquanto cabem; o resto vai para a 2ª.
const splitAtWord = (words: string[], maxChars: number) => {
  let first = words[0];
  let index = 1;

  while (
    index < words.length &&
    `${first} ${words[index]}`.length <= maxChars
  ) {
    first = `${first} ${words[index]}`;
    index += 1;
  }

  return [first, words.slice(index).join(" ")];
};

/**
 * O nome da barra em até duas linhas que caibam em `maxWidth` px, quebrando
 * entre palavras ("Cedro de São João" / "(SE)"). O que não couber na 2ª linha
 * ganha "…"; uma palavra sozinha maior que a linha cai no corte de
 * `fitHBarLabel`. Mesma estimativa de largura dele.
 *
 * @example wrapHBarLabel("Cedro de São João (SE)", 112, 11) // ["Cedro de São João", "(SE)"]
 */
export const wrapHBarLabel = (
  label: string,
  maxWidth: number,
  fontSize = LABEL_FONT_SIZE,
): string[] => {
  const maxChars = maxCharsFor(maxWidth, fontSize);
  if (label.length <= maxChars) return [label];

  const [first, rest] = splitAtWord(label.split(" "), maxChars);
  if (!rest || first.length > maxChars) {
    return [fitHBarLabel(label, maxWidth, fontSize)];
  }

  return [first, fitHBarLabel(rest, maxWidth, fontSize)];
};

// Nome em cima da barra (`labelsAbove`): linhas de 15 px, 3 px até a barra
// de 14 px e 10 px até o próximo nome.
export const HBAR_ABOVE_LINE_HEIGHT = 15;

const ABOVE = {
  line: HBAR_ABOVE_LINE_HEIGHT,
  gap: 3,
  bar: 14,
  rowGap: 10,
  baseline: 12,
} as const;

// Linhas do nome em cima da barra. Em grupo (`HBarRow.group`), só a primeira
// barra do grupo leva nome, o do grupo; as outras ficam sem.
const aboveLines = (
  row: HBarRow,
  previous: HBarRow | undefined,
  width: number,
): string[] => {
  if (!row.group) return wrapHBarLabel(row.label, width);

  return previous?.group === row.group ? [] : wrapHBarLabel(row.group, width);
};

const aboveRow = (
  row: HBarRow,
  lines: string[],
  top: number,
  scale: HBarScale,
): HBarGeometry => {
  const y = lines.length ? top + lines.length * ABOVE.line + ABOVE.gap : top;

  return {
    ...row,
    ...(lines.length ? { above: { lines, y: top + ABOVE.baseline } } : {}),
    y,
    ...barSpan(row.value, scale),
    barHeight: ABOVE.bar,
    labelX: 0,
    centerY: y + ABOVE.bar / 2,
  };
};

const buildLabelsAboveGeometry = (input: HBarChartInput): HBarChartGeometry => {
  const scale = hbarScale(input);
  let top = TOP;
  const rows = input.rows.map((row, index) => {
    const lines = aboveLines(row, input.rows[index - 1], input.width);
    const geometry = aboveRow(row, lines, top, scale);
    top = geometry.y + ABOVE.bar + ABOVE.rowGap;

    return geometry;
  });
  const height = top - ABOVE.rowGap + TOP;

  return {
    width: input.width,
    height,
    rows,
    groups: [],
    reference:
      input.reference === undefined
        ? null
        : { x: scale.xOf(input.reference), y1: 0, y2: height },
  };
};

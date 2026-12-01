import { describe, expect, it } from "vitest";
import {
  MORTALIDADE_ESTADOS_LOOK,
  MORTALIDADE_RANKING_LABEL_WIDTH,
  MORTALIDADE_RANKING_LOOK,
  MORTALIDADE_SERIE_LOOK,
} from "@/components/MortalidadeDashboard/mortalidadeChartLooks";
import {
  buildHBarGeometry,
  resolveHBarLook,
} from "@/features/panels/hbarChart";
import {
  buildColumnGeometry,
  resolveColumnLook,
  type ColumnChartLook,
  type ColumnGroup,
} from "@/features/panels/columnChart";

// Largura do miolo do card a 393 px (Figma mobile): 393 − 2 × 16 da página
// (`WRAP`) − 2 × 16 do card (`PROTO_CARD_CLASS`).
const PHONE_CHART_WIDTH = 329;

// Largura aproximada dos caracteres da Inter semibold, em `em`: basta para
// saber se um rótulo cabe no vão, sem medir fonte no jsdom.
const CHAR_EM: Record<string, number> = { ",": 0.28, " ": 0.28, "m": 0.92 };
const DEFAULT_EM = 0.62;
const THIN_EM = 0.26;

const textWidth = (text: string, fontSize: number) =>
  [...text].reduce(
    (sum, char) =>
      sum + (CHAR_EM[char] ?? (/[il]/.test(char) ? THIN_EM : DEFAULT_EM)),
    0,
  ) * fontSize;

const phoneGeometry = (look: ColumnChartLook, groups: ColumnGroup[]) => {
  const resolved = resolveColumnLook(look, PHONE_CHART_WIDTH);
  const geometry = buildColumnGeometry({
    width: PHONE_CHART_WIDTH,
    height: 240,
    groups,
    ...resolved,
  });

  return { resolved, geometry };
};

// Nordeste em 2025 no gamma: os rótulos mais largos de cada gráfico.
const ESTADOS: ColumnGroup[] = [
  "BA",
  "PE",
  "MA",
  "CE",
  "PB",
  "AL",
  "PI",
  "RN",
  "SE",
].map((uf) => ({ label: uf, values: [2335] }));
const SERIE: ColumnGroup[] = [2010, 2020, 2021, 2022, 2023, 2024, 2025].map(
  (ano) => ({ label: String(ano), values: [15.57] }),
);

// Regressão: a 393 px, os valores se sobrepunham com as medidas do desktop.
describe("mortality charts on a 393 px phone", () => {
  it("keeps each state label inside its own slot", () => {
    const { resolved, geometry } = phoneGeometry(
      MORTALIDADE_ESTADOS_LOOK,
      ESTADOS,
    );
    const slot = geometry.groups[1].x - geometry.groups[0].x;

    expect(textWidth("2,3 mil", resolved.valueFontSize ?? 0)).toBeLessThan(
      slot,
    );
    expect(textWidth("2,3 mil", 12)).toBeGreaterThan(slot);
  });

  it("keeps each yearly rate inside its column with room on both sides", () => {
    const { resolved, geometry } = phoneGeometry(MORTALIDADE_SERIE_LOOK, SERIE);
    const room = geometry.columns[0].width - 8;

    expect(textWidth("15,57", resolved.valueFontSize ?? 0)).toBeLessThan(room);
    expect(textWidth("15,57", 12)).toBeGreaterThan(room);
  });
});

const RANKING = [111.11, 111.11, 96.77, 89.04, 85.71].map((value, index) => ({
  label: `Município ${index}`,
  value,
  color: "#F53E4A",
}));

const rankingGeometry = (width: number) => {
  const look = resolveHBarLook(MORTALIDADE_RANKING_LOOK, width);
  const geometry = buildHBarGeometry({
    width,
    labelWidth: MORTALIDADE_RANKING_LABEL_WIDTH.narrow,
    rows: RANKING,
    ...look,
  });

  return { look, pitch: geometry.rows[1].y - geometry.rows[0].y, geometry };
};

// Regressão: no celular, as linhas seguiam o passo do desktop (50 px).
describe("mortality ranking on a 393 px phone", () => {
  it("spaces the rows like the Figma mobile: 30 px rows, 8 px apart", () => {
    const { look, pitch, geometry } = rankingGeometry(PHONE_CHART_WIDTH);

    expect(pitch).toBe(38);
    expect(geometry.rows[0].barHeight).toBe(20);
    expect(look.fontSize).toBe(11);
  });

  it("keeps the desktop spacing on a wide card", () => {
    expect(rankingGeometry(596).pitch).toBe(50);
  });
});

import { describe, expect, it } from "vitest";
import {
  buildChartSvg,
  CHART_IMAGE_TEXT,
  chartImageFileName,
  layoutChartImage,
} from "@/features/panels/chartImage";
import { textWidth } from "@/features/panels/mapPosterText";

const LONG_SOURCE =
  "Fonte: XAVIER et al. (2022), via SEDES · Observatório da Caatinga e Desertificação";

describe("layoutChartImage", () => {
  it("adds room above the chart for the title and below it for the source", () => {
    const bare = layoutChartImage({ width: 600, height: 300 });
    const framed = layoutChartImage({
      width: 600,
      height: 300,
      title: "Mapa do IDH por estado",
      source: "Fonte: PNAD",
    });

    expect(bare).toMatchObject({ width: 648, height: 348, chartY: 24 });
    expect(framed.chartY).toBeGreaterThan(bare.chartY);
    expect(framed.height).toBeGreaterThan(bare.height);
    expect(framed.sourceY).toBeGreaterThan(framed.chartY + 300);
  });

  // Regressão: no celular o gráfico tem ~324 px e a fonte do painel de aridez
  // saía cortada em "Observatório da" na imagem baixada.
  it("wraps a source wider than the chart instead of cutting it", () => {
    const frame = { width: 324, height: 300, source: LONG_SOURCE };
    const oneLine = layoutChartImage({ ...frame, source: "Fonte: PNAD" });
    const layout = layoutChartImage(frame);
    const { size, weight } = CHART_IMAGE_TEXT.source;

    expect(layout.sourceLines.length).toBeGreaterThan(1);
    expect(layout.sourceLines.join(" ")).toBe(LONG_SOURCE);
    layout.sourceLines.forEach((line) =>
      expect(textWidth(line, size, weight)).toBeLessThanOrEqual(324),
    );
    expect(layout.height).toBeGreaterThan(oneLine.height);
  });

  it("wraps a long title and pushes the chart down", () => {
    const title = "Área em ASD por classe de aridez nos municípios do recorte";
    const short = layoutChartImage({ width: 324, height: 300, title: "IDH" });
    const layout = layoutChartImage({ width: 324, height: 300, title });

    expect(layout.titleLines.length).toBeGreaterThan(1);
    expect(layout.titleLines.join(" ")).toBe(title);
    expect(layout.chartY).toBeGreaterThan(short.chartY);
  });
});

describe("buildChartSvg", () => {
  it("wraps the chart with an escaped title and source", () => {
    const svg = buildChartSvg("data:image/svg+xml;base64,AAA", {
      width: 600,
      height: 300,
      title: "IDH & renda <2021>",
      source: "Fonte: PNAD",
    });

    expect(svg).toContain('href="data:image/svg+xml;base64,AAA"');
    expect(svg).toContain("IDH &amp; renda &lt;2021&gt;");
    expect(svg).toContain("Fonte: PNAD");
    expect(svg).toMatch(/^<svg xmlns="http:\/\/www.w3.org\/2000\/svg"/);
  });

  it("writes each line of a wrapped source as its own text", () => {
    const svg = buildChartSvg("data:x", {
      width: 324,
      height: 300,
      source: LONG_SOURCE,
    });

    expect(svg.match(/<text /g)?.length).toBeGreaterThan(1);
    expect(svg).toContain("Desertificação");
  });

  it("leaves the text out when there is no title or source", () => {
    expect(buildChartSvg("data:x", { width: 10, height: 10 })).not.toContain(
      "<text",
    );
  });
});

describe("chartImageFileName", () => {
  it("turns the chart title into an ASCII file name", () => {
    expect(
      chartImageFileName(
        "Evolução anual do IDH e do IDH ajustado à desigualdade",
        "png",
      ),
    ).toBe("evolucao-anual-do-idh-e-do-idh-ajustado-a-desigualdade.png");
  });
});

import { describe, expect, it } from "vitest";
import type { InovaEtapa } from "@/features/panels/inovaCultura/inovaCulturaSelectors";
import { buildInovaFunnelImage } from "@/features/panels/inovaCultura/inovaFunnelImage";

const ETAPAS: InovaEtapa[] = [
  { key: "inscritos", valor: 260, pctInscritos: null },
  { key: "habilitados", valor: 74, pctInscritos: 28.4615 },
  { key: "selecionados", valor: 11, pctInscritos: 4.2308 },
];

describe("buildInovaFunnelImage", () => {
  it("draws the funnel at the prototype box size", () => {
    const { width, height, svg } = buildInovaFunnelImage(ETAPAS);

    expect({ width, height }).toEqual({ width: 1000, height: 384 });
    expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"')).toBe(
      true,
    );
  });

  it("writes the numbers, names and percentages inside the SVG", () => {
    const { svg } = buildInovaFunnelImage(ETAPAS);

    expect(svg).toContain(">260<");
    expect(svg).toContain("inscritos");
    expect(svg).toContain("28,46% dos inscritos");
    expect(svg).toContain(">11<");
    expect(svg).toContain("selecionados");
  });

  it("draws a label that does not fit the bar outside it in dark ink", () => {
    const { svg } = buildInovaFunnelImage([
      { key: "inscritos", valor: 260, pctInscritos: null },
      { key: "habilitados", valor: 0, pctInscritos: 0 },
      { key: "selecionados", valor: 0, pctInscritos: 0 },
    ]);

    expect(svg).toContain('fill="#1B1A1C"');
    expect(svg).toContain("habilitados");
  });
});

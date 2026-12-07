import { describe, expect, it } from "vitest";
import { buildPieSlices } from "@/features/panels/pieChart";

describe("buildPieSlices", () => {
  it("divide o total e desenha do topo no sentido horário", () => {
    const [quarter, rest] = buildPieSlices([1, 3]);

    expect(quarter.share).toBe(25);
    expect(quarter.d).toBe("M100 100L100.00 0.00A100 100 0 0 1 200.00 100.00Z");
    expect(rest.d).toContain("A100 100 0 1 1");
  });

  it("fatia zero fica na lista sem desenho; fatia única vira o círculo", () => {
    expect(buildPieSlices([0, 5]).map((slice) => slice.d)).toEqual([
      null,
      "full",
    ]);
  });

  it("sem total, tudo 0% e nada desenhado", () => {
    expect(buildPieSlices([0, 0])).toEqual([
      { index: 0, value: 0, share: 0, d: null },
      { index: 1, value: 0, share: 0, d: null },
    ]);
  });
});

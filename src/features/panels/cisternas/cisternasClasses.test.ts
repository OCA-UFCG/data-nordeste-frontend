import { describe, expect, it } from "vitest";
import { classForValue } from "@/features/panelMap/qgisPaint";
import { CISTERNAS_MAP_CLASSES } from "@/features/panels/cisternas/cisternasClasses";

const labelOf = (value: number) =>
  classForValue([...CISTERNAS_MAP_CLASSES], value)?.label;

describe("CISTERNAS_MAP_CLASSES", () => {
  it("keeps only the exact zero in the zero class", () => {
    expect(labelOf(0)).toBe("0");
    expect(labelOf(1)).toBe("1 a 1.000");
  });

  it("keeps each limit in the lower class", () => {
    expect(labelOf(1000)).toBe("1 a 1.000");
    expect(labelOf(1001)).toBe("1.001 a 3.000");
    expect(labelOf(3000)).toBe("1.001 a 3.000");
    expect(labelOf(3001)).toBe("Mais de 3.000");
  });

  it("puts the largest municipality (Itapipoca, 12.789) in the top class", () => {
    expect(labelOf(12789)).toBe("Mais de 3.000");
  });
});

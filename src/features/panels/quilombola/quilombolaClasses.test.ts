import { describe, expect, it } from "vitest";
import { classForValue } from "@/features/panelMap/qgisPaint";
import { QUILOMBOLA_MAP_CLASSES } from "@/features/panels/quilombola/quilombolaClasses";

const labelOf = (value: number) =>
  classForValue([...QUILOMBOLA_MAP_CLASSES], value)?.label;

describe("QUILOMBOLA_MAP_CLASSES", () => {
  it("keeps only the exact zero as no record", () => {
    expect(labelOf(0)).toBe("Sem registro");
    expect(labelOf(0.01)).toBe("0% a 5%");
  });

  it("keeps each limit in the lower class, as the prototype labels say", () => {
    expect(labelOf(5)).toBe("0% a 5%");
    expect(labelOf(5.01)).toBe("5,01% a 20%");
    expect(labelOf(50)).toBe("20,01% a 50%");
    expect(labelOf(84.52)).toBe("Mais de 50%");
  });
});

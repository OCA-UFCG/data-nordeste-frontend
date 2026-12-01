import { describe, expect, it } from "vitest";
import { classForValue } from "@/features/panelMap/qgisPaint";
import { RUA_MAP_CLASSES } from "@/features/panels/rua/ruaClasses";

const labelOf = (value: number) =>
  classForValue([...RUA_MAP_CLASSES], value)?.label;

describe("RUA_MAP_CLASSES", () => {
  it("paints zero in its own class, not as missing data", () => {
    expect(labelOf(0)).toBe("0");
  });

  it("keeps each limit in the lower class, as the prototype labels say", () => {
    expect(labelOf(1)).toBe("1 a 10");
    expect(labelOf(10)).toBe("1 a 10");
    expect(labelOf(11)).toBe("11 a 50");
    expect(labelOf(50)).toBe("11 a 50");
    expect(labelOf(51)).toBe("51 a 100");
    expect(labelOf(100)).toBe("51 a 100");
    expect(labelOf(101)).toBe("101 a 500");
    expect(labelOf(500)).toBe("101 a 500");
  });

  it("leaves the top class open for the largest capitals", () => {
    expect(labelOf(501)).toBe("Mais de 500");
    expect(labelOf(11_966)).toBe("Mais de 500");
  });
});

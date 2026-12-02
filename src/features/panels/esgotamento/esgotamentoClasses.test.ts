import { describe, expect, it } from "vitest";
import { ESGOTAMENTO_MAP_CLASSES } from "@/features/panels/esgotamento/esgotamentoClasses";
import { classForValue } from "@/features/panelMap/qgisPaint";

describe("ESGOTAMENTO_MAP_CLASSES", () => {
  it.each([
    [0, "0%"],
    [0.1, "0 a 25%"],
    [25, "0 a 25%"],
    [25.1, "25 a 50%"],
    [75, "50 a 75%"],
    [75.1, "Mais de 75%"],
    [100, "Mais de 75%"],
  ])("puts %s%% in %s", (value, label) => {
    expect(classForValue([...ESGOTAMENTO_MAP_CLASSES], value)?.label).toBe(
      label,
    );
  });

  it("uses the Figma blues", () => {
    expect(ESGOTAMENTO_MAP_CLASSES.map((item) => item.color)).toEqual([
      "#EAF1FF",
      "#A7C5FF",
      "#769FFF",
      "#3F6EFF",
      "#0625AC",
    ]);
  });
});

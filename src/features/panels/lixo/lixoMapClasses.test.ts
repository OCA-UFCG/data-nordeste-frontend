import { describe, expect, it } from "vitest";
import { classForValue } from "@/features/panelMap/qgisPaint";
import { LIXO_MAP_CLASSES } from "@/features/panels/lixo/lixoMapClasses";

describe("LIXO_MAP_CLASSES", () => {
  it.each([
    [0, "0%"],
    [0.1, "0,1% a 25%"],
    [25, "0,1% a 25%"],
    [25.1, "25,1% a 50%"],
    [75, "50,1% a 75%"],
    [75.1, "Mais de 75%"],
    [100, "Mais de 75%"],
  ])("%s%% cai em %s", (value, label) => {
    expect(classForValue([...LIXO_MAP_CLASSES], value)?.label).toBe(label);
  });
});

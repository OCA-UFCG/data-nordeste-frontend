import { describe, expect, it } from "vitest";
import { classForValue } from "@/features/panelMap/qgisPaint";
import { NIVEL_SUPERIOR_MAP_CLASSES } from "@/features/panels/nivelInstrucao/nivelInstrucaoClasses";

describe("NIVEL_SUPERIOR_MAP_CLASSES", () => {
  it.each([
    [0, "Até 5%"],
    [5, "Até 5%"],
    [5.1, "5,1% a 10%"],
    [10, "5,1% a 10%"],
    [15, "10,1% a 15%"],
    [21.4, "Acima de 15%"],
    [100, "Acima de 15%"],
  ])("%s%% cai em %s", (value, label) => {
    expect(classForValue([...NIVEL_SUPERIOR_MAP_CLASSES], value)?.label).toBe(
      label,
    );
  });
});

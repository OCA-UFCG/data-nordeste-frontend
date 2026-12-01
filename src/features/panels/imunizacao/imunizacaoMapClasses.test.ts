import { describe, expect, it } from "vitest";
import { classForValue } from "@/features/panelMap/qgisPaint";
import { IMUNIZACAO_MAP_CLASSES } from "@/features/panels/imunizacao/imunizacaoMapClasses";

describe("IMUNIZACAO_MAP_CLASSES", () => {
  it.each([
    [0, "Até 50%"],
    [50, "Até 50%"],
    [50.1, "50,1% a 70%"],
    [110, "90,1% a 110%"],
    [110.1, "Mais de 110%"],
    [1400, "Mais de 110%"],
  ])("%s%% cai em %s", (value, label) => {
    expect(classForValue([...IMUNIZACAO_MAP_CLASSES], value)?.label).toBe(
      label,
    );
  });
});

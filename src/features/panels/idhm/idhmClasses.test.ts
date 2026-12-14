import { describe, expect, it } from "vitest";
import { classifyIdhm, IDHM_CLASSES } from "@/features/panels/idhm/idhmClasses";

describe("classifyIdhm", () => {
  it.each([
    [0.302, "Muito baixo (< 0,5)"],
    [0.499, "Muito baixo (< 0,5)"],
    [0.5, "Baixo (≥ 0,5 - < 0,6)"],
    [0.599, "Baixo (≥ 0,5 - < 0,6)"],
    [0.6, "Médio (≥ 0,6 - < 0,7)"],
    [0.7, "Alto (≥ 0,7 - < 0,8)"],
    [0.799, "Alto (≥ 0,7 - < 0,8)"],
    [0.8, "Muito alto (≥ 0,8)"],
    [1, "Muito alto (≥ 0,8)"],
  ])("puts %s in the %s band", (idhm, label) => {
    expect(classifyIdhm(idhm).label).toBe(label);
  });

  it("chains the map classes without gaps", () => {
    IDHM_CLASSES.slice(1).forEach((item, index) => {
      expect(item.lower).toBe(IDHM_CLASSES[index].upper);
    });
  });
});

import { describe, expect, it } from "vitest";
import { classForValue } from "@/features/panelMap/qgisPaint";
import {
  INOVA_INSCRITOS_CLASSES,
  inovaQgisClasses,
  TETO_DO_MAPA,
} from "@/features/panels/inovaCultura/inovaCulturaMapClasses";

describe("inovaQgisClasses", () => {
  const classes = inovaQgisClasses(INOVA_INSCRITOS_CLASSES);

  it("monta as faixas encadeadas, com a de cima no teto do mapa", () => {
    expect(classes[0]).toEqual({
      lower: 1,
      upper: 5,
      label: "1 a 5",
      color: "#EBCDBD",
    });
    expect(classes[1]).toMatchObject({ lower: 5, upper: 10 });
    expect(classes.at(-1)).toMatchObject({ lower: 50, upper: TETO_DO_MAPA });
  });

  it("põe cada contagem na faixa certa", () => {
    expect(classForValue(classes, 1)?.label).toBe("1 a 5");
    expect(classForValue(classes, 5)?.label).toBe("1 a 5");
    expect(classForValue(classes, 6)?.label).toBe("6 a 10");
    expect(classForValue(classes, 56)?.label).toBe("> 50");
  });

  // Revisão do PR: a UF com 0 inscritos saía pintada e contada como "1 a 5".
  it("deixa o zero fora de todas as faixas (fundo neutro, sem contagem)", () => {
    expect(classForValue(classes, 0)).toBeNull();
  });
});

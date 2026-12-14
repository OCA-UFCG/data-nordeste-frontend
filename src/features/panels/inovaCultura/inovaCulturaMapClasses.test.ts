import { describe, expect, it } from "vitest";
import { classForValue, NO_DATA_COLOR } from "@/features/panelMap/qgisPaint";
import {
  INOVA_INSCRITOS_CLASSES,
  inovaQgisClasses,
  TETO_DO_MAPA,
} from "@/features/panels/inovaCultura/inovaCulturaMapClasses";

describe("inovaQgisClasses", () => {
  const classes = inovaQgisClasses(INOVA_INSCRITOS_CLASSES, [3, 56]);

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

  it("sem nenhum 0, não mostra a faixa Nenhum e o 0 não cai em faixa", () => {
    expect(classes.map((classe) => classe.label)).not.toContain("Nenhum");
    expect(classForValue(classes, 0)).toBeNull();
  });

  // Revisão do PR: a UF com 0 saía como "1 a 5" e depois como "Sem dado".
  it("com algum 0, põe o zero na faixa Nenhum, em cinza neutro", () => {
    const comZero = inovaQgisClasses(INOVA_INSCRITOS_CLASSES, [0, 3, 56]);

    expect(comZero[0]).toEqual({
      lower: 0,
      upper: 0,
      label: "Nenhum",
      color: NO_DATA_COLOR,
    });
    expect(classForValue(comZero, 0)?.label).toBe("Nenhum");
    expect(classForValue(comZero, 1)?.label).toBe("1 a 5");
    expect(classForValue(comZero, 5)?.label).toBe("1 a 5");
  });
});

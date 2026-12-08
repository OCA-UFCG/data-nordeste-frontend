import { describe, expect, it } from "vitest";
import { classForValue } from "@/features/panelMap/qgisPaint";
import { NIVEL_MAP_CLASSES } from "@/features/panels/nivelInstrucao/nivelInstrucaoClasses";
import type { NivelKey } from "@/features/panels/nivelInstrucao/nivelInstrucaoRows";

const classOf = (nivel: NivelKey, value: number) => {
  const found = classForValue([...NIVEL_MAP_CLASSES[nivel]], value);

  return found && [found.label, found.color];
};

describe("NIVEL_MAP_CLASSES", () => {
  it.each([
    [0, "Até 5%"],
    [5, "Até 5%"],
    [5.1, "5,1% a 10%"],
    [10, "5,1% a 10%"],
    [15, "10,1% a 15%"],
    [21.4, "Acima de 15%"],
    [100, "Acima de 15%"],
  ])("superior: %s cai em %s", (value, label) => {
    expect(classOf("sup", value)?.[0]).toBe(label);
  });

  // INTENTIONAL: aqui mais é pior, então o tom escuro é o maior percentual.
  it.each([
    [30, "Até 30%", "#FFD65A"],
    [30.1, "30,1% a 45%", "#FFBE20"],
    [60, "45,1% a 60%", "#DD7402"],
    [60.1, "Acima de 60%", "#943D0C"],
  ])("sem instrução: %s cai em %s (%s)", (value, label, color) => {
    expect(classOf("sem", value)).toEqual([label, color]);
  });

  it.each([
    [10, "Até 10%", "#943D0C"],
    [15.1, "15,1% a 20%", "#FFBE20"],
    [20.1, "Acima de 20%", "#FFD65A"],
  ])("fundamental: %s cai em %s (%s)", (value, label, color) => {
    expect(classOf("fund", value)).toEqual([label, color]);
  });

  it.each([
    [15, "Até 15%", "#943D0C"],
    [20, "15,1% a 20%", "#DD7402"],
    [30.1, "Acima de 30%", "#FFD65A"],
  ])("médio: %s cai em %s (%s)", (value, label, color) => {
    expect(classOf("medio", value)).toEqual([label, color]);
  });
});

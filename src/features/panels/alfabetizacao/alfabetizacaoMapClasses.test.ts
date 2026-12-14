import { describe, expect, it } from "vitest";
import type { AlfabetizacaoGrupoId } from "@/features/panels/alfabetizacao/alfabetizacaoGrupos";
import { ALFABETIZACAO_MAP_CLASSES } from "@/features/panels/alfabetizacao/alfabetizacaoMapClasses";
import { classForValue } from "@/features/panelMap/qgisPaint";

const labelFor = (grupo: AlfabetizacaoGrupoId, taxa: number) =>
  classForValue([...ALFABETIZACAO_MAP_CLASSES[grupo]], taxa)?.label;

describe("ALFABETIZACAO_MAP_CLASSES", () => {
  it("puts each one-decimal quilombola rate in the Figma class", () => {
    expect(labelFor("quilombola", 0)).toBe("0%");
    expect(labelFor("quilombola", 0.1)).toBe("0,1% a 64,9%");
    expect(labelFor("quilombola", 64.9)).toBe("0,1% a 64,9%");
    expect(labelFor("quilombola", 65)).toBe("65% a 79,9%");

    // Riachão das Neves-BA, 64,94% em 2022: com duas casas, classe de cima.
    expect(labelFor("quilombola", 64.94)).toBe("65% a 79,9%");
  });

  it("counts only rates strictly above 90% in the last quilombola class", () => {
    expect(labelFor("quilombola", 89.91)).toBe("80% a 90%");
    expect(labelFor("quilombola", 90)).toBe("80% a 90%");
    expect(labelFor("quilombola", 90.01)).toBe("> 90%");
    expect(labelFor("quilombola", 100)).toBe("> 90%");
  });

  it("closes the indigenous classes on top, like the Drive QGIS", () => {
    expect(labelFor("indigena", 0)).toBe("0%");
    expect(labelFor("indigena", 65)).toBe("0,1% a 65%");
    expect(labelFor("indigena", 65.1)).toBe("65,01% a 80%");

    // Bom Lugar (MA), 2022: 80,0% fica com a classe de baixo.
    expect(labelFor("indigena", 80)).toBe("65,01% a 80%");
    expect(labelFor("indigena", 90)).toBe("80,01% a 90%");
    expect(labelFor("indigena", 90.1)).toBe("> 90%");

    // Quiterianópolis-CE, Banzaê-BA e Itaparica-BA (2022), com duas casas.
    expect(labelFor("indigena", 65.04)).toBe("65,01% a 80%");
    expect(labelFor("indigena", 80.05)).toBe("80,01% a 90%");
    expect(labelFor("indigena", 90.02)).toBe("> 90%");
  });
});

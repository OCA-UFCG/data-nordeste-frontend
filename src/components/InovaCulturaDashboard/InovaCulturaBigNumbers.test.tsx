import { describe, expect, it } from "vitest";
import { inovaBigNumbers } from "@/components/InovaCulturaDashboard/InovaCulturaBigNumbers";
import { INOVA_CULTURA_INFO } from "@/components/InovaCulturaDashboard/inovaCulturaTexts";
import { inovaSelecaoInfo } from "@/features/panels/inovaCultura/inovaSelecaoInfo";
import type { InovaTotais } from "@/features/panels/inovaCultura/inovaCulturaSelectors";

const TOTAIS_REAIS: InovaTotais = {
  valorTotal: 1998635,
  subvencao: 1893006,
  contrapartida: 105629,
  inscritos: 260,
  habilitados: 74,
  selecionados: 11,
  selecaoEntreHabilitados: (11 / 74) * 100,
};

describe("inovaBigNumbers", () => {
  it("formata os seis números do edital na ordem do Figma", () => {
    const values = inovaBigNumbers(TOTAIS_REAIS, "Todos os estados").map(
      (cell) => cell.value,
    );

    expect(values).toEqual([
      "R$ 1.998.635,00",
      "R$ 1.893.006,00",
      "R$ 105.629,00",
      "260",
      "74",
      "14,86%",
    ]);
  });

  it("mostra o traço na seleção quando não há habilitados", () => {
    const cells = inovaBigNumbers(
      { ...TOTAIS_REAIS, selecaoEntreHabilitados: null },
      "Todos os estados",
    );

    expect(cells[5].value).toBeNull();
  });

  it("põe a legenda do recorte em todos os números", () => {
    const cells = inovaBigNumbers(TOTAIS_REAIS, "Bahia");

    expect(cells.every((cell) => cell.caption === "Bahia")).toBe(true);
  });

  it("usa o ⓘ do número correspondente", () => {
    const cells = inovaBigNumbers(TOTAIS_REAIS, "Bahia");

    expect(cells[5].info).toBe(inovaSelecaoInfo(TOTAIS_REAIS));
    expect(cells[0].info).toBe(INOVA_CULTURA_INFO.valorTotal);
  });
});

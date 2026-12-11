import { describe, expect, it } from "vitest";
import { alfabetizacaoBigNumbers } from "@/components/AlfabetizacaoDashboard/AlfabetizacaoBigNumbers";
import { ALFABETIZACAO_TEXTS } from "@/components/AlfabetizacaoDashboard/alfabetizacaoTexts";

const DATA = {
  grupo: {
    populacao: 690_459,
    alfabetizados: 541_313,
    naoAlfabetizados: 149_146,
  },
  filters: { ano: 2022, area: "nordeste" as const },
};

describe("alfabetizacaoBigNumbers", () => {
  // Feedback dos painéis (12/2026): sem a fonte ("Censo") nos big numbers.
  it("captions the place and year, without the data source", () => {
    const cells = alfabetizacaoBigNumbers(
      DATA,
      "Nordeste",
      ALFABETIZACAO_TEXTS.quilombola,
    );

    expect(cells.map(({ caption }) => caption)).toEqual([
      "Nordeste · 2022",
      "Nordeste · 2022",
    ]);
    expect(cells[0].value).toBe("541.313");
  });
});

describe("ALFABETIZACAO_TEXTS.quilombola", () => {
  it("uses the feedback wording for the Saiba mais and the big numbers", () => {
    const texts = ALFABETIZACAO_TEXTS.quilombola;

    expect(texts.saibaMaisTitle).toBe("Saiba mais");
    expect(texts.saibaMaisSummary).toMatch(
      /^A alfabetização indica a condição/,
    );
    expect(texts.info.alfabetizados).toMatch(
      /^Número de pessoas que se autodeclaram quilombolas/,
    );
    expect(texts.mapNoDataLabel).toBe("Sem dados");
  });

  it("keeps the indigenous texts apart", () => {
    expect(ALFABETIZACAO_TEXTS.indigena.saibaMaisTitle).toBe(
      "Saiba mais sobre a alfabetização indígena",
    );
    expect(ALFABETIZACAO_TEXTS.indigena.mapNoDataLabel).toBeUndefined();
  });
});

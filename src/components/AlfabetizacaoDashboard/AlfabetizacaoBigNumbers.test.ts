import { describe, expect, it } from "vitest";
import { alfabetizacaoBigNumbers } from "@/components/AlfabetizacaoDashboard/AlfabetizacaoBigNumbers";
import {
  ALFABETIZACAO_CARD_TITLES,
  ALFABETIZACAO_TEXTS,
} from "@/components/AlfabetizacaoDashboard/alfabetizacaoTexts";
import type { ProtoInfoText } from "@/components/ProtoPanel/ProtoRichParagraphs";

// O ⓘ como texto corrido, sem a marcação de negrito.
const plainInfoText = (info: ProtoInfoText) =>
  typeof info === "string"
    ? info
    : info
        .flat()
        .map((run) => (typeof run === "string" ? run : run.bold))
        .join("");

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
});

describe("ALFABETIZACAO_TEXTS.indigena", () => {
  it("uses the feedback wording for the Saiba mais and the big numbers", () => {
    const texts = ALFABETIZACAO_TEXTS.indigena;

    expect(texts.saibaMaisTitle).toBe("Saiba mais");
    expect(texts.saibaMaisSummary).toMatch(
      /^A alfabetização indica a condição das pessoas indígenas/,
    );
    expect(texts.saibaMaisParagraphs).toHaveLength(3);
    expect(texts.info.naoAlfabetizados).toMatch(
      /^Número de pessoas que se autodeclaram indígenas/,
    );
    expect(texts.mapNoDataLabel).toBe("Sem dados");
  });

  // Feedback dos painéis (12/2026): dois parágrafos, termo em negrito.
  it("splits the map info in two paragraphs with the rate in bold", () => {
    const [definicao, legenda] = ALFABETIZACAO_TEXTS.indigena.info.mapa;

    expect(definicao).toContainEqual({ bold: "taxa de alfabetização" });
    expect(legenda).toEqual([expect.stringMatching(/“Sem dados”\.$/)]);
  });

  it("renames the series card", () => {
    expect(ALFABETIZACAO_CARD_TITLES.serie).toBe(
      "Dinâmica temporal da taxa de alfabetização",
    );
  });
});

// INTENTIONAL: os textos dos dois painéis são cópias quase iguais (cada um
// segue a sua revisão). O risco da cópia é esquecer a população de origem.
describe("ALFABETIZACAO_TEXTS", () => {
  const OUTRA_POPULACAO = { quilombola: /indígena/i, indigena: /quilombola/i };

  it.each(["quilombola", "indigena"] as const)(
    "never mentions the other population in the %s texts",
    (grupo) => {
      const texts = ALFABETIZACAO_TEXTS[grupo];
      const copy = [
        ...Object.values(texts.info).map(plainInfoText),
        texts.saibaMaisSummary,
        ...texts.saibaMaisParagraphs,
      ].join(" ");

      expect(copy).not.toMatch(OUTRA_POPULACAO[grupo]);
    },
  );
});

import { describe, expect, it } from "vitest";
import { buildQuilombolaAnalise } from "@/features/panels/quilombola/quilombolaAnalise";
import {
  emptyQuilombolaPanel,
  type QuilombolaPanelData,
  type QuilombolaResumo,
} from "@/features/panels/quilombola/quilombolaPanel";

// Alcântara (MA) e Nordeste no Censo 2022, conferidos no gamma em 02/12/2026.
const ALCANTARA: QuilombolaResumo = {
  populacao: 15608,
  populacaoGeral: 18467,
  mulheres: 7703,
  homens: 7905,
  emTerritorio: 9868,
  foraTerritorio: 5740,
};

const NORDESTE: QuilombolaResumo = {
  populacao: 906337,
  populacaoGeral: 54658515,
  mulheres: 454553,
  homens: 451784,
  emTerritorio: 89395,
  foraTerritorio: 805709,
};

const panel = (
  resumo: QuilombolaResumo | null,
  mun?: string[],
): QuilombolaPanelData => ({
  ...emptyQuilombolaPanel({ ano: 2022, area: "nordeste", mun }),
  resumo,
});

const textsFor = (data: QuilombolaPanelData, place: string) =>
  buildQuilombolaAnalise({ data, place, placeFull: place })?.blocks.map(
    ({ text }) => text,
  );

describe("buildQuilombolaAnalise", () => {
  it("follows the data team's wording for one municipality", () => {
    const [panorama, territorio] =
      textsFor(panel(ALCANTARA, ["2100204"]), "Alcântara (MA)") ?? [];

    expect(panorama).toBe(
      "No Censo de 2022, a população quilombola de Alcântara (MA) foi de 15.608, o que corresponde a 84,52% da população total do município (18.467).",
    );
    expect(territorio).toBe(
      "Quanto à localização, o número de quilombolas residentes em territórios quilombolas foi de 9.868, e fora deles, de 5.740. Por sexo, o número de mulheres foi de 7.703, e o de homens, de 7.905.",
    );
  });

  it("speaks of the selected recorte when it is not a single municipality", () => {
    const [panorama] = textsFor(panel(NORDESTE), "Nordeste") ?? [];

    expect(panorama).toBe(
      "No Censo de 2022, a população quilombola do recorte selecionado (Nordeste) foi de 906.337, o que corresponde a 1,66% da população total do recorte (54.658.515).",
    );
  });

  it("drops the location sentence when the source zeroes both territories", () => {
    // Caetité (BA) no gamma: 2.828 quilombolas, em e fora do território zerados.
    const caetite: QuilombolaResumo = {
      populacao: 2828,
      populacaoGeral: 52012,
      mulheres: 1429,
      homens: 1399,
      emTerritorio: 0,
      foraTerritorio: 0,
    };
    const [, territorio] =
      textsFor(panel(caetite, ["2905206"]), "Caetité") ?? [];

    expect(territorio).toBe(
      "Por sexo, o número de mulheres foi de 1.429, e o de homens, de 1.399.",
    );
  });

  it("names the filters in the footnote", () => {
    const analysis = buildQuilombolaAnalise({
      data: panel(NORDESTE),
      place: "Nordeste",
      placeFull: "Nordeste · Maranhão",
    });

    expect(analysis?.footnote).toBe(
      "Texto gerado conforme os filtros aplicados: Nordeste · Maranhão · 2022.",
    );
  });

  it("has no text without quilombola people", () => {
    expect(textsFor(panel(null), "Nordeste")).toBeUndefined();
  });
});

import { describe, expect, it } from "vitest";
import {
  emptyAlfabetizacaoPanel,
  type AlfabetizacaoContagem,
  type AlfabetizacaoPanelData,
} from "@/features/panels/alfabetizacao/alfabetizacaoPanel";
import { buildAlfabetizacaoQuilombolaAnalise } from "@/features/panels/alfabetizacao/alfabetizacaoQuilombolaAnalise";

type Recorte = Pick<
  AlfabetizacaoPanelData,
  "grupo" | "geral" | "alfabetizadosPorSexo"
>;

const contagem = (
  populacao: number,
  alfabetizados: number,
): AlfabetizacaoContagem => ({
  populacao,
  alfabetizados,
  naoAlfabetizados: populacao - alfabetizados,
});

// Censo 2022, conferidos no gamma em 02/12/2026.
const ALCANTARA: Recorte = {
  grupo: contagem(12087, 9751),
  geral: contagem(14359, 11705),
  alfabetizadosPorSexo: { mulheres: 4951, homens: 4800 },
};

const NORDESTE: Recorte = {
  grupo: contagem(690459, 541313),
  geral: contagem(42949009, 36859333),
  alfabetizadosPorSexo: { mulheres: 281923, homens: 259390 },
};

const panel = (recorte: Recorte, mun?: string[]): AlfabetizacaoPanelData => ({
  ...emptyAlfabetizacaoPanel({ ano: 2022, area: "nordeste", mun }),
  ...recorte,
});

const textsFor = (data: AlfabetizacaoPanelData, place: string) =>
  buildAlfabetizacaoQuilombolaAnalise({
    data,
    place,
    placeFull: place,
  })?.blocks.map(({ text }) => text);

describe("buildAlfabetizacaoQuilombolaAnalise", () => {
  it("follows the data team's wording for one municipality", () => {
    const [panorama, sexo] =
      textsFor(panel(ALCANTARA, ["2100204"]), "Alcântara (MA)") ?? [];

    expect(panorama).toBe(
      "No Censo de 2022, Alcântara (MA) registrou 12.087 como total de quilombolas com 15 anos ou mais. A taxa de alfabetização desse grupo foi de 80,67% (total: 9.751), e a parcela não alfabetizada, de 19,33% (total: 2.336).",
    );
    expect(sexo).toBe(
      "Por sexo, o número de quilombolas alfabetizados foi de 4.951 entre as mulheres e de 4.800 entre os homens. Na população geral do município com 15 anos ou mais, a taxa de alfabetização foi de 81,52%.",
    );
  });

  it("speaks of the selected recorte when it is not a single municipality", () => {
    const [panorama, sexo] = textsFor(panel(NORDESTE), "Nordeste") ?? [];

    expect(panorama).toBe(
      "No Censo de 2022, o recorte selecionado (Nordeste) registrou 690.459 como total de quilombolas com 15 anos ou mais. A taxa de alfabetização desse grupo foi de 78,40% (total: 541.313), e a parcela não alfabetizada, de 21,60% (total: 149.146).",
    );
    expect(sexo).toContain(
      "Na população geral do recorte com 15 anos ou mais, a taxa de alfabetização foi de 85,82%.",
    );
  });

  it("drops the general population sentence without general population", () => {
    const semGeral = { ...ALCANTARA, geral: contagem(0, 0) };
    const [, sexo] =
      textsFor(panel(semGeral, ["2100204"]), "Alcântara (MA)") ?? [];

    expect(sexo).toBe(
      "Por sexo, o número de quilombolas alfabetizados foi de 4.951 entre as mulheres e de 4.800 entre os homens.",
    );
  });

  it("names the filters and the census in the footnote", () => {
    const analysis = buildAlfabetizacaoQuilombolaAnalise({
      data: panel(NORDESTE),
      place: "Nordeste",
      placeFull: "Nordeste · Maranhão",
    });

    expect(analysis?.footnote).toBe(
      "Texto gerado conforme os filtros: Nordeste · Maranhão · Censo 2022.",
    );
  });

  it("has no text without quilombolas aged 15 or more", () => {
    const vazio = emptyAlfabetizacaoPanel({ ano: 2022, area: "nordeste" });

    expect(textsFor(vazio, "Nordeste")).toBeUndefined();
  });
});

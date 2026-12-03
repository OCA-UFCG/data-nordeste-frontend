import { describe, expect, it } from "vitest";
import {
  describeConservacaoPlaceYear,
  describeConservacaoExtraChips,
  isDefaultConservacaoFilters,
} from "@/features/panels/conservacao/conservacaoPlace";

describe("describeConservacaoExtraChips", () => {
  it("cita Todos no ano e na esfera", () => {
    expect(describeConservacaoExtraChips({ ano: 0, area: "nordeste" })).toEqual(
      ["Ano: Todos", "Esfera: Todos"],
    );
  });

  it("cita os anos marcados e a esfera escolhida", () => {
    expect(
      describeConservacaoExtraChips({
        ano: 0,
        anos: [2010, 1947],
        area: "nordeste",
        esfera: "Federal",
      }),
    ).toEqual(["Ano: 1947, 2010", "Esfera: Federal"]);
  });

  it("cita Nenhum quando nenhum ano está marcado", () => {
    expect(
      describeConservacaoExtraChips({ ano: 0, anos: [], area: "nordeste" })[0],
    ).toBe("Ano: Nenhum");
  });
});

describe("isDefaultConservacaoFilters", () => {
  it("é padrão só com Todos, Nordeste e sem lugar nem esfera", () => {
    expect(isDefaultConservacaoFilters({ ano: 0, area: "nordeste" })).toBe(
      true,
    );
    expect(
      isDefaultConservacaoFilters({
        ano: 0,
        area: "nordeste",
        esfera: "Federal",
      }),
    ).toBe(false);
    expect(
      isDefaultConservacaoFilters({ ano: 0, anos: [2010], area: "nordeste" }),
    ).toBe(false);
  });
});

describe("describeConservacaoPlaceYear", () => {
  it("junta o lugar e os anos marcados", () => {
    expect(describeConservacaoPlaceYear("Nordeste", undefined)).toBe(
      "Nordeste · todos os anos",
    );
    expect(describeConservacaoPlaceYear("Pernambuco", [2010, 1947])).toBe(
      "Pernambuco · 1947 e 2010",
    );
  });
});

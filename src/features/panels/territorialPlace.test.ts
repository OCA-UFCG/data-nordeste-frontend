import { describe, expect, it } from "vitest";
import {
  describeDefaultPlaceLabel,
  describeTerritorialPlace,
  describeTerritorialShareChips,
  dropSelectedMunicipios,
  isDefaultTerritorialFilters,
} from "@/features/panels/territorialPlace";
import { DEMOGRAFIA_YEAR_RANGE } from "@/features/panels/demografia/demografiaPanel";
import { NO_DEMOGRAFIA_YEARS } from "@/features/panels/demografia/demografiaYearRange";
import { NO_YEAR } from "@/features/panels/territorialFilters";

const OPTIONS = {
  ufs: [
    { sigla: "PB", nome: "Paraíba" },
    { sigla: "PE", nome: "Pernambuco" },
    { sigla: "RN", nome: "Rio Grande do Norte" },
  ],
  municipios: [
    { cdMun: "2507507", nome: "João Pessoa (PB)" },
    { cdMun: "2604106", nome: "Caruaru (PE)" },
    { cdMun: "2611606", nome: "Recife (PE)" },
  ],
};

describe("describeTerritorialPlace", () => {
  it("names only the area when nothing narrower is chosen", () => {
    const filters = { ano: 2022, area: "nordeste" as const };

    expect(describeTerritorialPlace({ ...OPTIONS, filters })).toBe("Nordeste");
  });

  it("joins area, states and municipalities with a middle dot", () => {
    const filters = {
      ano: 2022,
      area: "semiarido" as const,
      uf: ["PE"],
      mun: ["2611606"],
    };

    expect(describeTerritorialPlace({ ...OPTIONS, filters })).toBe(
      "Semiárido · Pernambuco · Recife (PE)",
    );
  });

  it("summarizes many states and municipalities like the Mostrando line", () => {
    const filters = {
      ano: 2022,
      area: "nordeste" as const,
      uf: ["PB", "PE", "RN"],
      mun: ["2507507", "2604106", "2611606"],
    };

    expect(describeTerritorialPlace({ ...OPTIONS, filters })).toBe(
      "Nordeste · 3 estados · 3 municípios (PB, PE, RN)",
    );
  });
});

describe("dropSelectedMunicipios", () => {
  it("keeps area and states and forgets the municipalities", () => {
    const filters = {
      ano: 2026,
      area: "nordeste" as const,
      uf: ["PE"],
      mun: ["2611606"],
    };
    const selection = dropSelectedMunicipios({ ...OPTIONS, filters });

    expect(describeTerritorialPlace(selection)).toBe("Nordeste · Pernambuco");
    expect(selection.municipios).toEqual(OPTIONS.municipios);
  });
});

describe("describeTerritorialShareChips", () => {
  it("lists year, area and 'Todos' when no place is chosen", () => {
    const filters = { ano: 2022, area: "nordeste" as const };

    expect(describeTerritorialShareChips({ ...OPTIONS, filters })).toEqual([
      "Ano: 2022",
      "Área: Nordeste",
      "Estado: Todos",
      "Município: Todos",
    ]);
  });

  it("leaves the area out when the panel has no area filter", () => {
    const filters = { ano: 2010, area: "sudene" as const };

    expect(
      describeTerritorialShareChips({ ...OPTIONS, filters }, false),
    ).toEqual(["Ano: 2010", "Estado: Todos", "Município: Todos"]);
  });

  it("names the chosen states and municipalities", () => {
    const filters = {
      ano: 2010,
      area: "caatinga" as const,
      uf: ["PB", "PE"],
      mun: ["2611606"],
    };

    expect(describeTerritorialShareChips({ ...OPTIONS, filters })).toEqual([
      "Ano: 2010",
      "Área: Caatinga",
      "Estado: Paraíba, Pernambuco",
      "Município: Recife (PE)",
    ]);
  });

  it("leaves the year out when the database gave none", () => {
    const filters = { ano: NO_YEAR, area: "nordeste" as const };

    expect(describeTerritorialShareChips({ ...OPTIONS, filters })).toEqual([
      "Área: Nordeste",
      "Estado: Todos",
      "Município: Todos",
    ]);
  });
});

describe("isDefaultTerritorialFilters", () => {
  it("is true only for the last census, Nordeste, no state and no municipality", () => {
    const range = DEMOGRAFIA_YEAR_RANGE;

    expect(
      isDefaultTerritorialFilters({ ano: 2022, area: "nordeste" }, range),
    ).toBe(true);
    expect(
      isDefaultTerritorialFilters({ ano: 2010, area: "nordeste" }, range),
    ).toBe(false);
    expect(
      isDefaultTerritorialFilters(
        { ano: 2022, area: "nordeste", uf: ["PE"] },
        range,
      ),
    ).toBe(false);
    expect(
      isDefaultTerritorialFilters({ ano: 2022, area: "sudene" }, range),
    ).toBe(false);
  });

  it("treats empty state and municipality lists as no filter", () => {
    expect(
      isDefaultTerritorialFilters(
        { ano: 2022, area: "nordeste", uf: [], mun: [] },
        DEMOGRAFIA_YEAR_RANGE,
      ),
    ).toBe(true);
  });
});

describe("describeDefaultPlaceLabel", () => {
  it("names the default place and census for the empty-state button", () => {
    expect(describeDefaultPlaceLabel(DEMOGRAFIA_YEAR_RANGE)).toBe(
      "Ver Nordeste · 2022",
    );
  });

  it("leaves the year out when the database gave none", () => {
    expect(describeDefaultPlaceLabel(NO_DEMOGRAFIA_YEARS)).toBe("Ver Nordeste");
  });
});

import { describe, expect, it } from "vitest";
import type { InovaFilters } from "@/features/panels/inovaCultura/inovaCulturaFilters";
import {
  describeInovaChips,
  describeInovaLegenda,
  describeInovaPlace,
  resolveInovaCardState,
} from "@/features/panels/inovaCultura/inovaCulturaRecorte";

const DEFAULT_ESTADOS: InovaFilters = {
  visao: "estados",
  uf: null,
  categoria: null,
};

describe("describeInovaLegenda", () => {
  const ufOptions = [{ uf: "BA", nome: "Bahia" }];

  it("usa o nome do estado ou o padrão da aba", () => {
    expect(
      describeInovaLegenda(
        { visao: "estados", uf: "BA", categoria: null },
        ufOptions,
      ),
    ).toBe("Bahia");
    expect(
      describeInovaLegenda(
        { visao: "categoria", uf: null, categoria: null },
        ufOptions,
      ),
    ).toBe("Todas as categorias");
  });
});

describe("describeInovaPlace e describeInovaChips", () => {
  const ufOptions = [{ uf: "BA", nome: "Bahia" }];

  it("usa a área da Sudene sem filtro e o recorte com filtro", () => {
    expect(describeInovaPlace(DEFAULT_ESTADOS, ufOptions)).toBe(
      "Área da Sudene",
    );
    expect(
      describeInovaPlace({ ...DEFAULT_ESTADOS, uf: "BA" }, ufOptions),
    ).toBe("Bahia");
    expect(
      describeInovaChips(
        { visao: "categoria", uf: null, categoria: "Música e sua indústria" },
        ufOptions,
      ),
    ).toEqual(["Categoria: Música e sua indústria"]);
  });
});

describe("resolveInovaCardState", () => {
  it("shows the skeleton while the page loads or while retrying a failure", () => {
    expect(resolveInovaCardState(true, false, false)).toBe("loading");
    expect(resolveInovaCardState(false, true, true)).toBe("loading");
  });

  it("shows the error after a failure and ok otherwise", () => {
    expect(resolveInovaCardState(false, true, false)).toBe("error");
    expect(resolveInovaCardState(false, false, false)).toBe("ok");
  });
});

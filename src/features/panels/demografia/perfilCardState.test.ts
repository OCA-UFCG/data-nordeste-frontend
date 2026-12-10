import { describe, expect, it } from "vitest";
import { resolvePerfilCardStates } from "@/features/panels/demografia/perfilCardState";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";

const filters: TerritorialFilters = { ano: 2022, area: "nordeste" };
const idle = { failed: false, retrying: false };

describe("resolvePerfilCardStates", () => {
  it("keeps every card ok when nothing is pending", () => {
    const states = resolvePerfilCardStates({ ...idle, pending: null }, filters);

    expect(new Set(Object.values(states))).toEqual(new Set(["ok"]));
  });

  it("keeps the census series when only the year changes", () => {
    const states = resolvePerfilCardStates(
      { ...idle, pending: { ...filters, ano: 2010 } },
      filters,
    );

    expect(states.serie).toBe("ok");
    expect(states.piramide).toBe("stale");
  });

  // O ranking municipal ignora o Município do filtro (feedback de 10/12/2026).
  it("keeps the map and the ranking when only the municipality changes", () => {
    const states = resolvePerfilCardStates(
      { ...idle, pending: { ...filters, mun: ["2504009"] } },
      filters,
    );

    expect(states.map).toBe("ok");
    expect(states.municipios).toBe("ok");
    expect(states.sexo).toBe("stale");
  });

  // O zoom do mapa troca a UF: o próprio mapa não pode esmaecer.
  it("keeps the map when only the state changes", () => {
    const states = resolvePerfilCardStates(
      { ...idle, pending: { ...filters, uf: ["PE"] } },
      filters,
    );

    expect(states.map).toBe("ok");
    expect(states.bigNumber).toBe("stale");
    expect(states.municipios).toBe("stale");
  });

  it("dims the map when the area changes", () => {
    const states = resolvePerfilCardStates(
      { ...idle, pending: { ...filters, area: "semiarido" } },
      filters,
    );

    expect(states.map).toBe("stale");
  });

  it("shows loading on every card while retrying a failed load", () => {
    const states = resolvePerfilCardStates(
      { failed: true, retrying: true, pending: null },
      filters,
    );

    expect(new Set(Object.values(states))).toEqual(new Set(["loading"]));
  });
});

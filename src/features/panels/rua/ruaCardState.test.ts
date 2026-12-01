import { describe, expect, it } from "vitest";
import { resolveRuaCardStates } from "@/features/panels/rua/ruaCardState";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";

const CURRENT: TerritorialFilters = { ano: 2026, area: "nordeste" };

const resolve = (pending: TerritorialFilters | null) =>
  resolveRuaCardStates({ failed: false, retrying: false, pending }, CURRENT);

describe("resolveRuaCardStates", () => {
  it("leaves the yearly charts alone when only the year changes", () => {
    const states = resolve({ ...CURRENT, ano: 2023 });

    expect(states.familiasPessoas).toBe("ok");
    expect(states.perfil).toBe("ok");
    expect(states.bolsaFamilia).toBe("ok");
    expect(states.bigNumbers).toBe("stale");
    expect(states.map).toBe("stale");
    expect(states.renda).toBe("stale");
    expect(states.ranking).toBe("stale");
  });

  it("leaves the map alone when a state is chosen", () => {
    const states = resolve({ ...CURRENT, uf: ["CE"] });

    expect(states.map).toBe("ok");
    expect(states.ranking).toBe("stale");
    expect(states.renda).toBe("stale");
  });

  it("keeps the ranking when only the municipality changes", () => {
    const states = resolve({ ...CURRENT, mun: ["2304400"] });

    expect(states.ranking).toBe("ok");
    expect(states.map).toBe("ok");
    expect(states.bigNumbers).toBe("stale");
    expect(states.perfil).toBe("stale");
  });

  it("shows every card as loading while retrying a failed load", () => {
    const states = resolveRuaCardStates(
      { failed: true, retrying: true, pending: null },
      CURRENT,
    );

    expect(Object.values(states)).toEqual(Array(7).fill("loading"));
  });
});

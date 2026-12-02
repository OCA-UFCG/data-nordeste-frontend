import { describe, expect, it } from "vitest";
import { resolveMortalidadeCardStates } from "@/features/panels/mortalidade/mortalidadeCardState";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";

const CURRENT: TerritorialFilters = { ano: 2025, area: "nordeste" };

const resolve = (pending: TerritorialFilters | null) =>
  resolveMortalidadeCardStates(
    { failed: false, retrying: false, pending },
    CURRENT,
  );

describe("resolveMortalidadeCardStates", () => {
  it("leaves the map alone when a state is chosen", () => {
    const states = resolve({ ...CURRENT, uf: ["PE"] });

    expect(states.map).toBe("ok");
    expect(states.estados).toBe("stale");
    expect(states.serie).toBe("stale");
  });

  it("leaves the rankings alone when only a municipality is chosen", () => {
    const states = resolve({ ...CURRENT, mun: ["2611606"] });

    expect(states.bigNumbers).toBe("stale");
    expect(states.estados).toBe("ok");
    expect(states.municipios).toBe("ok");
  });

  it("leaves the yearly series alone when only the year changes", () => {
    const states = resolve({ ...CURRENT, ano: 2010 });

    expect(states.serie).toBe("ok");
    expect(states.map).toBe("stale");
  });
});

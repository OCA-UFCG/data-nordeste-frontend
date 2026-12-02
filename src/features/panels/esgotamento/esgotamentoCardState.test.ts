import { describe, expect, it } from "vitest";
import { resolveEsgotamentoCardStates } from "@/features/panels/esgotamento/esgotamentoCardState";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";

const CURRENT: TerritorialFilters = { ano: 2022, area: "nordeste" };

const resolve = (pending: TerritorialFilters | null) =>
  resolveEsgotamentoCardStates(
    { failed: false, retrying: false, pending },
    CURRENT,
  );

describe("resolveEsgotamentoCardStates", () => {
  it("keeps the series when only the year changes", () => {
    const states = resolve({ ...CURRENT, ano: 2010 });

    expect(states.serie).toBe("ok");
    expect(states.bigNumbers).toBe("stale");
    expect(states.tipos).toBe("stale");
    expect(states.map).toBe("stale");
    expect(states.ranking).toBe("stale");
  });

  it("keeps the map and the ranking when only the municipality changes", () => {
    const states = resolve({ ...CURRENT, mun: ["2304400"] });

    expect(states.map).toBe("ok");
    expect(states.ranking).toBe("ok");
    expect(states.tipos).toBe("stale");
  });

  it("refreshes the ranking but not the map when a state is chosen", () => {
    const states = resolve({ ...CURRENT, uf: ["CE"] });

    expect(states.map).toBe("ok");
    expect(states.ranking).toBe("stale");
  });
});

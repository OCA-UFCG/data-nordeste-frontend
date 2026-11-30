import { describe, expect, it } from "vitest";
import { resolveAnalfabetismoCardStates } from "@/features/panels/analfabetismo/analfabetismoCardState";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";

const CURRENT: TerritorialFilters = { ano: 2022, area: "nordeste" };

const resolve = (pending: TerritorialFilters | null) =>
  resolveAnalfabetismoCardStates(
    { failed: false, retrying: false, pending },
    CURRENT,
  );

describe("resolveAnalfabetismoCardStates", () => {
  it("keeps every card as it is with no pending filter", () => {
    expect(Object.values(resolve(null)).every((s) => s === "ok")).toBe(true);
  });

  it("leaves the map alone when a state is chosen", () => {
    const states = resolve({ ...CURRENT, uf: ["PE"] });

    expect(states.map).toBe("ok");
    expect(states.porte).toBe("stale");
    expect(states.serie).toBe("stale");
  });

  it("leaves the census series alone when only the year changes", () => {
    const states = resolve({ ...CURRENT, ano: 2010 });

    expect(states.serie).toBe("ok");
    expect(states.map).toBe("stale");
    expect(states.meta).toBe("stale");
  });
});

import { describe, expect, it } from "vitest";
import { resolveIdhmCardStates } from "@/features/panels/idhm/idhmCardState";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";

const CURRENT: TerritorialFilters = {
  ano: 2010,
  area: "sudene",
  uf: ["PE"],
  mun: ["2611606"],
};

const resolve = (pending: TerritorialFilters | null) =>
  resolveIdhmCardStates({ failed: false, retrying: false, pending }, CURRENT);

describe("resolveIdhmCardStates", () => {
  it("keeps the census series when only the year changes", () => {
    const states = resolve({ ...CURRENT, ano: 2000 });

    expect(states.serie).toBe("ok");
    expect(states.indicadores).toBe("stale");
    expect(states.map).toBe("stale");
  });

  it("keeps the map when the municipality changes", () => {
    const states = resolve({ ...CURRENT, mun: ["2600054"] });

    expect(states.map).toBe("ok");
    expect(states.indicadores).toBe("stale");
    expect(states.serie).toBe("stale");
  });
});

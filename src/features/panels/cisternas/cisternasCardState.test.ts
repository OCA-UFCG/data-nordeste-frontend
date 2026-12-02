import { describe, expect, it } from "vitest";
import { resolveCisternasCardStates } from "@/features/panels/cisternas/cisternasCardState";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";

const CURRENT: TerritorialFilters = { ano: 2026, area: "nordeste" };

const resolve = (pending: TerritorialFilters | null) =>
  resolveCisternasCardStates(
    { failed: false, retrying: false, pending },
    CURRENT,
  );

describe("resolveCisternasCardStates", () => {
  it("leaves the map alone when a state is chosen", () => {
    const states = resolve({ ...CURRENT, uf: ["CE"] });

    expect(states.map).toBe("ok");
    expect(states.uso).toBe("stale");
    expect(states.evolucao).toBe("stale");
  });

  it("fades every card when the area changes", () => {
    const states = resolve({ ...CURRENT, area: "sudene" });

    expect(Object.values(states).every((state) => state === "stale")).toBe(
      true,
    );
  });
});

import { describe, expect, it } from "vitest";
import { resolveQuilombolaCardStates } from "@/features/panels/quilombola/quilombolaCardState";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";

const CURRENT: TerritorialFilters = { ano: 2022, area: "nordeste" };

const resolve = (pending: TerritorialFilters | null) =>
  resolveQuilombolaCardStates(
    { failed: false, retrying: false, pending },
    CURRENT,
  );

describe("resolveQuilombolaCardStates", () => {
  it("leaves the map alone when a state is chosen", () => {
    const states = resolve({ ...CURRENT, uf: ["MA"] });

    expect(states.map).toBe("ok");
    expect(states.piramide).toBe("stale");
    expect(states.territorio).toBe("stale");
  });

  it("fades every card when the area changes", () => {
    const states = resolve({ ...CURRENT, area: "sudene" });

    expect(Object.values(states).every((state) => state === "stale")).toBe(
      true,
    );
  });

  // O ranking municipal ignora o Município (feedback de 10/12/2026).
  it("keeps the municipal ranking when only the municipality changes", () => {
    const states = resolve({ ...CURRENT, mun: ["2100204"] });

    expect(states.municipios).toBe("ok");
    expect(states.percentual).toBe("stale");
  });
});

import { describe, expect, it } from "vitest";
import { resolveSaudeCardStates } from "@/features/panels/saude/saudeCardState";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";

const CURRENT: TerritorialFilters = { ano: 2025, area: "nordeste" };

const resolve = (pending: TerritorialFilters | null) =>
  resolveSaudeCardStates({ failed: false, retrying: false, pending }, CURRENT);

describe("resolveSaudeCardStates", () => {
  it("leaves the map alone when a state is chosen", () => {
    const states = resolve({ ...CURRENT, uf: ["PE"] });

    expect(states.map).toBe("ok");
    expect(states.tipos).toBe("stale");
    expect(states.evolucao).toBe("stale");
  });

  it("leaves the yearly evolution alone when only the year changes", () => {
    const states = resolve({ ...CURRENT, ano: 2010 });

    expect(states.evolucao).toBe("ok");
    expect(states.map).toBe("stale");
    expect(states.bigNumbers).toBe("stale");
  });
});

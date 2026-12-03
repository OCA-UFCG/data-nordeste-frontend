import { describe, expect, it } from "vitest";
import { resolveConservacaoCardStates } from "@/features/panels/conservacao/conservacaoCardState";
import type { ConservacaoFilters } from "@/features/panels/conservacao/conservacaoFilters";

const CURRENT: ConservacaoFilters = { ano: 0, area: "nordeste" };

const resolve = (pending: ConservacaoFilters | null) =>
  resolveConservacaoCardStates(
    { failed: false, retrying: false, pending },
    CURRENT,
  );

describe("resolveConservacaoCardStates", () => {
  it("trocar só os anos não esmaece o acumulado", () => {
    const states = resolve({ ...CURRENT, anos: [2010] });

    expect(states.acumulado).toBe("ok");
    expect(states.bigNumbers).toBe("stale");
    expect(states.maiores).toBe("stale");
    expect(states.plano).toBe("stale");
    expect(states.integral).toBe("stale");
    expect(states.sustentavel).toBe("stale");
  });

  it("trocar a Esfera esmaece todos", () => {
    const states = resolve({ ...CURRENT, esfera: "Federal" });

    expect(Object.values(states)).toEqual(Array(6).fill("stale"));
  });
});

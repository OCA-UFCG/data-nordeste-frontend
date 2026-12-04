import { describe, expect, it } from "vitest";
import {
  allBalancaCards,
  resolveBalancaCardStates,
  withMissingBalancaCards,
} from "@/features/panels/balanca/balancaCardState";

const FILTERS = { ano: 2026, area: "nordeste" as const, mes: 8 };

describe("estado dos cards da balança", () => {
  it("trocar o mês esmaece números e mapa, não as séries", () => {
    const states = resolveBalancaCardStates(
      { failed: false, retrying: false, pending: { ...FILTERS, mes: 3 } },
      FILTERS,
    );

    expect(states).toEqual({
      numeros: "stale",
      mapa: "stale",
      serieMensal: "ok",
      serieAnual: "ok",
    });
  });

  it("trocar o estado não esmaece o mapa", () => {
    const states = resolveBalancaCardStates(
      { failed: false, retrying: false, pending: { ...FILTERS, uf: ["CE"] } },
      FILTERS,
    );

    expect(states.mapa).toBe("ok");
    expect(states.serieAnual).toBe("stale");
  });

  it("série anual que estourou o tempo vira erro só nela", () => {
    const states = withMissingBalancaCards(allBalancaCards("ok"), {
      serieAnual: null,
    });

    expect(states.serieAnual).toBe("error");
    expect(states.serieMensal).toBe("ok");
  });
});

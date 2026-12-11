import { describe, expect, it } from "vitest";
import { resolveAlfabetizacaoCardStates } from "@/features/panels/alfabetizacao/alfabetizacaoCardState";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";

const CURRENT: TerritorialFilters = { ano: 2022, area: "nordeste" };

const pendingWith = (pending: TerritorialFilters) =>
  resolveAlfabetizacaoCardStates(
    { failed: false, retrying: false, pending },
    CURRENT,
  );

describe("resolveAlfabetizacaoCardStates", () => {
  // Feedback dos painéis (12/2026): a taxa por estado não muda com o filtro.
  it("keeps the map and the state rates while a state is chosen", () => {
    const states = pendingWith({ ...CURRENT, uf: ["PE"] });

    expect(states.map).toBe("ok");
    expect(states.estados).toBe("ok");
    expect(states.bigNumbers).toBe("stale");
  });

  it("keeps the state rates while a municipality is chosen", () => {
    const states = pendingWith({ ...CURRENT, mun: ["2611606"] });

    expect(states.estados).toBe("ok");
    expect(states.faixas).toBe("stale");
  });

  it("keeps the historical series while the year changes", () => {
    const states = pendingWith({ ...CURRENT, ano: 2010 });

    expect(states.serie).toBe("ok");
    expect(states.map).toBe("stale");
    expect(states.comparativo).toBe("stale");
  });

  it("fades the map when the area changes", () => {
    expect(pendingWith({ ...CURRENT, area: "semiarido" }).map).toBe("stale");
  });

  it("shows the error on every card when the query failed", () => {
    const states = resolveAlfabetizacaoCardStates(
      { failed: true, retrying: false, pending: null },
      CURRENT,
    );

    expect(Object.values(states)).toEqual(Array(6).fill("error"));
  });
});

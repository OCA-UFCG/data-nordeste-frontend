import { describe, expect, it } from "vitest";
import {
  resolveNivelEtapaCardStates,
  resolveNivelGeralCardStates,
  resolveNivelSuperiorCardStates,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoCardState";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";

const CURRENT: TerritorialFilters = { ano: 2022, area: "nordeste" };

const loading = (pending: TerritorialFilters | null) => ({
  failed: false,
  retrying: false,
  pending,
});

describe("resolveNivelGeralCardStates", () => {
  it("fades every card when the state changes", () => {
    const states = resolveNivelGeralCardStates(
      loading({ ...CURRENT, uf: ["BA"] }),
      CURRENT,
    );

    expect(states).toEqual({
      niveis: "stale",
      sexo: "stale",
      municipios: "stale",
    });
  });
});

describe("resolveNivelEtapaCardStates", () => {
  it("has the four etapa cards, without the Superior's areas", () => {
    const states = resolveNivelEtapaCardStates(
      loading({ ...CURRENT, ano: 2010 }),
      CURRENT,
    );

    expect(states).toEqual({
      bigNumbers: "stale",
      serie: "ok",
      map: "stale",
      corIdade: "stale",
    });
  });
});

describe("resolveNivelSuperiorCardStates", () => {
  it("keeps every card as it is with no pending filter", () => {
    const states = resolveNivelSuperiorCardStates(loading(null), CURRENT);

    expect(Object.values(states).every((s) => s === "ok")).toBe(true);
  });

  it("leaves the map alone when a state is chosen", () => {
    const states = resolveNivelSuperiorCardStates(
      loading({ ...CURRENT, uf: ["BA"] }),
      CURRENT,
    );

    expect(states.map).toBe("ok");
    expect(states.areas).toBe("stale");
    expect(states.serie).toBe("stale");
  });

  it("leaves the census series alone when only the year changes", () => {
    const states = resolveNivelSuperiorCardStates(
      loading({ ...CURRENT, ano: 2010 }),
      CURRENT,
    );

    expect(states.serie).toBe("ok");
    expect(states.map).toBe("stale");
    expect(states.bigNumbers).toBe("stale");
  });
});

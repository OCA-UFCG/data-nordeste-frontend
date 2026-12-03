import { describe, expect, it } from "vitest";
import {
  allCagedCards,
  resolveCagedCardStates,
} from "@/features/panels/caged/cagedCardState";
import type { CagedFilters } from "@/features/panels/caged/cagedFilters";

const ATUAL: CagedFilters = {
  ano: 2026,
  area: "nordeste",
  mes: 8,
  visao: "geral",
};

const pedir = (pending: CagedFilters) =>
  resolveCagedCardStates({ failed: false, retrying: false, pending }, ATUAL);

describe("resolveCagedCardStates", () => {
  it("trocar só o mês não esmaece as séries mensais", () => {
    const states = pedir({ ...ATUAL, mes: 7 });

    expect(states.geralSerie).toBe("ok");
    expect(states.geralNumeros).toBe("stale");
    expect(states.geralEstados).toBe("stale");
  });

  it("o município não esmaece os rankings dos estados", () => {
    const states = pedir({ ...ATUAL, mun: ["2611606"] });

    expect(states.geralEstados).toBe("ok");
    expect(states.geralNumeros).toBe("stale");
    expect(states.geralSerie).toBe("stale");
  });

  it("trocar de aba não esmaece nada", () => {
    const states = pedir({ ...ATUAL, visao: "setor" });

    expect(Object.values(states)).toEqual(["ok", "ok", "ok"]);
  });
});

describe("allCagedCards", () => {
  it("põe todos os cards no mesmo estado", () => {
    expect(allCagedCards("loading")).toEqual({
      geralNumeros: "loading",
      geralEstados: "loading",
      geralSerie: "loading",
    });
  });
});

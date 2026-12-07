import { describe, expect, it } from "vitest";
import {
  allFneCards,
  resolveFneCardStates,
} from "@/features/panels/fne/fneCardState";
import {
  DEFAULT_FNE_FILTERS,
  type FneFilters,
} from "@/features/panels/fne/fneFilters";

const CURRENT: FneFilters = DEFAULT_FNE_FILTERS;

describe("resolveFneCardStates", () => {
  it("escolher um estado esmaece os cards, mas não o mapa", () => {
    const states = resolveFneCardStates(
      { failed: false, retrying: false, pending: { ...CURRENT, uf: "PE" } },
      CURRENT,
    );

    expect(states.mapa).toBe("ok");
    expect(states.total).toBe("stale");
    expect(states.ranking).toBe("stale");
  });

  it("trocar o Semiárido esmaece o mapa também", () => {
    const states = resolveFneCardStates(
      {
        failed: false,
        retrying: false,
        pending: { ...CURRENT, semiarido: "sim" },
      },
      CURRENT,
    );

    expect(states.mapa).toBe("stale");
  });

  it("depois de uma falha, todos mostram o erro", () => {
    const states = resolveFneCardStates(
      { failed: true, retrying: false, pending: null },
      CURRENT,
    );

    expect(Object.values(states)).toEqual(Object.values(allFneCards("error")));
  });
});

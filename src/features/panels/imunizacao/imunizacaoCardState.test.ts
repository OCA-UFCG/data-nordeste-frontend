import { describe, expect, it } from "vitest";
import { resolveImunizacaoCardStates } from "@/features/panels/imunizacao/imunizacaoCardState";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";

const current: TerritorialFilters = { ano: 2025, area: "nordeste" };

describe("resolveImunizacaoCardStates", () => {
  it("trocar o estado esmaece os cards do recorte e mantém o mapa", () => {
    const states = resolveImunizacaoCardStates(
      { failed: false, retrying: false, pending: { ...current, uf: ["PE"] } },
      current,
    );

    expect(states.map).toBe("ok");
    expect(states.vacinas).not.toBe("ok");
    expect(states.bigNumbers).not.toBe("ok");
  });

  it("trocar o ano esmaece o mapa também", () => {
    const states = resolveImunizacaoCardStates(
      { failed: false, retrying: false, pending: { ...current, ano: 2024 } },
      current,
    );

    expect(states.map).not.toBe("ok");
  });

  it("com a consulta falha, todos os cards mostram o erro", () => {
    const states = resolveImunizacaoCardStates(
      { failed: true, retrying: false, pending: null },
      current,
    );

    expect(Object.values(states)).toEqual(["error", "error", "error", "error"]);
  });
});

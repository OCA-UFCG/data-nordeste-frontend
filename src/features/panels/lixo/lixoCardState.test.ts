import { describe, expect, it } from "vitest";
import { resolveLixoCardStates } from "@/features/panels/lixo/lixoCardState";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";

const current: TerritorialFilters = { ano: 2022, area: "nordeste" };

describe("resolveLixoCardStates", () => {
  it("trocar o ano mantém a série dos censos e esmaece o mapa", () => {
    const states = resolveLixoCardStates(
      { failed: false, retrying: false, pending: { ...current, ano: 2010 } },
      current,
    );

    expect(states.serie).toBe("ok");
    expect(states.map).not.toBe("ok");
    expect(states.destinos).not.toBe("ok");
  });

  it("trocar o estado mantém o mapa e esmaece a série", () => {
    const states = resolveLixoCardStates(
      { failed: false, retrying: false, pending: { ...current, uf: ["PE"] } },
      current,
    );

    expect(states.map).toBe("ok");
    expect(states.serie).not.toBe("ok");
    expect(states.municipios).not.toBe("ok");
  });
});

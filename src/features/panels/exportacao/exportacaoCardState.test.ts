import { describe, expect, it } from "vitest";
import {
  allExportacaoCards,
  resolveExportacaoCardStates,
  withMissingExportacaoCards,
} from "@/features/panels/exportacao/exportacaoCardState";
import type { ExportacaoFilters } from "@/features/panels/exportacao/exportacaoFilters";

const ATUAL: ExportacaoFilters = {
  ano: 2026,
  area: "nordeste",
  mes: 8,
  visao: "geral",
};

const pedir = (pending: ExportacaoFilters) =>
  resolveExportacaoCardStates(
    { failed: false, retrying: false, pending },
    ATUAL,
  );

describe("resolveExportacaoCardStates", () => {
  it("a seção não esmaece a aba Geral", () => {
    const states = pedir({ ...ATUAL, secao: "V" });

    expect(states.geralNumeros).toBe("ok");
    expect(states.geralMundo).toBe("ok");
    expect(states.produtoNumeros).not.toBe("ok");
    expect(states.mercadoMapa).not.toBe("ok");
  });

  it("o ano não esmaece a série anual nem a fatia", () => {
    const states = pedir({ ...ATUAL, ano: 2025 });

    expect(states.geralSerie).toBe("ok");
    expect(states.mercadoFatia).toBe("ok");
    expect(states.geralNumeros).not.toBe("ok");
  });

  it("o município não esmaece o ranking dos estados nem o mapa", () => {
    const states = pedir({ ...ATUAL, mun: ["2304400"] });

    expect(states.geralEstados).toBe("ok");
    expect(states.mercadoMapa).toBe("ok");
    expect(states.mercadoDestinos).not.toBe("ok");
  });

  it("põe todos os cards no mesmo estado", () => {
    expect(new Set(Object.values(allExportacaoCards("loading")))).toEqual(
      new Set(["loading"]),
    );
  });
});

describe("withMissingExportacaoCards", () => {
  const ok = allExportacaoCards("ok");
  const comDados = {
    geral: { serieAnual: [] },
    mercado: { fatias: [] },
  } as unknown as Parameters<typeof withMissingExportacaoCards>[1];

  it("põe em erro só o card cujo dado faltou", () => {
    const states = withMissingExportacaoCards(ok, {
      ...comDados,
      geral: { ...comDados.geral, serieAnual: null },
    });

    expect(states.geralSerie).toBe("error");
    expect(states.mercadoFatia).toBe("ok");
    expect(states.geralNumeros).toBe("ok");
  });

  it("mantém esmaecido o card com filtro a caminho", () => {
    const states = withMissingExportacaoCards(
      { ...ok, mercadoFatia: "stale" },
      { ...comDados, mercado: { ...comDados.mercado, fatias: null } },
    );

    expect(states.mercadoFatia).toBe("stale");
  });
});

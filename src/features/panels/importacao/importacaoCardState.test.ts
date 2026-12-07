import { describe, expect, it } from "vitest";
import {
  allImportacaoCards,
  resolveImportacaoCardStates,
  withMissingImportacaoCards,
} from "@/features/panels/importacao/importacaoCardState";
import type { ImportacaoFilters } from "@/features/panels/importacao/importacaoFilters";
import { emptyImportacaoPanel } from "@/features/panels/importacao/importacaoPanel";

const FILTERS: ImportacaoFilters = {
  ano: 2026,
  area: "nordeste",
  mes: 8,
  visao: "geral",
};

const carregando = (pending: ImportacaoFilters) =>
  resolveImportacaoCardStates(
    { failed: false, retrying: false, pending },
    FILTERS,
  );

describe("resolveImportacaoCardStates", () => {
  it("trocar a seção só esmaece a aba Por produto", () => {
    const states = carregando({ ...FILTERS, secao: "V" });

    expect(states.geralNumeros).toBe("ok");
    expect(states.geralMapa).toBe("ok");
    expect(states.produtoRankings).toBe("stale");
  });

  it("trocar o estado mantém o mapa (vem a área inteira)", () => {
    const states = carregando({ ...FILTERS, uf: ["PE"] });

    expect(states.geralMapa).toBe("ok");
    expect(states.geralRankings).toBe("stale");
  });

  it("trocar o ano mantém a série do mês em cada ano", () => {
    expect(carregando({ ...FILTERS, ano: 2025 }).geralSerie).toBe("ok");
  });
});

describe("withMissingImportacaoCards", () => {
  it("série anual sem dado vira erro", () => {
    const panel = emptyImportacaoPanel(FILTERS, { anos: [2026], meses: {} });
    const states = withMissingImportacaoCards(allImportacaoCards("ok"), {
      geral: { ...panel.geral, serieAnual: null },
    });

    expect(states.geralSerie).toBe("error");
    expect(states.geralNumeros).toBe("ok");
  });
});

import { describe, expect, it } from "vitest";
import type { IPublication } from "@/utils/interfaces";
import { EXPERIMENTAL_PANELS_QUERY } from "@/utils/queries";
import { EXPERIMENTAL_PANELS, pickExperimentalPanels } from "./panels";

const post = (link: string) => ({ title: link, link }) as IPublication;

describe("pickExperimentalPanels", () => {
  it("segue a ordem do catálogo e aponta para a demo", () => {
    const panels = pickExperimentalPanels([
      post("/data-panel/populacaorua"),
      post("/data-panel/demografia_quilombola"),
      post("/data-panel/alfabetizacao_indigena"),
      post("/data-panel/mortalidade"),
      post("/data-panel/estabelecimentos"),
      post("/data-panel/imunizacao"),
      post("/data-panel/saneamento"),
      post("/data-panel/analfabetismo"),
      post("/data-panel/aridez"),
      post("/data-panel/pib"),
      post("/data-panel/populacao"),
      post("/data-panel/idhm"),
      post("/data-panel/cisternas"),
      post("/data-panel/unidades_conservacao"),
      post("/data-panel/inova_cultura"),
      post("/data-panel/caged"),
      post("/data-panel/fundo_financiamento"),
    ]);
    expect(panels.map((panel) => panel.href)).toEqual([
      "/demo/pib",
      "/demo/idhm",
      "/demo/perfil-demografico",
      "/demo/aridez",
      "/demo/analfabetismo",
      "/demo/alfabetizacao-indigena",
      "/demo/estabelecimentos-de-saude",
      "/demo/populacao-em-situacao-de-rua",
      "/demo/populacao-quilombola",
      "/demo/imunizacao",
      "/demo/cisternas",
      "/demo/mortalidade-infantil",
      "/demo/esgotamento-sanitario",
      "/demo/caged",
      "/demo/unidades-de-conservacao",
      "/demo/inova-cultura",
      "/demo/fne",
    ]);
  });
});

describe("EXPERIMENTAL_PANELS_QUERY", () => {
  // Regressão: com `limit: 10` e 11 painéis, o último card sumia de /demo.
  it("pede posts suficientes para todos os painéis do catálogo", () => {
    const limit = Number(/limit: (\d+)/.exec(EXPERIMENTAL_PANELS_QUERY)?.[1]);

    expect(limit).toBeGreaterThanOrEqual(EXPERIMENTAL_PANELS.length);
  });
});

import { describe, expect, it } from "vitest";
import { BALANCA_PANEL_ID } from "@/components/BalancaDashboard/balancaTexts";
import { getRelatedPanelItems } from "@/features/search/relatedPanels";
import type { SearchIndexItem } from "@/features/search/types";
import type { IPreviewCards, IPublication } from "@/utils/interfaces";
import {
  EXPERIMENTAL_PANELS,
  experimentalIndexItems,
  experimentalPosts,
  experimentalPreviewCards,
  experimentalRelatedCandidates,
} from "./panels";

describe("experimentalPosts", () => {
  it("troca os painéis, tira os sem demo e mantém a ordem e os outros tipos", () => {
    const posts = [
      { type: "data-story", link: "https://example.com" },
      { type: "data-panel", link: "/data-panel/idhm" },
      { type: "data-panel", link: "/data-panel/pix" },
      { type: "data-panel", link: null },
      { type: "data-panel", link: "/data-panel/pib" },
    ] as IPublication[];

    expect(experimentalPosts(posts).map(({ link }) => link)).toEqual([
      "https://example.com",
      "/demo/idhm",
      "/demo/pib",
    ]);
  });
});

describe("experimentalIndexItems", () => {
  it("troca só o link do card e guarda o href que a busca usa", () => {
    const item = (type: string, link: string) =>
      ({ type, href: link, explorePost: { link } }) as SearchIndexItem;
    const items = experimentalIndexItems([
      item("data-panel", "/data-panel/pib"),
      item("data-panel", "/data-panel/pix"),
      item("newsletter", "/boletim/x"),
    ]);

    expect(
      items.map(({ href, explorePost }) => [href, explorePost?.link]),
    ).toEqual([
      ["/data-panel/pib", "/demo/pib"],
      ["/boletim/x", "/boletim/x"],
    ]);
  });
});

describe("painel Exportação vs. Importação", () => {
  // Regressão (07/12/2026): o código usava "exportacao_importacao" e o
  // Contentful, "importacao_exportacao"; o card sumia de /demo sem erro.
  it("usa no card o mesmo id da entrada de textos do Contentful", () => {
    const panel = EXPERIMENTAL_PANELS.find(
      ({ href }) => href === "/demo/exportacao-importacao",
    );

    expect(BALANCA_PANEL_ID).toBe("importacao_exportacao");
    expect(panel?.link).toBe(`/data-panel/${BALANCA_PANEL_ID}`);
  });
});

describe("experimentalPreviewCards", () => {
  it("leva o card e os estados à demo e mantém o link de quem não tem", () => {
    const card = (link: string) =>
      ({ jsonFile: { link, states: [{ link }] } }) as unknown as IPreviewCards;
    const links = experimentalPreviewCards([
      card("/data-panel/saneamento?"),
      card("/data-panel/pix"),
    ]).map(({ jsonFile }) => [jsonFile.link, jsonFile.states[0].link]);

    expect(links).toEqual([
      ["/demo/esgotamento-sanitario", "/demo/esgotamento-sanitario"],
      ["/data-panel/pix", "/data-panel/pix"],
    ]);
  });
});

describe("experimentalRelatedCandidates", () => {
  it("nos relacionados da demo, painel vira demo, sem demo sai e a própria demo fica fora", () => {
    const item = (type: string, href: string) =>
      ({
        id: href,
        type,
        href,
        title: href,
        themes: [],
        text: "renda emprego",
      }) as unknown as SearchIndexItem;
    const related = getRelatedPanelItems(
      experimentalRelatedCandidates([
        item("data-panel-detail", "/data-panel/pib"),
        item("data-panel-detail", "/data-panel/caged"),
        item("data-panel-detail", "/data-panel/pix"),
        item("newsletter", "/boletim/x"),
      ]),
      { title: "pib", href: "/demo/pib", descriptionText: "renda emprego" },
    );

    expect(related.map(({ href }) => href).sort()).toEqual([
      "/boletim/x",
      "/demo/caged",
    ]);
  });
});

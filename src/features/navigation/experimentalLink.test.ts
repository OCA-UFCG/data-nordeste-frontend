import { afterEach, describe, expect, it, vi } from "vitest";
import type { ISection } from "@/utils/interfaces";
import { withExperimentalNavigation } from "./experimentalLink";
import { withReportsNavigation } from "./reportLink";

const content = [
  { appears: true, id: "catalog", name: "Catálogo de dados", path: "/catalog" },
  { appears: true, id: "about", name: "Sobre nós", path: "/about" },
] as ISection[];

describe("withExperimentalNavigation", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("põe Experimental depois de Relatório no gamma e no beta", () => {
    vi.stubEnv("NEXT_PUBLIC_APP_ENV", "beta");
    const ids = withExperimentalNavigation(withReportsNavigation(content)).map(
      (item) => item.id,
    );
    expect(ids).toEqual(["catalog", "reports", "experimental", "about"]);
  });

  it("repete os temas de Explorar dados, com os caminhos de /demo", () => {
    vi.stubEnv("NEXT_PUBLIC_APP_ENV", "beta");
    const explore = {
      appears: true,
      id: "explore",
      name: "Explorar dados",
      path: "/explore",
      childrenCollection: {
        items: [
          {
            appears: true,
            id: "ver_todos",
            name: "Ver todos",
            path: "/explore",
          },
          {
            appears: true,
            id: "economia_e_renda",
            name: "Economia e Renda",
            path: "/macrothemes/economia-e-renda",
          },
        ],
      },
    } as ISection;
    const experimental = withExperimentalNavigation([explore, ...content]).find(
      (item) => item.id === "experimental",
    );

    expect(
      experimental?.childrenCollection?.items.map(({ name, path }) => [
        name,
        path,
      ]),
    ).toEqual([
      ["Ver todos", "/demo"],
      ["Economia e Renda", "/demo/temas/economia-e-renda"],
    ]);
  });

  it("não aparece em produção", () => {
    vi.stubEnv("NEXT_PUBLIC_APP_ENV", "prod");
    expect(withExperimentalNavigation(content)).toBe(content);
  });
});

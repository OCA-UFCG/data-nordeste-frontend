import { describe, expect, it } from "vitest";
import type { ISection } from "@/utils/interfaces";
import {
  buildNavigationChildHref,
  getNavigationChildren,
  selectHeaderSections,
} from "./headerMenu";

const section = (id: string, path = `/${id}`): ISection => ({
  id,
  name: id,
  path,
  appears: true,
});

describe("selectHeaderSections", () => {
  it("keeps the header items in the Figma order", () => {
    const content = [
      section("institucional", "/about"),
      section("catalog"),
      section("home", "/"),
      section("explore"),
    ];

    expect(selectHeaderSections(content).map(({ id }) => id)).toEqual([
      "home",
      "explore",
      "catalog",
      "institucional",
    ]);
  });

  it("leaves items that moved into Institucional out of the top bar", () => {
    const content = [
      section("about"),
      section("connections"),
      section("posts"),
      section("home", "/"),
    ];

    expect(selectHeaderSections(content).map(({ id }) => id)).toEqual(["home"]);
  });
});

describe("getNavigationChildren", () => {
  it("drops children of other content types, which arrive empty", () => {
    const institucional: ISection = {
      ...section("institucional", "/about"),
      childrenCollection: {
        items: [
          section("about", "/about?tab=nossa-historia"),
          {} as ISection,
          section("connections"),
        ],
      },
    };

    expect(getNavigationChildren(institucional).map(({ id }) => id)).toEqual([
      "about",
      "connections",
    ]);
  });

  it("returns no children for a plain link", () => {
    expect(getNavigationChildren(section("catalog"))).toEqual([]);
  });
});

describe("buildNavigationChildHref", () => {
  it("uses the Contentful path outside Explorar dados", () => {
    expect(
      buildNavigationChildHref(
        "institucional",
        section("about", "/about?tab=nossa-historia"),
      ),
    ).toBe("/about?tab=nossa-historia");
  });

  it("sends Explorar dados themes to the hyphenated macrotheme page", () => {
    expect(
      buildNavigationChildHref(
        "explore",
        section("seguranca_hidrica", "/explore?category=x"),
      ),
    ).toBe("/macrothemes/seguranca-hidrica");
  });

  it("sends Ver todos to /explore", () => {
    expect(
      buildNavigationChildHref("explore", section("ver_todos", "/explore")),
    ).toBe("/explore");
  });

  it("keeps the /demo paths built for Experimental", () => {
    expect(
      buildNavigationChildHref(
        "experimental",
        section("saude", "/demo/temas/saude"),
      ),
    ).toBe("/demo/temas/saude");
  });
});

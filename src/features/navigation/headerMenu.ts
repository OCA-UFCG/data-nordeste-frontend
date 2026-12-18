import type { ISection } from "@/utils/interfaces";
import { sortContentByDesiredOrder } from "@/utils/functions";

// Top-level header items, in display order. Contentful Header entries with any
// other id stay out of the top bar (they may still appear in the footer).
// "Relatório" and "Experimental" are added in code, after "catalog".
// "Sobre nós" and "Plataformas conectadas" live as children of "institucional".
export const HEADER_NAVIGATION_IDS = [
  "home",
  "explore",
  "catalog",
  "institucional",
];

const HEADER_NAVIGATION_ID_SET = new Set(HEADER_NAVIGATION_IDS);

/**
 * Picks the Contentful sections shown in the header, in the fixed order.
 *
 * @example selectHeaderSections(sections).map(({ id }) => id) // ["home", "explore", "catalog", "institucional"]
 */
export const selectHeaderSections = (content: ISection[]): ISection[] =>
  sortContentByDesiredOrder(
    content.filter((item) => HEADER_NAVIGATION_ID_SET.has(item.id)),
    HEADER_NAVIGATION_IDS,
  );

/**
 * Children of a menu item that are Header entries.
 *
 * WARNING: the Contentful "children" field accepts any content type. An entry
 * of another type (About, PageHeaders, SectionHead…) comes back from the
 * `... on Header` fragment as an empty object, without id or path, so it is
 * dropped here instead of breaking the menu.
 *
 * @example getNavigationChildren(institucional).map(({ id }) => id) // ["about", "connections"]
 */
export const getNavigationChildren = (item: ISection): ISection[] =>
  (item.childrenCollection?.items ?? []).filter((child): child is ISection =>
    Boolean(child?.id && child.path),
  );

/**
 * Link of a dropdown child in the desktop header.
 *
 * "Explorar dados" children point at the macrotheme pages: their Contentful
 * path is the old /explore?category= filter, kept for the mobile menu.
 * DO NOT CHANGE: the underscore→hyphen swap matches the macrotheme URL slug
 * (see src/app/macrothemes/[slug]/page.tsx). Every other dropdown uses the
 * path set in Contentful.
 *
 * @example buildNavigationChildHref("explore", { id: "seguranca_hidrica", ... }) // "/macrothemes/seguranca-hidrica"
 * @example buildNavigationChildHref("institucional", { id: "about", path: "/about", ... }) // "/about"
 */
export const buildNavigationChildHref = (
  parentId: string,
  child: ISection,
): string => {
  if (parentId !== "explore") return child.path;
  if (child.id === "ver_todos") return "/explore";

  return `/macrothemes/${child.id.replace(/_/g, "-")}`;
};

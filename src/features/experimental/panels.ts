import type { SearchIndexItem } from "@/features/search/types";
import type { IPreviewCards, IPublication } from "@/utils/interfaces";

// Cada demo reaproveita a capa do post do painel original no Contentful
// (link "/data-panel/<id>").
export const EXPERIMENTAL_PANELS = [
  { link: "/data-panel/pib", href: "/demo/pib" },
  { link: "/data-panel/idh", href: "/demo/idh" },
  { link: "/data-panel/idhm", href: "/demo/idhm" },
  { link: "/data-panel/populacao", href: "/demo/perfil-demografico" },
  { link: "/data-panel/aridez", href: "/demo/aridez" },
  { link: "/data-panel/analfabetismo", href: "/demo/analfabetismo" },
  {
    link: "/data-panel/alfabetizacao_quilombola",
    href: "/demo/alfabetizacao-quilombola",
  },
  {
    link: "/data-panel/alfabetizacao_indigena",
    href: "/demo/alfabetizacao-indigena",
  },
  {
    link: "/data-panel/estabelecimentos",
    href: "/demo/estabelecimentos-de-saude",
  },
  {
    link: "/data-panel/populacaorua",
    href: "/demo/populacao-em-situacao-de-rua",
  },
  {
    link: "/data-panel/demografia_quilombola",
    href: "/demo/populacao-quilombola",
  },
  { link: "/data-panel/imunizacao", href: "/demo/imunizacao" },
  { link: "/data-panel/cisternas", href: "/demo/cisternas" },
  { link: "/data-panel/lixo", href: "/demo/destino-do-lixo" },
  { link: "/data-panel/mortalidade", href: "/demo/mortalidade-infantil" },
  { link: "/data-panel/saneamento", href: "/demo/esgotamento-sanitario" },
  { link: "/data-panel/exportacao", href: "/demo/exportacao" },
  { link: "/data-panel/caged", href: "/demo/caged" },

  // IMPORTANT: a ordem é "importacao_exportacao", a do post do Contentful
  // (09/11/2026), e não a do título do painel. Com a ordem invertida o card
  // sumia de /demo sem erro: nenhum post tinha esse link.
  {
    link: "/data-panel/importacao_exportacao",
    href: "/demo/exportacao-importacao",
  },

  // IMPORTANT: link provisório, o do protótipo (o post do painel ainda não
  // foi conferido no Contentful); sem post com esse link, o card não aparece.
  { link: "/data-panel/importacao", href: "/demo/importacao" },
  {
    link: "/data-panel/unidades_conservacao",
    href: "/demo/unidades-de-conservacao",
  },
  { link: "/data-panel/inova_cultura", href: "/demo/inova-cultura" },
  { link: "/data-panel/fundo_financiamento", href: "/demo/fne" },

  // IMPORTANT: "niveldeinstrucao" é o link do post no Contentful (conferido em
  // 10/12/2026) e também o título da entrada do painel (conferido em
  // 14/12/2026; ver nivelInstrucaoContent.ts). "nivel_instrucao" não existe:
  // com ele, o card sumia de /demo sem erro, porque nenhum post tinha esse link.
  { link: "/data-panel/niveldeinstrucao", href: "/demo/nivel-de-instrucao" },
];

export const EXPERIMENTAL_PANEL_LINKS = EXPERIMENTAL_PANELS.map(
  ({ link }) => link,
);

export const demoHref = (link?: string | null): string | undefined =>
  EXPERIMENTAL_PANELS.find((panel) => panel.link === link)?.href;

/**
 * Candidatos a "Conteúdos relacionados" numa demo: o painel ganha o `href` da
 * demo, o que não tem demo sai, e os outros tipos ficam iguais. Ex.: os painéis
 * "/data-panel/pix" e "/data-panel/pib" → só o do PIB, com `href` "/demo/pib".
 */
export const experimentalRelatedCandidates = (
  items: SearchIndexItem[],
): SearchIndexItem[] =>
  items.flatMap((item) => {
    if (item.type !== "data-panel-detail") return [item];
    const href = demoHref(item.href);

    return href ? [{ ...item, href }] : [];
  });

/**
 * Posts com os painéis na versão nova: o painel ganha o link da demo, o que não
 * tem demo sai, e os outros tipos ficam iguais. Exemplo: os painéis
 * "/data-panel/pix" e "/data-panel/pib" → só o do PIB, com link "/demo/pib".
 */
export const experimentalPosts = (posts: IPublication[]): IPublication[] =>
  posts.flatMap((post) => {
    if (post.type !== "data-panel") return [post];
    const link = demoHref(post.link);

    return link ? [{ ...post, link }] : [];
  });

/**
 * A mesma troca no índice de busca de "Explorar dados". O `href` do item não
 * muda: a busca o usa para juntar o painel aos textos da página dele.
 */
export const experimentalIndexItems = (
  items: SearchIndexItem[],
): SearchIndexItem[] =>
  items.flatMap((item) => {
    if (item.type !== "data-panel" || !item.explorePost) return [item];
    const link = demoHref(item.explorePost.link);

    return link
      ? [{ ...item, explorePost: { ...item.explorePost, link } }]
      : [];
  });

// Alguns links dos cards têm query vazia ("/data-panel/saneamento?").
const demoLink = (link: string): string =>
  demoHref(link?.split("?")[0]) ?? link;

/**
 * Cards de indicadores apontando para a demo do painel, também nos estados; sem
 * demo, o link original fica. Ex.: "/data-panel/pib" → "/demo/pib".
 */
export const experimentalPreviewCards = (
  cards: IPreviewCards[],
): IPreviewCards[] =>
  cards.map((card) => ({
    ...card,
    jsonFile: card.jsonFile && {
      ...card.jsonFile,
      link: demoLink(card.jsonFile.link),
      states: card.jsonFile.states?.map((state) => ({
        ...state,
        link: demoLink(state.link),
      })),
    },
  }));

// Posts dos painéis originais cujas capas viram os cards de /demo
// (links em src/features/experimental/panels.ts). WARNING: o `limit` precisa
// cobrir todos os painéis de EXPERIMENTAL_PANELS; com 11 painéis, o antigo
// `limit: 10` deixava o último card de fora sem erro.
export const EXPERIMENTAL_PANELS_QUERY = `
  query GetExperimentalPanels($links: [String], $preview: Boolean) {
    postCollection(where: { link_in: $links }, limit: 50, preview: $preview) {
      items {
        sys { id }
        title
        link
        type
        thumb { url }
      }
    }
  }
`;

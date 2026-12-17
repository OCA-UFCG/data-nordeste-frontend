// Contentful id of the pageHeaders entry for /tutoriais (banner, title, subtitle).
export const TUTORIALS_PAGE_ID = "tutoriais";

export const TUTORIALS_PAGE_QUERY = `
  query ($preview: Boolean) {
    pageHeadersCollection(limit: 1, where: { id_in: ["${TUTORIALS_PAGE_ID}"] }, preview: $preview) {
      items {
        title
        subtitle
        richSubtitle {
          json
        }
        banner {
          url
        }
        id
      }
    }
  }
`;

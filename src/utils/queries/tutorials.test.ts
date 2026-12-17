import { describe, expect, it } from "vitest";
import { TUTORIALS_PAGE_QUERY } from "./tutorials";

describe("TUTORIALS_PAGE_QUERY", () => {
  it("requests every page-header field rendered by the tutorials hero", () => {
    expect(TUTORIALS_PAGE_QUERY).toMatch(/id_in: \["tutoriais"\]/);
    expect(TUTORIALS_PAGE_QUERY).toMatch(
      /pageHeadersCollection[\s\S]*richSubtitle\s*{\s*json\s*}/,
    );
    expect(TUTORIALS_PAGE_QUERY).toMatch(
      /pageHeadersCollection[\s\S]*banner\s*{\s*url\s*}/,
    );
  });
});

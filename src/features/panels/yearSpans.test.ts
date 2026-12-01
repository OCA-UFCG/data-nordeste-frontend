import { describe, expect, it } from "vitest";
import { describeYearSpans } from "@/features/panels/yearSpans";

describe("describeYearSpans", () => {
  it("joins a gap with 'e' and a run of years with 'a'", () => {
    expect(describeYearSpans([2010, 2020, 2021, 2022, 2023, 2024, 2025])).toBe(
      "2010 e 2020 a 2025",
    );
  });

  it("describes a run of consecutive years", () => {
    expect(describeYearSpans([2020, 2021])).toBe("2020 a 2021");
  });

  it("shows a single year as itself", () => {
    expect(describeYearSpans([2010])).toBe("2010");
  });

  it("returns an empty text without years", () => {
    expect(describeYearSpans([])).toBe("");
  });
});

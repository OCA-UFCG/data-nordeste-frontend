import { describe, expect, it } from "vitest";
import {
  ANALFABETISMO_CLASSES,
  analfabetismoMapClasses,
  classifyAnalfabetismo,
  formatMediaNacional,
} from "@/features/panels/analfabetismo/analfabetismoClasses";

describe("classifyAnalfabetismo", () => {
  it("compares the rate with multiples of the national average", () => {
    expect(classifyAnalfabetismo(5.6, 7).key).toBe("ate_media");
    expect(classifyAnalfabetismo(9.5, 7).key).toBe("ate_2x");
    expect(classifyAnalfabetismo(19.6, 7).key).toBe("ate_3x");
    expect(classifyAnalfabetismo(22.6, 7).key).toBe("acima_3x");
  });

  it("keeps an exact multiple in the lower class", () => {
    expect(classifyAnalfabetismo(7, 7).key).toBe("ate_media");
    expect(classifyAnalfabetismo(14, 7).key).toBe("ate_2x");
    expect(classifyAnalfabetismo(21, 7).key).toBe("ate_3x");
  });

  it("uses the average of the year, not a fixed 7%", () => {
    expect(classifyAnalfabetismo(24.85, 12.94).key).toBe("ate_2x");
  });

  it("puts any rate in the top class when the average is missing", () => {
    expect(classifyAnalfabetismo(1, 0).key).toBe("acima_3x");
  });
});

describe("ANALFABETISMO_CLASSES", () => {
  it("writes the national average into the first label", () => {
    expect(ANALFABETISMO_CLASSES[0].label("7%")).toBe("≤ Média nacional (7%)");
  });
});

describe("formatMediaNacional", () => {
  it("drops the decimals only when the average is round", () => {
    expect(formatMediaNacional(7)).toBe("7%");
    expect(formatMediaNacional(9.62)).toBe("9,62%");
  });
});

describe("analfabetismoMapClasses", () => {
  it("turns the multiples of the average into rate limits", () => {
    expect(
      analfabetismoMapClasses(7).map(({ lower, upper }) => [lower, upper]),
    ).toEqual([
      [0, 7],
      [7, 14],
      [14, 21],
      [21, 100],
    ]);
  });

  it("writes the average of the year in the first label", () => {
    expect(analfabetismoMapClasses(12.94)[0].label).toBe(
      "≤ Média nacional (12,94%)",
    );
  });
});

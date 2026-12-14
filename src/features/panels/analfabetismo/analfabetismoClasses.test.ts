import { describe, expect, it } from "vitest";
import {
  ANALFABETISMO_CLASSES,
  analfabetismoMapClasses,
  classifyAnalfabetismo,
  formatMediaNacional,
  mediaNacionalNote,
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
  it("labels the classes as the panels feedback asked", () => {
    expect(ANALFABETISMO_CLASSES.map(({ label }) => label)).toEqual([
      "≤ Média Nacional",
      "1 a 2x da Média",
      "2 a 3x da Média",
      "> 3x da Média",
    ]);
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

  it("keeps the average out of the first label", () => {
    expect(analfabetismoMapClasses(12.94)[0].label).toBe("≤ Média Nacional");
  });
});

describe("mediaNacionalNote", () => {
  it("writes the year and the national average", () => {
    expect(mediaNacionalNote(2022, 7)).toBe(
      "No ano de 2022, a taxa de analfabetismo média nacional foi de 7%.",
    );
    expect(mediaNacionalNote(2000, 12.94)).toBe(
      "No ano de 2000, a taxa de analfabetismo média nacional foi de 12,94%.",
    );
  });
});

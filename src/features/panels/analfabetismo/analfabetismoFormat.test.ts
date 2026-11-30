import { describe, expect, it } from "vitest";
import {
  formatPessoasCurto,
  formatPessoasExtenso,
  formatTaxa,
} from "@/features/panels/analfabetismo/analfabetismoFormat";

describe("formatTaxa", () => {
  it("keeps one decimal place", () => {
    expect(formatTaxa(14.2067)).toBe("14,2%");
  });
});

describe("formatPessoasExtenso", () => {
  it.each([
    [6_123_753, "6,1 milhões"],
    [1_200_000, "1,2 milhão"],
    [778_415, "778,4 mil"],
    [778, "778"],
  ])("writes %d as %s", (value, expected) => {
    expect(formatPessoasExtenso(value)).toBe(expected);
  });
});

describe("formatPessoasCurto", () => {
  it("abbreviates millions", () => {
    expect(formatPessoasCurto(6_123_753)).toBe("6,1 mi");
  });
});

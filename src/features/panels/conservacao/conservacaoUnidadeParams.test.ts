import { describe, expect, it } from "vitest";
import {
  parseUcParam,
  withUcParam,
} from "@/features/panels/conservacao/conservacaoUnidadeParams";

describe("parseUcParam", () => {
  it("accepts a numeric code", () => {
    expect(parseUcParam("261928")).toBe("261928");
  });

  it("takes the first value of an array", () => {
    expect(parseUcParam(["261928", "1"])).toBe("261928");
  });

  it.each([undefined, "", "abc", "26 19", "261928;"])("rejects %j", (value) => {
    expect(parseUcParam(value)).toBeNull();
  });
});

describe("withUcParam", () => {
  it("keeps the other parameters", () => {
    expect(withUcParam("visao=unidade", "261928")).toBe(
      "?visao=unidade&uc=261928",
    );
  });

  it("replaces an existing uc", () => {
    expect(withUcParam("uc=1&visao=x", "2")).toBe("?uc=2&visao=x");
  });
});

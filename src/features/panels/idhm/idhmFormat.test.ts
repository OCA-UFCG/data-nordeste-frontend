import { describe, expect, it } from "vitest";
import {
  formatGini,
  formatIdhm,
  formatIdhmTick,
  formatRendaPerCapita,
} from "@/features/panels/idhm/idhmFormat";

describe("idhm format", () => {
  it("writes the index with two digits, as in the prototype", () => {
    expect(formatIdhm(0.772)).toBe("0,77");
    expect(formatIdhm(0.66)).toBe("0,66");
  });

  it("writes the Gini with two digits", () => {
    expect(formatGini(0.68)).toBe("0,68");
  });

  it("writes the income per capita compact, as in the prototype", () => {
    expect(formatRendaPerCapita(1144.26)).toBe("R$ 1,14 mil");
    expect(formatRendaPerCapita(594.62)).toBe("R$ 595");
  });

  it("writes the axis ticks with the digits the step needs", () => {
    expect(formatIdhmTick(0)).toBe("0");
    expect(formatIdhmTick(0.25)).toBe("0,25");
    expect(formatIdhmTick(0.5)).toBe("0,5");
    expect(formatIdhmTick(1)).toBe("1");
  });
});

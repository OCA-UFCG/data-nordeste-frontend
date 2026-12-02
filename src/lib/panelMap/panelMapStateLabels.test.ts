import { describe, expect, it } from "vitest";
import { stateLabelFontSize } from "@/lib/panelMap/panelMapStateLabels";

describe("stateLabelFontSize", () => {
  it("usa 13 px no mapa largo e 9 px no estreito, como no Figma", () => {
    expect(stateLabelFontSize(598)).toBe(13);
    expect(stateLabelFontSize(480)).toBe(13);
    expect(stateLabelFontSize(311)).toBe(9);
  });
});

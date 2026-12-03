import { describe, expect, it } from "vitest";
import {
  isNearScrollEnd,
  nextRowCount,
} from "@/features/panels/progressiveRows";

describe("isNearScrollEnd", () => {
  it("is false while the end is farther than the margin", () => {
    expect(
      isNearScrollEnd(
        { scrollTop: 0, clientHeight: 430, scrollHeight: 1360 },
        600,
      ),
    ).toBe(false);
  });

  it("is true once the end is within the margin", () => {
    expect(
      isNearScrollEnd(
        { scrollTop: 400, clientHeight: 430, scrollHeight: 1360 },
        600,
      ),
    ).toBe(true);
  });

  it("is true when the list does not scroll at all", () => {
    expect(
      isNearScrollEnd(
        { scrollTop: 0, clientHeight: 430, scrollHeight: 300 },
        0,
      ),
    ).toBe(true);
  });
});

describe("nextRowCount", () => {
  it("adds one step", () => {
    expect(nextRowCount(40, 1794, 160)).toBe(200);
  });

  it("stops at the total", () => {
    expect(nextRowCount(1760, 1794, 160)).toBe(1794);
  });
});

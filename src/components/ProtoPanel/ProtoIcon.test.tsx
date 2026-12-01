import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProtoIcon } from "@/components/ProtoPanel/ProtoIcon";

describe("ProtoIcon water", () => {
  it("renders the Figma drop as a filled shape, not an outline", () => {
    const { container } = render(<ProtoIcon name="water" />);

    const drop = container.querySelector('path[fill="currentColor"]');

    expect(drop).not.toBeNull();
    expect(drop?.getAttribute("stroke")).toBe("none");
  });
});

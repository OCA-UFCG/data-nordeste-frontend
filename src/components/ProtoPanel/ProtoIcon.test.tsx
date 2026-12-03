import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProtoIcon } from "@/components/ProtoPanel/ProtoIcon";

describe("ProtoIcon water", () => {
  it("renders the prototype drop as a stroked outline, not a filled shape", () => {
    const { container } = render(<ProtoIcon name="water" />);

    const drop = container.querySelector(
      'path[d="M12 3s6.5 7 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 10 12 3 12 3z"]',
    );

    expect(drop).not.toBeNull();
    expect(drop?.getAttribute("fill")).toBeNull();
    expect(drop?.getAttribute("stroke")).toBeNull();
    expect(container.querySelector('path[fill="currentColor"]')).toBeNull();
  });
});

describe("ProtoIcon Inova Cultura", () => {
  it.each([
    "cultura",
    "coinsCircle",
    "handshake",
    "filePlus",
    "badgeCheck",
    "star",
  ] as const)("renders the %s icon with the stroke convention", (name) => {
    const { container } = render(<ProtoIcon name={name} />);

    const svg = container.querySelector("svg");

    expect(container.querySelectorAll("path, circle").length).toBeGreaterThan(
      0,
    );
    expect(svg?.getAttribute("fill")).toBe("none");
    expect(svg?.getAttribute("stroke")).toBe("currentColor");
  });
});

describe("ProtoIcon cisternas", () => {
  it.each(["cihouse", "ciglass", "citractor", "cischool"] as const)(
    "renders the %s icon with the stroke convention",
    (name) => {
      const { container } = render(<ProtoIcon name={name} />);

      const svg = container.querySelector("svg");

      expect(container.querySelectorAll("path, circle").length).toBeGreaterThan(
        0,
      );
      expect(svg?.getAttribute("viewBox")).toBe("0 0 24 24");
      expect(svg?.getAttribute("fill")).toBe("none");
      expect(svg?.getAttribute("stroke")).toBe("currentColor");
    },
  );
});

describe("ProtoIcon ecoLeaf", () => {
  it("desenha a folha dos painéis de meio ambiente em traço", () => {
    const { container } = render(<ProtoIcon name="ecoLeaf" />);
    const svg = container.querySelector("svg");

    expect(
      container.querySelector(
        'path[d="M20 4C9 4 4 9 4 15a5 5 0 0 0 5 5c6 0 11-5 11-16zM4 20c3-6 7-9 11-11"]',
      ),
    ).not.toBeNull();
    expect(svg?.getAttribute("fill")).toBe("none");
  });
});

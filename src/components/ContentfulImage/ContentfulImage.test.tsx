import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ContentfulImage } from "@/components/ContentfulImage/ContentfulImage";

// The global setup mocks `next/image` as a bare <img>; this file needs the real
// one to check the `srcset` the browser receives.
vi.unmock("next/image");

const CAPA = "/contentful-assets/space/asset/hash/capa.png";

describe("ContentfulImage", () => {
  it("serves Contentful-resized WebP files in the srcset, not the original", () => {
    render(<ContentfulImage src={CAPA} alt="capa" width={300} height={300} />);
    const img = screen.getByAltText("capa");

    expect(img.getAttribute("srcset")).toBe(
      `${CAPA}?w=384&fm=webp&q=80 1x, ${CAPA}?w=640&fm=webp&q=80 2x`,
    );
    expect(img.getAttribute("src")).toBe(`${CAPA}?w=640&fm=webp&q=80`);
  });

  it("follows sizes when the image can render wider than width", () => {
    render(
      <ContentfulImage
        src={CAPA}
        alt="capa"
        width={300}
        height={300}
        sizes="(max-width: 640px) 100vw, 370px"
      />,
    );
    const srcset = screen.getByAltText("capa").getAttribute("srcset") ?? "";

    expect(srcset).toContain(`${CAPA}?w=1080&fm=webp&q=80 1080w`);
  });

  it("serves SVG from the proxy untouched, outside the Next optimizer", () => {
    const icone = "/contentful-assets/space/asset/hash/icone.svg";
    render(<ContentfulImage src={icone} alt="icone" width={20} height={20} />);
    const img = screen.getByAltText("icone");

    expect(img.getAttribute("src")).toBe(icone);
    expect(img.getAttribute("srcset")).toBeNull();
  });
});

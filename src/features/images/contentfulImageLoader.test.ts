import { describe, expect, it } from "vitest";
import {
  contentfulImageLoader,
  isContentfulProxyAsset,
  isResizableContentfulAsset,
} from "@/features/images/contentfulImageLoader";

const CAPA = "/contentful-assets/space/asset/hash/Capas_dos_paineis__8_.png";

describe("isContentfulProxyAsset", () => {
  it("accepts only assets served by the Contentful cache proxy", () => {
    expect(isContentfulProxyAsset(CAPA)).toBe(true);
    expect(isContentfulProxyAsset("https://drive.google.com/image")).toBe(
      false,
    );
    expect(isContentfulProxyAsset({ src: CAPA })).toBe(false);
  });
});

describe("isResizableContentfulAsset", () => {
  it("accepts PNG, JPEG and WebP, with or without query string", () => {
    expect(isResizableContentfulAsset(CAPA)).toBe(true);
    expect(
      isResizableContentfulAsset("/contentful-assets/s/a/h/foto.JPG?w=1200"),
    ).toBe(true);
    expect(isResizableContentfulAsset("/contentful-assets/s/a/h/f.webp")).toBe(
      true,
    );
  });

  it("keeps SVG and GIF as they are, and ignores other hosts", () => {
    expect(isResizableContentfulAsset("/contentful-assets/s/a/h/i.svg")).toBe(
      false,
    );
    expect(isResizableContentfulAsset("/contentful-assets/s/a/h/a.gif")).toBe(
      false,
    );
    expect(isResizableContentfulAsset("https://example.com/capa.png")).toBe(
      false,
    );
  });
});

describe("contentfulImageLoader", () => {
  it("asks Contentful for the srcset width in WebP", () => {
    expect(contentfulImageLoader({ src: CAPA, width: 640 })).toBe(
      `${CAPA}?w=640&fm=webp&q=80`,
    );
  });

  it("uses the quality the component asked for", () => {
    expect(contentfulImageLoader({ src: CAPA, width: 384, quality: 90 })).toBe(
      `${CAPA}?w=384&fm=webp&q=90`,
    );
  });

  it("replaces resize params already in the asset URL", () => {
    expect(
      contentfulImageLoader({
        src: `${CAPA}?w=1200&fm=png&fit=fill`,
        width: 828,
      }),
    ).toBe(`${CAPA}?w=828&fm=webp&fit=fill&q=80`);
  });
});

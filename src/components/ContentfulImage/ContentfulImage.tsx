"use client";

import Image, { type ImageProps } from "next/image";
import type { ReactElement } from "react";
import {
  contentfulImageLoader,
  isContentfulProxyAsset,
  isResizableContentfulAsset,
} from "@/features/images/contentfulImageLoader";

/**
 * Renders Contentful cache-proxy assets without routing them through `/_next/image`.
 * PNG/JPEG/WebP go through `contentfulImageLoader`, so the browser picks a
 * Contentful-resized file from the `srcset`; SVG/GIF are served untouched.
 *
 * INTENTIONAL: `"use client"` because `loader` is a function, and functions
 * cannot be passed from a Server Component into `next/image`.
 *
 * WARNING: without `sizes`, the `srcset` follows `width` (1x/2x). When the
 * image can render wider than `width` (full-width banners, cards at 100% on
 * mobile), pass `sizes`, or the browser upscales it and it looks blurry.
 *
 * @example <ContentfulImage src="/contentful-assets/space/image.png" alt="" width={300} height={300} sizes="(max-width: 640px) 100vw, 370px" />
 */
export function ContentfulImage({
  alt,
  src,
  unoptimized,
  ...props
}: ImageProps): ReactElement {
  if (isResizableContentfulAsset(src) && !unoptimized) {
    return (
      <Image {...props} alt={alt} src={src} loader={contentfulImageLoader} />
    );
  }

  return (
    <Image
      {...props}
      alt={alt}
      src={src}
      unoptimized={unoptimized || isContentfulProxyAsset(src)}
    />
  );
}

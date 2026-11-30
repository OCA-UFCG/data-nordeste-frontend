import type { ImageLoaderProps } from "next/image";

const CONTENTFUL_ASSET_PROXY_PATH = "/contentful-assets/";

// Formatos que a Images API do Contentful redimensiona sem perder nada. SVG é
// vetor (não precisa) e GIF pode ser animado (o `fm=webp` congelaria no
// primeiro quadro): esses seguem servidos como estão.
const RESIZABLE_EXTENSION = /\.(png|jpe?g|webp)$/i;

const DEFAULT_QUALITY = 80;

// Só para ler e montar a URL relativa do proxy; nunca sai na resposta.
const URL_BASE = "http://contentful-assets.local";

/**
 * Diz se o asset passa pelo proxy de cache do Contentful (`/contentful-assets/`,
 * Nginx no gamma/prod e rewrite do Next no dev).
 *
 * Avoids Next's internal optimizer for assets served by the Nginx cache proxy:
 * esses nunca vão para `/_next/image`.
 *
 * @example isContentfulProxyAsset("/contentful-assets/space/id/hash/capa.png") // true
 */
export function isContentfulProxyAsset(src: unknown): src is string {
  return typeof src === "string" && src.startsWith(CONTENTFUL_ASSET_PROXY_PATH);
}

/**
 * Diz se o asset do proxy pode ser pedido já redimensionado ao Contentful.
 *
 * @example isResizableContentfulAsset("/contentful-assets/s/i/h/capa.png?w=1200") // true
 */
export function isResizableContentfulAsset(src: unknown): src is string {
  if (!isContentfulProxyAsset(src)) return false;

  return RESIZABLE_EXTENSION.test(new URL(src, URL_BASE).pathname);
}

/**
 * Loader do `next/image` para assets do proxy: pede ao Contentful a imagem na
 * largura que o navegador escolheu no `srcset`, em WebP.
 *
 * WHY: as capas sobem com 1440–2880 px e aparecem com ~300 px. Encolhida pelo
 * navegador, o texto desenhado na capa (faixa do macrotema e título) fica
 * serrilhado, pior com zoom out, além de cada capa pesar até 3,6 MB.
 * Parâmetros que já vierem na URL (`w`, `fm`, `q`) são substituídos.
 *
 * @example contentfulImageLoader({ src: "/contentful-assets/s/i/h/capa.png", width: 640 })
 * // "/contentful-assets/s/i/h/capa.png?w=640&fm=webp&q=80"
 */
export function contentfulImageLoader({
  src,
  width,
  quality,
}: ImageLoaderProps): string {
  const url = new URL(src, URL_BASE);
  url.searchParams.set("w", String(width));
  url.searchParams.set("fm", "webp");
  url.searchParams.set("q", String(quality ?? DEFAULT_QUALITY));

  return `${url.pathname}${url.search}`;
}

/**
 * `sizes` das capas dos cards de post e de busca: 100% da tela no celular
 * (uma coluna) e no máximo ~366 px nos grids de 2 a 4 colunas (medido em
 * 390–1920 px de largura, 30/11/2026).
 *
 * @example <ContentfulImage sizes={POST_CARD_THUMB_SIZES} ... />
 */
export const POST_CARD_THUMB_SIZES = "(max-width: 640px) 100vw, 370px";

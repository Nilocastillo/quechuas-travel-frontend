import { getImage } from 'astro:assets';
import { site } from '../config/site';

/** Emit the preview with the static site, not on the build-only CMS host. */
export async function socialImage(src: string) {
  if (src === site.defaultOgImage) return src;
  const image = await getImage({ src, width: 1200, height: 630, fit: 'cover', format: 'jpg' });
  return new URL(image.src, site.url).href;
}

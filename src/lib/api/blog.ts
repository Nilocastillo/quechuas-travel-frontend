/**
 * Blog from Strapi: posts (collection "Blog", each at /{slug}/) and the listing page (single type
 * "Página de blog", at its own /{slug}/, /blogs/ by default). The aside of both lists the destinations (tour categories with a page).
 */
import { blocksToText, cleanBlocks, cleanText } from './blocks';
import { blogIndexPath, postPath } from './routes';
import { strapiCollection, strapiFetchOptional } from './strapi';
import { toFaq, toImage, type RawFaq, type RawMedia, type RawSeo } from './strapi-mappers';
import type { Blocks, Faq, StrapiImage } from './types';

export interface BlogPost {
  slug: string;
  href: string;
  title: string;
  image: StrapiImage;
  content: Blocks;
  /** Plain-text start of the content, for cards and the meta description fallback. */
  excerpt: string;
  publishedAt: Date;
  updatedAt: Date;
  faqs: { title: string | null; intro: Blocks | null; items: Faq[] };
  seo: { title?: string; description?: string; image?: string };
}

export interface BlogPage {
  /** URL slug of the listing, edited in Strapi like a destination's ("blogs" until it is saved). */
  slug: string;
  href: string;
  title: string;
  subtitle: string | null;
  description: Blocks | null;
  image: StrapiImage | null;
  posts: { title: string | null; intro: Blocks | null };
  seo: { title?: string; description?: string; image?: string };
}

interface RawPost {
  title: string;
  slug: string;
  featuredImage: RawMedia | null;
  content: Blocks | null;
  publishedAt: string;
  updatedAt: string;
  faqSection: { title: string | null; description: Blocks | null; items: RawFaq[] | null } | null;
  seo: RawSeo | null;
}

interface RawBlogPage {
  slug: string | null;
  hero: { title: string; subtitle: string | null; content: Blocks | null; image: RawMedia | null } | null;
  postsSection: { title: string | null; description: Blocks | null } | null;
  seo: RawSeo | null;
}

const EXCERPT_LENGTH = 160;

/** Cuts at a word boundary so cards and meta descriptions never end mid-word. */
export function excerpt(text: string, max = EXCERPT_LENGTH): string {
  const flat = text.replace(/\s+/g, ' ').trim();
  if (flat.length <= max) return flat;
  return `${flat.slice(0, flat.lastIndexOf(' ', max - 1)).replace(/[\s,.;:]+$/, '')}…`;
}

function toPost(p: RawPost): BlogPost {
  const content = cleanBlocks(p.content);
  const image = p.featuredImage
    ? { ...toImage(p.featuredImage), alt: p.featuredImage.alternativeText || p.title }
    : { src: '', alt: p.title, width: 0, height: 0 };
  return {
    slug: p.slug,
    href: postPath(p.slug),
    title: p.title,
    image,
    content,
    excerpt: excerpt(blocksToText(content)),
    publishedAt: new Date(p.publishedAt),
    updatedAt: new Date(p.updatedAt),
    faqs: {
      title: cleanText(p.faqSection?.title) ?? null,
      intro: cleanBlocks(p.faqSection?.description),
      items: (p.faqSection?.items ?? []).map(toFaq(`${p.slug}-faq`)).filter((item) => item.answer.trim()),
    },
    seo: {
      title: cleanText(p.seo?.metaTitle),
      description: cleanText(p.seo?.metaDescription),
      image: p.seo?.shareImage ? toImage(p.seo.shareImage).src : undefined,
    },
  };
}

const list = strapiCollection<RawPost>('/posts', ['publishedAt:desc', 'title:asc']);

/** Every published post, newest first. */
export async function getBlogPosts(): Promise<BlogPost[]> {
  return (await list()).map(toPost);
}

/** Listing slug until "Página de blog" is saved in Strapi (the old WordPress listing URL). */
const DEFAULT_BLOG_SLUG = 'blogs';

/** The blog listing content; sensible defaults until "Página de blog" is saved in Strapi. */
export async function getBlogPage(): Promise<BlogPage> {
  const data = await strapiFetchOptional<RawBlogPage>('/blog-page');
  const image = data?.hero?.image;
  const slug = cleanText(data?.slug) ?? DEFAULT_BLOG_SLUG;
  return {
    slug,
    href: blogIndexPath(slug),
    title: cleanText(data?.hero?.title) ?? 'Blog',
    subtitle: cleanText(data?.hero?.subtitle) ?? null,
    description: cleanBlocks(data?.hero?.content),
    image: image ? { ...toImage(image), alt: image.alternativeText ?? '' } : null,
    posts: { title: cleanText(data?.postsSection?.title) ?? null, intro: cleanBlocks(data?.postsSection?.description) },
    seo: {
      title: cleanText(data?.seo?.metaTitle),
      description: cleanText(data?.seo?.metaDescription),
      image: data?.seo?.shareImage ? toImage(data.seo.shareImage).src : undefined,
    },
  };
}

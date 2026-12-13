/**
 * Destination listing pages (URL = Strapi slug, e.g. /tours-en-cusco/) from Strapi: page content and the
 * destination's tours. Reviews are the same as the home (getLatestReviews).
 */
import { cleanBlocks, cleanText } from './blocks';
import { strapiCollection, strapiMediaUrl } from './strapi';
import { getTours } from './tours';
import { toFaq, type RawFaq, type RawMedia, type RawSeo } from './strapi-mappers';
import type { Blocks, Faq, TourSummary } from './types';

export interface DestinationPlace {
  name: string;
  image?: { src: string; alt: string };
}

/** Title + rich intro of a page section edited in Strapi. */
export interface DestinationSection {
  title: string | null;
  intro: Blocks | null;
}

export interface DestinationPage {
  order: number;
  slug: string;
  name: string;
  /** Hero title ("Tours en Cusco"); falls back to "Tours en {name}". */
  title: string;
  /** Hero subtitle. */
  tagline: string;
  /** Hero content (rich text). */
  description: Blocks | null;
  heroImage: { src: string; alt: string };
  shareImage?: string;
  tours: DestinationSection;
  /** "Viaja con nuestros tours" band (title + rich text); the button is fixed in the front. */
  cta: DestinationSection;
  /** "Somos una de las mejores agencias" band (title + rich text); the button is fixed in the front. */
  agency: DestinationSection;
  visit: DestinationSection & { places: DestinationPlace[] };
  faqs: DestinationSection & { items: Faq[] };
  seo: { title?: string; description?: string };
}

interface RawPlace {
  name: string;
  image: RawMedia | null;
}

interface RawSection {
  title: string;
  description: Blocks | null;
}

/** Destination as Strapi returns it: identity fields plus one component per page section. */
interface RawDestinationPage {
  order: number | null;
  slug: string;
  name: string;
  hero: { title: string; subtitle: string | null; content: Blocks | null; image: RawMedia | null } | null;
  toursSection: RawSection | null;
  ctaSection: RawSection | null;
  agencySection: RawSection | null;
  placesSection: (RawSection & { places: RawPlace[] | null }) | null;
  faqSection: (RawSection & { items: RawFaq[] | null }) | null;
  seo: RawSeo | null;
}

const media = (m: RawMedia | null | undefined, fallbackAlt: string) =>
  m ? { src: strapiMediaUrl(m.url), alt: m.alternativeText ?? fallbackAlt } : undefined;

function toPage(d: RawDestinationPage): DestinationPage {
  const hero = media(d.hero?.image, d.name) ?? { src: '', alt: d.name };
  return {
    order: d.order ?? 0,
    slug: d.slug,
    name: d.name,
    title: d.hero?.title || `Tours en ${d.name}`,
    tagline: cleanText(d.hero?.subtitle) ?? '',
    description: cleanBlocks(d.hero?.content),
    heroImage: hero,
    shareImage: media(d.seo?.shareImage, d.name)?.src ?? hero.src,
    tours: { title: cleanText(d.toursSection?.title) ?? null, intro: cleanBlocks(d.toursSection?.description) },
    cta: { title: cleanText(d.ctaSection?.title) ?? null, intro: cleanBlocks(d.ctaSection?.description) },
    agency: { title: cleanText(d.agencySection?.title) ?? null, intro: cleanBlocks(d.agencySection?.description) },
    visit: {
      title: cleanText(d.placesSection?.title) ?? null,
      intro: cleanBlocks(d.placesSection?.description),
      places: (d.placesSection?.places ?? []).map((p) => {
        const image = media(p.image, p.name);
        return {
          name: p.name,
          image,
        };
      }),
    },
    faqs: {
      title: cleanText(d.faqSection?.title) ?? null,
      intro: cleanBlocks(d.faqSection?.description),
      items: (d.faqSection?.items ?? []).map(toFaq(`${d.slug}-faq`)),
    },
    seo: { title: d.seo?.metaTitle ?? undefined, description: d.seo?.metaDescription ?? undefined },
  };
}

const list = strapiCollection<RawDestinationPage>('/destinations', ['order:asc', 'name:asc', 'slug:asc']);

/** Every published destination with its page content (for getStaticPaths). */
export async function getDestinationPages(): Promise<DestinationPage[]> {
  return (await list()).map(toPage);
}

export function getDestinationTours(slug: string): Promise<TourSummary[]> {
  return getTours({ destination: slug });
}

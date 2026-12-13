import { strapiFetch, strapiMediaUrl } from './strapi';
import { getDestinations } from './destinations';
import { getReviews } from './reviews';
import { getTours } from './tours';
import { toFaq, toImage, type RawFaq, type RawMedia, type RawSeo } from './strapi-mappers';
import type { Blocks, Faq, Review, StrapiImage, TourSummary } from './types';

/** The home testimonials carousel shows the latest published reviews, up to this many. */
export const MAX_TESTIMONIALS = 10;

export interface HomeHero {
  title: string;
  subtitle: string | null;
  content: Blocks | null;
  image: StrapiImage;
}

/** Home tour carousel: a title and the category whose tours it shows (categories have no page). */
export interface TourShowcase {
  title: string;
  category: { name: string } | null;
}

/** Title and rich-text description of a home section (Strapi shared.section-intro). */
export interface SectionIntro {
  title: string;
  description: Blocks | null;
}

export interface HomeSeo {
  title: string;
  description: string;
  image?: string;
}

export interface Home {
  hero: HomeHero;
  destinationsSection: SectionIntro;
  trustSection: SectionIntro;
  faqs: Faq[];
  seo: HomeSeo;
  tourShowcases: TourShowcase[];
}

let cache: Promise<Home> | undefined;

/** Home single type from Strapi (fetched once per build). */
export function getHome(): Promise<Home> {
  // Cached for the build; in dev every request reads Strapi so edits show without a restart.
  if (cache && !import.meta.env.DEV) return cache;
  cache = strapiFetch<{
    hero: Omit<HomeHero, 'image'> & { image: RawMedia };
    destinationsSection: SectionIntro | null;
    trustSection: SectionIntro | null;
    faqs: RawFaq[] | null;
    seo: RawSeo | null;
    tourShowcases: TourShowcase[] | null;
  }>('/home').then((data) => ({
    hero: { ...data.hero, image: toImage(data.hero.image) },
    destinationsSection: data.destinationsSection ?? { title: 'Destinos', description: null },
    trustSection: data.trustSection ?? { title: 'Licencias y acreditaciones', description: null },
    faqs: (data.faqs ?? []).map(toFaq('home-faq')),
    seo: {
      title: data.seo?.metaTitle?.trim() || data.hero.title,
      description: data.seo?.metaDescription?.trim() || data.hero.subtitle || '',
      image: strapiMediaUrl(data.seo?.shareImage?.url ?? data.hero.image.url),
    },
    tourShowcases: data.tourShowcases ?? [],
  }));
  return cache;
}

/** Latest published reviews first (Strapi publishedAt), up to MAX_TESTIMONIALS. */
export async function getLatestReviews(): Promise<Review[]> {
  return getReviews({ limit: MAX_TESTIMONIALS });
}

/** Destination tile of the home bento, with its number of published tours. */
export interface HomeDestination {
  slug: string;
  name: string;
  tagline: string;
  cover: { src: string };
  tourCount: number;
}

export async function getHomeDestinations(): Promise<HomeDestination[]> {
  return (await getDestinations())
    .filter((d) => d.heroImage.src)
    .map(({ slug, name, tagline, heroImage, tourCount }) => ({ slug, name, tagline, cover: heroImage, tourCount }));
}

/** Tours shown by a home carousel. Empty when the carousel has no category. */
export async function getShowcaseTours(showcase: TourShowcase): Promise<TourSummary[]> {
  return showcase.category ? getTours({ category: showcase.category.name }) : [];
}

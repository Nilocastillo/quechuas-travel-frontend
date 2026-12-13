/** Raw Strapi payload shapes and their mappers to the front's types. Shared by every Strapi reader. */
import { blocksToText, cleanBlocks, cleanText } from './blocks';
import { tourPath } from './routes';
import { strapiMediaUrl } from './strapi';
import type { Blocks, Faq, Review, StrapiImage, Tour, TourSummary } from './types';

export interface RawRef {
  name: string;
  slug: string;
}

export interface RawMedia {
  url: string;
  alternativeText: string | null;
  width: number | null;
  height: number | null;
  formats: Record<string, { url: string; width: number; height: number }>;
}

export interface RawTour {
  title: string;
  slug: string;
  tagline: string | null;
  priceFrom: number | string | null;
  durationDays: number;
  durationNights: number | null;
  groupSize: string | null;
  destinations: RawRef[] | null;
  categories: { name: string }[] | null;
  images: RawMedia[] | null;
}

export interface RawTourDetail extends RawTour {
  summary: Blocks;
  accommodation: string | null;
  startsAt: string | null;
  endsAt: string | null;
  transport: string | null;
  introSection: {
    title: string;
    description: Blocks | null;
    placesTitle: string | null;
    places: { name: string; image: RawMedia | null }[] | null;
  } | null;
  overview: Blocks | null;
  itineraryIntro: Blocks | null;
  itinerary:
    | {
        day: number;
        title: string;
        description: Blocks | null;
      }[]
    | null;
  includes: Blocks | null;
  excludes: Blocks | null;
  recommendations: Blocks | null;
  faqs: RawFaq[] | null;
  seo: RawSeo | null;
}

export interface RawReview {
  author: string;
  country: string | null;
  rating: number;
  title: string | null;
  text: string;
  date: string;
  source: string;
  verified: boolean;
  placeholder: boolean;
  tour: { slug: string } | null;
}

export interface RawFaq {
  question: string;
  answer: Blocks | null;
}

export interface RawSeo {
  metaTitle: string | null;
  metaDescription: string | null;
  shareImage: RawMedia | null;
}

export function toImage(media: RawMedia): StrapiImage {
  const width = media.width ?? 0;
  return {
    src: strapiMediaUrl(media.url),
    alt: media.alternativeText ?? '',
    width,
    height: media.height ?? 0,
  };
}

export function toTourSummary(tour: RawTour): TourSummary {
  const cover = tour.images?.[0];
  return {
    slug: tour.slug,
    title: tour.title,
    tagline: cleanText(tour.tagline) ?? null,
    // Draft or deleted destinations come back without a slug: they cannot be linked.
    destinations: (tour.destinations ?? []).filter((d) => d.slug).map(({ slug, name }) => ({ slug, name })),
    priceFrom: tour.priceFrom == null ? null : Number(tour.priceFrom),
    durationDays: tour.durationDays,
    durationNights: tour.durationNights ?? 0,
    groupSize: cleanText(tour.groupSize),
    cover: { src: cover ? strapiMediaUrl(cover.url) : '', alt: cover?.alternativeText || tour.title },
    href: tourPath(tour.slug),
  };
}

export const toReview = (r: RawReview): Review => ({
  id: `${r.author}-${r.date}`,
  author: r.author,
  country: r.country ?? undefined,
  rating: r.rating,
  title: r.title ?? undefined,
  text: r.text,
  date: new Date(`${r.date}T00:00:00`),
  source: r.source,
  verified: r.verified,
  placeholder: r.placeholder,
  tourSlug: r.tour?.slug,
});

/** `idPrefix` keeps FAQ ids unique per page (home-faq-1, cusco-faq-1…). */
export const toFaq =
  (idPrefix: string) =>
  (f: RawFaq, index: number): Faq => ({
    id: `${idPrefix}-${index + 1}`,
    question: f.question,
    answer: blocksToText(f.answer),
    answerBlocks: cleanBlocks(f.answer),
  });

const lines = (blocks: Blocks | null) =>
  blocksToText(blocks)
    .split('\n')
    .filter((line) => line.trim());

export function toTour(tour: RawTourDetail): Tour {
  return {
    ...toTourSummary(tour),
    summary: blocksToText(tour.summary),
    summaryBlocks: cleanBlocks(tour.summary),
    accommodation: cleanText(tour.accommodation),
    startsAt: cleanText(tour.startsAt),
    endsAt: cleanText(tour.endsAt),
    transport: cleanText(tour.transport),
    images: (tour.images ?? []).map((media) => ({ ...toImage(media), alt: media.alternativeText || tour.title })),
    intro: cleanText(tour.introSection?.title)
      ? {
          title: cleanText(tour.introSection!.title)!,
          description: cleanBlocks(tour.introSection!.description),
          placesTitle: cleanText(tour.introSection!.placesTitle),
          places: (tour.introSection!.places ?? []).map((place) => ({
            name: place.name,
            image: place.image
              ? { ...toImage(place.image), alt: place.image.alternativeText || place.name }
              : undefined,
          })),
        }
      : undefined,
    overviewBlocks: cleanBlocks(tour.overview),
    itinerary: (tour.itinerary ?? []).map((day) => ({
      day: day.day,
      title: day.title,
      description: blocksToText(day.description) || undefined,
      descriptionBlocks: cleanBlocks(day.description),
    })),
    itineraryIntroBlocks: cleanBlocks(tour.itineraryIntro),
    includes: lines(tour.includes),
    excludes: lines(tour.excludes),
    recommendations: lines(tour.recommendations),
    includesBlocks: cleanBlocks(tour.includes),
    excludesBlocks: cleanBlocks(tour.excludes),
    recommendationBlocks: cleanBlocks(tour.recommendations),
    faqs: (tour.faqs ?? []).map(toFaq(`${tour.slug}-faq`)).filter((item) => item.answer.trim()),
    seo: {
      title: tour.seo?.metaTitle?.trim(),
      description: tour.seo?.metaDescription?.trim(),
      image: tour.seo?.shareImage ? strapiMediaUrl(tour.seo.shareImage.url) : undefined,
    },
  };
}

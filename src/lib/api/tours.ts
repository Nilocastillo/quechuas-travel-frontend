import { strapiCollection, strapiFetch } from './strapi';
import { toTour, toTourSummary, type RawTour, type RawTourDetail } from './strapi-mappers';
import type { Tour, TourSummary } from './types';

const list = strapiCollection<RawTour>('/tours', ['durationDays:asc', 'priceFrom:asc', 'title:asc', 'slug:asc']);

export interface TourQuery {
  /** Destination slug ("tours-en-cusco"). */
  destination?: string;
  category?: string;
  limit?: number;
}

export async function getTours(query: TourQuery = {}): Promise<TourSummary[]> {
  const tours = (await list())
    .filter((tour) => !query.destination || tour.destinations?.some((d) => d.slug === query.destination))
    .filter((tour) => !query.category || tour.categories?.some((category) => category.name === query.category))
    .map(toTourSummary);
  return query.limit == null ? tours : tours.slice(0, query.limit);
}

async function detail(slug: string): Promise<Tour> {
  return toTour(await strapiFetch<RawTourDetail>(`/tours/slug/${encodeURIComponent(slug)}`));
}

/** Fetch full pages in bounded batches; list ordering is preserved across requests. */
export async function getAllToursFull(): Promise<Tour[]> {
  const summaries = await getTours();
  const tours: Tour[] = [];
  const batchSize = 6;
  for (let i = 0; i < summaries.length; i += batchSize) {
    const batch = summaries.slice(i, i + batchSize);
    tours.push(...(await Promise.all(batch.map((tour) => detail(tour.slug)))));
  }
  return tours;
}

export async function getTourBySlug(slug: string): Promise<Tour | undefined> {
  return (await getTours()).some((tour) => tour.slug === slug) ? detail(slug) : undefined;
}

/** Tours sharing at least one destination, excluding the current one, closest duration first. */
export async function getRelatedTours(tour: TourSummary, limit = 3): Promise<TourSummary[]> {
  const slugs = new Set(tour.destinations.map((d) => d.slug));
  return (await getTours())
    .filter((t) => t.slug !== tour.slug && t.destinations.some((d) => slugs.has(d.slug)))
    .sort((a, b) => Math.abs(a.durationDays - tour.durationDays) - Math.abs(b.durationDays - tour.durationDays))
    .slice(0, limit);
}

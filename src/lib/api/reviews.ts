import { strapiCollection } from './strapi';
import { toReview, type RawReview } from './strapi-mappers';
import type { Review } from './types';

const list = strapiCollection<RawReview>('/reviews', ['publishedAt:desc', 'id:desc']);

/**
 * Filter sample records before taking a limit or calculating any ratings.
 * `astro dev` keeps them so the review UI can be previewed; builds never publish them.
 */
const showPlaceholders = import.meta.env.DEV;

export async function getReviews(opts: { tourSlug?: string; limit?: number } = {}): Promise<Review[]> {
  const reviews = (await list())
    .filter((r) => (showPlaceholders || !r.placeholder) && (!opts.tourSlug || r.tour?.slug === opts.tourSlug))
    .map(toReview);
  return opts.limit == null ? reviews : reviews.slice(0, opts.limit);
}

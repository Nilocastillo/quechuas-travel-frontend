import { blocksToText } from './blocks';
import { getDestinationPages } from './destination-page';
import { getTours } from './tours';
import type { Destination } from './types';

export async function getDestinations(): Promise<Destination[]> {
  const [pages, tours] = await Promise.all([getDestinationPages(), getTours()]);
  const counts = new Map<string, number>();
  // A tour with several destinations counts once for each of them.
  for (const { destinations } of tours)
    for (const { slug } of destinations) counts.set(slug, (counts.get(slug) ?? 0) + 1);
  return pages.map((page) => ({
    slug: page.slug,
    name: page.name,
    tagline: page.tagline,
    description: blocksToText(page.description),
    heroImage: page.heroImage,
    cardImage: page.heroImage,
    coverImage: page.heroImage,
    visit: {
      title: page.visit.title ?? '',
      intro: blocksToText(page.visit.intro),
      places: page.visit.places,
    },
    order: page.order,
    tourCount: counts.get(page.slug) ?? 0,
    comingSoon: !counts.has(page.slug),
    seo: page.seo,
  }));
}

export async function getDestinationBySlug(slug: string): Promise<Destination | undefined> {
  return (await getDestinations()).find((destination) => destination.slug === slug);
}

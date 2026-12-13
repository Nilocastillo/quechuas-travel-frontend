/**
 * Site URLs. Destinations, tours and blog posts all live at the root, each at its Strapi slug:
 * /tours-en-cusco/, /full-day-a-machu-picchu/ and /10-consejos-para-visitar-machu-picchu/ (the old
 * WordPress post URLs). A tour can belong to several destinations, so its URL never includes one.
 * The blog listing also lives at its Strapi slug (/blogs/). Slugs must not collide (checked in pages/[page].astro).
 */
export const destinationPath = (destinationSlug: string) => `/${destinationSlug}/`;
export const tourPath = (tourSlug: string) => `/${tourSlug}/`;
export const postPath = (postSlug: string) => `/${postSlug}/`;
export const blogIndexPath = (blogSlug: string) => `/${blogSlug}/`;

/** Static catalog readers. Strapi is queried only at build time or in development. */
export * from './types';
export * from './routes';
export { getDestinations, getDestinationBySlug } from './destinations';
export { getTours, getAllToursFull, getTourBySlug, getRelatedTours, type TourQuery } from './tours';
export { getReviews } from './reviews';
export { getFaqs } from './faqs';
export {
  getHome,
  getHomeDestinations,
  getLatestReviews,
  getShowcaseTours,
  type Home,
  type HomeDestination,
  type HomeHero,
  type HomeSeo,
  MAX_TESTIMONIALS,
  type SectionIntro,
  type TourShowcase,
} from './home';
export {
  blocksToText,
  cleanBlocks,
  cleanText,
  headingAnchors,
  toContentTable,
  type ContentTable,
  type HeadingAnchor,
} from './blocks';
export { getNavigation, type NavLink, type Navigation } from './navigation';
export {
  getDestinationPages,
  getDestinationTours,
  type DestinationPage,
  type DestinationPlace,
  type DestinationSection,
} from './destination-page';
export { excerpt, getBlogPage, getBlogPosts, type BlogPage, type BlogPost } from './blog';

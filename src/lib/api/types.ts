export interface ImageRef {
  src: string;
  alt: string;
}

export interface Place {
  name: string;
  image?: ImageRef & { credit?: string; creditUrl?: string };
}

export interface Destination {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  heroImage: ImageRef;
  cardImage: ImageRef;
  coverImage: ImageRef & { credit?: string };
  visit: {
    title: string;
    intro: string;
    places: Place[];
  };
  order: number;
  tourCount: number;
  comingSoon: boolean;
  seo?: { title?: string; description?: string };
}

export interface ItineraryDay {
  day: number;
  title: string;
  description?: string;
  descriptionBlocks?: Blocks;
}

export interface Faq {
  id: string;
  question: string;
  /** Plain text (JSON-LD and local data). */
  answer: string;
  /** Rich answer from Strapi; rendered instead of `answer` when present. */
  answerBlocks?: Blocks;
}

export interface TourSummary {
  slug: string;
  title: string;
  /** Subtitle; optional in Strapi. */
  tagline: string | null;
  /** Destinations the tour belongs to (Strapi order); the first one leads breadcrumbs. */
  destinations: { slug: string; name: string }[];
  priceFrom: number | null;
  durationDays: number;
  durationNights: number;
  rating?: number;
  reviewCount?: number;
  groupSize?: string;
  cover: ImageRef;
  /** Relative canonical URL: /{destination slug}/{tour slug}/ */
  href: string;
}

export interface Tour extends TourSummary {
  summary: string;
  summaryBlocks: Blocks;
  seo?: { title?: string; description?: string; image?: string };
  accommodation?: string;
  startsAt?: string;
  endsAt?: string;
  transport?: string;
  images: StrapiImage[];
  /** Intro block before the itinerary: title, rich text and a places gallery. */
  intro?: TourIntro;
  /** "Resumen del tour" rich text, before the itinerary. */
  overviewBlocks: Blocks;
  /** Rich text shown above the itinerary days. */
  itineraryIntroBlocks: Blocks;
  itinerary: ItineraryDay[];
  includes: string[];
  excludes: string[];
  recommendations: string[];
  includesBlocks: Blocks;
  excludesBlocks: Blocks;
  recommendationBlocks: Blocks;
  faqs: Faq[];
  legacyPath?: string;
  contentStatus?: 'validado' | 'pendiente-validacion';
}

export interface Review {
  id: string;
  author: string;
  country?: string;
  rating: number;
  title?: string;
  text: string;
  date: Date;
  source: string;
  verified: boolean;
  tourSlug?: string;
  placeholder: boolean;
}

/** Strapi source image. Astro generates the static responsive variants. */
export interface TourIntro {
  title: string;
  description: Blocks;
  placesTitle?: string;
  places: { name: string; image?: StrapiImage }[];
}

export interface StrapiImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

/** Strapi Blocks (rich text) nodes. */
export interface BlockText {
  type: 'text';
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  code?: boolean;
}
export interface BlockLink {
  type: 'link';
  url: string;
  children: BlockText[];
}
export type BlockInline = BlockText | BlockLink;
export interface BlockListItem {
  type: 'list-item';
  children: BlockInline[];
}
/** Image inserted in the Strapi editor; its children are an empty text node. */
export interface BlockImage {
  type: 'image';
  image: { url: string; alternativeText: string | null; width: number | null; height: number | null };
  children: BlockInline[];
}
/**
 * Code block. The admin's "Tabla" option stores tables as code blocks with language "table"
 * and the table JSON as text (Strapi only accepts its own block types); see toContentTable.
 */
export interface BlockCode {
  type: 'code';
  language?: string | null;
  children: BlockText[];
}
export interface BlockList {
  type: 'list';
  format: 'ordered' | 'unordered';
  children: (BlockListItem | BlockList)[];
}
export type Block =
  | { type: 'paragraph'; children: BlockInline[] }
  | { type: 'heading'; level: 1 | 2 | 3 | 4 | 5 | 6; children: BlockInline[] }
  | { type: 'quote'; children: BlockInline[] }
  | BlockImage
  | BlockCode
  | BlockList;
export type Blocks = Block[];

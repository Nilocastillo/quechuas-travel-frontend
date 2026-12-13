/** Generadores de JSON-LD (schema.org). */
import { socialImage } from './social-image';
import { site } from '../config/site';
import type { BlogPost } from './api/blog';
import type { Faq, Tour } from './api/types';

const abs = (path: string) => new URL(path, site.url).toString();

export function travelAgencySchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'TravelAgency',
    '@id': `${site.url}/#organization`,
    name: site.name,
    legalName: site.legal.businessName,
    taxID: site.legal.ruc,
    url: site.url,
    logo: abs(site.logo.src),
    image: site.defaultOgImage,
    telephone: site.whatsapp.e164,
    address: {
      '@type': 'PostalAddress',
      streetAddress: site.address.street,
      addressLocality: site.address.city,
      addressRegion: site.address.region,
      postalCode: site.address.postalCode,
      addressCountry: site.address.country,
    },
    hasMap: site.googleMaps.url,
    openingHours: site.hours.schema,
    sameAs: site.socials.map((s) => s.href),
  };
}

export function faqPageSchema(faqs: Faq[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };
}

export function breadcrumbSchema(items: { name: string; href: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: abs(it.href),
    })),
  };
}

export async function touristTripSchema(tour: Tour) {
  return {
    '@context': 'https://schema.org',
    '@type': 'TouristTrip',
    name: tour.title,
    description: tour.summary,
    url: abs(tour.href),
    image: await Promise.all(tour.images.map((i) => socialImage(i.src))),
    touristType: 'Viajeros culturales y de aventura',
    provider: { '@id': `${site.url}/#organization` },
    itinerary: {
      '@type': 'ItemList',
      itemListElement: tour.itinerary.map((d) => ({
        '@type': 'ListItem',
        position: d.day,
        item: { '@type': 'TouristAttraction', name: d.title, description: d.description },
      })),
    },
    ...(tour.priceFrom != null && {
      offers: {
        '@type': 'Offer',
        price: tour.priceFrom.toFixed(2),
        priceCurrency: 'USD',
        url: abs(tour.href),
        seller: { '@id': `${site.url}/#organization` },
      },
    }),
  };
}

export async function blogPostingSchema(post: BlogPost, description: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description,
    url: abs(post.href),
    mainEntityOfPage: abs(post.href),
    image: post.image.src ? [await socialImage(post.image.src)] : undefined,
    datePublished: post.publishedAt.toISOString(),
    dateModified: post.updatedAt.toISOString(),
    inLanguage: 'es-PE',
    author: { '@id': `${site.url}/#organization` },
    publisher: { '@id': `${site.url}/#organization` },
  };
}

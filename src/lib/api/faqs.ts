import { getHome } from './home';
import type { Faq } from './types';

/** Strapi embeds FAQs on each tour and destination. There is no generic tour FAQ collection. */
export async function getFaqs(placement: string): Promise<Faq[]> {
  return placement === 'home' ? (await getHome()).faqs : [];
}

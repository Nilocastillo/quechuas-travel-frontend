import { site } from '../../config/site';
import { getDestinationPages } from './destination-page';
import { getBlogPage, getBlogPosts } from './blog';
import { destinationPath } from './routes';
import { getTours } from './tours';
import { strapiFetch } from './strapi';

export interface NavLink {
  label: string;
  href: string;
}

export interface Navigation {
  main: NavLink[];
  legal: NavLink[];
}

let cache: Promise<Navigation> | undefined;

/** Site menus from Strapi (Configuración del sitio), fetched once per build. */
export function getNavigation(): Promise<Navigation> {
  // Cached for the build; in dev every request reads Strapi so edits show without a restart.
  if (cache && !import.meta.env.DEV) return cache;
  cache = loadNavigation();
  return cache;
}

async function loadNavigation(): Promise<Navigation> {
  const [data, destinations, tours, posts, blog] = await Promise.all([
    strapiFetch<{ mainNav: NavLink[] | null; legalNav: NavLink[] | null }>('/global'),
    getDestinationPages(),
    getTours(),
    getBlogPosts(),
    getBlogPage(),
  ]);
  // Editors may prepare links before publishing the corresponding pages.
  const paths = new Set([
    '/',
    '/contactanos/',
    '/sobre-nosotros/',
    ...destinations.map(({ slug }) => destinationPath(slug)),
    ...tours.map(({ href }) => href),
    blog.href,
    ...posts.map(({ href }) => href),
  ]);
  const published = ({ href }: NavLink) => {
    if (!href?.trim() || !URL.canParse(href, site.url)) return false;
    const url = new URL(href, site.url);
    if (!['https:', 'http:', 'mailto:', 'tel:'].includes(url.protocol)) return false;
    return url.origin !== site.url || paths.has(url.pathname.replace(/\/?$/, '/'));
  };
  return { main: (data.mainNav ?? []).filter(published), legal: (data.legalNav ?? []).filter(published) };
}

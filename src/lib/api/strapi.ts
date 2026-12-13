/**
 * Minimal Strapi REST client used at build time.
 * STRAPI_URL defaults to the local backend (http://localhost:1337).
 */
export const STRAPI_URL = (import.meta.env.STRAPI_URL ?? 'http://localhost:1337').replace(/\/$/, '');

/** Strapi returns upload URLs relative to the backend when server.url is not set. */
export const strapiMediaUrl = (url: string) => (url.startsWith('/') ? `${STRAPI_URL}${url}` : url);

interface StrapiResponse<T> {
  data: T;
  meta?: { pagination?: { pageCount: number } };
}

class StrapiNotFound extends Error {}

async function request<T>(path: string): Promise<StrapiResponse<T>> {
  const url = `${STRAPI_URL}/api${path}`;
  let response: Response;
  try {
    response = await fetch(url);
  } catch (error) {
    throw new Error(`Strapi is not reachable at ${url}. Start the backend or set STRAPI_URL.`, { cause: error });
  }
  if (response.status === 404) throw new StrapiNotFound(`Strapi request failed (404) ${url}`);
  if (!response.ok) throw new Error(`Strapi request failed (${response.status}) ${url}`);
  return response.json();
}

export async function strapiFetch<T>(path: string): Promise<T> {
  return (await request<T>(path)).data;
}

/** Like strapiFetch, but null when the entry does not exist yet (a single type never saved in the admin). */
export async function strapiFetchOptional<T>(path: string): Promise<T | null> {
  try {
    return await strapiFetch<T>(path);
  } catch (error) {
    if (error instanceof StrapiNotFound) return null;
    throw error;
  }
}

/** Share each collection across static pages, but pick up edits on every dev request. */
export function strapiCollection<T>(path: string, sort: string[]) {
  let cache: Promise<T[]> | undefined;
  async function load() {
    const params = new URLSearchParams({ 'pagination[pageSize]': '100' });
    sort.forEach((field, i) => params.set(`sort[${i}]`, field));
    const entries: T[] = [];
    for (let page = 1; ; page++) {
      params.set('pagination[page]', String(page));
      const { data, meta } = await request<T[]>(`${path}?${params}`);
      entries.push(...data);
      if (page >= (meta?.pagination?.pageCount ?? 1)) return entries;
    }
  }
  return () => (import.meta.env.DEV ? load() : (cache ??= load()));
}

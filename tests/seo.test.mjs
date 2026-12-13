import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const dist = process.env.DIST_DIR || 'dist';
const read = (file) => readFileSync(join(dist, file), 'utf8');
const locations = (name) => [...read(name).matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => new URL(url));
const pages = locations('sitemap-index.xml')
  .flatMap(({ pathname }) => locations(pathname))
  .map((url) => ({ url, html: read(join(url.pathname, 'index.html')) }));

test('each sitemap page has a self canonical, one heading and distinct metadata', () => {
  assert.ok(pages.length);
  const descriptions = new Set();
  const titles = new Set();
  for (const { url, html } of pages) {
    assert.ok(html.includes('rel="canonical" href="' + url.href + '"'), url.href);
    assert.equal(html.match(/<h1[ >]/g)?.length, 1, url.href);
    titles.add(html.match(/<title>([^<]+)<\/title>/)?.[1]?.trim());
    descriptions.add(html.match(/<meta name="description" content="([^"]+)"/)?.[1]?.trim());
    for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g))
      JSON.parse(json);
  }
  for (const items of [titles, descriptions]) assert.equal([...items].filter(Boolean).length, pages.length);
});

test('internal navigation points to generated files', () => {
  for (const { url, html } of pages) {
    for (const [, href] of html.matchAll(/<a\s[^>]*?href="([^"]+)"/g)) {
      const target = new URL(href, url);
      if (target.origin !== url.origin || !target.pathname.endsWith('/')) continue;
      assert.ok(existsSync(join(dist, target.pathname, 'index.html')), url.pathname + ' -> ' + href);
    }
  }
});

test('a price does not imply confirmed inventory', () => {
  for (const { url, html } of pages) assert.ok(!html.includes('schema.org/InStock'), url.href);
});

test('static pages and social previews do not rely on a local server', () => {
  for (const { url, html } of pages) {
    assert.ok(!/https?:\/\/(?:127\.0\.0\.1|localhost|\[::1\])[:/]/.test(html), url.href);
    const image = new URL(html.match(/property="og:image" content="([^"]+)"/)?.[1]);
    if (image.pathname.startsWith('/_astro/')) assert.ok(existsSync(join(dist, image.pathname)), image.href);
  }
});

test('social URLs and accessibility references match the generated page', () => {
  for (const { url, html } of pages) {
    assert.ok(html.includes(`property="og:url" content="${url.href}"`), url.href);
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id);
    const unique = new Set(ids);
    assert.equal(unique.size, ids.length, url.href);
    for (const [, refs] of html.matchAll(/\s(?:for|aria-controls|aria-labelledby|aria-describedby)="([^"]+)"/g)) {
      for (const id of refs.split(/\s+/)) assert.ok(unique.has(id), `${url.href} #${id}`);
    }
  }
});

test('the header, mobile menu, footer and agency schema use the public logo, not the favicon', () => {
  const logo = '/logo-quechuas-travel.svg';
  assert.ok(existsSync(join(dist, logo)));
  for (const { url, html } of pages) {
    const images = html.match(/<img [^>]*src="\/logo-quechuas-travel\.svg"[^>]*>/g) ?? [];
    assert.equal(images.length, 3, url.href);
    assert.ok(html.includes(`"logo":"${new URL(logo, url).href}"`), url.href);
    assert.ok(!html.includes('Quechuas-Travel.webp'), url.href);
    assert.doesNotMatch(html, /<link [^>]*rel="icon"[^>]*href="\/logo-quechuas-travel\.svg"/);
  }
});

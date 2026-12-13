import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const dist = process.env.DIST_DIR || 'dist';
const pages = readdirSync(dist, { recursive: true }).filter((file) => file.endsWith('index.html'));
const read = (file) => readFileSync(join(dist, file), 'utf8');

const touristTrip = (html) =>
  [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .flatMap(([, data]) => JSON.parse(data))
    .find((schema) => schema['@type'] === 'TouristTrip');

test('the static site never displays the sample testimonials', () => {
  const samples = JSON.parse(readFileSync(new URL('../src/data/reviews.json', import.meta.url), 'utf8')).filter(
    (review) => review.placeholder,
  );
  for (const file of pages) {
    const html = read(file);
    for (const sample of samples) {
      assert.ok(!html.includes(sample.text), `${file} shows ${sample.id}`);
    }
  }
});

test('each listing, booking card and structured offer agree on the published price', () => {
  let checked = 0;
  for (const file of pages) {
    const cards = read(file).matchAll(/<li [^>]*data-price="([^"]*)"[^>]*>\s*<article\b[\s\S]*?<\/article>/g);
    for (const [card, price] of cards) {
      const href = card.match(/href="(\/[^/"]+\/)"/)?.[1];
      assert.ok(href, `Missing tour URL in ${file}`);
      const html = read(join(href, 'index.html'));
      const trip = touristTrip(html);
      assert.ok(trip, href);
      assert.equal(trip.offers?.price, price ? Number(price).toFixed(2) : undefined, href);
      const booking = html.match(/<aside [^>]*aria-label="Reserva"[\s\S]*?<\/aside>/)?.[0];
      const label = card.match(/(?:\$[^<]+ USD|Consultar precio)/)?.[0];
      assert.ok(label && booking?.includes(label), `Booking price differs on ${href}`);
      checked++;
    }
  }
  assert.ok(checked > 0, 'Expected a populated test catalog');
});

test('tours with multiple photos render a browsable gallery', () => {
  for (const file of pages) {
    const html = read(file);
    const trip = touristTrip(html);
    if (trip?.image?.length > 1) assert.ok(html.includes(`Ver fotos (${trip.image.length})`), file);
  }
});

test('tour pages live at the root /{slug}/, without their destinations in the URL', () => {
  const tourPages = pages.filter((file) => touristTrip(read(file)));
  assert.ok(tourPages.length > 0, 'no tour pages were built');
  for (const file of tourPages) assert.match(file.replaceAll('\\', '/'), /^[^/]+\/index\.html$/);
  for (const file of pages) {
    for (const [, href] of read(file).matchAll(/href="(\/tours(?:-[a-z]+)*\/[^"/]+\/)"/g)) {
      assert.fail(`${file} links to a nested tour URL ${href}`);
    }
  }
});

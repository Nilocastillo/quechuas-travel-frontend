import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const dist = process.env.DIST_DIR ?? 'dist';
const pages = readdirSync(dist, { recursive: true })
  .filter((path) => path.endsWith('index.html'))
  .map((path) => readFileSync(join(dist, path), 'utf8'));
const tags = (pattern) => pages.flatMap((page) => page.match(pattern) ?? []);

test('the mobile menu is a named dialog associated with its opener', () => {
  const headers = tags(/<site-header\b[^>]*>[\s\S]*?<\/site-header>/g);
  assert.ok(headers.length);
  for (const header of headers) {
    assert.match(header, /<button [^>]*aria-controls="menu-movil"/);
    const panel = header.match(/<dialog [^>]*data-mobile-panel[^>]*>/)?.[0] ?? '';
    assert.match(panel, /id="menu-movil"/);
    assert.match(panel, /aria-label="[^"]+"/);
  }
});

test('contact panels default to a direct WhatsApp link, not a GET with personal data', () => {
  const panels = tags(/<contact-form\b[^>]*>[\s\S]*?<\/contact-form>/g);
  assert.ok(panels.length >= 2);
  for (const panel of panels) {
    const form = panel.match(/<form [^>]*data-contact-form[^>]*>/)?.[0] ?? '';
    assert.match(form, /\shidden\b/);
    assert.match(form, /method="post"/);
    assert.match(panel, /<\/form>\s*<a [^>]*href="https:\/\/wa\.me\//);
  }
});

test('contact forms declare the optional traveler range and announce validation errors', () => {
  const travelers = tags(/<input [^>]*name="travelers"[^>]*>/g);
  assert.ok(travelers.length);
  for (const input of travelers) {
    assert.match(input, /type="number"/);
    assert.match(input, /min="1"/);
    assert.match(input, /max="50"/);
    assert.doesNotMatch(input, /\srequired\b/);
  }
  assert.equal(tags(/<p [^>]*role="alert"[^>]*data-form-error[^>]*>/g).length, travelers.length);
});

test('description list groups contain only terms and values', () => {
  const lists = tags(/<dl\b[^>]*>[\s\S]*?<\/dl>/g);
  assert.ok(lists.length);
  for (const list of lists) {
    const groups = list.match(/<div\b[^>]*>[\s\S]*?<\/div>/g) ?? [];
    assert.ok(groups.length);
    for (const group of groups) {
      assert.match(group, /^<div[^>]*>\s*<dt\b[\s\S]*?<\/dt>\s*<dd\b[\s\S]*?<\/dd>\s*<\/div>$/);
    }
  }
});

test('each snap carousel is labeled and reachable by keyboard before scripts load', () => {
  const tracks = tags(/<snap-carousel\b[^>]*>\s*<ul [^>]*>/g);
  assert.ok(tracks.length);
  for (const track of tracks) {
    assert.match(track, /aria-label="[^"]+"/);
    assert.match(track, /tabindex="0"/);
  }
});

// Checks the built site in dist/. Run through `npm test`, which builds first.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const DIST = new URL('../dist/', import.meta.url);
export const read = (path) => readFileSync(new URL(path, DIST), 'utf8');
const projects = JSON.parse(readFileSync(new URL('../src/data/projects.json', import.meta.url), 'utf8'));
const home = () => read('index.html');
// Text of <section id="…"> up to its closing tag.
const section = (html, id) => html.slice(html.indexOf(`id="${id}"`), html.indexOf('</section>', html.indexOf(`id="${id}"`)));

function allCss() {
  const dir = new URL('_astro/', DIST);
  let css = home();
  try {
    for (const f of readdirSync(dir)) if (f.endsWith('.css')) css += readFileSync(new URL(f, dir), 'utf8');
  } catch {}
  return css;
}

test('every live project url is a link', () => {
  for (const p of projects.filter((p) => p.url && !p.offline)) {
    assert.ok(home().includes(`href="${p.url}"`), `missing link to ${p.name}`);
  }
});

test('offline projects are listed by name but not linked', () => {
  for (const p of projects.filter((p) => p.offline)) {
    assert.ok(home().includes(p.name), `missing ${p.name}`);
    assert.ok(!home().includes(p.url), `${p.name} url should not appear`);
  }
});

test('no empty href', () => {
  assert.ok(!home().includes('href=""'));
});

test('code links are exactly the repos listed in projects.json', () => {
  const repoLinks = (home().match(/href="https:\/\/github\.com\/[^"]+"/g) ?? []).map((h) => h.slice(6, -1));
  const expected = projects.filter((p) => p.repo).map((p) => p.repo);
  assert.deepEqual([...new Set(repoLinks)].sort(), expected.sort());
});

// One <li class="project"> per card, in page order.
const cards = () => home().split('<li class="project">').slice(1).map((c) => c.slice(0, c.indexOf('</li>')));
const cardFor = (name) => cards().find((c) => c.includes(`>${name}<`));

test('unlinked projects show a status badge and their blurb', () => {
  for (const p of projects.filter((p) => !p.url || p.offline)) {
    const card = cardFor(p.name);
    assert.ok(card, `no card for ${p.name}`);
    assert.ok(card.includes(p.url ? '>offline<' : 'not online yet'), `${p.name}: wrong or missing badge`);
    assert.ok(card.includes(p.blurb.replaceAll("'", '&#39;')), `${p.name}: missing blurb`);
  }
});

test('in each section, linked projects come before unlinked ones', () => {
  const linked = (c) => Boolean(projects.find((p) => c.includes(`>${p.name}<`)).url) && !c.includes('>offline<');
  for (const id of ['wargames', 'other']) {
    const sec = section(home(), id);
    const order = sec.split('<li class="project">').slice(1).map(linked);
    assert.deepEqual(order, [...order].sort((a, b) => Number(b) - Number(a)), `#${id}: ${order}`);
  }
});

test('the hub that links to all the games comes first in the wargames list', () => {
  const first = section(home(), 'wargames').split('<li class="project">')[1];
  assert.ok(first.includes('href="https://voidbreak-q4a2.vercel.app"'), first.slice(0, 200));
});

// WCAG contrast ratio of two #rgb/#rrggbb colours.
function contrast(a, b) {
  const lum = (hex) => {
    const h = hex.length === 4 ? [...hex.slice(1)].map((c) => c + c).join('') : hex.slice(1);
    const [r, g, bl] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

test('"my own game" label is readable on the silver card (WCAG AA 4.5:1)', () => {
  const star = allCss().match(/\.star\{color:(#[0-9a-f]{3,6})\}/)[1];
  assert.ok(contrast(star, '#c0c0c0') >= 4.5, `${star} on silver: ${contrast(star, '#c0c0c0').toFixed(2)}`);
});

test('with reduced motion, the stopped banner wraps instead of being cut off', () => {
  const css = allCss();
  const rm = css.slice(css.indexOf('prefers-reduced-motion'));
  assert.match(rm, /\.banner\{[^}]*white-space:normal/);
});

test('CV is linked', () => {
  assert.ok(home().includes('href="https://my-own-cv-five.vercel.app"'));
});

test('home has the four sections', () => {
  for (const id of ['me', 'mind', 'wargames', 'other']) assert.ok(home().includes(`id="${id}"`), `missing #${id}`);
});

test('visitor counter is the honest joke', () => {
  assert.ok(home().includes('counter broken since 1999'));
});

test('ships no client JavaScript', () => {
  assert.ok(!home().includes('<script'));
});

test('animations respect reduced motion', () => {
  assert.ok(allCss().includes('prefers-reduced-motion'));
});

// Mental-space posts come from the source folder, so tests follow real content, not the examples.
const POSTS_DIR = new URL('../src/content/mental-space/', import.meta.url);
const posts = readdirSync(POSTS_DIR)
  .filter((f) => f.endsWith('.md'))
  .map((f) => ({ id: f.slice(0, -3), placeholder: /^placeholder:\s*true\s*$/m.test(readFileSync(new URL(f, POSTS_DIR), 'utf8')) }));
const postLinks = () => [...section(home(), 'mind').matchAll(/href="\/mental-space\/([^/"]+)\/"/g)].map((m) => m[1]);

test('about me, while still the example, is visibly a placeholder', () => {
  const about = readFileSync(new URL('../src/content/about.md', import.meta.url), 'utf8');
  if (about.includes('PLACEHOLDER')) assert.ok(section(home(), 'me').includes('PLACEHOLDER'));
});

test('home lists every mental-space post, newest first', () => {
  assert.deepEqual([...postLinks()].sort(), posts.map((p) => p.id).sort());
  const dates = postLinks().map((id) => read(`mental-space/${id}/index.html`).match(/<time datetime="([^"]+)"/)[1]);
  assert.deepEqual(dates, [...dates].sort().reverse());
});

test('each post page stands alone with the layout and a way home', () => {
  for (const { id } of posts) {
    const page = read(`mental-space/${id}/index.html`);
    assert.ok(page.includes('WELCOME 2 ERNESTO'), `${id}: no layout`);
    assert.ok(page.includes('href="/"'), `${id}: no link home`);
  }
});

test('placeholder posts are marked on the home list, on the page, and in title and share card', () => {
  const items = section(home(), 'mind').split('<li>').slice(1);
  for (const { id } of posts.filter((p) => p.placeholder)) {
    const page = read(`mental-space/${id}/index.html`);
    assert.ok(items.find((li) => li.includes(`/mental-space/${id}/`)).includes('PLACEHOLDER'), `${id}: home list`);
    assert.ok(page.includes('class="badge">PLACEHOLDER'), `${id}: page badge`);
    assert.match(page, /<title>[^<]*PLACEHOLDER/, `${id}: <title>`);
    assert.match(page, /property="og:title" content="[^"]*PLACEHOLDER/, `${id}: og:title`);
  }
});

test('share card and head meta', () => {
  const h = home();
  for (const needle of [
    'property="og:title"',
    'property="og:description"',
    'property="og:type"',
    'property="og:image" content="https://www.ernestojaramillo.cl/og.png"',
    '<meta name="description"',
    'rel="icon" type="image/svg+xml" href="/favicon.svg"',
    'rel="canonical" href="https://www.ernestojaramillo.cl/"',
  ]) assert.ok(h.includes(needle), `missing ${needle}`);
});

test('og.png is a 1200x630 PNG', () => {
  const png = readFileSync(new URL('og.png', DIST));
  assert.equal(png.subarray(1, 4).toString(), 'PNG');
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
});

test('no emoji on any page or in the tab icon', () => {
  const files = readdirSync(DIST, { recursive: true }).filter((f) => /\.(html|svg)$/.test(f));
  assert.ok(files.length > 1);
  for (const f of files) {
    const found = read(f.replaceAll('\\', '/')).match(/[\p{Extended_Pictographic}\uFE0F]/gu) ?? [];
    assert.deepEqual(found, [], f);
  }
});

test('sitemap lists the home page', () => {
  read('sitemap-index.xml');
  assert.ok(read('sitemap-0.xml').includes('<loc>https://www.ernestojaramillo.cl/</loc>'));
});

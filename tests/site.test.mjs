// Checks the built site in dist/. Run through `npm test`, which builds first.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const DIST = new URL('../dist/', import.meta.url);
export const read = (path) => readFileSync(new URL(path, DIST), 'utf8');
const projects = JSON.parse(readFileSync(new URL('../src/data/projects.json', import.meta.url), 'utf8'));
const home = () => read('index.html');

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

test('code links only for the five public repos', () => {
  const repoLinks = home().match(/href="https:\/\/github\.com\/Ernestos122\/[^"]+"/g) ?? [];
  assert.deepEqual([...new Set(repoLinks)].sort(), [
    'href="https://github.com/Ernestos122/Beamstrike-companion"',
    'href="https://github.com/Ernestos122/NullSignal"',
    'href="https://github.com/Ernestos122/nestjs-personal-blog-app-ej"',
    'href="https://github.com/Ernestos122/nextjs-personal-blog-app-ej"',
    'href="https://github.com/Ernestos122/pulp-alley-forge"',
  ]);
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

// Mental-space example posts, newest first (literal ids = file names).
const POSTS = ['why-i-design-wargames', 'painting-table', 'proud-miniature'];
const section = (html, id) => html.slice(html.indexOf(`id="${id}"`), html.indexOf('</section>', html.indexOf(`id="${id}"`)));

test('about me is a visible placeholder', () => {
  assert.ok(section(home(), 'me').includes('PLACEHOLDER'));
});

test('home lists mental-space posts newest first', () => {
  const mind = section(home(), 'mind');
  const at = POSTS.map((id) => mind.indexOf(`href="/mental-space/${id}/"`));
  assert.ok(at.every((i) => i >= 0), `missing post link: ${at}`);
  assert.deepEqual([...at].sort((a, b) => a - b), at);
});

test('each post page stands alone with layout, placeholder badge and a way home', () => {
  for (const id of POSTS) {
    const page = read(`mental-space/${id}/index.html`);
    assert.ok(page.includes('PLACEHOLDER'), `${id}: no placeholder mark`);
    assert.ok(page.includes('WELCOME 2 ERNESTO'), `${id}: no layout`);
    assert.ok(page.includes('href="/"'), `${id}: no link home`);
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

test('sitemap lists the home page', () => {
  read('sitemap-index.xml');
  assert.ok(read('sitemap-0.xml').includes('<loc>https://www.ernestojaramillo.cl/</loc>'));
});

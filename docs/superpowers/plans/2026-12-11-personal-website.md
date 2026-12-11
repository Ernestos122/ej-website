# Personal website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A GeoCities-style personal homepage for `www.ernestojaramillo.cl`, built with Astro, listing Ernesto's
projects with live links, an About me and a Mental space with placeholder examples, deployed on Vercel.

**Architecture:** Static Astro site, zero client JS. Projects live in one JSON file loaded by a typed content
collection; mental-space posts are Markdown files in a second collection; About me is one Markdown file imported
directly. One layout component carries head/meta, banner, nav and footer. Tests are `node:test` files that read the
built `dist/` output, plus a unit test for the link checker.

**Tech Stack:** Astro 7.5.1, @astrojs/sitemap 3.7.8, Node 22.x (≥22.23.4), `node:test`, Vercel (static, no adapter).

**Spec:** `docs/superpowers/specs/2026-12-11-personal-website-design.md`

## Global Constraints

- Node ≥ 22.23.4 (Astro 7.5.1 `engines`). Local Node is 22.21.1: upgrade to 22.24.0 first. `package.json`
  `engines.node` = `"22.x"` so Vercel builds on the same line.
- Runtime deps: `astro`, `@astrojs/sitemap` only. Tests use `node:test` + `node:assert` only. No other packages.
- Astro 7 APIs (docs read 2026-12-11): config in `src/content.config.ts`; `defineCollection` from `astro:content`;
  `glob`, `file` from `astro/loaders`; `z` from `astro/zod`; URLs validated with `z.url()`; `render(entry)` from
  `astro:content`. Rust compiler errors on unclosed tags and invalid nesting (no `<div>` inside `<p>`).
- Astro 7 `compressHTML` defaults to `'jsx'`, which strips whitespace between inline elements: put `{" "}` between
  adjacent inline elements that need a space.
- `site: 'https://www.ernestojaramillo.cl'` (www is canonical).
- English. Every placeholder is visibly marked as a placeholder (anti-goal: fake "true self" content).
- Zero client JS: built pages contain no `<script`.
- No old GeoCities GIFs: emoji and CSS only.
- The scrolling banner is a CSS animation, not `<marquee>`: `<marquee>` cannot be stopped by
  `prefers-reduced-motion`, and the spec's accessibility goal wins over its `<marquee>` mention.
- `@media (prefers-reduced-motion: reduce)` stops banner, blink and glitter animations.
- Visitor counter is an honest joke: `You are visitor #000001 (counter broken since 1999)`.
- Code links only for public repos: `NullSignal`, `pulp-alley-forge`, `Beamstrike-companion`,
  `nextjs-personal-blog-app-ej`, `nestjs-personal-blog-app-ej` (all under `https://github.com/Ernestos122/`).
- CV link: `https://my-own-cv-five.vercel.app`.

## Review Focus

1. Phone at 390 px wide: no horizontal scroll, nav stacks above content. Checked by screenshot in Task 6.
2. Project with no `url` (Mothership tools, play-shelf-buddy) or `offline: true` (Force on Force, NestJS blog):
   renders name, blurb and a status badge, never an empty or dead `href`. Test in Task 3.
3. Shared link on WhatsApp/Discord: `og:image` must be an absolute `https://` PNG URL. Test in Task 5.
4. `compressHTML: 'jsx'` gluing words together ("Null Signal★view code"). Checked by screenshot in Task 6.
5. Opening a mental-space post URL directly: page has the full layout and a link back home. Test in Task 4.

---

### Task 1: Toolchain and Astro scaffold

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `.gitignore`, `src/pages/index.astro` (stub)

**Interfaces:**
- Produces: `npm run dev`, `npm run build` (→ `dist/`), `npm test` = `astro build && node --test`.

- [ ] **Step 1: Upgrade Node.** `winget upgrade --id OpenJS.NodeJS.22` (may show a UAC prompt for Ernesto).
  Expected: `node --version` prints `v22.24.0`.
- [ ] **Step 2: Scaffold.** Run `npm create astro@latest` with the minimal template into the scratchpad, copy its
  `package.json`, `astro.config.mjs`, `tsconfig.json`, `.gitignore`, `src/pages/index.astro` here. Set `name`
  `ej-website`, `engines.node` `"22.x"`, add script `"test": "astro build && node --test"`, add `.vercel` to
  `.gitignore`. `npm install`, then `npm install @astrojs/sitemap`; config gets `site` and `integrations: [sitemap()]`.
- [ ] **Step 3: Verify.** `npm run build`. Expected: exit 0, `dist/index.html` and `dist/sitemap-index.xml` exist.
- [ ] **Step 4: Commit** (`package.json`, `package-lock.json`, `astro.config.mjs`, `tsconfig.json`, `.gitignore`,
  `src/pages/index.astro`).

### Task 2: Projects data and link checker

**Files:**
- Create: `src/data/projects.json`, `src/content.config.ts`, `scripts/check-links.mjs`, `tests/check-links.test.mjs`
- Modify: `package.json` (script `"check-links": "node scripts/check-links.mjs"`)

**Interfaces:**
- Produces: collection `projects` with entries `{ id, data: { name: string, section: 'wargames'|'other',
  blurb: string, url?: string, repo?: string, offline: boolean (default false), star: boolean (default false) } }`.
- Produces: `export async function checkLinks(projects: Project[], fetchFn = fetch): Promise<string[]>` in
  `scripts/check-links.mjs` (one message per problem; empty array = all good). Running the file directly reads
  `src/data/projects.json`, prints each problem, exits 1 if any.

- [ ] **Step 1: Write the failing test** `tests/check-links.test.mjs`, with a fake `fetchFn` returning
  `{ status }` per URL:
  - live `url` → 200: `checkLinks` returns `[]`
  - live `url` → 404: one message containing the project name and `404`
  - `offline: true` and `url` → 200: one message containing the name and `back up`
  - `offline: true` and `url` → 404: `[]`
  - `fetchFn` throws: one message containing the name
  - project with no `url` and no `repo`: `fetchFn` never called
  - `repo` → 404: one message containing the name and `repo`
- [ ] **Step 2: Run** `node --test tests/check-links.test.mjs`. Expected: FAIL (module not found).
- [ ] **Step 3: Implement `checkLinks`.** GET with `redirect: 'follow'`, `signal: AbortSignal.timeout(15000)`;
  status 200–399 counts as up. Direct-run detection: `process.argv[1] === fileURLToPath(import.meta.url)`.
- [ ] **Step 4: Run** `node --test tests/check-links.test.mjs`. Expected: PASS, 7 tests.
- [ ] **Step 5: Write `src/data/projects.json`.** The 11 projects of the spec's table, with the ids, sections, `url`,
  `offline` and `star` it gives (`star` only on Null Signal) and `repo` only for the five public repos.
  Blurbs: one line each, from `gh repo view Ernestos122/<repo> --json description` and the README's first paragraph;
  where neither says what it is, write `Placeholder: one line about <name>.`
- [ ] **Step 6: Write `src/content.config.ts`** with `projects` = `file('src/data/projects.json')` and the schema
  above.
- [ ] **Step 7: Verify the schema bites.** Temporarily set one `url` to `not-a-url`, `npm run build`. Expected:
  build fails naming the entry. Revert, rebuild, expected: exit 0.
- [ ] **Step 8: Run** `npm run check-links`. Expected: no problems (the two 404s are marked offline). If a live URL
  fails, report it to Ernesto; don't change the data on your own.
- [ ] **Step 9: Commit.**

### Task 3: Retro layout and projects on the home page

**Files:**
- Create: `src/layouts/Retro.astro`, `src/styles/retro.css`, `src/components/ProjectCard.astro`,
  `tests/site.test.mjs`
- Modify: `src/pages/index.astro`

**Interfaces:**
- Consumes: `projects` collection (Task 2).
- Produces: `<Retro title: string, description: string>` layout with a default `<slot />`; home sections with ids
  `me`, `mind`, `wargames`, `other`; nav links `#me`, `#mind`, `#wargames`, `#other` and the CV link.
- Produces: `tests/site.test.mjs` helper `read(path)` that returns the text of a file under `dist/`.

- [ ] **Step 1: Write the failing tests** in `tests/site.test.mjs` against `dist/index.html`:
  - every `url` of a project without `offline` appears as an `href`
  - offline projects' names appear, and their `url` does not
  - no `href=""` anywhere
  - `repo` links appear for exactly the five public repos
  - the CV URL appears as an `href`
  - section ids `me`, `mind`, `wargames`, `other` exist
  - `counter broken since 1999` appears
  - no `<script`
  - the built CSS (any `dist/**/*.css`) contains `prefers-reduced-motion`
- [ ] **Step 2: Run** `npm test`. Expected: FAIL on the new assertions.
- [ ] **Step 3: Implement.** Layout: `<html lang="en">`, header with the CSS-animated banner
  `~*~*~ WELCOME 2 ERNESTO'S CORNER OF THE WEB ~*~*~`, side nav, `<main>`, footer with the counter joke and
  `🚧 Best viewed in Netscape Navigator 4.0 at 800×600 🚧`. CSS: tiled starfield background from CSS gradients,
  Comic Sans/Times-style system fonts, bevelled table borders, blink and rainbow/glitter text; side nav stacks on top
  below 700 px; reduced-motion block. Home: sort projects by `star` desc, then `offline` asc, then `name`; wargames
  and other in their sections; offline shows `🚧 offline`, no-url shows `not online yet`; Null Signal gets `★`.
  `#me` and `#mind` sections stay empty headings until Task 4.
- [ ] **Step 4: Run** `npm test`. Expected: PASS.
- [ ] **Step 5: Commit.**

### Task 4: About me and Mental space with placeholders

**Files:**
- Create: `src/content/about.md`, `src/content/mental-space/*.md` (3 example posts),
  `src/pages/mental-space/[id].astro`
- Modify: `src/content.config.ts`, `src/pages/index.astro`, `tests/site.test.mjs`

**Interfaces:**
- Produces: collection `mentalSpace` = `glob({ pattern: '**/*.md', base: './src/content/mental-space' })`, schema
  `{ title: string, date: z.coerce.date(), placeholder: boolean (default false) }`; page per post at
  `/mental-space/<id>/`.

- [ ] **Step 1: Write the failing tests:**
  - `dist/index.html` `#me` section contains `PLACEHOLDER`
  - `dist/index.html` links to `/mental-space/<id>/` for each of the 3 posts, newest first
  - each `dist/mental-space/<id>/index.html` exists, contains `PLACEHOLDER`, the banner text, and `href="/"`
- [ ] **Step 2: Run** `npm test`. Expected: FAIL.
- [ ] **Step 3: Implement.** `about.md` is example "about me" text in first person, opening with a visible
  `📝 PLACEHOLDER: replace with your own words` line, imported in `index.astro` as `Content`. Three example posts with
  `placeholder: true` (an example of the kind of thing that goes here: e.g. a thought on game design, a favourite
  miniature, what's on the painting table); post page and home list show a `📝 PLACEHOLDER` badge when
  `placeholder` is true.
- [ ] **Step 4: Run** `npm test`. Expected: PASS.
- [ ] **Step 5: Commit.**

### Task 5: Share card, favicon, sitemap

**Files:**
- Create: `public/og.png`, `public/favicon.svg`
- Modify: `src/layouts/Retro.astro`, `tests/site.test.mjs`

- [ ] **Step 1: Write the failing tests:**
  - `dist/index.html` has `og:title`, `og:description`, `og:type`, and `og:image` with content
    `https://www.ernestojaramillo.cl/og.png`; `<meta name="description"`; `rel="icon"` pointing to `/favicon.svg`;
    `rel="canonical"`
  - `dist/og.png` is a PNG 1200×630 (bytes 16–23 of the IHDR chunk, big-endian width/height)
  - `dist/sitemap-index.xml` exists and `dist/sitemap-0.xml` contains `https://www.ernestojaramillo.cl/`
- [ ] **Step 2: Run** `npm test`. Expected: FAIL.
- [ ] **Step 3: Implement.** Meta from the layout's `title`/`description` props and `Astro.site`. `og.png`: generated
  once with ffmpeg (on PATH) or Python Pillow: starfield background, banner text, 1200×630. `favicon.svg`: an emoji
  (🎲) in an SVG `<text>`.
- [ ] **Step 4: Run** `npm test`. Expected: PASS.
- [ ] **Step 5: Commit.**

### Task 6: Smoke test and README

**Files:**
- Create: `README.md`

- [ ] **Step 1: Smoke run.** `npm run build && npx astro preview` (detached, log to scratchpad), then headless Edge
  screenshots of `http://localhost:4321/` at 1280×2400 and 390×2400, and of one post page at 390 px. Look at each:
  no horizontal overflow at 390 px, no words glued together, placeholders visibly marked, offline badges right.
  Stop the preview server and confirm it is gone.
- [ ] **Step 2: Write `README.md`:** what this is; `npm run dev`; how to add a project (one JSON entry, fields);
  how to add a post (one `.md`, frontmatter, drop `placeholder`); `npm test`; `npm run check-links`; deploy = push.
- [ ] **Step 3: Commit.** Show Ernesto the screenshots.

### Task 7: Go live (each step needs Ernesto's OK when reached)

- [ ] **Step 1: GitHub.** Ask: public or private repo. Then `gh repo create Ernestos122/ej-website --<visibility>
  --source . --push`. Expected: `gh repo view` shows it; `main` pushed.
- [ ] **Step 2: Vercel.** Ernesto imports the repo in the Vercel dashboard (Framework: Astro, auto-detected; no
  settings). Expected: a `*.vercel.app` URL that answers 200 and shows the site.
- [ ] **Step 3: Domain.** Add `www.ernestojaramillo.cl` and `ernestojaramillo.cl` in the Vercel project's Domains
  screen, apex redirecting to www. Read the exact DNS values Vercel shows there; Ernesto enters them in Wix DNS
  (Wix may first require disconnecting the domain from the Wix site; check the live Wix UI, mark unseen screens
  *(unverified)*). Expected: `nslookup` returns Vercel's records and `curl -I https://www.ernestojaramillo.cl` is 200
  over HTTPS.

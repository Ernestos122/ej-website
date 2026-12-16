# Ernesto's Corner of the Web

My personal homepage, `www.ernestojaramillo.cl`: who I am, what's on my mind, and the wargames and apps I build.
GeoCities look, modern insides: [Astro](https://astro.build), static HTML, zero JavaScript shipped, hosted on Vercel.

## Run it

```sh
npm install
npm run dev        # http://localhost:4321, reloads as you edit
npm test           # builds the site, then checks the output
npm run check-links  # pings every project URL and repo link
```

Needs Node 22.23.4 or newer.

## Add a project

Add one entry to `src/data/projects.json`:

```json
{
  "id": "my-new-thing",
  "name": "My New Thing",
  "section": "wargames",
  "blurb": "One line about what it is.",
  "url": "https://my-new-thing.vercel.app",
  "repo": "https://github.com/Ernestos122/my-new-thing"
}
```

- `section`: `wargames` or `other`.
- `url`: optional; leave it out if it isn't online yet. A malformed URL fails the build.
- `repo`: only for public repos (a private one is a 404 for visitors).
- `"offline": true`: shows "offline" and no link. `npm run check-links` tells you when it's back.
- `"star": true`: shows "★ my own game" and sorts it first.
- `"hub": true`: puts it at the very top, above the starred ones.

## Write in the mental space

Add a Markdown file to `src/content/mental-space/`. The file name becomes the URL
(`painting-table.md` → `/mental-space/painting-table/`).

```md
---
title: What's on my painting table
date: 2026-11-28
---

Whatever is on your mind.
```

The three example posts have `placeholder: true`, which shows a PLACEHOLDER badge: replace or delete them.
About me lives in `src/content/about.md`.

## Deploy

Push to `main`. Vercel builds and publishes it; every other branch gets a preview URL.

## Where things are

| Path | What |
|---|---|
| `src/layouts/Retro.astro` | Page shell: head/meta, banner, nav, footer |
| `src/styles/retro.css` | All the 1999 |
| `src/pages/index.astro` | Home page |
| `src/pages/mental-space/[id].astro` | One page per post |
| `src/content.config.ts` | Data schemas for projects and posts |
| `public/og.png` | Link preview image (1200×630) |
| `tests/` | `node:test` checks on the built site and the link checker |

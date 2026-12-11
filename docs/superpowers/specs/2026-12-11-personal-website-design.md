# Personal website (ernestojaramillo.cl) - design

Date: 2026-12-11. Status: draft, awaiting Ernesto's approval.

## Intent

A personal space that shows people who Ernesto really is: what he loves, what he builds for fun, how his head works.
Not a portfolio or a recruiter page. Styled like a late-1990s GeoCities homepage, built with modern tooling.
Domain already bought: `ernestojaramillo.cl` (DNS currently on Wix).

## Goals

- An "About me / mental space" section as the heart of the site. **Placeholder text with example entries for now**;
  Ernesto replaces them with his own words later.
- A projects section listing his projects with live URLs, wargames in the spotlight.
- Experience: one link to the existing CV site, no copy.
- GeoCities look: tiled background, `<marquee>` banner, blinking/glitter text, emoji in place of old GIFs,
  decorative visitor counter, "best viewed in Netscape" footer.
- Modern goods (agreed list):
  1. Content as files: projects as a typed collection (bad URL fails the build); mental-space posts as Markdown.
  2. Shared layout component (nav, marquee, footer written once).
  3. Mobile-friendly.
  4. Accessible: `prefers-reduced-motion` stops marquee/blink/glitter; semantic HTML; readable contrast.
  5. Share preview card (Open Graph title/description/image), favicon, sitemap.
  6. Dead-link check script that pings every project URL.
  7. Vercel hosting: HTTPS, preview URL per push, rollback.

## Non-goals (v1)

Guestbook, comments, CMS, real visitor counter, Vercel Web Analytics (one-step add later), Spanish version.

## Anti-goals

- Fake "true self" content presented as Ernesto's own: every placeholder is visibly a placeholder.
- Shipping a JS framework runtime to visitors for a text page.
- Old GeoCities GIFs of unclear copyright.

## Approaches considered

| Approach | Trade-off | Picked |
|---|---|---|
| Hand-written HTML + CSS | Most authentic, zero deps, but none of the modern goods | No |
| Next.js | Known to Ernesto, but ships React runtime, heavier than needed | No |
| **Astro** | Components, TypeScript, content collections, hot reload; outputs static HTML with zero JS by default; native on Vercel | **Yes** (Ernesto, 2026-12-11) |

## Decided

- **Stack:** Astro, static output, deployed on Vercel from a GitHub repo `Ernestos122/ej-website`.
- **Pages:** home (`/`) with side nav to sections: About me, Mental space (latest posts), Wargames, Other projects,
  CV link. Each mental-space post gets its own page (`/mental-space/<slug>`).
- **Language:** English.
- **Project list (v1):**

  | Section | Project | URL | Shown as |
  |---|---|---|---|
  | Wargames | Null Signal (his own skirmish wargame, starred) | https://null-signal-rose.vercel.app | live |
  | Wargames | Voidbreak | https://voidbreak.vercel.app | live |
  | Wargames | Pulp Alley Forge | https://pulp-alley-league-builder.vercel.app | live |
  | Wargames | Beamstrike Companion | https://beamstrike-companion.vercel.app | live |
  | Wargames | Battlestations Companion | https://battlestations-companion-app.vercel.app | live |
  | Wargames | Force on Force app | https://forceonforceapp.vercel.app | offline (404 on 2026-12-11), no link |
  | Wargames | Mothership RPG tools | none | no link |
  | Wargames | play-shelf-buddy | none | no link |
  | Other | Next.js blog | https://nextjs-personal-blog-app-ej.vercel.app | live |
  | Other | NestJS blog | https://nestjs-personal-blog-app-ej.vercel.app | offline (404 on 2026-12-11), no link |
  | Other | CV | https://my-own-cv-five.vercel.app | live, also the "Experience" link |

  Left out on purpose: school, work and empty repos (Moodle, CDC report, ArqSistema, Salesforce repos, demo-app,
  React, Python, codespaces-blank).
- **Blurbs:** one line per project, written from each repo's description/README.
- **Code links:** only for public repos (Null Signal, Pulp Alley Forge, Beamstrike, both blogs). Private repos show
  the live link only.

## Going live (each step confirmed with Ernesto when reached)

1. Create GitHub repo `Ernestos122/ej-website` and push.
2. Import the repo in Vercel (dashboard).
3. In Wix DNS, point `@` and `www` at Vercel (exact values read from Vercel's domain screen at that time).

## Left to the builder

Exact palette, fonts and tile pattern within the GeoCities brief; component split; data schema field names;
link-check script output format; placeholder wording (must read as obvious examples).

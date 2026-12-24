# Portfolio

[![CI/CD](https://github.com/nimishog/Portfolio/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/nimishog/Portfolio/actions/workflows/ci.yml)

Personal site of Nimish Awasthi, live at **[nimish-awasthi.vercel.app](https://nimish-awasthi.vercel.app)**.

It has a home page and a case study for each project: the problem, how it works, measured results and what went wrong.

| Light | Dark |
|---|---|
| ![Home page, light theme](docs/home-light.png) | ![Home page, dark theme](docs/home-dark.png) |

## How it's built

- **Static [Astro](https://astro.build) site.** No UI framework; one small script handles the sound, doodling and theme.
- **Pencil sound without an audio file.** `src/pencil.js` shapes filtered noise into short strokes with the Web Audio API. It plays when the name is rewritten and when you drag on empty paper to doodle.
- **Readable by search and answer engines.** Each page has a canonical URL, link-preview image and JSON-LD (`Person`, `ProfilePage`, `FAQPage`, `TechArticle` and more). There is also a sitemap, `robots.txt` and [`llms.txt`](https://nimish-awasthi.vercel.app/llms.txt).
- **Accessible.** Keyboard focus styles, reduced-motion support, light and dark themes, and a sound toggle.
- **Fast.** Lighthouse scored 100 for performance, accessibility, best practices and SEO on the home page and a case study (local build, December 2026).

## Run it

Needs Node 22.23.4 or newer.

```bash
npm install
cp .env.example .env   # optional: set CONTACT_EMAIL
npm run dev
npm run build          # output in dist/
```

| Setting | What it does |
|---|---|
| `CONTACT_EMAIL` | Turns on the email links, which copy the address when clicked. Empty hides them. |
| `SITE_URL` | Address used in canonical links, previews and the sitemap. Defaults to the Vercel address. |

## Edit it

| To change | Edit |
|---|---|
| Name, links, description, Q&A | `src/data/site.js` |
| Projects and case studies | `src/data/projects.js`, with screenshots in `src/assets/` |
| Timeline and skills | `src/pages/index.astro` |
| Drawings | `src/components/Art.astro` |
| Colours and layout | `src/styles.css` |
| Resume | `public/nimish-awasthi-resume.pdf` |
| Link-preview images | `scripts/og.mjs`, then `npm run og` (needs `npx playwright install chromium`) |

## Test

```bash
npx playwright install chromium   # once
npm test
```

This builds the site and checks every page in a browser: errors, links, metadata, structured data, accessibility in both themes, phone width, sound and theme settings.

## Deploy

Every push to `main` runs [CI/CD](.github/workflows/ci.yml):

1. **Test.** If anything fails, nothing is deployed.
2. **Deploy** to Vercel.
3. **Check the live site.** If it isn't serving the new version correctly, the previous one is restored.

Pull requests run the tests only.

The workflow reads these from the repository's Actions settings:

| Name | Kind |
|---|---|
| `VERCEL_TOKEN` | Secret, from [vercel.com/account/tokens](https://vercel.com/account/tokens) |
| `CONTACT_EMAIL` | Secret; ends up visible on the site |
| `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` | Variables |

To deploy by hand, install the Vercel CLI, run `vercel login` and `vercel link`, then `npm run deploy`. It uses `CONTACT_EMAIL` from `.env`.

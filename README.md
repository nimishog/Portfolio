# Portfolio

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
| `CONTACT_EMAIL` | Turns on the email links. Empty hides them. |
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
| Link-preview images | `scripts/og.mjs`, then `npm run og` (needs Playwright) |

## Deploy

```bash
npm i -g vercel && vercel login   # once
npm run deploy
```

This builds locally, so `.env` is used and never uploaded as a setting. Pushing to GitHub does not deploy. If you connect the repository to Vercel for automatic deploys, add `CONTACT_EMAIL` in the project's environment variables first.

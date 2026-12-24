# Portfolio

Personal site of Nimish Awasthi: a static [Astro](https://astro.build) site with a case study for each project.

```bash
npm install
npm run dev       # local preview
npm run build     # output in dist/
```

- Content: `src/data/site.js` and `src/data/projects.js`
- `CONTACT_EMAIL` (in `.env` or the host's settings) turns on the email links
- `SITE_URL` sets the address used in canonical links and the sitemap
- `npm run og` redraws the link-preview images (needs Playwright)

import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Set SITE_URL when the address changes (custom domain etc.); every canonical URL follows it.
export default defineConfig({
  site: process.env.SITE_URL || 'https://nimish-awasthi.vercel.app',
  trailingSlash: 'never',
  build: { format: 'file', inlineStylesheets: 'always' },
  integrations: [sitemap()],
});

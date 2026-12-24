import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const pages = ['/', '/projects/distributed-legal-rag', '/projects/driftguard', '/projects/curacare'];
const site = 'https://nimish-awasthi.vercel.app';

for (const path of pages) {
  test.describe(path, () => {
    test('loads cleanly with complete metadata', async ({ page }) => {
      const errors = [];
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      page.on('pageerror', (e) => errors.push(String(e)));
      page.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
      await page.goto(path, { waitUntil: 'networkidle' });
      expect(errors).toEqual([]);

      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', site + path);
      const description = await page.locator('meta[name=description]').getAttribute('content');
      expect(description.length).toBeGreaterThan(50);
      expect(description.length).toBeLessThanOrEqual(170);
      await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /^index/);
      const image = await page.locator('meta[property="og:image"]').getAttribute('content');
      expect((await page.request.get(new URL(image).pathname)).status()).toBe(200);

      const data = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
      const types = data['@graph'].map((n) => n['@type']);
      expect(types).toEqual(expect.arrayContaining(['Person', 'WebSite', path === '/' ? 'FAQPage' : 'TechArticle']));
    });

    test('internal links and anchors work', async ({ page }) => {
      await page.goto(path);
      const links = await page.evaluate(() => [...new Set([...document.links].filter((a) => a.origin === location.origin).map((a) => a.pathname + a.hash))]);
      for (const link of links) {
        const [p, hash] = link.split('#');
        const res = await page.request.get(p);
        expect(res.status(), link).toBe(200);
        if (hash) expect(await res.text(), link).toContain(`id="${hash}"`);
      }
    });

    test('external links, and only those, open in a new tab', async ({ page }) => {
      await page.goto(path);
      const wrong = await page.evaluate(() => [...document.links]
        .filter((a) => a.protocol.startsWith('http') && (a.origin !== location.origin) !== (a.target === '_blank')).map((a) => a.href));
      expect(wrong).toEqual([]);
    });

    for (const colorScheme of ['light', 'dark']) {
      test(`is accessible in ${colorScheme}`, async ({ page }) => {
        await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
        await page.goto(path);
        const { violations } = await new AxeBuilder({ page }).analyze();
        expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
      });
    }

    test('fits a 360px phone', async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 740 });
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    });
  });
}

test('visible answers match the FAQ data', async ({ page }) => {
  await page.goto('/');
  const data = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
  const faq = data['@graph'].find((n) => n['@type'] === 'FAQPage').mainEntity;
  expect(await page.locator('.faq summary').allTextContents()).toEqual(faq.map((q) => q.name));
  expect(await page.locator('.faq p').allTextContents()).toEqual(faq.map((q) => q.acceptedAnswer.text));
});

test('email links copy the address', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  for (const [area, name] of [['#contact', 'Copy my email'], ['footer', 'Copy email']]) {
    await page.evaluate(() => navigator.clipboard.writeText(''));
    const link = page.locator(area).getByRole('link', { name });
    await expect(link).toHaveAttribute('href', 'mailto:test@example.com'); // still works without JavaScript
    await link.click();
    await expect(page.getByRole('status')).toHaveText('Copied test@example.com');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('test@example.com');
  }
  await expect(page.getByRole('status')).toBeEmpty();
});

test('resume downloads', async ({ page }) => {
  const pdf = await page.request.get('/nimish-awasthi-resume.pdf');
  expect(pdf.status()).toBe(200);
  expect((await pdf.body()).subarray(0, 5).toString()).toBe('%PDF-');
});

test('pencil sound plays on request, and mute is remembered', async ({ page }) => {
  await page.addInitScript(() => {
    window.played = 0;
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...a) { window.played++; return start.apply(this, a); };
  });
  await page.goto('/');
  expect(await page.evaluate(() => window.played)).toBe(0);
  await page.locator('#rewrite').click();
  await expect.poll(() => page.evaluate(() => window.played)).toBe(1);
  await page.locator('#sound').click();
  await page.locator('#rewrite').click();
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => window.played)).toBe(1);
  await page.reload();
  await expect(page.locator('#sound')).toHaveAttribute('aria-pressed', 'false');
});

test('theme choice is remembered', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await page.locator('#theme').click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('search and answer engine files are served', async ({ request }) => {
  const map = await (await request.get('/sitemap-0.xml')).text();
  for (const p of pages) expect(map).toContain(`<loc>${site}${p}</loc>`);
  expect(await (await request.get('/robots.txt')).text()).toContain(`Sitemap: ${site}/sitemap-index.xml`);
  expect(await (await request.get('/llms.txt')).text()).toContain('# Nimish Awasthi');
  const missing = await request.get('/no-such-page');
  expect(missing.status()).toBe(404);
  expect(await missing.text()).toContain('noindex');
});

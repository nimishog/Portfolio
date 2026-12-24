// Draws the 1200x630 link-preview images. Run after changing a project's headline figures: npm run og
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const f64 = (p) => readFileSync(new URL(`../node_modules/@fontsource/${p}`, import.meta.url)).toString('base64');
const hand = f64('gochi-hand/files/gochi-hand-latin-400-normal.woff2'), text = f64('atkinson-hyperlegible/files/atkinson-hyperlegible-latin-400-normal.woff2');
const cards = [
  ['home', 'Nimish Awasthi', 'AI and backend systems, built and load-tested', 'Open to internships'],
  ['distributed-legal-rag', 'Distributed Legal RAG', 'Recall@5 on a 100-question benchmark', '0.33 → 0.72'],
  ['driftguard', 'DriftGuard', 'Accuracy after automatic retraining on simulated drift', '47% → 94%'],
  ['curacare', 'CuraCare', 'Requests per second in load tests', '420 → 2,000'],
];
mkdirSync('public/og', { recursive: true });
const b = await chromium.launch(), page = await b.newPage({ viewport: { width: 1200, height: 630 } });
for (const [file, h, p, big] of cards) {
  await page.setContent(`<style>@font-face{font-family:H;src:url(data:font/woff2;base64,${hand})}@font-face{font-family:T;src:url(data:font/woff2;base64,${text})}
  body{margin:0;height:630px;box-sizing:border-box;padding:80px;background:#f8f9f3;background-image:linear-gradient(#dfe8dc 1px,transparent 1px),linear-gradient(90deg,#dfe8dc 1px,transparent 1px);background-size:35px 35px;color:#1c2833;display:flex;flex-direction:column;justify-content:space-between}
  h1{font:400 118px/1 H;margin:0}p{font:38px/1.3 T;margin:18px 0 0}b{font:400 104px/1 H;color:#c02f1d}small{font:30px T}</style>
  <div><h1>${h}</h1><p>${p}</p></div><div style="display:flex;justify-content:space-between;align-items:end"><b>${big}</b><small>${file === 'home' ? '' : 'Nimish Awasthi'}</small></div>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `public/og/${file}.png` });
}
await b.close();

// Checks a deployed site. Usage: node scripts/smoke.mjs https://site [expected 7-character commit]
const [base, sha] = process.argv.slice(2);
const checks = [
  ['/', (t) => t.includes('Nimish Awasthi') && t.includes('href="mailto:') && (!sha || t.includes(`name="version" content="${sha}"`))],
  ['/projects/distributed-legal-rag', (t) => t.includes('What I measured')],
  ['/projects/driftguard', (t) => t.includes('What I measured')],
  ['/projects/curacare', (t) => t.includes('What I measured')],
  ['/sitemap-index.xml', (t) => t.includes('<sitemap>')],
  ['/llms.txt', (t) => t.startsWith('# Nimish Awasthi')],
  ['/nimish-awasthi-resume.pdf', (t) => t.startsWith('%PDF-')],
];
let bad = [];
for (let attempt = 1; attempt <= 8; attempt++) {
  bad = [];
  for (const [path, ok] of checks) {
    try {
      const res = await fetch(base + path, { cache: 'no-store' });
      if (res.status !== 200 || !ok(await res.text())) bad.push(`${path} (${res.status})`);
    } catch (e) { bad.push(`${path} (${e.message})`); }
  }
  if (!bad.length) { console.log(`Smoke test passed: ${base}${sha ? ` is serving ${sha}` : ''}`); process.exit(0); }
  if (attempt < 8) await new Promise((r) => setTimeout(r, 5000));
}
console.error(`Smoke test failed for ${base}: ${bad.join(', ')}`);
process.exit(1);

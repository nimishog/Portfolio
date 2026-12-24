import { me, faq } from '../data/site.js';
import { projects } from '../data/projects.js';
export const GET = ({ site }) => {
  const u = (p) => new URL(p, site).href;
  return new Response(`# ${me.name}

> ${me.description}

- GitHub: ${me.github}
- LinkedIn: ${me.linkedin}
- Resume: ${u(me.resume)}

## Projects

${projects.map((p) => `- [${p.name}](${u(`/projects/${p.slug}`)}): ${p.line} Key result: ${p.big} (${p.bigLabel}). Code: ${p.repo}`).join('\n')}

## Questions

${faq.map((f) => `### ${f.q}\n\n${f.a}`).join('\n\n')}
`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};

import { readFile, writeFile, mkdir, cp } from 'node:fs/promises';
import { root, tools } from './record.mjs';
import { readReceipts } from '../lib/catalog.mjs';

import { escapeHtml as escape, readWorkflows, renderGuide } from '../lib/workflows.mjs';

const lessons = JSON.parse(await readFile(new URL('data/lessons.json', root), 'utf8'));
const kit = JSON.parse(await readFile(new URL('data/kit.json', root), 'utf8'));
const receipts = readReceipts(await readFile(new URL('data/activity.jsonl', root), 'utf8'), tools);
const cards = tools.map(tool => `<article class="tool-entry" data-tool-id="${escape(tool.id)}" data-category="${escape(tool.category)}"><div class="tool-title"><h3>${escape(tool.name)}</h3><span class="status ${tool.status.toLowerCase()}">${escape(tool.status)}</span></div><p class="tool-rating">${escape(tool.rating)}</p><p class="tool-summary">${escape(tool.short)}</p><details><summary>Evidence</summary><p>${escape(tool.summary)}</p><p><strong>Evidence:</strong> ${escape(tool.evidence)}</p><p><strong>Limit:</strong> ${escape(tool.limit)}</p></details><div class="tool-actions"><a href="${escape(tool.url)}">Source</a>${tool.command ? `<button hidden class="copy-command" type="button" data-copy="${escape(tool.command)}" aria-label="Copy ${escape(tool.name)} example command">Copy</button>` : ''}</div>${tool.command ? `<code hidden class="tool-command">${escape(tool.command)}</code>` : ''}</article>`).join('\n');
const path = lessons.map(lesson => `<li><details><summary><h3>${escape(lesson.title)}</h3><time class="lesson-date" datetime="${escape(lesson.date)}">${new Date(lesson.date+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})}</time></summary><p>${escape(lesson.body)}</p><span class="lesson-tag">${escape(lesson.tag)}</span></details></li>`).join('\n');
const { siteUrl } = JSON.parse(await readFile(new URL('package.json', root), 'utf8'));
const workflows = await readWorkflows(root);
const canonical = path => new URL(path, siteUrl).href;
const sitemapUrls = [canonical('./'), ...workflows.map(({ slug }) => canonical(`workflows/${slug}/`))];
const workflowIndex = workflows.map(({ slug, title, description }) => ({
  title, description, html: `./${slug}/`, markdown: `./${slug}/guide.md`,
}));
const workflowLinks = workflows.map(({ slug, title, description, source }) => {
  const searchText = source.replace(/^```sh\n[\s\S]*?\n```$/gm, '').replace(/[^\p{L}\p{N}.:-]+/gu, ' ');
  return `<li data-workflow-search="${escape(searchText)}"><h3><a href="./workflows/${slug}/">${escape(title)}</a></h3><p>${escape(description)}</p></li>`;
}).join('\n');
let html = await readFile(new URL('index.html', root), 'utf8');
const replacements = { CANONICAL_URL:escape(sitemapUrls[0]), WORKFLOWS:workflowLinks, TOOL_COUNT:tools.length, TOOLS:cards, LESSONS:path, RECEIPT_SUMMARY:receipts.length ? `${receipts.length} safe command receipts. Only tool, category, outcome and date are recorded.` : 'The log is ready. Unknown historical calls are not counted.', KIT_SUMMARY:kit.revision ? `Policy version ${kit.policyVersion}, checked ${kit.checkedOn}. Source revision ${kit.revision.slice(0,12)}.` : 'No source sync has been recorded yet. The journal does not imply current kit coverage.', KIT_URL:kit.sourceUrl };
for (const [key, value] of Object.entries(replacements)) html = html.replaceAll(`{{${key}}}`, () => value);
if (/\{\{[A-Z_]+\}\}/.test(html)) throw new Error('Unresolved page template field.');
await mkdir(new URL('dist/', root), { recursive:true });
await writeFile(new URL('dist/index.html', root), html);
const sitemapEntries = sitemapUrls.map(url => `  <url><loc>${escape(url)}</loc></url>`).join('\n');
await writeFile(new URL('dist/sitemap.xml', root),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapEntries}\n</urlset>\n`);
await writeFile(new URL('dist/robots.txt', root), `User-agent: *\nDisallow:\n\nSitemap: ${canonical('sitemap.xml')}\n`);

for (const file of ['styles.css','tokens.css','base.css']) await cp(new URL(file, root), new URL('dist/'+file, root));
await cp(new URL('app.js', root), new URL('dist/app.js', root));
for (const directory of ['assets','data','lib']) await cp(new URL(directory, root), new URL(`dist/${directory}`, root), { recursive:true });
console.log(`Built a static field guide with ${tools.length} tools and ${lessons.length} reviewed lessons.`);

const guideTemplate = await readFile(new URL('scripts/workflow-page.html', root), 'utf8');
await cp(new URL('workflow-search.js', root), new URL('dist/workflow-search.js', root));
await mkdir(new URL('dist/workflows/', root), { recursive: true });
await writeFile(new URL('dist/workflows/index.json', root), `${JSON.stringify(workflowIndex, null, 2)}\n`);
for (const { slug, title, description, source, body } of workflows) {
  const directory = new URL(`dist/workflows/${slug}/`, root);
  const fields = {
    CANONICAL_URL: escape(canonical(`workflows/${slug}/`)),
    TITLE: escape(title),
    DESCRIPTION: escape(description),
    SOURCE_URL: `https://github.com/Somamill/dot-agent-toolsuite/blob/main/docs/workflows/${slug}.md`,
    CONTENT: renderGuide(body),
  };
  const page = guideTemplate.replace(/\{\{([A-Z_]+)\}\}/g, (_, field) => fields[field]);
  await mkdir(directory, { recursive: true });
  await writeFile(new URL('index.html', directory), page);
  await writeFile(new URL('guide.md', directory), source);
}

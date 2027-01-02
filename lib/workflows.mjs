import { readFile } from 'node:fs/promises';

const slugs = ['headless-web-testing', 'background-ios-testing', 'background-android-testing', 'shared-policy-verification'];

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

function inline(text) {
  return escapeHtml(text).replace(
    /`([^`]+)`|\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g,
    (_, code, label, url) => code ? `<code>${code}</code>` : `<a href="${url}">${label}</a>`,
  );
}

// The guide format supports paragraphs, headings, lists, and fenced command examples.
export function renderGuide(markdown) {
  return markdown.trim().split(/^```sh\n([\s\S]*?)\n```$/m).map((part, index) => {
    if (index % 2 === 1) {
      return `<pre tabindex="0" aria-label="Shell example"><code>${escapeHtml(part)}</code></pre>`;
    }

    return part.trim().split(/\n\n+/).filter(Boolean).map(block => {
      if (block.startsWith('## ')) {
        return `<h2>${inline(block.slice(3))}</h2>`;
      }
      if (/^(?:- |1\. )/.test(block)) {
        const tag = block.startsWith('- ') ? 'ul' : 'ol';
        const items = block.split('\n').map(line => (
          `<li>${inline(line.replace(/^(?:- |\d+\. )/, ''))}</li>`
        ));
        return `<${tag}>${items.join('')}</${tag}>`;
      }
      return `<p>${inline(block)}</p>`;
    }).join('\n');
  }).join('\n');
}

export async function readWorkflows(root) {
  return Promise.all(slugs.map(async slug => {
    const source = await readFile(new URL(`docs/workflows/${slug}.md`, root), 'utf8');
    const match = /^# ([^\n]+)\n\n([^\n]+)\n\n/.exec(source);
    if (!match) throw new Error(`Workflow ${slug} needs a title and summary.`);
    const [, title, description] = match;
    return { slug, title, description, source, body: source.slice(match[0].length) };
  }));
}

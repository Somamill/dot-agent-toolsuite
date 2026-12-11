export function toolMatcher({ query = '', category = 'All' } = {}) {
  const terms = query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
  return (toolCategory, searchText) =>
    (category === 'All' || toolCategory === category) && terms.every(term => searchText.includes(term));
}

export function filterTools(tools, filters) {
  const matches = toolMatcher(filters);
  return tools.filter(tool => {
    const text = [tool.name, tool.short, tool.summary, tool.evidence, tool.limit, tool.category, tool.status, tool.rating];
    return matches(tool.category, text.join(' ').toLocaleLowerCase());
  });
}

export const kinds = ['availability', 'check', 'build', 'test', 'render', 'automation'];
export function validateReceipt(value, tools) {
  const expected = ['id', 'date', 'tool', 'kind', 'outcome'].sort();
  if (!value || Object.keys(value).sort().join() !== expected.join() ||
      !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(value.id) || !/^\d{4}-\d{2}-\d{2}$/.test(value.date) ||
      !tools.some(tool => tool.id === value.tool) || !kinds.includes(value.kind) ||
      !['passed', 'failed'].includes(value.outcome)) throw new Error('Receipt rejected: only the public allowlisted schema is accepted.');
  return { id:value.id, date:value.date, tool:value.tool, kind:value.kind, outcome:value.outcome };
}

// Older published receipts reference tools missing from the current catalog.
const historicalToolIds = [
  'axe-cli', 'chromatic', 'codex-cli', 'inkscape', 'skills-cli', 'storybook', 'unity-codex-plugin',
];

export function readReceipts(text, tools) {
  const knownTools = [...tools, ...historicalToolIds.map(id => ({ id }))];
  return text.split('\n').filter(line => line.trim())
    .map(line => validateReceipt(JSON.parse(line), knownTools));
}

export function mergeReceipts(...lists) {
  const map = new Map();
  for (const receipt of lists.flat()) {
    const existing = map.get(receipt.id);
    if (existing && JSON.stringify(existing) !== JSON.stringify(receipt)) throw new Error('Conflicting receipt ID; preserve both sources for review.');
    map.set(receipt.id, receipt);
  }
  return [...map.values()].sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
}

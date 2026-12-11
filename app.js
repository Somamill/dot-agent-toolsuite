import { toolMatcher } from './lib/catalog.mjs';

const form = document.querySelector('#tool-filters');
const search = document.querySelector('#tool-search');
const category = document.querySelector('#tool-category');
const count = document.querySelector('#tool-count');
const empty = document.querySelector('#empty-state');
const entries = [...document.querySelectorAll('[data-tool-id]')].map(element => {
  const fields = element.querySelectorAll('h3, .status, .tool-rating, .tool-summary, details p');
  const text = [element.dataset.category, ...Array.from(fields, field => field.textContent)];
  return { element, category: element.dataset.category, searchText: text.join(' ').toLocaleLowerCase() };
});

function update() {
  const matches = toolMatcher({ query: search.value, category: category.value });
  let visible = 0;
  for (const entry of entries) {
    const match = matches(entry.category, entry.searchText);
    entry.element.hidden = !match;
    if (match) visible++;
  }
  count.textContent = `Showing ${visible} of ${entries.length} tools`;
  empty.hidden = visible !== 0;
}

form.hidden = false;
search.addEventListener('input', update);
category.addEventListener('change', update);
form.addEventListener('submit', event => event.preventDefault());
form.addEventListener('reset', () => {
  search.focus();
  setTimeout(update, 0);
});
update();

document.querySelectorAll('[data-copy]').forEach(button => {
  button.hidden = false;
  button.addEventListener('click', async () => {
    const status = document.querySelector('#copy-status');
    const code = button.closest('.tool-entry').querySelector('.tool-command');
    code.hidden = false;
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      status.textContent = 'Command copied. Review its arguments before running it.';
    } catch {
      const selection = window.getSelection();
      const range = document.createRange(); range.selectNodeContents(code);
      selection.removeAllRanges(); selection.addRange(range);
      status.textContent = 'Clipboard access is unavailable. The command is selected for manual copying.';
    }
  });
});

const tabs = [...document.querySelectorAll('[data-workflow]')];
const panels = [...document.querySelectorAll('[data-panel]')];
document.querySelector('.workflow-tabs').setAttribute('role', 'tablist');
function activate(tab, focus = false) {
  tabs.forEach(item => { const selected = item === tab; item.setAttribute('aria-selected', String(selected)); item.tabIndex = selected ? 0 : -1; });
  panels.forEach(panel => { panel.hidden = panel.dataset.panel !== tab.dataset.workflow; });
  if (focus) tab.focus();
}
tabs.forEach((tab, index) => {
  tab.setAttribute('role', 'tab'); tab.id = `tab-${tab.dataset.workflow}`; tab.setAttribute('aria-controls', `flow-${tab.dataset.workflow}`);
  tab.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    activate(tab);
    if (location.hash !== tab.hash) history.pushState(null, '', tab.hash);
  });
  tab.addEventListener('keydown', event => {
    let next;
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    if (next !== undefined) {
      event.preventDefault();
      const target = tabs[next];
      activate(target, true);
      if (location.hash !== target.hash) history.replaceState(null, '', target.hash);
    }
  });
});
panels.forEach(panel => { panel.setAttribute('role', 'tabpanel'); panel.setAttribute('aria-labelledby', `tab-${panel.dataset.panel}`); });
function restoreWorkflow() {
  activate(tabs.find(tab => tab.hash === location.hash) || tabs[0]);
}
window.addEventListener('hashchange', restoreWorkflow);
restoreWorkflow();

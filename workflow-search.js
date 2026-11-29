const search = document.querySelector('#workflow-search');
const status = document.querySelector('#workflow-search-status');
const entries = [...document.querySelectorAll('[data-workflow-search]')];
const empty = document.querySelector('#workflow-search-empty');

function updateResults() {
  const terms = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
  let matches = 0;
  for (const entry of entries) {
    const text = entry.dataset.workflowSearch.toLowerCase();
    entry.hidden = !terms.every(term => text.includes(term));
    if (!entry.hidden) matches++;
  }
  status.textContent = `${matches} ${matches === 1 ? 'workflow' : 'workflows'}`;
  empty.hidden = matches !== 0;
}

search.addEventListener('input', updateResults);
updateResults();
search.closest('div').hidden = false;

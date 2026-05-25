import {
  dryRunWorkflow,
  parseWorkflow,
  renderWorkflowHtml,
  validateWorkflow,
  workflowToMermaid
} from '../../packages/core/src/index.js';
import { renderMermaidDiagrams } from './mermaid-renderer.js';

const examples = {
  navigation: `workflow "Product detail click"
  saveSelected: saveData
    target "global"
    key "selectedProductId"
    data "= item.id"
  openDetail: activity "screens/product-detail.xconj"
    after saveSelected`,
  api: `workflow "Load home feed"
  loadHome: callApi GET "/api/home"
    parameter {"limit":20}
    success
      bindProducts: setNewData
        target "self.productList"
        data "= record.responseData.products"
      showReady: toast "Home feed loaded"
    failure
      showError: toast "Could not load home feed"`,
  shell: `workflow "Package release dry-run"
  install: command "npm install"
  test: command "npm test"
    after install
  pack: command "npm pack --dry-run"
    after test
  publish: command "npm publish"
    after pack`,
  json: JSON.stringify({
    type: 'batch',
    mode: 'queue',
    actions: [
      { type: 'saveData', target: 'global', key: 'selectedProductId', data: '= item.id' },
      { type: 'activity', xcon: 'screens/product-detail.xconj' }
    ]
  }, null, 2)
};

const source = document.querySelector('#source');
const fixture = document.querySelector('#fixture');
const output = document.querySelector('#output');
const title = document.querySelector('#title');
const state = { tab: 'diagram', workflow: null, diagnostics: [], trace: null, mermaid: '' };

source.value = examples.navigation;
fixture.value = JSON.stringify({
  item: { id: 'prd-001', title: 'Solitaire ring' },
  record: { responseData: { products: [{ id: 'prd-001' }] } }
}, null, 2);

document.querySelector('#run').addEventListener('click', render);
document.querySelector('#format').addEventListener('click', formatJson);
document.querySelectorAll('.tab').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach((tab) => tab.classList.remove('active'));
    button.classList.add('active');
    state.tab = button.dataset.tab;
    paint();
  });
});
document.querySelectorAll('.example').forEach((button) => {
  button.addEventListener('click', () => {
    const key = button.dataset.example;
    source.value = examples[key];
    title.textContent = key === 'json' ? 'workflow.json' : `${key}.workflow`;
    render();
  });
});

source.addEventListener('input', debounce(render, 250));
render();

function render() {
  try {
    JSON.parse(fixture.value || '{}');
    state.workflow = parseWorkflow(source.value);
    state.diagnostics = validateWorkflow(state.workflow);
    state.trace = dryRunWorkflow(state.workflow);
    state.mermaid = workflowToMermaid(state.workflow);
  } catch (error) {
    state.workflow = null;
    state.diagnostics = [{ severity: 'error', code: 'parse-error', message: error.message, path: 'source' }];
    state.trace = null;
    state.mermaid = '';
  }
  paint();
}

function paint() {
  if (!state.workflow) {
    output.innerHTML = `<pre>${escapeHtml(JSON.stringify(state.diagnostics, null, 2))}</pre>`;
    return;
  }
  if (state.tab === 'diagram') {
    output.innerHTML = renderWorkflowHtml(state.workflow, { diagnostics: state.diagnostics });
  } else if (state.tab === 'lint') {
    output.innerHTML = `<pre>${escapeHtml(JSON.stringify(state.diagnostics, null, 2))}</pre>`;
  } else if (state.tab === 'trace') {
    output.innerHTML = `<pre>${escapeHtml(JSON.stringify(state.trace, null, 2))}</pre>`;
  } else {
    output.innerHTML = [
      '<div class="mermaid-panel">',
      '<h2>Mermaid Diagram</h2>',
      `<div class="mermaid-diagram" data-mermaid-source="${escapeHtml(state.mermaid)}"><div class="empty">Loading diagram...</div></div>`,
      '<h2>Mermaid Source</h2>',
      `<pre class="mermaid-source">${escapeHtml(state.mermaid)}</pre>`,
      '</div>'
    ].join('');
    void renderMermaidDiagrams(output);
  }
}

function formatJson() {
  try {
    source.value = JSON.stringify(JSON.parse(source.value), null, 2);
    render();
  } catch {
    try {
      fixture.value = JSON.stringify(JSON.parse(fixture.value), null, 2);
    } catch {
      // Ignore non-JSON SKETCH.
    }
  }
}

function debounce(fn, ms) {
  let timer = 0;
  return () => {
    clearTimeout(timer);
    timer = setTimeout(fn, ms);
  };
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

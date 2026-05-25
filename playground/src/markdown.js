import {
  dryRunWorkflow,
  parseWorkflow,
  renderWorkflowHtml,
  validateWorkflow,
  workflowToMermaid
} from '../../packages/core/src/index.js';
import { renderMermaidDiagrams } from './mermaid-renderer.js';

const sourceEl = document.querySelector('#source');
const renderedEl = document.querySelector('#rendered');
const markdownUrl = new URL('../examples/markdown/workflow-report.md', window.location.href);

loadMarkdownReport();

async function loadMarkdownReport() {
  try {
    const response = await fetch(markdownUrl);
    if (!response.ok) {
      throw new Error(`Could not load markdown report: ${response.status}`);
    }
    const markdown = await response.text();
    sourceEl.textContent = markdown;
    renderedEl.innerHTML = renderMarkdown(markdown);
    await renderMermaidDiagrams(renderedEl);
  } catch (error) {
    sourceEl.textContent = '';
    renderedEl.innerHTML = `<div class="empty">${escapeHtml(error.message)}</div>`;
  }
}

function renderMarkdown(markdown) {
  const blocks = splitMarkdown(markdown);
  return blocks.map((block) => {
    if (block.type === 'heading') {
      const level = Math.min(2, Math.max(1, block.level));
      return `<h${level}>${escapeHtml(block.text)}</h${level}>`;
    }
    if (block.type === 'paragraph') {
      return `<p>${escapeHtml(block.text)}</p>`;
    }
    if (block.type === 'workflow') {
      return renderWorkflowBlock(block.info, block.code);
    }
    return `<pre><code>${escapeHtml(block.code)}</code></pre>`;
  }).join('');
}

function splitMarkdown(markdown) {
  const blocks = [];
  const lines = String(markdown || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  let paragraph = [];
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const fence = line.match(/^```(\S*)\s*$/);
    if (fence) {
      flushParagraph(blocks, paragraph);
      paragraph = [];
      const info = fence[1] || '';
      const code = [];
      index += 1;
      while (index < lines.length && !/^```\s*$/.test(lines[index])) {
        code.push(lines[index]);
        index += 1;
      }
      blocks.push({
        type: isWorkflowFence(info) ? 'workflow' : 'code',
        info,
        code: code.join('\n')
      });
      continue;
    }
    const heading = line.match(/^(#{1,2})\s+(.+)$/);
    if (heading) {
      flushParagraph(blocks, paragraph);
      paragraph = [];
      blocks.push({ type: 'heading', level: heading[1].length, text: heading[2] });
      continue;
    }
    if (!line.trim()) {
      flushParagraph(blocks, paragraph);
      paragraph = [];
      continue;
    }
    paragraph.push(line.trim());
  }
  flushParagraph(blocks, paragraph);
  return blocks;
}

function flushParagraph(blocks, paragraph) {
  if (paragraph.length > 0) {
    blocks.push({ type: 'paragraph', text: paragraph.join(' ') });
  }
}

function isWorkflowFence(info) {
  return new Set(['xcon-workflow', 'workflow', 'xcon-node', 'xcon-action']).has(info);
}

function renderWorkflowBlock(info, code) {
  try {
    const workflow = parseWorkflow(code);
    const diagnostics = validateWorkflow(workflow);
    const trace = dryRunWorkflow(workflow);
    const mermaid = workflowToMermaid(workflow);
    return [
      '<article class="workflow-block">',
      `<div class="workflow-title"><span>${escapeHtml(info || 'workflow')}</span><span>${diagnostics.length} diagnostics</span></div>`,
      renderWorkflowHtml(workflow, { diagnostics }),
      `<details open><summary>Mermaid Diagram</summary><div class="mermaid-diagram" data-mermaid-source="${escapeHtml(mermaid)}"><div class="empty">Loading diagram...</div></div></details>`,
      `<details><summary>Lint</summary><pre>${escapeHtml(JSON.stringify(diagnostics, null, 2))}</pre></details>`,
      `<details><summary>Dry-run Trace</summary><pre>${escapeHtml(JSON.stringify(trace, null, 2))}</pre></details>`,
      `<details><summary>Mermaid Source</summary><pre>${escapeHtml(mermaid)}</pre></details>`,
      '</article>'
    ].join('');
  } catch (error) {
    return [
      '<article class="workflow-block">',
      `<div class="workflow-title"><span>${escapeHtml(info || 'workflow')}</span><span>parse error</span></div>`,
      `<div class="diag error">${escapeHtml(error.message)}</div>`,
      '</article>'
    ].join('');
  }
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

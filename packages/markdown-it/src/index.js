import {
  parseWorkflow,
  validateWorkflow,
  renderWorkflowHtml,
  dryRunWorkflow,
  workflowToMermaid
} from '@xcon-workflow/core';

const WORKFLOW_FENCES = new Set(['xcon-workflow', 'workflow', 'xcon-node', 'xcon-action']);

export default function xconWorkflowMarkdownIt(md, options = {}) {
  const previousFence = md.renderer.rules.fence;

  md.renderer.rules.fence = function renderFence(tokens, index, rendererOptions, env, self) {
    const token = tokens[index];
    const info = String(token.info || '').trim().split(/\s+/)[0];

    if (!WORKFLOW_FENCES.has(info)) {
      if (previousFence) return previousFence(tokens, index, rendererOptions, env, self);
      return self.renderToken(tokens, index, rendererOptions);
    }

    const source = String(token.content || '').trim();
    try {
      const workflow = parseWorkflow(source);
      const diagnostics = validateWorkflow(workflow);
      const html = renderWorkflowHtml(workflow, { diagnostics });
      const trace = dryRunWorkflow(workflow);
      const mermaid = workflowToMermaid(workflow);
      return [
        '<section class="xcon-workflow-md">',
        html,
        options.showTrace === false ? '' : `<details class="xw-trace"><summary>Dry-run trace</summary><pre><code>${escapeHtml(JSON.stringify(trace, null, 2))}</code></pre></details>`,
        options.showMermaid === false ? '' : `<details class="xw-mermaid"><summary>Mermaid</summary><pre><code>${escapeHtml(mermaid)}</code></pre></details>`,
        '</section>'
      ].join('');
    } catch (error) {
      return `<div class="xcon-workflow-error"><pre>${escapeHtml(error.message)}</pre></div>`;
    }
  };
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}


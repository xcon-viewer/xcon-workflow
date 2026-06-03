import { getActionCategory } from './actions.js';
import { escapeHtml, slug } from './utils.js';

export function buildWorkflowGraph(workflow) {
  const graph = { nodes: [], edges: [] };
  const known = new Set();
  const addActions = (actions, parentId = null, branch = 'sequence') => {
    let previous = null;
    for (const action of actions || []) {
      const id = uniqueId(action.id, known);
      action.__graphId = id;
      graph.nodes.push({
        id,
        actionId: action.id,
        type: action.type,
        label: getNodeLabel(action),
        category: getActionCategory(action.type),
        props: action.props || {}
      });
      if (parentId) graph.edges.push({ from: parentId, to: id, label: branch });
      if (previous) graph.edges.push({ from: previous, to: id, label: 'next' });
      for (const dep of action.after || []) {
        graph.edges.push({ from: dep, to: id, label: 'after', unresolved: true });
      }
      addActions(action.actions, id, 'child');
      addActions(action.success, id, 'success');
      addActions(action.failure, id, 'failure');
      addActions(action.catch, id, 'catch');
      addActions(action.finally, id, 'finally');
      previous = id;
    }
  };
  addActions(workflow.actions || []);
  resolveDependencyEdges(graph);
  return graph;
}

export function workflowToMermaid(workflow, options = {}) {
  const graph = buildWorkflowGraph(workflow);
  const lines = ['flowchart TD'];
  for (const node of graph.nodes) {
    lines.push(`  ${node.id}["${escapeMermaid(`${node.type}\\n${node.label}`)}"]`);
  }
  for (const edge of graph.edges) {
    const label = edge.label && edge.label !== 'next' ? `|${escapeMermaid(edge.label)}|` : '';
    lines.push(`  ${edge.from} -->${label} ${edge.to}`);
  }
  if (options.classes !== false) {
    lines.push('  classDef unsafe fill:#fee2e2,stroke:#ef4444,color:#991b1b;');
    lines.push('  classDef documentation fill:#f8fafc,stroke:#cbd5e1,color:#334155;');
    lines.push('  classDef io fill:#fef3c7,stroke:#f59e0b,color:#92400e;');
    lines.push('  classDef navigation fill:#dbeafe,stroke:#3b82f6,color:#1e3a8a;');
    for (const node of graph.nodes) {
      if (node.category === 'documentation') lines.push(`  class ${node.id} documentation;`);
      if (node.category === 'unsafe') lines.push(`  class ${node.id} unsafe;`);
      if (node.category === 'io') lines.push(`  class ${node.id} io;`);
      if (node.category === 'navigation') lines.push(`  class ${node.id} navigation;`);
    }
  }
  return lines.join('\n');
}

export function renderWorkflowHtml(workflow, options = {}) {
  const graph = buildWorkflowGraph(workflow);
  const nodeHtml = graph.nodes.map((node) => [
    `<div class="xw-node xw-node--${escapeHtml(node.category)}">`,
    `<span class="xw-node-type">${escapeHtml(node.type)}</span>`,
    `<strong>${escapeHtml(node.label || node.actionId)}</strong>`,
    `<small>${escapeHtml(node.actionId)}</small>`,
    '</div>'
  ].join('')).join('');
  const edgeHtml = graph.edges.map((edge) => `<li><code>${escapeHtml(edge.from)}</code> -> <code>${escapeHtml(edge.to)}</code>${edge.label ? ` <span>${escapeHtml(edge.label)}</span>` : ''}</li>`).join('');
  const diagnostics = options.diagnostics || [];
  const diagnosticHtml = diagnostics.length
    ? `<ul class="xw-diagnostics">${diagnostics.map((item) => `<li class="xw-${escapeHtml(item.severity)}">${escapeHtml(item.severity)}: ${escapeHtml(item.message)}</li>`).join('')}</ul>`
    : '';
  return [
    '<div class="xcon-workflow">',
    `<h3>${escapeHtml(workflow.name || 'Workflow')}</h3>`,
    diagnosticHtml,
    '<div class="xw-nodes">',
    nodeHtml,
    '</div>',
    '<details class="xw-edges"><summary>Edges</summary><ul>',
    edgeHtml,
    '</ul></details>',
    '</div>'
  ].join('');
}

function getNodeLabel(action) {
  const props = action.props || {};
  return action.label || props.text || props.note || props.xcon || props.url || props.command || props.message || props.key || action.id;
}

function uniqueId(id, known) {
  let base = slug(id);
  let value = base;
  let suffix = 2;
  while (known.has(value)) {
    value = `${base}_${suffix}`;
    suffix += 1;
  }
  known.add(value);
  return value;
}

function resolveDependencyEdges(graph) {
  const byActionId = new Map(graph.nodes.map((node) => [node.actionId, node.id]));
  const byGraphId = new Map(graph.nodes.map((node) => [node.id, node.id]));
  for (const edge of graph.edges) {
    if (edge.unresolved && byActionId.has(edge.from)) {
      edge.from = byActionId.get(edge.from);
      edge.unresolved = false;
    } else if (edge.unresolved && byGraphId.has(slug(edge.from))) {
      edge.from = byGraphId.get(slug(edge.from));
      edge.unresolved = false;
    }
  }
}

function escapeMermaid(value) {
  return String(value).replace(/"/g, '\\"');
}

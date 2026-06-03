import { buildWorkflowGraph } from './graph.js';

export function dryRunWorkflow(workflow, options = {}) {
  const graph = buildWorkflowGraph(workflow);
  const now = options.now || new Date(0).toISOString();
  return {
    name: workflow.name || 'Workflow',
    executed: false,
    mode: 'dry-run',
    startedAt: now,
    steps: graph.nodes.map((node, index) => ({
      index: index + 1,
      id: node.actionId,
      type: node.type,
      category: node.category,
      status: 'simulated',
      effect: describeEffect(node)
    })),
    edges: graph.edges
  };
}

function describeEffect(node) {
  const props = node.props || {};
  switch (node.type) {
    case 'note':
      return `Would annotate the workflow: ${node.label || props.text || props.note || node.actionId}.`;
    case 'activity':
      return `Would navigate to ${props.xcon || '(missing xcon)'}.`;
    case 'goBack':
      return 'Would request host navigation back.';
    case 'callApi':
      return `Would call ${props.method || 'GET'} ${props.url || '(missing url)'}.`;
    case 'command':
    case 'shell':
      return `Would require an external host executor for command: ${props.command || '(missing command)'}.`;
    case 'saveData':
      return `Would write data to ${props.target || 'local'}${props.key ? `.${props.key}` : ''}.`;
    case 'setObjectValues':
      return `Would update component ${props.target || '(missing target)'}.`;
    case 'setNewData':
      return `Would replace data for ${props.target || '(missing target)'}.`;
    case 'toast':
    case 'alert':
    case 'log':
      return `Would emit ${node.type}: ${props.message || node.label || ''}.`;
    default:
      return `Would process ${node.type} symbolically.`;
  }
}

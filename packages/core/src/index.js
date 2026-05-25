export {
  ACTION_TYPES,
  ALL_ACTION_TYPES,
  KNOWN_ACTION_TYPES,
  SYMBOLIC_ACTION_TYPES,
  UNSAFE_ACTION_TYPES,
  getActionCategory,
  isKnownActionType,
  isUnsafeActionType
} from './actions.js';
export { parseWorkflowSketch } from './parser.js';
export { normalizeAction, normalizeWorkflow } from './normalize.js';
export { validateWorkflow, hasBlockingDiagnostics, repairWorkflow, walkActions } from './validate.js';
export { buildWorkflowGraph, renderWorkflowHtml, workflowToMermaid } from './graph.js';
export { dryRunWorkflow } from './dry-run.js';

export function parseWorkflow(input, options = {}) {
  if (typeof input !== 'string') {
    return normalizeWorkflow(input, options);
  }
  const text = input.trim();
  if (!text) throw new Error('Workflow input is empty.');
  if (text.startsWith('{') || text.startsWith('[')) {
    return normalizeWorkflow(JSON.parse(text), options);
  }
  return parseWorkflowSketch(text);
}

import { normalizeWorkflow } from './normalize.js';
import { parseWorkflowSketch } from './parser.js';


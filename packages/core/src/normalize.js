import { asArray, cloneJson, isPlainObject } from './utils.js';

const BRANCH_KEYS = ['success', 'failure', 'after', 'catch', 'finally'];

export function normalizeWorkflow(input, options = {}) {
  const source = typeof input === 'string' ? JSON.parse(input) : cloneJson(input);
  if (Array.isArray(source)) {
    return {
      type: 'workflow',
      name: options.name || 'Workflow',
      actions: source.map((action, index) => normalizeAction(action, `step${index + 1}`))
    };
  }
  if (source?.type === 'workflow') {
    return {
      type: 'workflow',
      name: source.name || options.name || 'Workflow',
      description: source.description || '',
      actions: asArray(source.actions).map((action, index) => normalizeAction(action, `step${index + 1}`))
    };
  }
  return {
    type: 'workflow',
    name: options.name || source?.name || 'Workflow',
    actions: [normalizeAction(source, source?.id || 'root')]
  };
}

export function normalizeAction(action, fallbackId = 'action') {
  if (!isPlainObject(action)) {
    return {
      id: fallbackId,
      type: 'log',
      label: String(action)
    };
  }

  const copy = cloneJson(action);
  const normalized = {
    id: copy.id || copy.name || fallbackId,
    type: copy.type || 'batch',
    label: copy.label || copy.title || copy.message || copy.text || copy.note || copy.xcon || copy.url || copy.command || '',
    props: isPlainObject(copy.props) ? cloneJson(copy.props) : {},
    actions: [],
    success: [],
    failure: [],
    after: [],
    catch: [],
    finally: []
  };

  for (const [key, value] of Object.entries(copy)) {
    if (['id', 'name', 'type', 'label', 'props', 'actions'].includes(key)) continue;
    if (BRANCH_KEYS.includes(key)) continue;
    normalized.props[key] = value;
  }

  if (Array.isArray(copy.after)) normalized.after = copy.after;
  else if (typeof copy.after === 'string') normalized.after = copy.after.split(/[,\s]+/).filter(Boolean);

  normalized.actions = asArray(copy.actions).map((child, index) => normalizeAction(child, `${normalized.id}_${index + 1}`));
  normalized.success = asArray(copy.success).map((child, index) => normalizeAction(child, `${normalized.id}_success_${index + 1}`));
  normalized.failure = asArray(copy.failure).map((child, index) => normalizeAction(child, `${normalized.id}_failure_${index + 1}`));
  normalized.catch = asArray(copy.catch).map((child, index) => normalizeAction(child, `${normalized.id}_catch_${index + 1}`));
  normalized.finally = asArray(copy.finally).map((child, index) => normalizeAction(child, `${normalized.id}_finally_${index + 1}`));

  return normalized;
}

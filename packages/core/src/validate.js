import { getActionCategory, isKnownActionType, isUnsafeActionType, SYMBOLIC_ACTION_TYPES } from './actions.js';
import { asArray } from './utils.js';

export function validateWorkflow(workflow, options = {}) {
  const diagnostics = [];
  const ids = new Set();
  walkActions(workflow.actions, (action, path) => {
    if (!action.type) {
      diagnostics.push(error('missing-type', path, 'Action requires a type.'));
      return;
    }
    if (!isKnownActionType(action.type)) {
      diagnostics.push(error('unknown-action-type', path, `Unknown action type "${action.type}".`));
    }
    if (isUnsafeActionType(action.type)) {
      diagnostics.push(error('unsafe-action-type', path, `Action "${action.type}" is not available in the public workflow package.`));
    } else if (SYMBOLIC_ACTION_TYPES.has(action.type)) {
      diagnostics.push(info('symbolic-action', path, `Action "${action.type}" is represented symbolically and will not execute.`));
    }
    if (ids.has(action.id)) {
      diagnostics.push(warning('duplicate-id', path, `Duplicate action id "${action.id}".`));
    }
    ids.add(action.id);
    diagnostics.push(...validateActionShape(action, path, options));
  });
  return diagnostics;
}

function validateActionShape(action, path) {
  const diagnostics = [];
  const props = action.props || {};
  switch (action.type) {
    case 'activity':
    case 'makeRoot':
      if (!props.xcon && !action.xcon) {
        diagnostics.push(error('missing-xcon', path, `${action.type} requires xcon.`));
      }
      break;
    case 'callApi':
      if (!props.url && !action.url) {
        diagnostics.push(error('missing-url', path, 'callApi requires url.'));
      }
      break;
    case 'command':
    case 'shell':
      if (!props.command && !action.command) {
        diagnostics.push(error('missing-command', path, `${action.type} requires command.`));
      }
      diagnostics.push(warning('host-execution-required', path, `${action.type} is diagrammed only. Execution is outside this public package.`));
      break;
    case 'saveData':
      if (!props.target && !action.target) {
        diagnostics.push(warning('missing-target', path, 'saveData should specify target such as global or local.'));
      }
      if (!props.key && !action.key) {
        diagnostics.push(warning('missing-key', path, 'saveData should specify key unless it intentionally merges object data.'));
      }
      break;
    case 'setObjectValues':
    case 'setNewData':
      if (!props.target && !action.target) {
        diagnostics.push(error('missing-target', path, `${action.type} requires target.`));
      }
      break;
    case 'batch':
      if (!action.actions.length) {
        diagnostics.push(warning('empty-batch', path, 'batch has no child actions.'));
      }
      break;
  }
  if (getActionCategory(action.type) === 'unknown') {
    diagnostics.push(warning('unknown-category', path, `No category registered for "${action.type}".`));
  }
  return diagnostics;
}

export function hasBlockingDiagnostics(diagnostics) {
  return diagnostics.some((item) => item.severity === 'error');
}

export function repairWorkflow(workflow) {
  const patches = [];
  walkActions(workflow.actions, (action, path) => {
    if (action.type === 'activity' && action.props?.target && !action.props.xcon) {
      patches.push({
        path,
        code: 'activity-target-to-xcon',
        message: 'activity uses xcon for screen navigation. Move target to xcon.',
        patch: { xcon: action.props.target }
      });
    }
    if (action.type === 'batch' && !action.props?.mode) {
      patches.push({
        path,
        code: 'batch-default-mode',
        message: 'batch defaults to queue mode. You may omit mode or set mode to queue explicitly.',
        patch: { mode: 'queue' }
      });
    }
  });
  return patches;
}

export function walkActions(actions, visitor, basePath = 'workflow.actions') {
  for (const [index, action] of asArray(actions).entries()) {
    const path = `${basePath}[${index}]`;
    visitor(action, path);
    walkActions(action.actions, visitor, `${path}.actions`);
    walkActions(action.success, visitor, `${path}.success`);
    walkActions(action.failure, visitor, `${path}.failure`);
    walkActions(action.catch, visitor, `${path}.catch`);
    walkActions(action.finally, visitor, `${path}.finally`);
  }
}

function diagnostic(severity, code, path, message) {
  return { severity, code, path, message };
}

function error(code, path, message) {
  return diagnostic('error', code, path, message);
}

function warning(code, path, message) {
  return diagnostic('warning', code, path, message);
}

function info(code, path, message) {
  return diagnostic('info', code, path, message);
}

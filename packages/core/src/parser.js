import { normalizeWorkflow } from './normalize.js';
import { isKnownActionType } from './actions.js';
import { parseLiteral, readMultilineJson, tokenizeLine } from './utils.js';

const BRANCH_NAMES = new Set(['success', 'failure', 'catch', 'finally']);

export function parseWorkflowSketch(source) {
  const lines = preprocess(source);
  if (!lines.length) {
    throw new Error('Workflow SKETCH is empty.');
  }

  const first = lines[0];
  if (!first.text.startsWith('workflow')) {
    throw new Error('Workflow SKETCH must start with workflow.');
  }

  const rootTokens = tokenizeLine(first.text);
  const workflow = {
    type: 'workflow',
    name: rootTokens.slice(1).join(' ') || 'Workflow',
    actions: []
  };

  const stack = [{ indent: -1, kind: 'workflow', node: workflow, list: workflow.actions }];
  for (let i = 1; i < lines.length; i += 1) {
    const line = lines[i];
    while (stack.length > 1 && line.indent <= stack[stack.length - 1].indent) {
      stack.pop();
    }

    const parent = stack[stack.length - 1];
    const parsed = parseLine(line.text);

    if (parsed.kind === 'branch') {
      const target = parent.node;
      if (!target || target.type === 'workflow') {
        throw new Error(`Line ${line.number}: branch "${parsed.name}" must be nested inside an action.`);
      }
      target[parsed.name] = target[parsed.name] || [];
      stack.push({ indent: line.indent, kind: parsed.name, node: target, list: target[parsed.name] });
      continue;
    }

    if (parsed.kind === 'property') {
      if (!parent.node || parent.node.type === 'workflow') {
        throw new Error(`Line ${line.number}: property "${parsed.name}" must be nested inside an action.`);
      }
      let value = parsed.value;
      if (looksLikeOpenJson(parsed.rawValue)) {
        const multi = readMultilineJson(lines, i, parsed.rawValue);
        value = multi.value;
        i = multi.endIndex;
      }
      applyProperty(parent.node, parsed.name, value);
      continue;
    }

    parsed.action.actions = parsed.action.actions || [];
    parent.list.push(parsed.action);
    stack.push({ indent: line.indent, kind: 'action', node: parsed.action, list: parsed.action.actions });
  }

  return normalizeWorkflow(workflow);
}

function preprocess(source) {
  return String(source || '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((raw, index) => ({
      raw,
      number: index + 1,
      indent: raw.match(/^\s*/)[0].replace(/\t/g, '  ').length,
      text: stripComment(raw).trim()
    }))
    .filter((line) => line.text);
}

function stripComment(line) {
  let quote = null;
  let escaped = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\') {
      escaped = true;
      continue;
    }
    if (quote) {
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === '`') {
      quote = ch;
      continue;
    }
    if (ch === '#') return line.slice(0, i);
  }
  return line;
}

function parseLine(text) {
  if (BRANCH_NAMES.has(text)) {
    return { kind: 'branch', name: text };
  }

  const actionMatch = text.match(/^([A-Za-z_][\w-]*)\s*:\s*([A-Za-z_][\w-]*)(?:\s+(.*))?$/);
  if (actionMatch) {
    const [, id, type, rest = ''] = actionMatch;
    return {
      kind: 'action',
      action: {
        id,
        type,
        ...propsFromInline(type, rest)
      }
    };
  }

  const anonymousMatch = text.match(/^([A-Za-z_][\w-]*)(?:\s+(.*))?$/);
  if (!anonymousMatch) {
    throw new Error(`Cannot parse workflow line: ${text}`);
  }

  const [, head, rest = ''] = anonymousMatch;
  if (isActionHead(head, rest)) {
    return {
      kind: 'action',
      action: {
        type: head,
        ...propsFromInline(head, rest)
      }
    };
  }

  const propMatch = text.match(/^([A-Za-z_][\w-]*)(?:\s+(.*))?$/);
  return {
    kind: 'property',
    name: propMatch[1],
    rawValue: propMatch[2] || '',
    value: parseLiteral(propMatch[2] || '')
  };
}

function isActionHead(head, rest) {
  return isKnownActionType(head);
}

function propsFromInline(type, rest) {
  const tokens = tokenizeLine(rest);
  if (!tokens.length) return {};
  if (type === 'activity' || type === 'makeRoot') return { xcon: tokens[0] };
  if (type === 'callApi') {
    if (tokens.length === 1) return { url: tokens[0] };
    return { method: tokens[0].toUpperCase(), url: tokens[1] };
  }
  if (type === 'command' || type === 'shell') return { command: tokens.join(' ') };
  if (type === 'sleep') return { duration: tokens[0] };
  if (type === 'log' || type === 'toast' || type === 'alert') return { message: tokens.join(' ') };
  if (type === 'chain') return { expr: tokens.join(' ') };
  if (type === 'formula') return { expr: tokens.join(' ') };
  return { label: tokens.join(' ') };
}

function applyProperty(action, name, value) {
  if (name === 'after') {
    action.after = Array.isArray(value) ? value : String(value).split(/[,\s]+/).filter(Boolean);
    return;
  }
  if (name === 'actions' && Array.isArray(value)) {
    action.actions = value;
    return;
  }
  action.props = action.props || {};
  action.props[name] = value;
  action[name] = value;
}

function looksLikeOpenJson(value) {
  const text = String(value || '').trim();
  if (!text) return false;
  const first = text[0];
  if (first !== '{' && first !== '[') return false;
  let depth = 0;
  for (const ch of text) {
    if (ch === '{' || ch === '[') depth += 1;
    if (ch === '}' || ch === ']') depth -= 1;
  }
  return depth > 0;
}

export function asArray(value) {
  if (value == null) return [];
  return Array.isArray(value) ? value : [value];
}

export function cloneJson(value) {
  if (value == null || typeof value !== 'object') return value;
  return JSON.parse(JSON.stringify(value));
}

export function isPlainObject(value) {
  return value != null && typeof value === 'object' && !Array.isArray(value);
}

export function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function slug(value) {
  return String(value || 'node')
    .trim()
    .replace(/[^A-Za-z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '') || 'node';
}

export function parseLiteral(value) {
  const text = String(value || '').trim();
  if (!text) return '';
  if ((text.startsWith('"') && text.endsWith('"')) || (text.startsWith('`') && text.endsWith('`'))) {
    return text.slice(1, -1);
  }
  if (text === 'true') return true;
  if (text === 'false') return false;
  if (text === 'null') return null;
  if (/^-?\d+(\.\d+)?$/.test(text)) return Number(text);
  if ((text.startsWith('{') && text.endsWith('}')) || (text.startsWith('[') && text.endsWith(']'))) {
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  }
  return text;
}

export function tokenizeLine(line) {
  const tokens = [];
  const re = /"([^"\\]*(?:\\.[^"\\]*)*)"|`([^`\\]*(?:\\.[^`\\]*)*)`|(\S+)/g;
  let match;
  while ((match = re.exec(line))) {
    if (match[1] !== undefined) tokens.push(match[1].replace(/\\"/g, '"'));
    else if (match[2] !== undefined) tokens.push(match[2].replace(/\\`/g, '`'));
    else tokens.push(match[3]);
  }
  return tokens;
}

export function readMultilineJson(lines, startIndex, firstValue) {
  const chunks = [firstValue];
  let depth = countJsonDepth(firstValue);
  let index = startIndex;
  while (depth > 0 && index + 1 < lines.length) {
    index += 1;
    chunks.push(lines[index].raw.trim());
    depth += countJsonDepth(lines[index].raw);
  }
  const source = chunks.join('\n');
  return { value: parseLiteral(source), endIndex: index };
}

function countJsonDepth(text) {
  let depth = 0;
  let quote = null;
  let escaped = false;
  for (const ch of String(text)) {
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
    if (ch === '{' || ch === '[') depth += 1;
    if (ch === '}' || ch === ']') depth -= 1;
  }
  return depth;
}


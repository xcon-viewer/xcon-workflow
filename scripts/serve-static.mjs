import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, isAbsolute, join, normalize, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(fileURLToPath(new URL('..', import.meta.url)));
const port = Number(process.env.PORT || 5192);
const vendorRoots = new Map([
  ['mermaid', join(root, 'node_modules', 'mermaid', 'dist')]
]);

const types = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.mjs', 'text/javascript; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.md', 'text/markdown; charset=utf-8'],
  ['.workflow', 'text/plain; charset=utf-8']
]);

createServer(async (request, response) => {
  try {
    const url = new URL(request.url || '/', `http://localhost:${port}`);
    if (url.pathname === '/' || url.pathname === '/playground') {
      response.writeHead(302, { Location: '/playground/' });
      response.end();
      return;
    }

    const pathname = url.pathname === '/playground/' ? '/playground/index.html' : url.pathname;
    const filePath = resolveFilePath(pathname);
    if (!filePath) {
      response.writeHead(403);
      response.end('Forbidden');
      return;
    }
    const body = await readFile(filePath);
    response.writeHead(200, { 'content-type': types.get(extname(filePath)) || 'application/octet-stream' });
    response.end(body);
  } catch {
    response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    response.end('Not found');
  }
}).listen(port, () => {
  console.log(`xcon-workflow playground: http://localhost:${port}/`);
});

function resolveFilePath(pathname) {
  if (pathname.startsWith('/vendor/')) {
    const parts = pathname.slice('/vendor/'.length).split('/').filter(Boolean);
    const dependency = parts.shift();
    const base = dependency ? vendorRoots.get(dependency) : null;
    if (!base) return null;
    const filePath = normalize(join(base, ...parts));
    return isInside(filePath, base) ? filePath : null;
  }

  const filePath = normalize(join(root, pathname));
  return isInside(filePath, root) ? filePath : null;
}

function isInside(filePath, basePath) {
  const rel = relative(basePath, filePath);
  return rel === '' || (!rel.startsWith('..') && !isAbsolute(rel));
}

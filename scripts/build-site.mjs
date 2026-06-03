import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'dist-site');

const entries = [
  ['playground', 'playground'],
  ['packages/core/src', 'packages/core/src'],
  ['examples/markdown', 'examples/markdown'],
  ['node_modules/mermaid/dist', 'vendor/mermaid']
];

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });

for (const [from, to] of entries) {
  const source = join(root, from);
  if (!existsSync(source)) {
    throw new Error(`Cannot copy missing path: ${from}. Run npm install first.`);
  }
  await cp(source, join(dist, to), { recursive: true });
}

await writeFile(
  join(dist, 'index.html'),
  `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="refresh" content="0; url=./playground/">
  <title>XCON Workflow Playground</title>
</head>
<body>
  <p><a href="./playground/">Open XCON Workflow Playground</a></p>
</body>
</html>
`,
  'utf8'
);

await writeFile(join(dist, '.nojekyll'), '', 'utf8');

console.log('Built dist-site for static deployment.');
console.log('Upload the contents of dist-site to the target directory on your web server.');

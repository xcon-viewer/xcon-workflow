import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('markdown-it plugin can be imported', async () => {
  const module = await import('../src/index.js');
  assert.equal(typeof module.default, 'function');
});

test('markdown-it package is configured for public scoped npm publishing', async () => {
  const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
  assert.equal(pkg.private, undefined);
  assert.deepEqual(pkg.publishConfig, { access: 'public' });
});

test('markdown-it renders xcon-action fences through the workflow renderer', async () => {
  const module = await import('../src/index.js');
  const md = { renderer: { rules: {} } };
  module.default(md, { showTrace: false, showMermaid: false });

  const html = md.renderer.rules.fence(
    [{ info: 'xcon-action', content: 'workflow "Back"\n  goBack' }],
    0,
    {},
    {},
    { renderToken: () => '' }
  );

  assert.match(html, /xcon-workflow-md/);
  assert.match(html, /goBack/);
});

test('markdown-it README documents every supported workflow fence', async () => {
  const readme = await readFile(new URL('../README.md', import.meta.url), 'utf8');
  for (const fence of ['xcon-workflow', 'workflow', 'xcon-node', 'xcon-action']) {
    assert.match(readme, new RegExp(`- \`${fence}\``));
  }
});

test('markdown-it package includes a package-local license file for npm tarballs', async () => {
  const license = await readFile(new URL('../LICENSE', import.meta.url), 'utf8');
  assert.match(license, /MIT License/);
});

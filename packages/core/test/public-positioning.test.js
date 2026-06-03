import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootPath = fileURLToPath(new URL('../../..', import.meta.url));
const ignoredDirs = new Set(['.git', '.npm-cache', 'node_modules', 'drafts', 'dist-site']);
const ignoredExtensions = new Set(['.tgz']);
const blockedTerms = [
  ['x', 'among'].join(''),
  ['pri', 'vate/', 'f', 'ull'].join(''),
  ['public/', 'f', 'ull'].join(''),
  ['f', 'ull version'].join(''),
  ['f', 'ull runner'].join(''),
  ['f', 'ull runtime'].join(''),
  ['pri', 'vate runner'].join('')
];

test('public repository copy has standalone xcon-workflow positioning', async () => {
  const hits = [];
  for (const file of await listTextFiles(rootPath)) {
    const text = await readFile(file, 'utf8');
    for (const term of blockedTerms) {
      if (text.toLowerCase().includes(term)) {
        hits.push(`${relative(rootPath, file)}: ${term}`);
      }
    }
  }
  assert.deepEqual(hits, []);
});

test('public workflow examples use xcon-chain sugar instead of canonical template delimiters', async () => {
  const tokenOpen = ['{', '{'].join('');
  const hits = [];
  for (const file of await listTextFiles(rootPath)) {
    const text = await readFile(file, 'utf8');
    if (text.includes(tokenOpen)) {
      hits.push(relative(rootPath, file));
    }
  }
  assert.deepEqual(hits, []);
});

test('public repository text is English-only', async () => {
  const koreanText = /[\u3131-\u318e\uac00-\ud7a3]/;
  const hits = [];
  for (const file of await listTextFiles(rootPath)) {
    const text = await readFile(file, 'utf8');
    if (koreanText.test(text)) {
      hits.push(relative(rootPath, file));
    }
  }
  assert.deepEqual(hits, []);
});

test('playground includes a markdown example render screen', async () => {
  const html = await readFile(join(rootPath, 'playground', 'markdown.html'), 'utf8');
  const script = await readFile(join(rootPath, 'playground', 'src', 'markdown.js'), 'utf8');
  const mermaidRenderer = await readFile(join(rootPath, 'playground', 'src', 'mermaid-renderer.js'), 'utf8');
  const examplesReadme = await readFile(join(rootPath, 'examples', 'README.md'), 'utf8');

  assert.match(html, /Markdown Report/);
  assert.match(html, /src="\.\/src\/markdown\.js"/);
  assert.match(html, /\.markdown-body\s*\{[^}]*color:\s*var\(--ink\)/s);
  assert.match(html, /\.mermaid-diagram\s*\{/);
  assert.match(script, /workflow-report\.md/);
  assert.match(script, /renderWorkflowHtml/);
  assert.match(script, /dryRunWorkflow/);
  assert.match(script, /from '\.\/mermaid-renderer\.js'/);
  assert.match(mermaidRenderer, /\.\.\/\.\.\/vendor\/mermaid\/mermaid\.esm\.min\.mjs/);
  assert.match(script, /renderMermaidDiagrams/);
  assert.match(mermaidRenderer, /mermaid\.render/);
  assert.match(script, /data-mermaid-source/);
  assert.match(examplesReadme, /playground\/markdown\.html/);
});

test('playgrounds link to each other', async () => {
  const workflowHtml = await readFile(join(rootPath, 'playground', 'index.html'), 'utf8');
  const markdownHtml = await readFile(join(rootPath, 'playground', 'markdown.html'), 'utf8');

  assert.match(workflowHtml, /href="\.\/markdown\.html"[^>]*>Markdown Playground<\/a>/);
  assert.match(markdownHtml, /href="\.\/"[^>]*>Open Workflow Playground<\/a>/);
});

test('playground mermaid tab renders a diagram above source', async () => {
  const html = await readFile(join(rootPath, 'playground', 'index.html'), 'utf8');
  const script = await readFile(join(rootPath, 'playground', 'src', 'main.js'), 'utf8');
  const mermaidRenderer = await readFile(join(rootPath, 'playground', 'src', 'mermaid-renderer.js'), 'utf8');

  assert.match(html, /data-tab="mermaid"/);
  assert.match(html, /\.mermaid-diagram\s*\{/);
  assert.match(html, /\.mermaid-source\s*\{/);
  assert.match(script, /from '\.\/mermaid-renderer\.js'/);
  assert.match(script, /Mermaid Diagram/);
  assert.match(script, /Mermaid Source/);
  assert.match(script, /data-mermaid-source/);
  assert.match(script, /renderMermaidDiagrams\(output\)/);
  assert.match(mermaidRenderer, /export async function renderMermaidDiagrams/);
});

test('standalone workflow example renders a mermaid diagram in the action flow', async () => {
  const html = await readFile(join(rootPath, 'playground', 'xcon-workflow-example.html'), 'utf8');

  assert.match(html, /from '\.\/src\/mermaid-renderer\.js'/);
  assert.match(html, /renderMermaidDiagrams\(diagramEl\)/);
  assert.match(html, /class="mermaid-card"/);
  assert.match(html, /class="mermaid-diagram" data-mermaid-source=/);
  assert.match(html, /Mermaid Diagram/);
});

test('site build script packages static playground dependencies', async () => {
  const pkg = JSON.parse(await readFile(join(rootPath, 'package.json'), 'utf8'));
  const script = await readFile(join(rootPath, 'scripts', 'build-site.mjs'), 'utf8');
  const server = await readFile(join(rootPath, 'scripts', 'serve-static.mjs'), 'utf8');
  const gitignore = await readFile(join(rootPath, '.gitignore'), 'utf8');

  assert.equal(pkg.scripts['site:build'], 'node scripts/build-site.mjs');
  assert.match(script, /dist-site/);
  assert.match(script, /\['playground', 'playground'\]/);
  assert.match(script, /\['packages\/core\/src', 'packages\/core\/src'\]/);
  assert.match(script, /\['examples\/markdown', 'examples\/markdown'\]/);
  assert.match(script, /\['node_modules\/mermaid\/dist', 'vendor\/mermaid'\]/);
  assert.match(script, /Open XCON Workflow Playground/);
  assert.match(server, /vendorRoots/);
  assert.match(server, /node_modules', 'mermaid', 'dist'/);
  assert.match(server, /pathname\.startsWith\('\/vendor\/'\)/);
  assert.match(server, /\['\.mjs', 'text\/javascript; charset=utf-8'\]/);
  assert.match(gitignore, /dist-site\//);
});

async function listTextFiles(dir) {
  const files = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!ignoredDirs.has(entry.name)) {
        files.push(...await listTextFiles(join(dir, entry.name)));
      }
      continue;
    }
    if (!entry.isFile()) continue;
    if (ignoredExtensions.has(entry.name.slice(entry.name.lastIndexOf('.')))) continue;
    files.push(join(dir, entry.name));
  }
  return files;
}

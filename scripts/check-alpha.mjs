import { spawnSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const packages = ['core', 'markdown-it'];
const root = fileURLToPath(new URL('..', import.meta.url));
const localCache = join(root, '.npm-cache');

mkdirSync(localCache, { recursive: true });

run('npm', ['test']);

for (const name of packages) {
  run('npm', ['pack', '--dry-run', '--workspace', `@xcon-workflow/${name}`]);
}

console.log('Alpha check passed.');

function run(command, args) {
  const executable = command === 'npm' && process.env.npm_execpath ? process.execPath : command;
  const finalArgs = command === 'npm' && process.env.npm_execpath ? [process.env.npm_execpath, ...args] : args;
  const result = spawnSync(executable, finalArgs, {
    env: {
      ...process.env,
      npm_config_cache: localCache
    },
    stdio: 'inherit'
  });
  if (result.error) {
    console.error(result.error);
  }
  if (result.status !== 0) {
    process.exit(result.status || 1);
  }
}


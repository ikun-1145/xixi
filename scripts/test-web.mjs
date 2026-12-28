import { mkdtempSync, realpathSync, readFileSync, readdirSync, symlinkSync, unlinkSync, rmdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';

const mode = process.argv[2];
if (!['public', 'private-worker'].includes(mode)) throw Error('Expected public or private-worker');

const privateFiles = new Set([
  'phone-controlled-release.test.mjs',
  'phone-standalone.test.mjs',
  'phone-worker-build.test.mjs',
  'phone-worker-integration.test.mjs',
]);
const files = readdirSync(new URL('../tests/', import.meta.url)).filter(name => name.endsWith('.test.mjs'));
for (const name of privateFiles) {
  if (!files.includes(name)) throw Error(`Missing private Worker test file: ${name}`);
}
const selected = files.filter(name => mode === 'private-worker'
  ? privateFiles.has(name)
  : !privateFiles.has(name));
if (!selected.length) throw Error(`No ${mode} test files selected`);
console.log(`Running ${selected.length} ${mode} test files.`);
function run(names, env = process.env) {
  const result = spawnSync(process.execPath, ['--test', '--test-reporter=tap', ...names.map(name => `tests/${name}`)], { stdio: 'inherit', env });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exitCode = result.status ?? 1;
}

if (mode === 'public') {
  run(selected);
} else {
  // Legacy wrapper tests must read the entire source tree listed in the original
  // provenance manifest. The current standalone build needs its own helper tree.
  const root = realpathSync(process.env.SUNLAND_AUTH_WORKER_ROOT || resolve(import.meta.dirname, '../../sunland_ai_app/worker'));
  const { sourceCommit } = JSON.parse(readFileSync(new URL('../workers/phone-auth/source-provenance.json', import.meta.url)));
  if (!/^[a-f0-9]{40}$/.test(sourceCommit)) throw Error('Invalid original Worker commit');
  const standalone = 'phone-standalone.test.mjs';
  run([standalone], { ...process.env, SUNLAND_AUTH_WORKER_ROOT: root });
  const dir = realpathSync(mkdtempSync(resolve(tmpdir(), 'phone-original-')));
  const tree = resolve(dir, 'app');
  const git = (...args) => execFileSync('git', ['-C', root, ...args]);
  git('worktree', 'add', '--detach', tree, sourceCommit);
  try {
    const original = resolve(tree, 'worker');
    const dependencies = resolve(original, 'node_modules');
    symlinkSync(resolve(root, 'node_modules'), dependencies, 'dir');
    try {
      run(selected.filter(name => name !== standalone), { ...process.env, SUNLAND_AUTH_WORKER_ROOT: original });
    } finally { unlinkSync(dependencies); }
  } finally {
    git('worktree', 'remove', tree);
    rmdirSync(dir);
  }
}

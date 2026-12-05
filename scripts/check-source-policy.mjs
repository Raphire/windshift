import { execFileSync } from 'node:child_process';
import { lstatSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const run = (cmd, args, options) =>
  execFileSync(cmd, args, { encoding: 'utf8', maxBuffer: 128 * 1024 * 1024, ...options });
const git = (...args) => run('git', ['--literal-pathspecs', ...args]);
const paths = (output) => output.split('\0').filter(Boolean);
const inScope = (path) =>
  /^(?:(?:internal|cmd|windshift-runner)\/.*|[^/]+)\.go$/.test(path) ||
  /^frontend\/src\/.*\.(?:[cm]?js|ts|svelte)$/.test(path);

process.chdir(git('rev-parse', '--show-toplevel').trimEnd());
const args = process.argv.slice(2);
const staged = args[0] === '--staged';
const branch = args[0] === '--base';
if (args.length && !(staged && args.length === 1) && !(args[0] === '--base' && args.length === 2)) {
  throw new Error('Usage: node scripts/check-source-policy.mjs [--staged | --base REV]');
}
const diff = (...opts) =>
  git(
    'diff',
    '--no-ext-diff',
    '--no-textconv',
    '--color=never',
    '--find-renames',
    ...(staged ? ['--cached'] : branch ? [args[1], 'HEAD'] : ['HEAD']),
    ...opts
  );
const files = new Map();
const entries = paths(diff('--name-status', '-z', '--diff-filter=AMR'));
for (let i = 0; i < entries.length; ) {
  const status = entries[i++];
  const first = entries[i++];
  const names = status.startsWith('R') ? [first, entries[i++]] : [first];
  const path = names.at(-1);
  if (!inScope(path)) continue;
  if (status === 'A' || !inScope(first)) {
    files.set(path, [[1, Infinity]]);
    continue;
  }
  const patch = diff('--unified=0', '--inter-hunk-context=0', '--', ...names);
  const ranges = Array.from(
    patch.matchAll(/^@@ -[\d,]+ \+(\d+)(?:,(\d+))? @@/gm),
    ([, line, count = '1']) => [+line, +line + +count - 1]
  ).filter(([a, b]) => a <= b);
  if (ranges.length) files.set(path, ranges);
}
if (!staged && !branch) {
  for (const path of paths(git('ls-files', '--others', '--exclude-standard', '-z'))) {
    if (inScope(path)) files.set(path, [[1, Infinity]]);
  }
}

function report(path, start, end, message) {
  for (const [a, b] of files.get(path)) {
    if (a <= end && start <= b) {
      console.error(`${path}:${Math.max(a, start)}: ${message}`);
      process.exitCode = 1;
      return;
    }
  }
}

const goFiles = [];
for (const path of files.keys()) {
  if (staged || branch) {
    const entry = staged ? git('ls-files', '-s', '--', path) : git('ls-tree', 'HEAD', '--', path);
    if (!entry.startsWith('100')) continue;
  } else if (!lstatSync(path).isFile()) continue;
  const source =
    staged || branch ? git('show', `${branch ? 'HEAD' : ''}:${path}`) : readFileSync(path, 'utf8');
  if (path.endsWith('.go')) goFiles.push({ path, source });
  else {
    const { checkFrontend } = await import('../frontend/scripts/source-policy.js');
    checkFrontend(path, source, (start, end, message) => report(path, start, end, message));
  }
}
if (goFiles.length) {
  const helper = fileURLToPath(new URL('./go-comment-policy/main.go', import.meta.url));
  const findings = JSON.parse(run('go', ['run', helper], { input: JSON.stringify(goFiles) }));
  for (const { Path, Start, End } of findings) {
    report(
      Path,
      Start,
      End,
      'Express this behavior in code or a regression test; fix the cause rather than explaining a workaround.'
    );
  }
}

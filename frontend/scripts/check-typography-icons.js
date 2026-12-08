// Guard against ad-hoc typography weight overrides and hand-rolled icon
// outlines reappearing in app chrome (WI-2613).
//
// Role weights live in design-system/tokens/primitives.css (--ds-weight-*)
// and outline weight in design-system/icons.css, so the whole surface — shell,
// boards, detail, settings, mobile, public, portal and isolated embeds —
// lightens together. New code uses those roles; deliberate exceptions carry a
// reason and owner in scripts/typography-icon-exceptions.json.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = path.join(root, 'src');
const EXCEPTIONS = JSON.parse(
  readFileSync(path.join(root, 'scripts/typography-icon-exceptions.json'), 'utf8')
);

const EXTENSIONS = new Set(['.svelte', '.js', '.ts', '.mjs', '.css']);
const SKIP = ['design-system/viewer/'];
const CHECKS = {
  'font-weight': /font-weight:\s*[0-9]{3}\b|font-weight="[0-9]{3}"/,
  'icon-stroke': /\bstrokeWidth=\{[0-9.]+\}|\bstroke=\{[0-9.]+\}/,
  'inline-svg': /<svg[\s>]/,
};

function walk(dir) {
  const files = [];
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    const rel = path.relative(srcDir, full).split(path.sep).join('/');
    if (SKIP.some((prefix) => rel.startsWith(prefix))) continue;
    if (statSync(full).isDirectory()) files.push(...walk(full));
    else if (EXTENSIONS.has(path.extname(entry))) files.push(full);
  }
  return files;
}

const violations = [];
for (const file of walk(srcDir)) {
  const rel = path.relative(srcDir, file).split(path.sep).join('/');
  for (const [check, pattern] of Object.entries(CHECKS)) {
    if (EXCEPTIONS[check]?.[rel]) continue;
    for (const [index, line] of readFileSync(file, 'utf8').split('\n').entries()) {
      if (pattern.test(line)) violations.push(`${rel}:${index + 1} (${check})`);
    }
  }
}

if (violations.length > 0) {
  console.error(
    'Typography/icon guard failed. Use the shared roles instead of literal values:\n' +
      '  font weights → var(--ds-weight-regular|medium|semibold|bold)\n' +
      '  icon outlines → family defaults (Lucide 1.75, Tabler 1.5 in design-system/icons.css)\n' +
      '  icons → import from @lucide/svelte or @tabler/icons-svelte-runes instead of raw <svg>\n' +
      'Deliberate exceptions belong in scripts/typography-icon-exceptions.json with a reason.\n\n' +
      violations.join('\n')
  );
  process.exit(1);
}

console.log('Typography/icon guard passed.');

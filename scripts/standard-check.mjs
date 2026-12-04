#!/usr/bin/env node
// Scores app repositories against docs/app-standard.md, one status per area.
// Usage: node scripts/standard-check.mjs [--json] [--no-fetch] <repo-dir>[@ref] ...
// Without @ref the checker reads the remote default branch (origin/HEAD), never the work tree.
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const CODE = /\.(?:[cm]?[jt]sx?|py|rs|kt|kts|go|swift|svelte|vue|astro|html|css)$/;
const CONFIG = /\.(?:json|jsonc|json5|ya?ml|toml)$|(?:^|\/)(?:\.githooks\/|\.husky\/)[^/]+$/;
const TEST = /(?:^|\/)(?:tests?|e2e|__tests__)\/|\.(?:test|spec)\.[cm]?[jt]sx?$/;
const WORKFLOW = /^\.github\/workflows\/[^/]+\.ya?ml$/;
const HOOK = /^(?:\.githooks\/|\.husky\/)[^/]+$|^\.pre-commit-config\.ya?ml$|^lefthook\.ya?ml$/;

// One entry per area of docs/app-standard.md, in the same order.
export const AREAS = [
  { id: 1, name: 'Design system', signals: (r) => ({
    'token file': r.has(/(?:^|\/)(?:design-)?tokens\.(?:[cm]?[jt]s|css|json)$|(?:^|\/)tokens\//),
    'lint rule for raw colours': r.grep(/raw.?colou?r|no-raw-colou?r|hex.?colou?r/i, (f) => CONFIG.test(f) || /(?:oxlint|eslint|stylelint)/.test(f)),
  }) },
  { id: 2, name: 'Component lab', signals: (r) => ({
    'lab pages': r.has(/(?:^|\/)(?:catalog|lab|\.storybook)\/|\.stories\.[cm]?[jt]sx?$/),
    'test for missing lab pages': r.grep(/catalog|stories|labPage/i, (f) => TEST.test(f)),
  }) },
  { id: 3, name: 'Flows page', signals: (r) => ({
    'showcase folder': r.has(/(?:^|\/)showcase\//),
    'showcase script': r.script(/^showcase/),
  }) },
  { id: 4, name: 'Before and after proof', manual: 'delivery prepare enforces it for each slice' },
  { id: 5, name: 'Seed data', signals: (r) => ({
    fixtures: r.has(/(?:^|\/)(?:fixtures?|__fixtures__|seeds?|workbench)\//),
    'network replay in tests': r.has(/(?:^|\/)recordings\//) || r.grep(/\b(?:msw|nock|pollyjs|setupServer|disableNetConnect)\b/, (f) => TEST.test(f) || f.endsWith('package.json')),
  }) },
  { id: 6, name: 'Test levels', signals: (r) => ({
    'check:fast script': r.script(/^check:fast$/),
    'check script': r.script(/^check$/),
    'pre-push hook': r.has(/^(?:\.githooks|\.husky)\/pre-push$/),
    'CI workflow': r.has(WORKFLOW),
  }) },
  { id: 7, name: 'Accessibility and size limits', signals: (r) => ({
    'axe check': r.grep(/axe-core|AxeBuilder/, (f) => TEST.test(f) || f.endsWith('package.json')),
    'bundle size limit': r.grep(/size-limit|bundlesize|bundle.?(?:budget|limit|size)/i, (f) => CODE.test(f) || CONFIG.test(f)),
  }) },
  { id: 8, name: 'Environments and deploys', signals: (r) => ({
    'staging environment': r.grep(/env\.staging|["'\s]staging["':]/, (f) => CONFIG.test(f) || /(?:^|\/)(?:scripts|deploy)\//.test(f)),
    'health route': r.grep(/["'`]\/health["'`]/, (f) => CODE.test(f) && !TEST.test(f)),
  }) },
  { id: 9, name: 'Monitoring', signals: (r) => ({
    'health route': r.grep(/["'`]\/health["'`]/, (f) => CODE.test(f) && !TEST.test(f)),
    'ready route': r.grep(/["'`]\/ready["'`]/, (f) => CODE.test(f) && !TEST.test(f)),
    'request id in logs': r.grep(/request[_-]?id/i, (f) => CODE.test(f) && !TEST.test(f)),
    'browser error reports': r.grep(/client-errors|@sentry\//, (f) => (CODE.test(f) && !TEST.test(f)) || f.endsWith('package.json')),
  }) },
  { id: 10, name: 'Security and secrets', signals: (r) => ({
    'secret scan in hooks': r.grep(/gitleaks/, (f) => HOOK.test(f)),
    'secret scan in CI': r.grep(/gitleaks/, (f) => WORKFLOW.test(f)),
    '.env.example': r.has(/(?:^|\/)\.env\.example$/),
  }) },
  { id: 11, name: 'Library updates', signals: (r) => ({
    'Renovate or Dependabot': r.has(/^(?:\.github\/)?(?:renovate\.json5?|\.renovaterc(?:\.json)?)$|^\.github\/dependabot\.ya?ml$/),
    'lock file': r.has(/(?:^|\/)(?:package-lock\.json|pnpm-lock\.yaml|yarn\.lock|bun\.lockb?|Cargo\.lock|uv\.lock|poetry\.lock)$/),
    'pinned Node version': !r.has(/^package\.json$/) || r.has(/^(?:\.nvmrc|\.node-version)$/),
    'audit in CI': r.grep(/(?:npm|pnpm|yarn|bun) audit|audit-ci|cargo audit|osv-scanner/, (f) => WORKFLOW.test(f)),
  }) },
  { id: 12, name: 'Knowledge in the repository', signals: (r) => ({
    'AGENTS.md': r.has(/^AGENTS\.md$/),
    'CONTEXT.md': r.has(/^CONTEXT\.md$/),
    ADRs: r.has(/^docs\/(?:adr|decisions)\//),
    'README of 300 to 600 words': (() => { const n = r.words('README.md'); return n >= 300 && n <= 600; })(),
  }) },
  { id: 13, name: 'Minimum user experience', signals: (r) => ({
    'width test at 320 px': r.grep(/\b320\b/, (f) => TEST.test(f) || /(?:^|\/)tools\//.test(f)) && r.grep(/overflow|scrollWidth/, (f) => TEST.test(f) || /(?:^|\/)tools\//.test(f)),
    'reduced motion': r.grep(/prefers-reduced-motion|useReducedMotion|reduceMotion/, (f) => CODE.test(f)),
    'page language': r.grep(/<html[^>]*\blang=/, (f) => CODE.test(f)),
  }) },
  { id: 14, name: 'Feature flags', manual: 'review checks each flag and its owner task' },
];

// repo: { files: string[], read(path) -> string|null, grep(regex, filter) -> boolean }
export function scoreRepo(repo) {
  const r = {
    has: (pattern) => repo.files.some((f) => pattern.test(f)),
    grep: (pattern, filter) => repo.grep(pattern, filter),
    script: (pattern) => {
      const text = repo.read('package.json');
      if (!text) return false;
      try { return Object.keys(JSON.parse(text).scripts ?? {}).some((name) => pattern.test(name)); } catch { return false; }
    },
    words: (file) => (repo.read(file) ?? '').split(/\s+/).filter(Boolean).length,
  };
  return AREAS.map((area) => {
    if (area.manual) return { id: area.id, name: area.name, status: 'manual', found: [], missing: [], note: area.manual };
    const signals = area.signals(r);
    const found = Object.keys(signals).filter((k) => signals[k]);
    const missing = Object.keys(signals).filter((k) => !signals[k]);
    const status = missing.length === 0 ? 'met' : found.length === 0 ? 'missing' : 'partial';
    return { id: area.id, name: area.name, status, found, missing };
  });
}

export function memoryRepo(contents) {
  const files = Object.keys(contents);
  return {
    files,
    read: (f) => contents[f] ?? null,
    grep: (pattern, filter) => files.some((f) => (!filter || filter(f)) && pattern.test(contents[f])),
  };
}

function git(dir, args, okCodes = [0]) {
  const result = spawnSync('git', ['-C', dir, ...args], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  if (!okCodes.includes(result.status)) throw new Error(`git ${args.join(' ')} failed in ${dir}: ${result.stderr || result.error?.message}`);
  return result.stdout;
}

export function gitRepo(dir, ref) {
  const files = git(dir, ['ls-tree', '-r', '--name-only', ref]).split('\n').filter((f) => f && !f.includes('node_modules/'));
  const cache = new Map();
  return {
    files,
    read: (f) => (files.includes(f) ? git(dir, ['show', `${ref}:${f}`]) : null),
    grep: (pattern, filter) => {
      // git grep finds candidate files fast; the JavaScript pattern then decides.
      const key = pattern.source + pattern.flags;
      if (!cache.has(key)) {
        const out = git(dir, ['grep', '-l', '-I', '-P', ...(pattern.flags.includes('i') ? ['-i'] : []), '-e', pattern.source, ref, '--', '.', ':!**/node_modules/**'], [0, 1]);
        cache.set(key, out.split('\n').filter(Boolean).map((line) => line.slice(ref.length + 1)));
      }
      return cache.get(key).some((f) => !filter || filter(f));
    },
  };
}

const MARK = { met: 'yes', partial: 'part', missing: 'no', manual: '-' };

export function scorecard(results) {
  const head = ['Project', ...AREAS.map((a) => String(a.id)), 'Score'];
  const rows = results.map(({ name, areas }) => {
    const scored = areas.filter((a) => a.status !== 'manual');
    const points = scored.reduce((sum, a) => sum + (a.status === 'met' ? 2 : a.status === 'partial' ? 1 : 0), 0);
    return [name, ...areas.map((a) => MARK[a.status]), `${Math.round((100 * points) / (2 * scored.length))}%`];
  });
  const line = (cells) => `| ${cells.join(' | ')} |`;
  const legend = AREAS.map((a) => `${a.id} ${a.name}`).join('; ');
  return [line(head), line(head.map(() => '---')), ...rows.map(line), '', `Areas: ${legend}. yes = met, part = partial, no = missing, - = a person checks it.`].join('\n');
}

function main(argv) {
  const json = argv.includes('--json');
  const fetch = !argv.includes('--no-fetch');
  const targets = argv.filter((a) => !a.startsWith('--'));
  if (targets.length === 0) {
    console.error('Usage: node scripts/standard-check.mjs [--json] [--no-fetch] <repo-dir>[@ref] ...');
    process.exit(2);
  }
  const results = targets.map((target) => {
    const at = target.lastIndexOf('@');
    const dir = at > 0 ? target.slice(0, at) : target;
    if (fetch) git(dir, ['fetch', '--quiet', 'origin']);
    const ref = at > 0 ? target.slice(at + 1) : git(dir, ['rev-parse', '--abbrev-ref', 'origin/HEAD']).trim();
    return { name: path.basename(path.resolve(dir)), ref, commit: git(dir, ['rev-parse', '--short', ref]).trim(), areas: scoreRepo(gitRepo(dir, ref)) };
  });
  if (json) console.log(JSON.stringify(results, null, 2));
  else console.log(scorecard(results));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.slice(2));

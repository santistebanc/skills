import assert from 'node:assert/strict';
import test from 'node:test';
import { AREAS, memoryRepo, scoreRepo, scorecard } from './standard-check.mjs';

const status = (areas, id) => areas.find((a) => a.id === id);
const words = (n) => Array.from({ length: n }, () => 'word').join(' ');

test('an empty repository misses every automatic area', () => {
  const areas = scoreRepo(memoryRepo({}));
  assert.equal(areas.length, AREAS.length);
  for (const area of areas) assert.ok(['missing', 'manual'].includes(area.status) || area.id === 11, `${area.id} ${area.status}`);
  // With no package.json a pinned Node version is not required.
  assert.equal(status(areas, 11).status, 'partial');
  assert.equal(status(areas, 4).status, 'manual');
  assert.equal(status(areas, 14).status, 'manual');
});

test('a repository that copies Splitnext meets the areas it covers', () => {
  const repo = memoryRepo({
    'package.json': JSON.stringify({ scripts: { 'check:fast': 'x', check: 'y', showcase: 'z' }, devDependencies: { '@axe-core/playwright': '1', 'size-limit': '1' } }),
    'package-lock.json': '{}',
    '.nvmrc': '22',
    'renovate.json': '{}',
    '.githooks/pre-push': 'npm run check:fast',
    '.pre-commit-config.yaml': 'repo: gitleaks',
    '.github/workflows/ci.yml': 'run: gitleaks detect && npm audit --audit-level=high',
    '.env.example': 'KEY=',
    'apps/client/src/design/tokens.ts': 'export const color = {}',
    'tools/oxlint/rules.js': "rule('no-raw-color')",
    'apps/client/src/catalog/Button.tsx': 'doc',
    'test/catalog.test.ts': 'each component has a catalog page',
    'showcase/capture.spec.ts': 'capture',
    'apps/client/src/workbench/fixtures.ts': 'x',
    'tests/recordings/a.json': '{}',
    'wrangler.jsonc': '{ "env": { "staging": {} } }',
    'src/server.ts': "route('/health'); route('/ready'); log({ requestId }); post('/client-errors')",
    'AGENTS.md': 'a', 'CONTEXT.md': 'c', 'docs/adr/0001-x.md': 'd',
    'README.md': words(400),
    'tests/ui.spec.ts': 'for (const w of [320, 390]) expect(scrollWidth).toBe(w) // overflow',
    'src/app.css': '@media (prefers-reduced-motion: reduce) {}',
    'index.html': '<html lang="en">',
  });
  const areas = scoreRepo(repo);
  const notMet = areas.filter((a) => !['met', 'manual'].includes(a.status));
  assert.deepEqual(notMet.map((a) => `${a.id}: ${a.missing.join(', ')}`), []);
});

test('a README outside 300 to 600 words is a partial knowledge area', () => {
  const short = scoreRepo(memoryRepo({ 'AGENTS.md': 'a', 'README.md': words(120) }));
  assert.equal(status(short, 12).status, 'partial');
  assert.ok(status(short, 12).missing.includes('README of 300 to 600 words'));
  const long = scoreRepo(memoryRepo({ 'README.md': words(900) }));
  assert.equal(status(long, 12).status, 'missing');
});

test('a health route mentioned only in a test or a document does not count', () => {
  const areas = scoreRepo(memoryRepo({ 'README.md': "call '/health'", 'test/api.test.ts': "get('/health')" }));
  assert.equal(status(areas, 9).status, 'missing');
});

test('a gitleaks hook without a CI scan is partial', () => {
  const areas = scoreRepo(memoryRepo({ '.pre-commit-config.yaml': 'id: gitleaks' }));
  assert.equal(status(areas, 10).status, 'partial');
  assert.deepEqual(status(areas, 10).missing, ['secret scan in CI', '.env.example']);
});

test('the scorecard gives one row per project and leaves manual areas out of the score', () => {
  const table = scorecard([{ name: 'empty', areas: scoreRepo(memoryRepo({})) }]);
  const row = table.split('\n')[2];
  assert.match(row, /^\| empty \|/);
  assert.match(row, /\| 4% \|$/); // only "pinned Node version" of area 11: 1 point of 24
});

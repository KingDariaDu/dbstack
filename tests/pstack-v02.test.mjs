import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { HEADER, sanitizeCell } from '../skills/pstack-show-me-your-work/scripts/log.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(await fs.readFile(path.join(ROOT, 'stack.json'), 'utf8'));
const coverage = JSON.parse(await fs.readFile(path.join(ROOT, 'coverage.json'), 'utf8'));
const pstack = manifest.skills.filter((s) => coverage.items.some((i) => i.kind === 'skill' && i.plannedRelease === 'v0.2' && i.adaptedPath === s.path));
const planned = coverage.items.filter((i) => i.kind === 'skill' && i.plannedRelease === 'v0.2');

test('v0.2 registers 42 pstack adaptations with provenance, licenses, and honest coverage', async () => {
  assert.equal(manifest.version, '1.3.0');
  assert.equal(manifest.skills.length, 83);
  assert.equal(pstack.length, 42);
  assert.equal(planned.length, 42);
  const byId = new Map(coverage.items.map((i) => [i.id, i]));
  const resolved = new Set();
  for (const skill of pstack) {
    const original = skill.upstreamName;
    assert.equal(skill.name, 'pstack-' + original);
    assert.equal(skill.path, 'skills/' + skill.name);
    assert.equal(skill.origin, 'third-party:pstack');
    assert.equal(skill.license, 'MIT');
    assert.equal(skill.upstreamPath, 'upstream/pstack/skills/' + original + '/SKILL.md');
    assert.equal(skill.coverageId, 'skill:' + original);
    assert.ok(['manual-dsh-rewrite', 'upstream-derived-dsh-names'].includes(skill.adaptation));
    await fs.access(path.join(ROOT, skill.upstreamPath));
    await fs.access(path.join(ROOT, skill.path, 'LICENSE'));
    const text = (await fs.readFile(path.join(ROOT, skill.path, 'SKILL.md'), 'utf8')).replace(/\r\n/g, '\n');
    assert.ok(text.startsWith('---\nname: ' + skill.name + '\n'), skill.name + ': invalid frontmatter name');
    const end = text.indexOf('\n---', 4);
    assert.ok(end > 0, skill.name + ': unterminated frontmatter');
    const front = text.slice(4, end);
    assert.match(front, /^description:\s*.+$/m, skill.name + ': missing description');
    assert.match(front, /^user-invocable: true$/m, skill.name + ': not user-invocable');
    assert.doesNotMatch(front, /^disable-model-invocation:/m, skill.name + ': still hidden from model');
    assert.doesNotMatch(front, /^(icon|color|paths):/m, skill.name + ': stale upstream-only field');
    assert.ok(text.length > 250, skill.name + ': body unexpectedly empty');
    for (const match of text.matchAll(/\]\((\.\.\/[^)#]+)\)/g)) {
      const dest = path.resolve(path.dirname(path.join(ROOT, skill.path, 'SKILL.md')), match[1]);
      await fs.access(dest);
      resolved.add(path.relative(ROOT, dest).split(path.sep).join('/'));
    }
    const item = byId.get(skill.coverageId);
    assert.ok(item, skill.name + ': missing coverage item');
    assert.equal(item.upstreamPath, skill.upstreamPath);
    assert.equal(item.adaptedPath, skill.path);
    assert.equal(item.adaptedName, skill.name);
    assert.match(item.disposition, /dsh-native/);
    assert.equal(item.plannedRelease, 'v0.2');
    assert.ok(Array.isArray(item.verification) && item.verification.length > 0, skill.name + ': verified without evidence');
    assert.ok(item.verification.some((evidence) => evidence.release === 'v0.2.0'), skill.name + ': original discovery evidence missing');
    for (const evidence of item.verification) {
      assert.equal(evidence.runtime, 'DSH 0.4.0-alpha.1 / Windows');
      assert.ok(evidence.observedAt && evidence.result, skill.name + ': incomplete evidence');
    }
    for (const evidence of item.verification.filter((entry) => entry.release === 'v0.2.0')) {
      assert.equal(evidence.kind, 'dsh-filesystem-discovery');
      assert.equal(evidence.test, 'tests/pstack-v02.test.mjs');
    }
    for (const evidence of item.verification.filter((entry) => entry.release === 'v1.1.0')) {
      assert.match(evidence.kind, /^dsh-model-behavior-/);
      assert.equal(evidence.test, 'experiments/flashlite-v1/REPORT.md');
    }
    if (original === 'poteto-mode') {
      assert.equal(item.status, 'partial-adaptation');
      assert.ok(item.residual && item.residual.length > 80);
    } else {
      assert.equal(item.status, 'verified');
      assert.equal(item.residual, undefined);
    }
  }
  assert.ok(resolved.has('skills/pstack-benchmark-checklist/SKILL.md'), 'principle cross-link was not rewritten');
  assert.equal(coverage.summary.adaptedAndVerified, 57);
  assert.equal(coverage.summary.partiallyAdapted, 6);
  assert.equal(coverage.summary.verifiedSkills, 55);
  assert.equal(pstack.filter((s) => byId.get(s.coverageId).status === 'verified').length, 41);
  for (const item of coverage.items) {
    if (item.plannedRelease === 'v0.2' || item.adaptedPath) continue;
    assert.notEqual(item.status, 'verified', item.id + ': unadapted item claims verified');
    assert.equal(item.verification?.length || 0, 0);
  }
  assert.ok((await fs.readFile(path.join(ROOT, 'skills/pstack-show-me-your-work/scripts/log.mjs'), 'utf8')).includes('export function formatRow'));
});

test('portable decision-log helper stamps, sanitizes, and appends TSV rows safely', async () => {
  const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'dbstack-log-'));
  try {
    const logfile = path.join(tmp, 'nested', 'decisions.tsv');
    const helper = path.join(ROOT, 'skills/pstack-show-me-your-work/scripts/log.mjs');
    const args = (cells) => spawnSync(process.execPath, [helper, logfile, ...cells], { encoding: 'utf8' });
    const bad = args(['=phase', 'decision', 'why', 'evidence']);
    assert.equal(bad.status, 2);
    await assert.rejects(fs.access(logfile));
    const first = args(['=phase', '=SUM(A1)\tline1\nline2\r\u0007', 'why', '+evidence', '@result']);
    assert.equal(first.status, 0, first.stderr);
    const firstLines = (await fs.readFile(logfile, 'utf8')).trimEnd().split('\n');
    assert.equal(firstLines.length, 2);
    assert.equal(firstLines[0], HEADER);
    const firstCols = firstLines[1].split('\t');
    assert.match(firstCols[0], /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    assert.deepEqual(firstCols.slice(1), ["'=phase", "'=SUM(A1) line1 line2", 'why', "'+evidence", "'@result"]);
    const second = args(['build', 'chose option -B', 'because', 'test output', 'INCONCLUSIVE']);
    assert.equal(second.status, 0, second.stderr);
    const lines = (await fs.readFile(logfile, 'utf8')).trimEnd().split('\n');
    assert.equal(lines.length, 3);
    assert.equal(lines[0], HEADER);
    assert.ok(lines.slice(1).every((line) => line.split('\t').length === 6));
    const cols = lines[1].split('\t');
    assert.match(cols[0], /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    assert.equal(cols[1], "'=phase");
    assert.equal(cols[2], "'=SUM(A1) line1 line2");
    assert.equal(cols[4], "'+evidence");
    assert.equal(cols[5], "'@result");
    assert.deepEqual(lines[2].split('\t').slice(1), ['build', 'chose option -B', 'because', 'test output', 'INCONCLUSIVE']);
    for (const lead of ['=', '+', '-', '@']) assert.equal(sanitizeCell(lead + 'formula'), "'" + lead + 'formula');
    assert.equal(sanitizeCell('ordinary\tcell'), 'ordinary cell');
    const malformed = path.join(tmp, 'malformed.tsv');
    await fs.writeFile(malformed, 'private data\n', 'utf8');
    const refused = spawnSync(process.execPath, [helper, malformed, 'phase', 'd', 'w', 'e', 'r'], { encoding: 'utf8' });
    assert.equal(refused.status, 1);
    assert.equal(await fs.readFile(malformed, 'utf8'), 'private data\n');
  } finally { await fs.rm(tmp, { recursive: true, force: true }); }
});

test('installed DSH provider discovers every manifest entry and exposes every pstack adaptation to the model', { skip: process.env.DBSTACK_DSH_PROVIDER ? false : 'Set DBSTACK_DSH_PROVIDER to the installed dsh-skill-filesystem entry to run this target-runtime check' }, async () => {
  const configured = process.env.DBSTACK_DSH_PROVIDER;
  const url = configured.startsWith('file:') ? configured : pathToFileURL(path.resolve(configured)).href;
  const module = await import(url);
  assert.equal(typeof module.FileSystemSkillProvider, 'function');
  const calls = [];
  const ctx = {
    get(key) { calls.push(key); return undefined; },
    inject() {}, effect() {}, on() {},
    logger: { write() {}, warn() {}, error() {}, debug() {}, info() {} },
  };
  const provider = new module.FileSystemSkillProvider(ctx, { invalidate() {}, signal: new AbortController().signal }, {
    includeDefaultRoots: false, customSkillDirs: [path.join(ROOT, 'skills')], watch: false,
    dshHome: path.join(ROOT, '.provider-test-no-home'), agentsHome: path.join(ROOT, '.provider-test-no-agents'),
  });
  try {
    const candidates = [];
    for await (const candidate of await provider.list({ cwd: ROOT })) candidates.push(candidate);
    assert.equal(candidates.length, manifest.skills.length);
    assert.deepEqual(candidates.map((c) => c.name).sort(), manifest.skills.map((s) => s.name).sort());
    for (const candidate of candidates) {
      const isAdapted = candidate.name.startsWith('pstack-');
      if (isAdapted) assert.equal(candidate.invocation.modelInvocable, true, candidate.name + ': hidden from model');
      assert.equal(candidate.invocation.userInvocable, true, candidate.name + ': not user-invocable');
      const loaded = await provider.get(candidate, {});
      assert.ok(loaded, candidate.name + ': listed but not loadable');
      assert.equal(loaded.name, candidate.name);
      assert.ok(loaded.description && loaded.description.length > 10, candidate.name + ': empty description');
      assert.ok(loaded.content.length > 0, candidate.name + ': empty body');
      if (isAdapted) {
        assert.equal(loaded.invocation.modelInvocable, true, candidate.name + ': loaded invocation hides it');
        assert.ok(loaded.content.length > 80, candidate.name + ': adapted body unexpectedly short');
      }
    }
  } finally { await Promise.resolve(provider.dispose()); }
});

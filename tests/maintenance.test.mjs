import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { treeDigest } from '../scripts/lib.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHECK = path.join(ROOT, 'scripts', 'check-upstream.mjs');
const readJson = async (relative) => JSON.parse(await fs.readFile(path.join(ROOT, relative), 'utf8'));
const check = (args) => spawnSync(process.execPath, [CHECK, ...args], { encoding: 'utf8', timeout: 10000 });

test('upstream maintenance check distinguishes current from drifted and never changes the lock or snapshot', async () => {
  const lock = await readJson('upstream/UPSTREAM.json');
  const before = await treeDigest(path.join(ROOT, 'upstream', 'pstack'));
  const now = check(['--remote-head', lock.commit, '--json']);
  assert.equal(now.status, 0, now.stderr + now.stdout);
  const current = JSON.parse(now.stdout);
  assert.equal(current.status, 'current');
  assert.equal(current.audited, true);
  assert.equal(current.requiresReaudit, false);
  assert.equal(current.automaticChanges, false);
  assert.equal(current.source, 'supplied-remote-head');
  const moved = check(['--remote-head', '0'.repeat(40), '--json']);
  assert.equal(moved.status, 3, moved.stderr + moved.stdout);
  const drift = JSON.parse(moved.stdout);
  assert.equal(drift.status, 'drifted');
  assert.equal(drift.pinnedCommit, lock.commit);
  assert.equal(drift.audited, false);
  assert.equal(drift.requiresReaudit, true);
  assert.equal(drift.automaticChanges, false);
  assert.match(drift.nextStep, /new release/i);
  assert.deepEqual(JSON.parse(await fs.readFile(path.join(ROOT, 'upstream', 'UPSTREAM.json'), 'utf8')), lock);
  assert.deepEqual(await treeDigest(path.join(ROOT, 'upstream', 'pstack')), before);
  assert.equal((await readJson('package.json')).scripts['check-upstream'], 'node scripts/check-upstream.mjs');
});

test('upstream maintenance check rejects malformed input and reports query errors without drifting the lock', async () => {
  const bad = check(['--remote-head', 'abc']);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /full 40-hex/);
  const unknown = check(['--not-an-option']);
  assert.equal(unknown.status, 1);
  assert.match(unknown.stderr, /Unknown option/);
  const failed = check(['--remote-url', 'https://127.0.0.1:1/dbstack-test.git', '--timeout-ms', '1000', '--json']);
  assert.equal(failed.status, 2, failed.stderr + failed.stdout);
  const error = JSON.parse(failed.stdout);
  assert.equal(error.status, 'error');
  assert.equal(error.automaticChanges, false);
  assert.ok(error.message.length > 0);
});

test('v1.0 reconciliation gives every pinned-upstream item a final evidence-backed disposition', async () => {
  const manifest = await readJson('stack.json');
  const coverage = await readJson('coverage.json');
  assert.equal(manifest.version, '1.14.0');
  assert.equal(manifest.skills.length, 97);
  assert.equal(coverage.items.length, 73);
  const byStatus = {}; for (const item of coverage.items) (byStatus[item.status] ||= []).push(item);
  assert.equal(byStatus.verified.length, 61);
  assert.equal(byStatus['partial-adaptation'].length, 2);
  assert.equal(byStatus['reference-only'].length, 5);
  assert.equal(byStatus['excluded-upstream-external'].length, 5);
  assert.equal(Object.keys(byStatus).length, 4, 'no pending status may remain in the v1.0 ledger');
  assert.equal(byStatus.verified.length + byStatus['partial-adaptation'].length + byStatus['reference-only'].length + byStatus['excluded-upstream-external'].length, coverage.items.length);
  for (const item of coverage.items) {
    if (['verified', 'partial-adaptation'].includes(item.status)) {
      assert.ok(item.verification.length > 0, item.id + ': missing observed verification');
      assert.ok(item.adaptedPath || item.adaptedPaths?.length, item.id + ': missing adapted path');
      const runtimeByRelease = { 'v1.4.0': 'DSH 0.4.0-rc.1 / Windows', 'v1.5.0': 'Node 24.15.0 / Edge 159 / FFmpeg 9.0.2 / Windows', 'v1.6.0': 'Node 24.15.0 / Git Bash / GitHub CLI / Windows', 'v1.7.0': 'Node 24.15.0 / Windows loopback fixtures', 'v1.8.0': 'Node 24.15.0 / DSH 0.4.0-rc.1 / Windows' };
      const releaseRuntimes = evidence => ['v1.13.0', 'v1.14.0'].includes(evidence.release) ? ['Node 24.22.3 / Windows', 'Node 24.22.3 / DSH 0.4.0-rc.1 / Windows', 'DSH 0.4.0-rc.1 / Windows; sensenova/sensenova-6.8-flash-lite low'] : [runtimeByRelease[evidence.release] ?? 'DSH 0.4.0-alpha.1 / Windows'];
      for (const evidence of item.verification) assert.ok(releaseRuntimes(evidence).includes(evidence.runtime), evidence.release + ': ' + evidence.runtime);
    } else {
      assert.equal(item.finalDecision.release, 'v1.0.0', item.id + ': missing final decision');
      assert.ok(item.finalDecision.reason.length > 40, item.id + ': missing rationale');
      assert.equal(item.adaptedPath, undefined);
      assert.equal(item.adaptedPaths, undefined);
      assert.deepEqual(item.verification, []);
    }
    if (item.status === 'partial-adaptation') assert.ok(item.residual.length > 80, item.id + ': unstated residual');
    if (item.status === 'reference-only') {
      assert.equal(item.kind, 'reference');
      assert.equal(item.finalDecision.outcome, 'reference-only');
    }
    if (item.status === 'excluded-upstream-external') {
      assert.equal(item.kind, 'explicit-upstream-reference');
      assert.equal(item.finalDecision.outcome, 'explicitly-excluded');
    }
  }
  const rec = coverage.reconciliation;
  assert.equal(rec.release, 'v1.14.0');
  assert.equal(rec.lockedVersion, '0.15.51');
  assert.equal(rec.lockedCommit, '3f7f415a493a0d5d42c8a178469f0146e8e7f6a1');
  assert.deepEqual(rec.counts, { verified: 61, partiallyAdapted: 2, referenceOnly: 5, explicitlyExcluded: 5, unreconciled: 0 });
  assert.equal(coverage.summary.referenceOnly, 5);
  assert.equal(coverage.summary.explicitlyExcluded, 5);
  assert.equal(coverage.summary.unreconciled, 0);
  assert.ok(!coverage.summary.statusVocabulary.includes('captured-not-adapted'));
  assert.ok(!coverage.summary.statusVocabulary.includes('needs-dsh-capability-review'));
  assert.ok(await fs.stat(path.join(ROOT, 'docs', 'reconciliation-v1.0.zh-CN.md')));
  assert.ok(await fs.stat(path.join(ROOT, 'docs', 'reconciliation-v1.3.zh-CN.md')));
});

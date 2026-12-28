import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { deriveRuntime } from '../scripts/check-runtime.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const report = JSON.parse(await fs.readFile(path.join(ROOT, 'audit', 'mattpocock-invocation-probe.json'), 'utf8'));
const matrix = JSON.parse(await fs.readFile(path.join(ROOT, 'audit', 'mattpocock-skills.json'), 'utf8'));
const CLI = process.env.DBSTACK_DSH_CLI;

test('packaged-provider probe records all 39 invocation policies and real positive/negative controls', () => {
  assert.equal(report.artifact, 'mattpocock-invocation-probe');
  assert.equal(report.installedDshVersion, '0.4.0-rc.1');
  assert.equal(report.modelCalls, 0);
  assert.equal(report.realProfileOrSkillWrites, false);
  assert.match(report.scope, /does not execute.*language model|does not execute any skill body/);
  const p = report.probe;
  assert.equal(p.kind, 'dbstack-matt-invocation-probe');
  assert.equal(p.sourceDirectoryCount, 39);
  assert.equal(p.upstream.length, 39);
  assert.deepEqual(p.upstream.map((entry) => entry.name), matrix.entries.map((entry) => entry.name).sort(), 'every frozen skill is probed under its own name');
  for (const entry of p.upstream) {
    const expected = entry.name === undefined ? null : matrix.entries.find((source) => source.name === entry.name);
    assert.ok(expected);
    const model = expected.invocation === 'model-invocable';
    assert.deepEqual(entry.invocation, { modelInvocable: model, userInvocable: true }, entry.name + ' invocation differs from audited policy');
    assert.ok(entry.descriptionChars > 0 && entry.bodyChars > 0, entry.name + ' empty description/body');
    assert.match(entry.bodySha256, /^[0-9a-f]{64}$/);
  }
  const upstream = p.upstream;
  assert.deepEqual(report.summary, { upstreamDirectories: 39, upstreamLoaded: 39, modelInvocable: 15, userInvocable: 39, userOnly: 24, modelOnly: 0, controlDirectories: 5, controlsLoaded: 2, controlsIgnored: 3 });
  const promoted = matrix.entries.filter((entry) => entry.promoted).map((entry) => entry.name);
  assert.equal(upstream.filter((entry) => promoted.includes(entry.name) && !entry.invocation.modelInvocable).length, 16);
  assert.equal(upstream.filter((entry) => promoted.includes(entry.name) && entry.invocation.modelInvocable).length, 11);
  assert.equal(upstream.filter((entry) => entry.invocation.modelInvocable && entry.invocation.userInvocable).length, 15);
  assert.deepEqual(p.controls.map((entry) => ({ name: entry.name, invocation: entry.invocation })), [
    { name: 'probe-model-only', invocation: { modelInvocable: true, userInvocable: false } },
    { name: 'probe-user-only-control', invocation: { modelInvocable: false, userInvocable: true } },
  ]);
  assert.equal(p.warnings.length, 3);
  assert.match(p.warnings.find((warning) => warning.includes('probe-invalid-legacy')), /unsupported; use "disable-model-invocation"/);
  assert.match(p.warnings.find((warning) => warning.includes('probe-invalid-boolean')), /must be a boolean/);
  assert.match(p.warnings.find((warning) => warning.includes('probe-missing-description')), /requires name and description/);
  assert.ok(p.warnings.every((warning) => warning.includes('<fixture>')), 'probe warnings must not contain temporary absolute paths');
});

test('installed DSH packaged provider reproduces the invocation flags and rejects the same three malformed fixtures', { skip: CLI ? false : 'Set DBSTACK_DSH_CLI to the installed DSH launcher to repeat the isolated packaged-provider probe', timeout: 70000 }, () => {
  const runtime = deriveRuntime({ dshCli: CLI });
  const result = spawnSync(runtime.dshNode, ['--expose-internals', path.join(ROOT, 'scripts', 'probe-matt-invocation.mjs'), '--asar', runtime.appAsar, '--source', path.join(ROOT, 'upstream', 'mattpocock', 'skills')], { cwd: ROOT, encoding: 'utf8', timeout: 60000, maxBuffer: 4 * 1024 * 1024, windowsHide: true, env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' } });
  assert.equal(result.status, 0, (result.stderr || '') + (result.stdout || '').slice(0, 1000));
  const line = String(result.stdout || '').split(/\r?\n/).find((entry) => entry.startsWith('DBSTACK_MATT_INVOCATION_PROBE '));
  assert.ok(line, 'probe returned no result line');
  const actual = JSON.parse(line.slice('DBSTACK_MATT_INVOCATION_PROBE '.length));
  assert.equal(actual.kind, 'dbstack-matt-invocation-probe');
  assert.equal(actual.sourceDirectoryCount, 39);
  assert.deepEqual(actual.upstream, report.probe.upstream);
  assert.deepEqual(actual.controls, report.probe.controls);
  assert.deepEqual(actual.warnings, report.probe.warnings);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { findExecutable, assessProvider, parseTap } from '../scripts/check-runtime.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHECK = path.join(ROOT, 'scripts', 'check-runtime.mjs');
const manifest = JSON.parse(await fs.readFile(path.join(ROOT, 'stack.json'), 'utf8'));
const runCheck = (args) => spawnSync(process.execPath, [CHECK, ...args], { cwd: ROOT, encoding: 'utf8', timeout: 120000, maxBuffer: 4 * 1024 * 1024, windowsHide: true });

test('runtime self-check rejects bad usage and missing runtime prerequisites explicitly', async () => {
  const help = runCheck(['--help']);
  assert.equal(help.status, 0, help.stderr);
  assert.match(help.stdout, /--dsh-cli/);
  assert.match(help.stdout, /Exit codes: 0 all checks passed; 2/);
  const unknown = runCheck(['--not-an-option']);
  assert.equal(unknown.status, 1);
  assert.match(unknown.stderr, /Unknown option/);
  assert.equal(runCheck(['--timeout-ms', '10']).status, 1);
  assert.equal(runCheck(['--dsh-cli']).status, 1);
  const missing = path.join(os.tmpdir(), 'dbstack-runtime-missing-launcher-' + process.pid + '.cmd');
  const absent = runCheck(['--dsh-cli', missing, '--json']);
  assert.equal(absent.status, 2, absent.stderr + absent.stdout);
  const report = JSON.parse(absent.stdout);
  assert.equal(report.status, 'error');
  assert.equal(report.modelCalls, 0);
  assert.match(report.message, /DSH launcher not found/);
  assert.equal(report.checks, undefined);

  const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'dbstack-runtime-layout-'));
  try {
    const fakeLauncher = path.join(temp, 'dsh.cmd');
    await fs.writeFile(fakeLauncher, '@echo off\r\n', 'utf8');
    const badLayout = runCheck(['--dsh-cli', fakeLauncher, '--json']);
    assert.equal(badLayout.status, 2, badLayout.stderr + badLayout.stdout);
    const missingRuntime = JSON.parse(badLayout.stdout);
    assert.equal(missingRuntime.status, 'error');
    assert.match(missingRuntime.message, /runtime executable not found/);
    assert.match(missingRuntime.message, /--dsh-node/);
  } finally { await fs.rm(temp, { recursive: true, force: true }); }
});

test('provider assessment rejects counts that do not match the manifest, names or visibility', () => {
  const names = manifest.skills.map((skill) => skill.name);
  const hidden = ['grill-with-docs', 'setup-matt-pocock-skills'];
  const good = { names: [...names], candidates: names.length, loaded: names.length, modelInvocable: names.length - hidden.length, userInvocable: names.length, pstackTotal: names.filter((name) => name.startsWith('pstack-')).length, pstackModelInvocable: names.filter((name) => name.startsWith('pstack-')).length, hiddenFromModel: hidden };
  assert.deepEqual(assessProvider(good, manifest), { ok: true, issues: [] });
  const reject = (change, pattern) => { const result = assessProvider({ ...good, ...change }, manifest); assert.equal(result.ok, false, JSON.stringify(change)); assert.ok(result.issues.some((issue) => pattern.test(issue)), result.issues.join('; ')); };
  reject({ loaded: good.loaded - 1 }, /loaded/);
  reject({ names: names.slice(1), candidates: good.candidates }, /returned names|missing manifest/);
  reject({ names: [...names, 'phantom-skill'] }, /returned names|absent from manifest/);
  reject({ names: [...names.slice(1), names[1]] }, /duplicates/);
  reject({ pstackModelInvocable: good.pstackModelInvocable - 1 }, /model-invocable pstack/);
  reject({ hiddenFromModel: [...hidden, 'phantom-skill'] }, /hiddenFromModel names/);
  reject({ modelInvocable: good.modelInvocable - 1 }, /modelInvocable \+ hiddenFromModel/);
  assert.deepEqual(parseTap('# tests 1\n# pass 1\n# fail 0\n# skipped 0\n'), { tests: 1, passed: 1, failed: 0, skipped: 0 });
  assert.deepEqual(parseTap('not TAP'), { tests: null, passed: null, failed: null, skipped: null });
});

test('installed DSH runtime self-check passes real checks and fails closed on a wrong packaged provider', { skip: (process.env.DBSTACK_DSH_CLI || findExecutable(process.platform === 'win32' ? 'dsh.cmd' : 'dsh')) ? false : 'No installed DSH launcher was found; pass --dsh-cli for the live runtime check' }, async () => {
  const result = runCheck(['--json']);
  assert.equal(result.status, 0, result.stderr + result.stdout);
  const report = JSON.parse(result.stdout);
  assert.equal(report.name, 'dbstack-runtime-self-check');
  assert.equal(report.status, 'pass');
  assert.equal(report.stackVersion, manifest.version);
  assert.equal(report.modelCalls, 0);
  assert.equal(report.writesToInstalledProfileOrSkills, false);
  assert.match(report.runtime.dshVersion, /^\d+\.\d+\.\d+/);
  assert.deepEqual(report.checks.map((check) => check.id), ['repository', 'skills-provider', 'preset-activation']);
  assert.ok(report.checks.every((check) => check.status === 'pass' && check.exitCode === 0 && check.durationMs >= 0));
  const repository = report.checks[0];
  assert.match(repository.evidence, new RegExp('dbstack verify OK: ' + manifest.version.replaceAll('.', '\\.')));
  const provider = report.checks[1].evidence;
  const pstack = manifest.skills.filter((skill) => skill.name.startsWith('pstack-')).length;
  assert.equal(provider.candidates, manifest.skills.length);
  assert.equal(provider.loaded, manifest.skills.length);
  assert.equal(provider.userInvocable, manifest.skills.length);
  assert.equal(provider.pstackTotal, pstack);
  assert.equal(provider.pstackModelInvocable, pstack);
  assert.deepEqual(provider.hiddenFromModel, ['ask-matt', 'grill-me', 'grill-with-docs', 'handoff', 'implement', 'retro', 'setup-matt-pocock-skills', 'teach', 'to-questionnaire', 'to-spec', 'to-tickets', 'triage', 'wait-what']);
  assert.equal(provider.modelInvocable, manifest.skills.length - provider.hiddenFromModel.length);
  const presets = report.checks[2].evidence;
  assert.deepEqual(presets, { tests: 1, passed: 1, failed: 0, skipped: 0 });

  const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'dbstack-runtime-bad-asar-'));
  try {
    const wrongAsar = path.join(temp, 'not-dsh.asar');
    await fs.writeFile(wrongAsar, 'not an asar', 'utf8');
    const failed = runCheck(['--json', '--app-asar', wrongAsar]);
    assert.equal(failed.status, 2, failed.stderr + failed.stdout);
    const bad = JSON.parse(failed.stdout);
    assert.equal(bad.status, 'fail');
    assert.equal(bad.modelCalls, 0);
    const providerCheck = bad.checks.find((check) => check.id === 'skills-provider');
    assert.equal(providerCheck.status, 'fail');
    assert.equal(providerCheck.evidence, undefined);
    assert.ok(providerCheck.error.length > 0);
    assert.equal(bad.checks.find((check) => check.id === 'preset-activation').status, 'pass');
  } finally { await fs.rm(temp, { recursive: true, force: true }); }
});

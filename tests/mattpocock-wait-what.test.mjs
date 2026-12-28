import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { deriveRuntime } from '../scripts/check-runtime.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = process.env.DBSTACK_DSH_CLI;
const mat = JSON.parse(await fs.readFile(path.join(ROOT, 'audit', 'mattpocock-skills.json'), 'utf8'));
const ledger = JSON.parse(await fs.readFile(path.join(ROOT, 'audit', 'mattpocock-coverage.json'), 'utf8'));
const upstreamSkill = 'upstream/mattpocock/skills/productivity/wait-what';
const localSkill = 'skills/wait-what';
const manifest = JSON.parse(await fs.readFile(path.join(ROOT, 'stack.json'), 'utf8'));

test('wait-what keeps upstream attribution, user-only frontmatter and a narrow DSH-neutral clarification', async () => {
  const upstream = await fs.readFile(path.join(ROOT, upstreamSkill, 'SKILL.md'), 'utf8');
  const local = await fs.readFile(path.join(ROOT, localSkill, 'SKILL.md'), 'utf8');
  assert.notEqual(local, upstream, 'the adaptation must record its bounded text change');
  assert.match(local, /^---\nname: wait-what\ndescription: "Stop\. That last message did not land: re-pitch it\."\ndisable-model-invocation: true\n---\n/);
  assert.match(local, /ASD-STE100 Simplified Technical English/);
  assert.match(local, /`GLOSSARY\.md` when it exists/);
  assert.match(local, /follow `GLOSSARY-MAP\.md`/);
  assert.match(local, /If neither file exists, re-pitch without a glossary; do not stall waiting for one\./);
  assert.doesNotMatch(local, /Call the Skill tool|```|https?:\/\/|\b(?:subagent|shell|curl|python|powershell)\b/i, 'the explanation-only skill must not introduce tools, scripts or network references');
  assert.equal(await fs.readFile(path.join(ROOT, localSkill, 'LICENSE'), 'utf8'), await fs.readFile(path.join(ROOT, 'upstream/mattpocock/LICENSE'), 'utf8'));
  assert.equal(await fs.readFile(path.join(ROOT, localSkill, 'agents/openai.yaml'), 'utf8'), await fs.readFile(path.join(ROOT, upstreamSkill, 'agents/openai.yaml'), 'utf8'));
  assert.ok(manifest.skills.some((skill) => skill.name === 'wait-what' && skill.path === localSkill), 'pilot must be registered in the stack manifest');
});

test('Matt ledger reconciles all 39 frozen decisions and retains the original wait-what evidence after M5', () => {
  assert.equal(ledger.artifact, 'mattpocock-adaptation-ledger');
  assert.equal(ledger.upstreamCommit, mat.upstreamCommit);
  assert.equal(ledger.items.length, 39);
  assert.deepEqual(ledger.items.map((item) => item.id), mat.entries.map((entry) => entry.id).sort());
  for (const item of ledger.items) {
    const entry = mat.entries.find((entry) => entry.id === item.id);
    assert.equal(item.sourceDecision, entry.decision);
    assert.equal(item.name, entry.name);
    assert.ok(item.rationale.length > 20, item.id + ' needs a recorded rationale');
  }
  const adapted = ledger.items.filter((item) => item.disposition === 'adapted-verified');
  assert.deepEqual(adapted.map((item) => item.name), ['ask-matt', 'implement', 'prototype', 'research', 'retro', 'to-spec', 'to-tickets', 'triage', 'grill-me', 'handoff', 'teach', 'to-questionnaire', 'wait-what', 'writing-for-agents']);
  const wait = adapted.find((item) => item.name === 'wait-what');
  assert.equal(wait.adaptedPath, localSkill);
  assert.equal(wait.sourcePath, upstreamSkill + '/SKILL.md');
  assert.equal(wait.invocation.modelInvocable, false);
  assert.equal(wait.invocation.userInvocable, true);
  assert.equal(wait.evidence.test, 'tests/mattpocock-wait-what.test.mjs');
  assert.match(wait.evidence.result, /84 candidates.*84 loaded|84.*loaded.*84/);
  assert.equal(ledger.items.filter((item) => item.disposition === 'accepted-not-yet-adapted').length, 0);
  assert.equal(ledger.items.filter((item) => item.disposition === 'existing-baseline-retained').length, 8);
  assert.equal(ledger.items.filter((item) => item.disposition === 'reference-only').length, 16);
  assert.equal(ledger.items.filter((item) => item.disposition === 'rejected').length, 1);
  assert.deepEqual(ledger.summary, { total: 39, adaptedAndVerified: 14, acceptedNotYetAdapted: 0, existingBaselineRetained: 8, referenceOnly: 16, rejected: 1, modelCalls: 0 });
  assert.match(ledger.verificationScope, /no.*model.*compliance|not.*model|provider/i);
});

test('installed rc1 provider loads the shipped pilot as user-only and removing its guard makes it model-invocable', { skip: CLI ? false : 'Set DBSTACK_DSH_CLI to the installed DSH launcher to run the isolated real-provider controls', timeout: 70000 }, async () => {
  const runtime = deriveRuntime({ dshCli: CLI });
  const probe = (skillsRoot) => {
    const result = spawnSync(runtime.dshNode, ['--expose-internals', path.join(ROOT, 'scripts', 'probe-skills.mjs'), '--asar', runtime.appAsar, '--skills', skillsRoot], { cwd: ROOT, encoding: 'utf8', timeout: 60000, maxBuffer: 4 * 1024 * 1024, windowsHide: true, env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' } });
    assert.equal(result.status, 0, (result.stderr || '') + (result.stdout || '').slice(0, 1000));
    const line = String(result.stdout || '').split(/\r?\n/).find((entry) => entry.startsWith('DBSTACK_PROBE_RESULT '));
    assert.ok(line, 'provider returned no result');
    return JSON.parse(line.slice('DBSTACK_PROBE_RESULT '.length));
  };
  const shipped = probe(path.join(ROOT, 'skills'));
  assert.equal(shipped.candidates, manifest.skills.length);
  assert.equal(shipped.loaded, manifest.skills.length);
  assert.equal(shipped.userInvocable, manifest.skills.length);
  assert.deepEqual(shipped.hiddenFromModel, ['ask-matt', 'grill-me', 'grill-with-docs', 'handoff', 'implement', 'retro', 'setup-matt-pocock-skills', 'teach', 'to-questionnaire', 'to-spec', 'to-tickets', 'triage', 'wait-what']);
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'dbstack-wait-what-policy-'));
  try {
    const root = path.join(temp, 'skills'); const only = path.join(root, 'wait-what');
    await fs.cp(path.join(ROOT, localSkill), only, { recursive: true });
    const before = probe(root);
    assert.equal(before.candidates, 1); assert.equal(before.loaded, 1); assert.equal(before.modelInvocable, 0); assert.equal(before.userInvocable, 1); assert.deepEqual(before.hiddenFromModel, ['wait-what']);
    const skillPath = path.join(only, 'SKILL.md');
    const guarded = await fs.readFile(skillPath, 'utf8');
    assert.equal(guarded.includes('disable-model-invocation: true'), true);
    const mutant = guarded.replace('disable-model-invocation: true\n', '');
    assert.notEqual(mutant, guarded); await fs.writeFile(skillPath, mutant, 'utf8');
    const after = probe(root);
    assert.equal(after.loaded, 1); assert.equal(after.modelInvocable, 1); assert.equal(after.userInvocable, 1); assert.deepEqual(after.hiddenFromModel, [], 'without the canonical guard the provider must expose the skill to model invocation');
  } finally { await fs.rm(temp, { recursive: true, force: true }); }
});

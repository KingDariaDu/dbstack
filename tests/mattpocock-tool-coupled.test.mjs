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
const ledger = JSON.parse(await fs.readFile(path.join(ROOT, 'audit', 'mattpocock-coverage.json'), 'utf8'));
const review = JSON.parse(await fs.readFile(path.join(ROOT, 'audit', 'mattpocock-tool-coupled-review.json'), 'utf8'));
const manifest = JSON.parse(await fs.readFile(path.join(ROOT, 'stack.json'), 'utf8'));
const adaptedNames = ['prototype', 'research', 'retro', 'writing-for-agents'];

test('M5 keeps MIT provenance and support files for four explicitly scoped DSH adaptations', async () => {
  for (const name of adaptedNames) {
    const item = ledger.items.find((entry) => entry.name === name);
    assert.equal(item.disposition, 'adapted-verified');
    assert.equal(item.adaptedPath, 'skills/' + name);
    assert.equal(item.sourcePath, 'upstream/mattpocock/' + item.sourcePath.split('upstream/mattpocock/').at(-1));
    assert.ok(item.sourcePath.startsWith(item.adaptedPath === '' ? '!' : 'upstream/mattpocock/skills/'));
    assert.equal(await fs.readFile(path.join(ROOT, item.adaptedPath, 'LICENSE'), 'utf8'), await fs.readFile(path.join(ROOT, 'upstream/mattpocock/LICENSE'), 'utf8'));
    const upstreamDir = path.join(ROOT, 'upstream/mattpocock', item.sourcePath.replace(/^upstream\/mattpocock\//, '').replace(/\/SKILL\.md$/, ''));
    for (const support of item.supportFilesPreserved.filter((file) => file !== 'SKILL-MECHANICS.md')) assert.equal(await fs.readFile(path.join(ROOT, item.adaptedPath, support), 'utf8'), await fs.readFile(path.join(upstreamDir, support), 'utf8'), name + ': support changed: ' + support);
    assert.ok(manifest.skills.some((skill) => skill.name === name && skill.path === 'skills/' + name && skill.origin === 'third-party:Matt Pocock'));
  }
  const writing = await fs.readFile(path.join(ROOT, 'skills/writing-for-agents/SKILL.md'), 'utf8');
  assert.ok(writing.includes('creating or editing DSH skills'));
  assert.ok(writing.includes('repo or user scope'));
  assert.equal(writing.includes('CLAUDE.md'), false);
  const mechanics = await fs.readFile(path.join(ROOT, 'skills/writing-for-agents/SKILL-MECHANICS.md'), 'utf8');
  assert.ok(mechanics.includes('separate model- and user-invocable flags'));
  assert.ok(mechanics.includes('the `skill` tool by exact name'));
  const research = await fs.readFile(path.join(ROOT, 'skills/research/SKILL.md'), 'utf8');
  for (const phrase of ['`subagent` tool', 'fresh context window', 'primary sources', 'single Markdown file', 'delivers the subagent', 'leaves the question open']) assert.ok(research.includes(phrase), phrase);
  assert.equal(research.includes('Skill tool'), false);
  const retro = await fs.readFile(path.join(ROOT, 'skills/retro/SKILL.md'), 'utf8');
  assert.match(retro, /^---\nname: retro\n/);
  assert.ok(retro.includes('disable-model-invocation: true'));
  assert.ok(retro.includes('DSH\'s `skill` tool'));
  assert.ok(retro.includes('current conversation and its actual tool results'));
  assert.ok(retro.includes('ask for the transcript'), 'historical logs need a real, readable primary source');
  assert.ok(retro.includes('~/.dsh/AGENTS.md'));
  assert.equal(retro.includes('Call the Skill tool'), false);
  const prototype = await fs.readFile(path.join(ROOT, 'skills/prototype/SKILL.md'), 'utf8');
  assert.ok(prototype.includes('capture only when authorized'));
  assert.ok(prototype.includes('Do not commit, create or switch branches, open issues, or change a tracker unless the user explicitly asks.'));
  assert.ok(prototype.includes('clearly named local path is the default'));
  assert.ok(prototype.includes('[LOGIC.md](LOGIC.md)') && prototype.includes('[UI.md](UI.md)'));
});

test('M5 review records all seven tool-coupled outcomes and reconciles the separate Matt ledger', () => {
  assert.equal(review.artifact, 'mattpocock-tool-coupled-review');
  assert.equal(review.upstreamCommit, ledger.upstreamCommit);
  assert.deepEqual(review.summary, { reviewed: 7, newAdaptations: 4, adaptedAndVerified: 4, acceptedAwaitingLicenseReview: 1, referenceOnly: 2, modelCalls: 0, externalWrites: 0, upstreamScriptsExecuted: 0 });
  assert.deepEqual(review.items.map((item) => item.name).sort(), ['improve-codebase-architecture', 'pr', 'prototype', 'research', 'retro', 'wizard', 'writing-for-agents']);
  assert.equal(review.items.find((item) => item.name === 'pr').outcome, 'accepted-awaiting-license-review');
  assert.match(review.items.find((item) => item.name === 'pr').reason, /show-me.*permission\/notice coverage/is);
  assert.equal(review.items.find((item) => item.name === 'wizard').outcome, 'reference-only');
  assert.match(review.items.find((item) => item.name === 'wizard').reason, /captures secrets.*GitHub secrets/i);
  assert.equal(review.items.find((item) => item.name === 'improve-codebase-architecture').outcome, 'reference-only');
  assert.match(review.items.find((item) => item.name === 'improve-codebase-architecture').reason, /CDNs.*auto-opening/i);
  assert.match(review.scope, /no model calls.*no upstream scripts executed.*no external writes/i);
  assert.deepEqual(ledger.summary, { total: 39, adaptedAndVerified: 14, acceptedNotYetAdapted: 0, existingBaselineRetained: 8, referenceOnly: 16, rejected: 1, modelCalls: 0 });
  assert.deepEqual(ledger.items.filter((item) => item.disposition === 'adapted-verified').map((item) => item.name), ['ask-matt', 'implement', 'prototype', 'research', 'retro', 'to-spec', 'to-tickets', 'triage', 'grill-me', 'handoff', 'teach', 'to-questionnaire', 'wait-what', 'writing-for-agents']);
  for (const item of ledger.items.filter((item) => adaptedNames.includes(item.name))) {
    assert.equal(item.supportFilesPreserved.length, item.name === 'writing-for-agents' ? 2 : item.name === 'prototype' ? 3 : 1);
    assert.equal(item.license, 'MIT');
    assert.equal(item.evidence.test, 'tests/mattpocock-tool-coupled.test.mjs');
    assert.match(item.evidence.result, /88 candidates, 88 loaded, 84 modelInvocable, 88 userInvocable/);
    assert.match(item.limits, /not|No/i);
  }
  assert.equal(ledger.items.find((item) => item.name === 'improve-codebase-architecture').disposition, 'reference-only');
  assert.equal(ledger.items.find((item) => item.name === 'wizard').disposition, 'reference-only');
  assert.equal(ledger.items.find((item) => item.name === 'pr').disposition, 'reference-only');
  assert.equal(ledger.releasedBy, 'v1.12.0');
});

test('installed rc1 provider loads the four new adaptations and removing retro guard changes policy', { skip: CLI ? false : 'Set DBSTACK_DSH_CLI to the installed DSH launcher to run the isolated real-provider controls', timeout: 70000 }, async () => {
  const runtime = deriveRuntime({ dshCli: CLI });
  const probe = (skillsRoot) => {
    const result = spawnSync(runtime.dshNode, ['--expose-internals', path.join(ROOT, 'scripts', 'probe-skills.mjs'), '--asar', runtime.appAsar, '--skills', skillsRoot], { cwd: ROOT, encoding: 'utf8', timeout: 60000, maxBuffer: 4 * 1024 * 1024, windowsHide: true, env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' } });
    assert.equal(result.status, 0, (result.stderr || '') + (result.stdout || '').slice(0, 1000));
    const line = String(result.stdout || '').split(/\r?\n/).find((entry) => entry.startsWith('DBSTACK_PROBE_RESULT '));
    assert.ok(line, 'provider returned no result');
    return JSON.parse(line.slice('DBSTACK_PROBE_RESULT '.length));
  };
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'dbstack-m5-policy-'));
  try {
    const root = path.join(temp, 'skills');
    for (const name of adaptedNames) await fs.cp(path.join(ROOT, 'skills', name), path.join(root, name), { recursive: true });
    const before = probe(root);
    assert.equal(before.candidates, 4); assert.equal(before.loaded, 4); assert.equal(before.modelInvocable, 3); assert.equal(before.userInvocable, 4); assert.deepEqual(before.hiddenFromModel, ['retro']);
    const skillPath = path.join(root, 'retro', 'SKILL.md');
    const guarded = await fs.readFile(skillPath, 'utf8');
    const mutant = guarded.replace('disable-model-invocation: true\n', '');
    assert.notEqual(mutant, guarded); await fs.writeFile(skillPath, mutant, 'utf8');
    const after = probe(root);
    assert.equal(after.loaded, 4); assert.equal(after.modelInvocable, 4); assert.equal(after.userInvocable, 4); assert.deepEqual(after.hiddenFromModel, [], 'without the canonical guard the provider must expose retro to model invocation');
  } finally { await fs.rm(temp, { recursive: true, force: true }); }
});

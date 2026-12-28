import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { deriveRuntime } from '../scripts/check-runtime.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = process.env.DBSTACK_DSH_CLI;
const read = (relative) => fs.readFile(path.join(ROOT, relative), 'utf8');
const sha256 = async (relative) => crypto.createHash('sha256').update(await fs.readFile(path.join(ROOT, relative))).digest('hex');
const ledger = JSON.parse(await read('audit/mattpocock-coverage.json'));
const review = JSON.parse(await read('audit/mattpocock-tracker-flows-review.json'));
const manifest = JSON.parse(await read('stack.json'));
const names = ['to-spec', 'to-tickets', 'triage', 'implement', 'ask-matt'];
const boundary = '## DSH execution boundary';

test('M6 packages only MIT-licensed, explicitly bounded adaptations of the five frozen tracker-flow sources', async () => {
  assert.equal(review.artifact, 'mattpocock-tracker-flows-review');
  assert.equal(review.schemaVersion, 1);
  assert.equal(review.upstreamCommit, ledger.upstreamCommit);
  assert.equal(review.release, 'v1.11.0');
  assert.deepEqual(review.summary, { reviewed: 8, newAdaptations: 5, adaptedAndVerified: 5, existingBaselineRetained: 1, acceptedLicensePending: 1, referenceOnly: 1, unavailableRoutesNamedByRouter: 6, modelCalls: 0, externalWrites: 0, upstreamScriptsExecuted: 0 });
  assert.deepEqual(review.items.map((item) => item.name), names);
  const rootLicense = await sha256('upstream/mattpocock/LICENSE');
  for (const item of review.items) {
    const name = item.name;
    const itemLedger = ledger.items.find((entry) => entry.name === name);
    assert.equal(itemLedger.disposition, 'adapted-verified', name);
    assert.equal(itemLedger.adaptedPath, item.adaptedPath, name);
    assert.deepEqual(itemLedger.invocation, { modelInvocable: false, userInvocable: true }, name);
    assert.equal(itemLedger.license, 'MIT');
    assert.equal(itemLedger.evidence.test, 'tests/mattpocock-tracker-flows.test.mjs');
    assert.equal(itemLedger.evidence.release, 'v1.11.0');
    assert.match(itemLedger.limits, /No real|No model|No actual|No end-to-end|No claim|not tested/i, name);
    const skill = manifest.skills.find((entry) => entry.name === name);
    assert.equal(skill.path, 'skills/' + name);
    assert.equal(skill.upstreamPath, item.upstreamMain);
    assert.equal(skill.origin, 'third-party:Matt Pocock');
    assert.equal(skill.license, 'MIT');
    assert.equal(await sha256(item.upstreamMain), item.upstreamMainSha256, name);
    assert.equal(await sha256(item.adaptedPath + '/SKILL.md'), item.localMainSha256, name);
    assert.equal(await sha256(item.adaptedPath + '/LICENSE'), rootLicense, name);
    assert.equal(item.localLicenseSha256, rootLicense, name);
    assert.equal(item.rootLicenseSha256, rootLicense, name);
    assert.notEqual(item.upstreamMainSha256, item.localMainSha256, 'main skill must contain an explicit DSH adaptation');
    for (const support of item.supportFilesPreserved) assert.equal(await read(item.adaptedPath + '/' + support), await read('upstream/mattpocock/skills/engineering/' + name + '/' + support), name + ': support changed: ' + support);
    const main = await read(item.adaptedPath + '/SKILL.md');
    assert.match(main, /^disable-model-invocation: true$/m);
    assert.ok(name === 'ask-matt' ? main.includes('# Ask Matt for DSH') : main.indexOf(boundary) >= 0, name + ': missing boundary');
    assert.equal(main.includes('Skill tool'), false, name + ': old host invocation remains');
  }
  assert.deepEqual(ledger.summary, { total: 39, adaptedAndVerified: 14, acceptedNotYetAdapted: 0, existingBaselineRetained: 8, referenceOnly: 16, rejected: 1, modelCalls: 0 });
  assert.equal(ledger.releasedBy, 'v1.13.0');
  assert.equal(ledger.trackerFlowsReview, 'audit/mattpocock-tracker-flows-review.json');
});

test('M6 boundary edits keep local safe defaults, preserve templates, and do not invent tracker commands or capabilities', async () => {
  const spec = await read('skills/to-spec/SKILL.md');
  assert.ok(spec.indexOf(boundary) < spec.indexOf('3. Write the spec using the template'));
  assert.ok(spec.includes('.scratch/<feature-slug>/spec.md'));
  assert.ok(spec.includes('A local Markdown draft is the default destination.'));
  assert.ok(spec.includes('obtain the user\'s explicit confirmation'));
  assert.equal((await read('skills/to-spec/agents/openai.yaml')).includes('allow_implicit_invocation: false'), true);
  assert.ok(spec.includes('<spec-template>'));

  const tickets = await read('skills/to-tickets/SKILL.md');
  assert.ok(tickets.indexOf(boundary) < tickets.indexOf('### 1.'));
  assert.ok(tickets.includes('.scratch/<feature-slug>/issues/<NN>-<slug>.md'));
  assert.ok(tickets.includes('Never close or modify a parent issue.'));
  assert.ok(tickets.includes('obtain explicit confirmation'));
  assert.ok(tickets.includes('<local-ticket-template>') && tickets.includes('<issue-template>'));
  assert.ok(tickets.includes('A written `Status: ready-for-agent` line is local ticket state, not a tracker label.'));

  const triage = await read('skills/triage/SKILL.md');
  assert.ok(triage.indexOf(boundary) < triage.indexOf('Move issues on the project issue tracker'));
  assert.ok(triage.includes('Treat triage as **read and recommend by default**.'));
  assert.ok(triage.includes('No comment, label, close, file creation or knowledge-base update is authorized'));
  assert.ok(triage.includes('confirm the exact action first'));
  for (const support of ['AGENT-BRIEF.md', 'OUT-OF-SCOPE.md']) assert.equal(await read('skills/triage/' + support), await read('upstream/mattpocock/skills/engineering/triage/' + support));
  for (const state of ['ready-for-agent', 'ready-for-human', 'needs-info', 'needs-triage', 'wontfix']) assert.ok(triage.includes(state), state);

  const implement = await read('skills/implement/SKILL.md');
  assert.ok(implement.includes('load `tdd` with the DSH `skill` tool'));
  assert.ok(implement.includes('load `code-review` with the DSH `skill` tool'));
  assert.ok(implement.includes('only when the user\'s implementation request includes it or they separately authorize a commit'));
  assert.ok(implement.includes('do not push, create branches, open PRs or write tracker fields unless the user explicitly asks'));

  const ask = await read('skills/ask-matt/SKILL.md');
  assert.ok(ask.includes('Use this router to choose a route, not to pretend every upstream skill is installed.'));
  for (const route of ['implement-spec', 'wayfinder', 'grill-me', 'handoff', 'teach', 'to-questionnaire']) assert.ok(ask.includes(route), route);
  for (const available of ['prototype', 'research', 'retro', 'writing-for-agents', 'wait-what', 'to-spec', 'to-tickets', 'implement', 'triage', 'code-review', 'tdd', 'diagnosing-bugs']) assert.ok(ask.includes('`' + available + '`'), available);
  assert.ok(ask.includes('Do not assert that a `/clear`, `/compact` or arbitrary fresh-session command exists.'));
  assert.equal(await fs.stat(path.join(ROOT, 'skills/ask-matt/PHASE-BOUNDARIES.md')).then(() => true, () => false), false);
  assert.deepEqual(review.items.find((item) => item.name === 'ask-matt').omittedUpstreamSupport, ['PHASE-BOUNDARIES.md']);
  assert.match(review.providerProbe.repository.hiddenFromModel.join(','), /ask-matt/);
});

test('installed DSH provider loads five M6 user-invoked skills and removing implement guard exposes only that skill to model invocation', { skip: CLI ? false : 'Set DBSTACK_DSH_CLI to the installed DSH launcher to run the isolated real-provider controls', timeout: 100000 }, async () => {
  const runtime = deriveRuntime({ dshCli: CLI });
  const probe = (skillsRoot) => {
    const result = spawnSync(runtime.dshNode, ['--expose-internals', path.join(ROOT, 'scripts', 'probe-skills.mjs'), '--asar', runtime.appAsar, '--skills', skillsRoot], { cwd: ROOT, encoding: 'utf8', timeout: 60000, maxBuffer: 4 * 1024 * 1024, windowsHide: true, env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' } });
    assert.equal(result.status, 0, (result.stderr || '') + (result.stdout || '').slice(0, 1000));
    const line = String(result.stdout || '').split(/\r?\n/).find((entry) => entry.startsWith('DBSTACK_PROBE_RESULT '));
    assert.ok(line, 'provider returned no result');
    return JSON.parse(line.slice('DBSTACK_PROBE_RESULT '.length));
  };
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'dbstack-m6-policy-'));
  try {
    const root = path.join(temp, 'skills');
    for (const name of names) await fs.cp(path.join(ROOT, 'skills', name), path.join(root, name), { recursive: true });
    const before = probe(root);
    assert.equal(before.candidates, 5); assert.equal(before.loaded, 5); assert.equal(before.modelInvocable, 0); assert.equal(before.userInvocable, 5);
    assert.deepEqual(before.hiddenFromModel, ['ask-matt', 'implement', 'to-spec', 'to-tickets', 'triage']);
    const skillPath = path.join(root, 'implement', 'SKILL.md');
    const guarded = await fs.readFile(skillPath, 'utf8');
    const mutant = guarded.replace('disable-model-invocation: true\n', '');
    assert.notEqual(mutant, guarded); await fs.writeFile(skillPath, mutant, 'utf8');
    const after = probe(root);
    assert.equal(after.loaded, 5); assert.equal(after.modelInvocable, 1); assert.equal(after.userInvocable, 5);
    assert.deepEqual(after.hiddenFromModel, ['ask-matt', 'to-spec', 'to-tickets', 'triage'], 'removing the canonical guard must expose only implement');
  } finally { await fs.rm(temp, { recursive: true, force: true }); }
  const shipped = probe(path.join(ROOT, 'skills'));
  assert.equal(shipped.candidates, manifest.skills.length); assert.equal(shipped.loaded, manifest.skills.length);
  assert.equal(shipped.modelInvocable, 84); assert.equal(shipped.userInvocable, manifest.skills.length);
  assert.deepEqual(shipped.hiddenFromModel, ['ask-matt', 'grill-me', 'grill-with-docs', 'handoff', 'implement', 'retro', 'setup-matt-pocock-skills', 'teach', 'to-questionnaire', 'to-spec', 'to-tickets', 'triage', 'wait-what']);
});

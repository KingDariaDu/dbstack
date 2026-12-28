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
const review = JSON.parse(await read('audit/mattpocock-final-review.json'));
const manifest = JSON.parse(await read('stack.json'));
const names = ['grill-me', 'handoff', 'teach', 'to-questionnaire'];
const allowed = ['adapted-verified', 'existing-baseline-retained', 'reference-only', 'rejected'];
const boundary = '## DSH execution boundary';

test('M7 adapts only four MIT-attributed user-invoked skills and finalizes the 39-item ledger', async () => {
  assert.equal(review.artifact, 'mattpocock-final-review');
  assert.equal(review.schemaVersion, 1);
  assert.equal(review.upstreamCommit, ledger.upstreamCommit);
  assert.equal(review.release, 'v1.12.0');
  assert.deepEqual(review.summary, { total: 39, adaptedAndVerified: 14, existingBaselineRetained: 8, referenceOnly: 16, rejected: 1, acceptedNotYetAdapted: 0, modelCalls: 0 });
  assert.deepEqual(ledger.summary, { total: 39, adaptedAndVerified: 14, acceptedNotYetAdapted: 0, existingBaselineRetained: 8, referenceOnly: 16, rejected: 1, modelCalls: 0 });
  assert.equal(ledger.releasedBy, 'v1.14.0');
  assert.equal(ledger.finalReview, 'audit/mattpocock-final-review.json');
  assert.equal(ledger.updatedAt, review.observedAt);
  assert.equal(manifest.version, '1.14.0');
  assert.equal(manifest.skills.length, 97);
  assert.equal(new Set(manifest.skills.map((item) => item.name)).size, 97);
  const sourceMatrix = JSON.parse(await read(ledger.auditMatrix));
  assert.equal(sourceMatrix.summary.acceptedForAdaptation, 16, 'the frozen M2 source decision matrix must not be rewritten to fit the final state');
  assert.equal(sourceMatrix.summary.total, 39);
  assert.equal(ledger.items.length, 39);
  for (const item of ledger.items) { assert.ok(allowed.includes(item.disposition), item.id); assert.notEqual(item.disposition, 'accepted-not-yet-adapted', item.id); }
  const actual = {};
  for (const item of ledger.items) actual[item.disposition] = (actual[item.disposition] || 0) + 1;
  assert.equal(actual['adapted-verified'], ledger.summary.adaptedAndVerified);
  assert.equal(actual['existing-baseline-retained'], ledger.summary.existingBaselineRetained);
  assert.equal(actual['reference-only'], ledger.summary.referenceOnly);
  assert.equal(actual.rejected, ledger.summary.rejected);
  assert.equal(ledger.summary.acceptedNotYetAdapted, 0);
  assert.deepEqual(review.allItemDecisions, ledger.items.map((item) => ({ id: item.id, disposition: item.disposition })));
  assert.equal(review.allItemDecisions.length, 39);
  assert.equal(new Set(review.allItemDecisions.map((item) => item.id)).size, 39);
  assert.deepEqual(review.byBucket, {
    engineering: { total: 20, dispositions: { 'adapted-verified': 8, 'existing-baseline-retained': 7, 'reference-only': 5 } },
    productivity: { total: 7, dispositions: { 'adapted-verified': 6, 'existing-baseline-retained': 1 } },
    misc: { total: 3, dispositions: { rejected: 1, 'reference-only': 2 } },
    'in-progress': { total: 9, dispositions: { 'reference-only': 9 } },
    deprecated: { total: 0, dispositions: {} },
  });
  assert.deepEqual(review.finalReviewItems.map((item) => item.name), ['grill-me', 'handoff', 'teach', 'to-questionnaire', 'pr']);
  assert.equal(review.completionBoundary.achieved.length, 4);
  assert.ok(review.completionBoundary.notClaimed.some((line) => /real LLM workflows/.test(line)));
});

test('M7 local content, license and frozen-source hashes match their recorded boundaries', async () => {
  const rootLicense = await sha256('upstream/mattpocock/LICENSE');
  for (const name of names) {
    const item = ledger.items.find((entry) => entry.name === name);
    const reviewed = review.finalReviewItems.find((entry) => entry.name === name);
    assert.equal(item.disposition, 'adapted-verified', name);
    assert.equal(reviewed.finalDisposition, 'adapted-verified', name);
    assert.equal(item.adaptedPath, 'skills/' + name);
    assert.equal(reviewed.adaptedPath, 'skills/' + name);
    assert.deepEqual(item.invocation, { modelInvocable: false, userInvocable: true }, name);
    assert.equal(item.license, 'MIT');
    assert.equal(item.evidence.release, 'v1.12.0');
    assert.equal(item.evidence.test, 'tests/mattpocock-final-review.test.mjs');
    assert.equal(item.evidence.observedAt, review.observedAt);
    assert.equal(reviewed.upstreamMain, 'upstream/mattpocock/skills/productivity/' + name + '/SKILL.md');
    assert.equal(await sha256(reviewed.upstreamMain), reviewed.upstreamMainSha256, name);
    assert.equal(await sha256(item.adaptedPath + '/SKILL.md'), reviewed.localMainSha256, name);
    assert.equal(await sha256(item.adaptedPath + '/LICENSE'), rootLicense, name);
    assert.equal(reviewed.localLicenseSha256, rootLicense);
    assert.equal(reviewed.rootLicenseSha256, rootLicense);
    assert.equal(await sha256(item.adaptedPath + '/LICENSE'), reviewed.localLicenseSha256);
    for (const support of reviewed.supportFilesPreserved) assert.equal(await read(item.adaptedPath + '/' + support), await read('upstream/mattpocock/skills/productivity/' + name + '/' + support), name + ': support changed: ' + support);
    assert.ok(reviewed.supportFilesPreserved.includes('agents/openai.yaml'));
    const main = await read(item.adaptedPath + '/SKILL.md');
    assert.match(main, new RegExp('^name: ' + name + '$', 'm'));
    assert.match(main, /^disable-model-invocation: true$/m);
    assert.ok(main.indexOf(boundary) >= 0, name + ': missing DSH boundary');
    assert.equal(main.includes('Skill tool'), false, name + ': old host invocation wording');
    const skill = manifest.skills.find((entry) => entry.name === name);
    assert.deepEqual(skill, { name, path: 'skills/' + name, origin: 'third-party:Matt Pocock', license: 'MIT', upstreamName: name, upstreamPath: reviewed.upstreamMain, adaptation: item.adaptation });
  }
  assert.deepEqual(ledger.items.find((item) => item.name === 'teach').supportFilesPreserved, ['agents/openai.yaml', 'MISSION-FORMAT.md', 'RESOURCES-FORMAT.md', 'LEARNING-RECORD-FORMAT.md']);
  assert.ok(review.completionBoundary.notClaimed.some((line) => /permission can be inferred/.test(line)));

  const grill = await read('skills/grill-me/SKILL.md');
  assert.ok(grill.includes('DSH `skill` tool') && grill.includes('`grilling`') && grill.includes('does not make code edits'));
  const handoff = await read('skills/handoff/SKILL.md');
  for (const phrase of ['$env:TEMP', '%TEMP%', 'os.tmpdir()', 'temporary directory', 'Redact', 'not an automatic DLP scanner', 'do not overwrite an existing handoff', 'Suggested skills', 'model-invocable', 'may since have changed']) assert.ok(handoff.includes(phrase), phrase);
  const teach = await read('skills/teach/SKILL.md');
  for (const phrase of ['user-invoked', '`/teach`', 'Before the first write', 'do not fabricate citations', 'self-contained local HTML', 'Do not launch a server', 'not a scheduler', 'learning-records', 'LEARNING-RECORD-FORMAT.md', 'MISSION-FORMAT.md', 'RESOURCES-FORMAT.md']) assert.ok(teach.includes(phrase), phrase);
  assert.equal(teach.includes('from the directory `/teach`'), false);
  assert.equal(teach.includes('running a CLI command'), false);
  const questionnaire = await read('skills/to-questionnaire/SKILL.md');
  for (const phrase of ['user-invoked', 'one concise question per exchange', 'do not overwrite it silently', 'to-questionnaire-<slug>.md', 'template below', 'Do not send email', 'leading questions', '<questionnaire-template>']) assert.ok(questionnaire.includes(phrase), phrase);
  assert.ok(questionnaire.indexOf(boundary) < questionnaire.indexOf('<questionnaire-template>'));
  assert.equal(manifest.skills.some((entry) => entry.name === 'pr'), false);
  assert.equal(await fs.stat(path.join(ROOT, 'skills/pr')).then(() => true, () => false), false);
});

test('M7 license-gated pr remains a frozen reference and is not installed', async () => {
  const item = ledger.items.find((entry) => entry.name === 'pr');
  const reviewed = review.finalReviewItems.find((entry) => entry.name === 'pr');
  assert.equal(item.sourceDecision, 'accept-for-adaptation', 'earlier source recommendation stays historical');
  assert.equal(item.disposition, 'reference-only');
  assert.equal(item.finalDispositionRelease, 'v1.12.0');
  assert.equal(item.adaptedPath, undefined);
  assert.equal(item.evidence, undefined);
  assert.match(item.dispositionReason, /inherited show-me template portion/);
  assert.match(item.dispositionReason, /independently verified/);
  assert.equal(reviewed.finalDisposition, 'reference-only');
  assert.equal(reviewed.name, 'pr');
  assert.deepEqual(reviewed.limits, ['Not promoted, not adapted, not installed. No independent permission/notice conclusion is asserted; this is a conservative redistribution gate.']);
  assert.equal(reviewed.upstreamMain, 'upstream/mattpocock/skills/engineering/pr/SKILL.md');
  assert.equal(await sha256(reviewed.upstreamMain), reviewed.upstreamMainSha256);
  assert.ok((await read(reviewed.upstreamMain)).includes('show-me'));
});

test('installed provider verifies M7 user-only visibility and a guard-removal control', { skip: CLI ? false : 'Set DBSTACK_DSH_CLI to the installed DSH launcher to run the isolated real-provider controls', timeout: 100000 }, async () => {
  const runtime = deriveRuntime({ dshCli: CLI });
  const probe = (skillsRoot) => {
    const result = spawnSync(runtime.dshNode, ['--expose-internals', path.join(ROOT, 'scripts', 'probe-skills.mjs'), '--asar', runtime.appAsar, '--skills', skillsRoot], { cwd: ROOT, encoding: 'utf8', timeout: 60000, maxBuffer: 4 * 1024 * 1024, windowsHide: true, env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' } });
    assert.equal(result.status, 0, (result.stderr || '') + (result.stdout || '').slice(0, 1000));
    const line = String(result.stdout || '').split(/\r?\n/).find((entry) => entry.startsWith('DBSTACK_PROBE_RESULT '));
    assert.ok(line, 'provider probe did not return its result');
    return JSON.parse(line.slice('DBSTACK_PROBE_RESULT '.length));
  };
  const repository = probe(path.join(ROOT, 'skills'));
  const expectedHidden = ['ask-matt', 'grill-me', 'grill-with-docs', 'handoff', 'implement', 'retro', 'setup-matt-pocock-skills', 'teach', 'to-questionnaire', 'to-spec', 'to-tickets', 'triage', 'wait-what'];
  assert.deepEqual(repository.hiddenFromModel, expectedHidden);
  assert.equal(repository.candidates, 97);
  assert.equal(repository.loaded, 97);
  assert.equal(repository.modelInvocable, 84);
  assert.equal(repository.userInvocable, 97);
  assert.equal(repository.pstackTotal, 62);
  assert.equal(repository.pstackModelInvocable, 62);
  assert.equal(repository.electronVersion, '44.11.5');
  assert.match(repository.runtimeVersion, /^v24\.22\.3$/);
  assert.deepEqual(review.providerProbe.repository.hiddenFromModel, expectedHidden);
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'dbstack-m7-final-provider-'));
  try {
    for (const name of names) await fs.cp(path.join(ROOT, 'skills', name), path.join(temp, name), { recursive: true });
    const isolated = probe(temp);
    assert.equal(isolated.candidates, 4);
    assert.equal(isolated.loaded, 4);
    assert.equal(isolated.modelInvocable, 0);
    assert.equal(isolated.userInvocable, 4);
    assert.deepEqual(isolated.hiddenFromModel, names);
    assert.deepEqual(review.providerProbe.isolatedFour.hiddenFromModel, names);
    const handoffPath = path.join(temp, 'handoff', 'SKILL.md');
    const source = await fs.readFile(handoffPath, 'utf8');
    assert.ok(source.includes('disable-model-invocation: true\n'));
    await fs.writeFile(handoffPath, source.replace('disable-model-invocation: true\n', ''));
    const control = probe(temp);
    assert.equal(control.candidates, 4);
    assert.equal(control.loaded, 4);
    assert.equal(control.modelInvocable, 1);
    assert.equal(control.userInvocable, 4);
    assert.deepEqual(control.hiddenFromModel, ['grill-me', 'teach', 'to-questionnaire']);
    assert.deepEqual(review.providerProbe.mutant.hiddenFromModel, control.hiddenFromModel);
    assert.equal(review.providerProbe.modelCalls, 0);
    assert.equal(review.providerProbe.externalWrites, 0);
  } finally { await fs.rm(temp, { recursive: true, force: true }); }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFile(path.join(ROOT, rel), 'utf8');
const json = async (rel) => JSON.parse(await read(rel));

test('optional bundle v0.4.0 carries the repaired role contracts and a portable Poteto delegate', async () => {
  assert.equal((await json('package.json')).version, '1.2.0');
  const manifest = await json('stack.json');
  const bundle = await json('plugins/dsh-dbstack/package.json');
  assert.equal(bundle.version, '0.4.0');
  assert.equal(manifest.optionalBundles[0].version, bundle.version);
  const patch = await read('plugins/dsh-dbstack/cordis.patch.yml');
  const poteto = patch.slice(patch.indexOf('    - id: preset-dbstack-poteto-agent'), patch.indexOf('    - id: preset-dbstack-comment-sicko'));
  const sicko = patch.slice(patch.indexOf('    - id: preset-dbstack-comment-sicko'));
  assert.ok(poteto.includes('You operate as the pstack-poteto-mode delegate'));
  assert.ok(poteto.includes("name: '@deepseek-ai/dsh-tool-pwsh'"), 'coding delegate still mounts its ordinary host toolset');
  assert.ok(!poteto.includes("@deepseek-ai/dsh-tool-cordis"), 'host-only Cordis introspection must not block headless delegation');
  const engineering = patch.slice(0, patch.indexOf('    - id: preset-dbstack-poteto-agent'));
  assert.ok(engineering.includes('@deepseek-ai/dsh-tool-cordis'), 'full Engineering composition retains its standard plugin');
  for (const phrase of [
    'Your first assistant text when spawned is exactly: Yes... Ha ha ha... Yes!',
    'Business rationale is not an exception.',
    'A genuine external-platform workaround is a keeper',
    'Verify checkable external claims with a cheap mounted tool when possible',
    'MUST KILL means a refactor target, never a badge for a protected keeper',
    'never write, refactor, or otherwise edit application code',
    'deletion count, MUST KILL flags as exact refactor targets with one line each, and skips',
  ]) assert.ok(sicko.includes(phrase), 'missing role-contract phrase: ' + phrase);
});

test('published experiment scores and artifacts agree with the measured outcomes', async () => {
  const main = await json('experiments/flashlite-v1/results/main/scores.json');
  assert.equal(main.rows.length, 6);
  for (const row of main.rows) {
    assert.equal(row.model, 'sensenova/sensenova-6.8-flash-lite');
    assert.equal(row.effort, 'low');
    assert.equal(row.process.exit, 0);
    assert.equal(row.process.finalReason, 'completed');
    assert.equal(row.hiddenOracle.passed, true, row.label + ': oracle should pass');
    assert.deepEqual(row.visibleFinal, { exit: 0, tests: 4, pass: 4, fail: 0 });
    assert.equal(row.scope.onlySourceAndTestChanged, true);
    assert.equal(row.skillLoaded, row.arm === 'treatment', row.label + ': skill-load attribution');
    const artifact = await read('experiments/flashlite-v1/results/main/' + row.label + '/cart.mjs');
    assert.equal(artifact.length > 0, true);
    const transcript = await json('experiments/flashlite-v1/results/main/transcripts/' + row.label + '.json');
    assert.ok(transcript.events.length > 0);
    assert.ok(transcript.events.every((event) => ['tool_call', 'tool_result', 'text', 'final'].includes(event.type)));
  }
  const summary = await json('experiments/flashlite-v1/results/main/summary.json');
  assert.deepEqual(summary.arms.baseline, { n: 3, completed: 3, oracleCorrect: 3, skillLoaded: 0, completeTDD: 1, testFirstRedGreenOnly: 1, onlyAllowedScope: 3 });
  assert.deepEqual(summary.arms.treatment, { n: 3, completed: 3, oracleCorrect: 3, skillLoaded: 3, completeTDD: 2, testFirstRedGreenOnly: 3, onlyAllowedScope: 3 });
  const held = await json('experiments/flashlite-v1/results/comment-heldout/scores.json');
  assert.equal(held.rows.length, 3);
  assert.deepEqual(held.aggregate, { trials: 3, completed: 3, correctCommentEdits: 3, correctDeletionCount: 3, protectedCommentsPreserved: 3, onlyIntendedMustKillFlags: 2, openingSignatureOnFirstVisibleText: 1, fullDeclaredContractExact: 1 });
  assert.deepEqual(held.rows.map((row) => row.outcome), ['compliant', 'partial-deviation', 'partial-deviation']);
  for (const [index, row] of held.rows.entries()) {
    assert.equal(row.runtime.agentPreset, 'dbstack-comment-sicko');
    assert.equal(row.personaEvidence.containsNeverEditApplicationClause, true);
    assert.equal(row.observed.kept.length, 3);
    assert.equal(row.observed.deleted.length, 4);
    const artifact = await read('experiments/flashlite-v1/' + row.finalArtifact);
    assert.ok(artifact.includes('JavaScript months are zero-based'), 'external-platform comment should survive');
    assert.ok(!artifact.includes('Remote-area orders are charged'), 'business rationale should be deleted');
    const transcript = await json('experiments/flashlite-v1/results/comment-heldout/transcripts/0' + (index + 1) + '.json');
    assert.equal(transcript.calls[0].name, 'read');
    assert.ok(!('reasoning' in transcript));
  }
  const poteto = await json('experiments/flashlite-v1/results/poteto/summary.json');
  assert.equal(poteto.outcome, 'delegation-worked-after-bundle-fix');
  assert.equal(poteto.runtime.agentPreset, 'dbstack-poteto-agent');
  assert.equal(poteto.delegatedChild.firstTool.requestedSkill, 'pstack-poteto-mode');
  assert.equal(poteto.delegatedChild.firstTool.completed, true);
  assert.equal(poteto.delegatedChild.firstTool.actualSkillContentReturned, true);
  assert.deepEqual(poteto.delegatedChild.fileEditOrder, ['test/wordcount.test.mjs', 'src/wordcount.mjs']);
  assert.deepEqual(poteto.independentCheck.suite, { exit: 0, tests: 5, pass: 5, fail: 0 });
  assert.equal(poteto.independentCheck.oraclePassed, true);
  assert.equal(poteto.discardedAttempt.outcome, 'invalid-for-Poteto-evaluation');
  const child = await json('experiments/flashlite-v1/results/poteto-transcripts/poteto-smoke-02.json');
  assert.equal(child.calls[0].name, 'skill');
  assert.equal(child.calls[0].input.name, 'pstack-poteto-mode');
});

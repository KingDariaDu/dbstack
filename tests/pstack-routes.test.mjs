import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { normalizeConfig, renderBlock, revisionOf, ROLES } from '../skills/pstack-setup-pstack/scripts/pstack-routes.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const script = path.join(root, 'skills', 'pstack-setup-pstack', 'scripts', 'pstack-routes.mjs');
const catalog = {
  source: 'list_subagent_models', capturedAt: '2026-12-27T12:00:00.000Z',
  providers: [
    { id: 'sensenova', models: [{ id: 'deepseek-flash', efforts: ['off', 'low', 'high', 'max'], defaultEffort: 'off' }] },
    { id: 'moonshot', models: [{ id: 'kimi-k3', efforts: ['low', 'high'] }] },
  ],
};
const real = { provider: 'sensenova', model: 'deepseek-flash', reasoning_effort: 'high' };
const other = { provider: 'moonshot', model: 'kimi-k3', reasoning_effort: 'low' };
function approved() {
  const routes = Object.fromEntries(ROLES.map((role) => [role, 'inherit-parent']));
  routes['feature, refactoring'] = real;
  routes['bug-fix'] = 'auto';
  routes['arena runners'] = [real, 'inherit-parent'];
  routes['arena cross-judge pool'] = ['inherit-parent', other];
  routes['interrogate reviewers'] = [{ ...real, reasoning_effort: 'low' }, other];
  return { schemaVersion: 1, budget: 'medium', routes };
}
async function home(t) { const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'dbstack-routes-')); t.after(() => fs.rm(dir, { recursive: true, force: true })); return dir; }
async function writeInputs(dir, config = approved(), cat = catalog) {
  const configFile = path.join(dir, 'approved.json'), catalogFile = path.join(dir, 'advertised.json');
  await fs.writeFile(configFile, JSON.stringify(config)); await fs.writeFile(catalogFile, JSON.stringify(cat));
  return { configFile, catalogFile };
}
function run(args) { return spawnSync(process.execPath, [script, ...args], { cwd: root, encoding: 'utf8' }); }

test('normalizes aliases to explicit inherited seats, preserves order, and keeps exact advertised arguments', () => {
  const c = normalizeConfig(approved(), catalog);
  assert.equal(c.budget, 'medium');
  assert.deepEqual(c.routes['bug-fix'], ['inherit-parent']);
  assert.deepEqual(c.routes['feature, refactoring'], [real]);
  assert.deepEqual(c.routes['arena runners'], [real, 'inherit-parent']);
  assert.deepEqual(Object.keys(c.routes), ROLES);
  assert.match(revisionOf(c), /^[a-f0-9]{16}$/);
  assert.match(renderBlock(c, 'C:/Users/a b/.dsh'), /C:\/Users\/a b\/\.dsh\/pstack-routes\.json/);
});

test('rejects invented, unadvertised, duplicate, malformed, and incomplete routes', () => {
  const bad = (change, pattern) => { const c = approved(); change(c); assert.throws(() => normalizeConfig(c, catalog), pattern); };
  bad((c) => { c.routes['bug-fix'] = 'claude-opus-5-5-xhigh-fast'; }, /not a DSH provider\/model/);
  bad((c) => { c.routes['bug-fix'] = { ...real, provider: 'cursor' }; }, /provider cursor was not advertised/);
  bad((c) => { c.routes['bug-fix'] = { ...real, model: 'made-up' }; }, /was not advertised/);
  bad((c) => { c.routes['bug-fix'] = { ...real, reasoning_effort: 'xhigh' }; }, /reasoning_effort xhigh was not advertised/);
  bad((c) => { delete c.routes['swarm workers']; }, /missing role/);
  bad((c) => { c.routes['retired role'] = 'inherit-parent'; }, /unknown field/);
  bad((c) => { c.routes['bug-fix'] = [real, other]; }, /takes exactly one route/);
  bad((c) => { c.routes['arena runners'] = []; }, /must not be empty/);
  bad((c) => { c.routes['arena runners'] = [real, { ...real }]; }, /duplicate routes/);
  bad((c) => { c.routes['arena cross-judge pool'] = ['inherit-parent']; }, /never judges/);
  bad((c) => { c.budget = 'unlimited'; }, /budget must be/);
  bad((c) => { c.extra = true; }, /unknown field/);
  assert.throws(() => normalizeConfig(approved(), { ...catalog, source: 'guessed' }), /catalog.source/);
  assert.throws(() => normalizeConfig(approved(), { ...catalog, capturedAt: 'yesterday' }), /capturedAt/);
  assert.throws(() => normalizeConfig(approved(), { ...catalog, providers: [{ id: 'x', models: [{ id: 'm', efforts: [] }] }] }), /efforts must be nonempty/);
});

test('validate reports success without approval or filesystem writes', async (t) => {
  const dir = await home(t); const inputs = await writeInputs(dir);
  const r = run(['validate', '--config', inputs.configFile, '--catalog', inputs.catalogFile]);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(JSON.parse(r.stdout).valid, true);
  assert.deepEqual((await fs.readdir(dir)).sort(), ['advertised.json', 'approved.json']);
});

test('apply preserves unrelated instructions, writes exact config, and repeated apply is a true no-op', async (t) => {
  const dir = await home(t); const inputs = await writeInputs(dir);
  const original = '# My instructions\n\nDo not touch this sentence.\n';
  await fs.writeFile(path.join(dir, 'AGENTS.md'), original);
  const r = run(['apply', '--home', dir, '--config', inputs.configFile, '--catalog', inputs.catalogFile, '--confirm-user-approved', '--json']);
  assert.equal(r.status, 0, r.stderr);
  const first = JSON.parse(r.stdout); assert.equal(first.changedCount, 2); assert.equal(first.revision, revisionOf(normalizeConfig(approved(), catalog)));
  const agents = await fs.readFile(path.join(dir, 'AGENTS.md'), 'utf8');
  assert.ok(agents.startsWith(original));
  assert.equal((agents.match(/<!-- dbstack:pstack-routes:begin -->/g) || []).length, 1);
  assert.match(agents, /pass exactly its `provider`, `model` and `reasoning_effort`/);
  assert.match(agents, /Schema 1 · budget `medium`/);
  const savedRaw = await fs.readFile(path.join(dir, 'pstack-routes.json'), 'utf8');
  const saved = JSON.parse(savedRaw);
  assert.deepEqual(saved, normalizeConfig(approved(), catalog));
  assert.deepEqual(saved.routes['bug-fix'], ['inherit-parent']);
  const before = await fs.stat(path.join(dir, 'AGENTS.md'));
  const again = run(['apply', '--home', dir, '--config', inputs.configFile, '--catalog', inputs.catalogFile, '--confirm-user-approved', '--json']);
  assert.equal(again.status, 0, again.stderr);
  assert.equal(JSON.parse(again.stdout).changedCount, 0);
  assert.equal(await fs.readFile(path.join(dir, 'AGENTS.md'), 'utf8'), agents);
  assert.equal(await fs.readFile(path.join(dir, 'pstack-routes.json'), 'utf8'), savedRaw);
  assert.equal((await fs.stat(path.join(dir, 'AGENTS.md'))).mtimeMs, before.mtimeMs);
  const status = JSON.parse(run(['status', '--home', dir, '--json']).stdout);
  assert.equal(status.status, 'configured'); assert.equal(status.revision, first.revision);
});

test('confirmation is required; signed-invalid routes never create or alter files', async (t) => {
  const dir = await home(t); const inputs = await writeInputs(dir);
  await fs.writeFile(path.join(dir, 'AGENTS.md'), 'KEEP\n');
  const no = run(['apply', '--home', dir, '--config', inputs.configFile, '--catalog', inputs.catalogFile]);
  assert.equal(no.status, 1); assert.match(no.stderr, /explicit user approval/);
  assert.equal(await fs.readFile(path.join(dir, 'AGENTS.md'), 'utf8'), 'KEEP\n');
  assert.equal(await fs.readdir(dir).then((x) => x.includes('pstack-routes.json')), false);
  const badConfig = approved(); badConfig.routes['bug-fix'] = { ...real, reasoning_effort: 'xhigh' };
  const bad = await writeInputs(path.join(dir, 'bad'), badConfig).catch(async () => { await fs.mkdir(path.join(dir, 'bad')); return writeInputs(path.join(dir, 'bad'), badConfig); });
  const refused = run(['apply', '--home', dir, '--config', bad.configFile, '--catalog', bad.catalogFile, '--confirm-user-approved']);
  assert.equal(refused.status, 1); assert.match(refused.stderr, /xhigh was not advertised/);
  assert.equal(await fs.readFile(path.join(dir, 'AGENTS.md'), 'utf8'), 'KEEP\n');
  assert.equal(await fs.readdir(dir).then((x) => x.includes('pstack-routes.json')), false);
});

test('status detects drift; reapply repairs only the managed block; remove keeps all other instructions', async (t) => {
  const dir = await home(t); const inputs = await writeInputs(dir);
  const original = 'Top rule\n\nAnother important rule.\n';
  await fs.writeFile(path.join(dir, 'AGENTS.md'), original);
  assert.equal(JSON.parse(run(['status', '--home', dir, '--json']).stdout).status, 'unconfigured');
  const ok = run(['apply', '--home', dir, '--config', inputs.configFile, '--catalog', inputs.catalogFile, '--confirm-user-approved']);
  assert.equal(ok.status, 0, ok.stderr);
  const agentsFile = path.join(dir, 'AGENTS.md');
  let text = await fs.readFile(agentsFile, 'utf8');
  text = text.replace('<!-- dbstack:pstack-routes:end -->', 'local drift\n<!-- dbstack:pstack-routes:end -->');
  await fs.writeFile(agentsFile, text);
  assert.equal(run(['status', '--home', dir, '--json']).status, 1);
  assert.equal(JSON.parse(run(['status', '--home', dir, '--json']).stdout).status, 'stale-agents-block');
  const repaired = run(['apply', '--home', dir, '--config', inputs.configFile, '--catalog', inputs.catalogFile, '--confirm-user-approved', '--json']);
  assert.equal(repaired.status, 0, repaired.stderr); assert.equal(JSON.parse(repaired.stdout).changedCount, 1);
  text = await fs.readFile(agentsFile, 'utf8');
  assert.equal(text, original + '\n' + renderBlock(normalizeConfig(approved(), catalog), dir) + '\n');
  assert.doesNotMatch(text, /local drift/);
  const refuseRemove = run(['remove', '--home', dir]); assert.equal(refuseRemove.status, 1); assert.ok(text.length);
  const removed = run(['remove', '--home', dir, '--confirm-user-approved', '--json']);
  assert.equal(removed.status, 0, removed.stderr); assert.equal(JSON.parse(removed.stdout).removed, true);
  assert.equal(await fs.readFile(agentsFile, 'utf8'), original);
  await assert.rejects(fs.access(path.join(dir, 'pstack-routes.json')));
  assert.equal(JSON.parse(run(['status', '--home', dir, '--json']).stdout).status, 'unconfigured');
});

test('CRLF instructions stay intact and broken managed markers fail closed without edits', async (t) => {
  const dir = await home(t); const inputs = await writeInputs(dir);
  const agentsFile = path.join(dir, 'AGENTS.md');
  const original = 'Windows rule\r\n\r\nKeep these bytes.\r\n';
  await fs.writeFile(agentsFile, original);
  const a = run(['apply', '--home', dir, '--config', inputs.configFile, '--catalog', inputs.catalogFile, '--confirm-user-approved']);
  assert.equal(a.status, 0, a.stderr);
  const text = await fs.readFile(agentsFile, 'utf8'); assert.ok(text.startsWith(original));
  const block = text.slice(original.length); assert.ok(block.includes('\r\n')); assert.equal(block.replaceAll('\r\n', '\n').trim(), renderBlock(normalizeConfig(approved(), catalog), dir));
  const broken = 'KEEP\r\n<!-- dbstack:pstack-routes:begin -->\r\nhalf a block';
  await fs.writeFile(agentsFile, broken);
  const refused = run(['apply', '--home', dir, '--config', inputs.configFile, '--catalog', inputs.catalogFile, '--confirm-user-approved']);
  assert.equal(refused.status, 1); assert.match(refused.stderr, /incomplete or duplicated/);
  assert.equal(await fs.readFile(agentsFile, 'utf8'), broken);
  const status = run(['status', '--home', dir, '--json']); assert.equal(status.status, 1); assert.equal(JSON.parse(status.stdout).status, 'invalid-agents-block');
});

test('the setup-pstack ledger entry points to its contract evidence and current docs', async () => {
  const coverage = JSON.parse(await fs.readFile(path.join(root, 'coverage.json'), 'utf8'));
  const item = coverage.items.find((x) => x.id === 'skill:setup-pstack');
  assert.equal(item.status, 'verified'); assert.equal(item.residual, undefined); assert.equal(item.upgradedIn, 'v1.4.0');
  const last = item.verification.at(-1);
  assert.equal(last.kind, 'dsh-native-managed-routing'); assert.equal(last.release, 'v1.4.0'); assert.equal(last.test, 'tests/pstack-routes.test.mjs');
  assert.match(last.runtime, /^DSH 0\.4\.0-rc\.1 \/ Windows$/);
  assert.match(last.result, /7\/7 focused tests pass/); assert.match(last.result, /no model call verified runtime compliance/);
  assert.equal(coverage.summary.verifiedSkills, 59); assert.equal(coverage.summary.partiallyAdaptedSkills, 1);
  assert.equal(coverage.summary.verifiedAdaptations, 61); assert.equal(coverage.summary.partiallyAdapted, 2);
  assert.equal(coverage.reconciliation.release, 'v1.10.0');
  for (const rel of ['docs/verification.zh-CN.md', 'docs/verification-v1.3.0.zh-CN.md', 'docs/reconciliation-v1.4.zh-CN.md', 'docs/verification-v1.5.0.zh-CN.md', 'docs/reconciliation-v1.5.zh-CN.md']) await fs.access(path.join(root, rel));
});

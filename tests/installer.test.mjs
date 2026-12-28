import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { treeDigest } from '../scripts/lib.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const INSTALL = path.join(ROOT, 'scripts', 'install.mjs');
const DOCTOR = path.join(ROOT, 'scripts', 'doctor.mjs');
function run(script, args) {
  const r = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });
  let json = null; try { json = JSON.parse(r.stdout); } catch {}
  return { status: r.status, stdout: r.stdout, stderr: r.stderr, json };
}
async function tempHome() { return await fs.mkdtemp(path.join(os.tmpdir(), 'dbstack-test-')); }
const manifest = JSON.parse(await fs.readFile(path.join(ROOT, 'stack.json'), 'utf8'));

test('repository verification passes', () => {
  const r = spawnSync(process.execPath, [path.join(ROOT, 'scripts', 'verify.mjs')], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr + r.stdout);
  assert.match(r.stdout, /verify OK: 1\.10\.0; 88 skills/);
});

test('fresh dry-run is read-only, fresh install is complete, second install is idempotent', async () => {
  const home = await tempHome();
  try {
    const dry = run(INSTALL, ['--home', home, '--dry-run', '--json']);
    assert.equal(dry.status, 0, dry.stderr);
    assert.equal(dry.json.ok, true); assert.equal(dry.json.dryRun, true);
    assert.equal(dry.json.counts.install, manifest.skills.length);
    await assert.rejects(fs.access(path.join(home, 'skills')));
    await assert.rejects(fs.access(path.join(home, 'dbstack')));
    const first = run(INSTALL, ['--home', home, '--json']);
    assert.equal(first.status, 0, first.stderr); assert.equal(first.json.changed, manifest.skills.length);
    for (const s of manifest.skills) {
      const installed = path.join(home, 'skills', s.name); const source = path.join(ROOT, s.path);
      assert.equal((await treeDigest(installed)).sha256, (await treeDigest(source)).sha256, s.name);
    }
    const state = JSON.parse(await fs.readFile(path.join(home, 'dbstack', 'state.json'), 'utf8'));
    assert.equal(Object.keys(state.skills).length, manifest.skills.length); assert.equal(state.stackVersion, manifest.version);
    const before = await fs.readFile(path.join(home, 'dbstack', 'state.json'), 'utf8');
    const second = run(INSTALL, ['--home', home, '--json']);
    assert.equal(second.status, 0, second.stderr); assert.equal(second.json.changed, 0); assert.equal(second.json.counts.noop, manifest.skills.length);
    assert.equal(await fs.readFile(path.join(home, 'dbstack', 'state.json'), 'utf8'), before);
    const doc = run(DOCTOR, ['--home', home, '--json']);
    assert.equal(doc.status, 0, doc.stderr); assert.equal(doc.json.ok, true); assert.equal(doc.json.rows.filter((r) => r.status === 'ok').length, manifest.skills.length);
  } finally { await fs.rm(home, { recursive: true, force: true }); }
});

test('conflicts refuse without writes; --force backs up; uninstall restores the original', async () => {
  const home = await tempHome();
  try {
    const local = path.join(home, 'skills', 'engineering-loop'); await fs.mkdir(local, { recursive: true });
    const original = 'my local fork\n'; await fs.writeFile(path.join(local, 'SKILL.md'), original);
    const refused = run(INSTALL, ['--home', home, '--json']);
    assert.equal(refused.status, 2); assert.equal(refused.json.refused, true);
    assert.equal(await fs.readFile(path.join(local, 'SKILL.md'), 'utf8'), original);
    await assert.rejects(fs.access(path.join(home, 'dbstack', 'state.json')));
    const forced = run(INSTALL, ['--home', home, '--force', '--json']);
    assert.equal(forced.status, 0, forced.stderr); assert.equal(forced.json.changed, manifest.skills.length); assert.equal(forced.json.backups.length, 1);
    assert.notEqual(await fs.readFile(path.join(local, 'SKILL.md'), 'utf8'), original);
    const state = JSON.parse(await fs.readFile(path.join(home, 'dbstack', 'state.json'), 'utf8'));
    const backup = path.join(home, ...state.backups[0].path.split('/')); assert.equal(await fs.readFile(path.join(backup, 'SKILL.md'), 'utf8'), original);
    const un = run(INSTALL, ['--home', home, '--uninstall', '--json']);
    assert.equal(un.status, 0, un.stderr); assert.equal(un.json.ok, true);
    assert.equal(await fs.readFile(path.join(local, 'SKILL.md'), 'utf8'), original);
    assert.equal((await fs.readdir(path.join(home, 'skills'))).length, 1);
    await assert.rejects(fs.access(path.join(home, 'dbstack', 'state.json')));
  } finally { await fs.rm(home, { recursive: true, force: true }); }
});

test('a managed skill updated by dbstack upgrades without backup, while local edits are protected', async () => {
  const home = await tempHome();
  try {
    const oldRoot = path.join(home, 'skills', 'sharpen'); await fs.cp(path.join(ROOT, 'skills', 'sharpen'), oldRoot, { recursive: true });
    await fs.appendFile(path.join(oldRoot, 'SKILL.md'), '\nold release marker\n');
    const oldDigest = (await treeDigest(oldRoot)).sha256;
    await fs.mkdir(path.join(home, 'dbstack'), { recursive: true });
    const seed = { schemaVersion: 1, managedBy: 'dbstack', stackVersion: '0.0.9', skills: { sharpen: { digest: oldDigest, path: 'skills/sharpen', license: 'MIT', origin: 'dbstack-authored' } }, backups: [] };
    await fs.writeFile(path.join(home, 'dbstack', 'state.json'), JSON.stringify(seed));
    const out = run(INSTALL, ['--home', home, '--json']);
    assert.equal(out.status, 0, out.stderr); assert.equal(out.json.counts.update, 1); assert.equal(out.json.changed, manifest.skills.length); assert.equal(out.json.backups.length, 0);
    const state = JSON.parse(await fs.readFile(path.join(home, 'dbstack', 'state.json'), 'utf8'));
    assert.equal(state.stackVersion, manifest.version); assert.equal(state.skills.sharpen.digest, (await treeDigest(path.join(ROOT, 'skills', 'sharpen'))).sha256);
    const edited = path.join(home, 'skills', 'sharpen', 'SKILL.md'); await fs.appendFile(edited, '\nlocal edit\n');
    const document = run(DOCTOR, ['--home', home, '--json']); assert.equal(document.status, 1); assert.equal(document.json.rows.find((r) => r.name === 'sharpen').status, 'modified');
    const refused = run(INSTALL, ['--home', home, '--uninstall', '--json']); assert.equal(refused.status, 1); assert.equal(refused.json.actions.find((a) => a.name === 'sharpen').action, 'modified-kept');
    assert.match(await fs.readFile(edited, 'utf8'), /local edit/);
    const forced = run(INSTALL, ['--home', home, '--uninstall', '--force', '--json']); assert.equal(forced.status, 0);
    await assert.rejects(fs.access(path.join(home, 'skills', 'sharpen')));
  } finally { await fs.rm(home, { recursive: true, force: true }); }
});

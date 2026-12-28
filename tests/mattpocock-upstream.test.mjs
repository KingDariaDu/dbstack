import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { treeDigest } from '../scripts/lib.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SNAP = path.join(ROOT, 'upstream', 'mattpocock');
const readJson = async (relative) => JSON.parse(await fs.readFile(path.join(ROOT, relative), 'utf8'));

test('Matt upstream lock pins the exact inspected tree, size and MIT attribution', async () => {
  const lock = await readJson('upstream/MATTPOCOCK_UPSTREAM.json');
  assert.equal(lock.repository, 'https://github.com/mattpocock/skills');
  assert.equal(lock.commit, 'a4351dd7ce7ab86cc94a183efb05abaccbae2470');
  assert.equal(lock.commitTree, '65e64e077887b86c934be8ecd816e1cd0180a8f1');
  assert.equal(lock.version, '1.3.2');
  assert.equal(lock.license, 'MIT');
  assert.equal(lock.copyright, 'Copyright (c) 2026 Matt Pocock');
  assert.equal(lock.snapshotDirectory, 'upstream/mattpocock');
  assert.equal(lock.fileCount, 244);
  assert.equal(lock.byteCount, 824283);
  assert.equal(lock.sha256, 'a67d9040da9c824adf6e65d8a2c42c1d31bc4dda3f6a1715e7d06d5f0a2f31c3');
  assert.deepEqual(await treeDigest(SNAP), { sha256: lock.sha256, files: lock.fileCount, bytes: lock.byteCount });
  const pkg = JSON.parse(await fs.readFile(path.join(SNAP, 'package.json'), 'utf8'));
  const plugin = JSON.parse(await fs.readFile(path.join(SNAP, '.claude-plugin', 'plugin.json'), 'utf8'));
  assert.equal(pkg.version, lock.version);
  assert.equal(plugin.version, lock.version);
  assert.equal(pkg.license, 'MIT');
  assert.equal(plugin.license, 'MIT');
  assert.match(await fs.readFile(path.join(SNAP, 'LICENSE'), 'utf8'), /^MIT License\r?\n\r?\nCopyright \(c\) 2026 Matt Pocock/);
});

test('Matt upstream inventory has 39 valid distinct skills and exactly the 27 promoted plugin entries', async () => {
  const rows = [];
  for (const bucket of await fs.readdir(path.join(SNAP, 'skills'), { withFileTypes: true })) {
    if (!bucket.isDirectory()) continue;
    for (const skill of await fs.readdir(path.join(SNAP, 'skills', bucket.name), { withFileTypes: true })) {
      if (!skill.isDirectory()) continue;
      const raw = await fs.readFile(path.join(SNAP, 'skills', bucket.name, skill.name, 'SKILL.md'), 'utf8');
      const front = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/) || fail('missing frontmatter ' + bucket.name + '/' + skill.name);
      const name = front[1].match(/^name:\s*(.+)$/m)?.[1]?.trim().replace(/^(['\"])(.*)\1$/, '$2');
      assert.equal(name, skill.name);
      const description = front[1].match(/^description:\s*(.+)$/m)?.[1]?.trim();
      assert.ok(description && description.length > 10, skill.name + ': description missing');
      rows.push({ bucket: bucket.name, name, user: /^disable-model-invocation:\s*true\s*$/m.test(front[1]) });
    }
  }
  rows.sort((a, b) => a.name.localeCompare(b.name));
  assert.equal(new Set(rows.map((x) => x.name)).size, rows.length);
  assert.equal(rows.length, 39);
  const counts = {};
  for (const row of rows) { counts[row.bucket] ??= { total: 0, user: 0, model: 0 }; counts[row.bucket].total++; counts[row.bucket][row.user ? 'user' : 'model']++; }
  assert.deepEqual(counts, {
    'engineering': { total: 20, user: 11, model: 9 },
    'productivity': { total: 7, user: 5, model: 2 },
    'misc': { total: 3, user: 0, model: 3 },
    'in-progress': { total: 9, user: 8, model: 1 },
  });
  const plugin = JSON.parse(await fs.readFile(path.join(SNAP, '.claude-plugin', 'plugin.json'), 'utf8'));
  assert.equal(plugin.skills.length, 27);
  const promoted = rows.filter((r) => r.bucket === 'engineering' || r.bucket === 'productivity').map((r) => r.name).sort();
  assert.deepEqual(plugin.skills.map((s) => path.posix.basename(s)).sort(), promoted);
});

function fail(message) { throw new Error(message); }

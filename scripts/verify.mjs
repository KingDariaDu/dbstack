#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import { REPO_ROOT, frontmatterName, loadManifest, pathExists, readJson, treeDigest, walkFiles } from './lib.mjs';

const problems = [];
function check(condition, message) { if (!condition) problems.push(message); }
async function text(file) { return await fs.readFile(file, 'utf8'); }

async function main() {
  const manifest = await loadManifest(REPO_ROOT);
  const pkg = await readJson(path.join(REPO_ROOT, 'package.json'));
  check(pkg.version === manifest.version, 'package.json and stack.json versions differ');
  check(pkg.license === 'MIT' && manifest.license === 'MIT', 'project license must be MIT');
  const skillDirs = (await fs.readdir(path.join(REPO_ROOT, 'skills'), { withFileTypes: true })).filter((e) => e.isDirectory()).map((e) => e.name).sort();
  const manifestNames = manifest.skills.map((s) => s.name).sort();
  check(JSON.stringify(skillDirs) === JSON.stringify(manifestNames), 'skills/ directories do not match stack.json');
  for (const skill of manifest.skills) {
    const dir = path.join(REPO_ROOT, skill.path);
    const entry = path.join(dir, 'SKILL.md');
    check(await pathExists(entry), `${skill.name}: SKILL.md missing`);
    if (await pathExists(entry)) check(frontmatterName(await text(entry)) === skill.name, `${skill.name}: frontmatter name mismatch`);
    if (!skill.origin.startsWith('dbstack-author')) {
      const names = await fs.readdir(dir);
      check(names.some((n) => /^LICENSE(?:\.txt)?$/i.test(n)), `${skill.name}: third-party license file missing`);
      check(skill.license === 'MIT' || skill.license === 'Apache-2.0', `${skill.name}: unrecognized third-party license`);
    }
    const digest = (await treeDigest(dir)).sha256;
    check(/^[a-f0-9]{64}$/.test(digest), `${skill.name}: invalid digest`);
  }
  const lock = await readJson(path.join(REPO_ROOT, 'upstream', 'UPSTREAM.json'));
  const upstream = path.join(REPO_ROOT, 'upstream', 'pstack');
  const actual = await treeDigest(upstream);
  check(actual.sha256 === lock.sha256, 'upstream snapshot hash differs from UPSTREAM.json');
  check(actual.files === lock.fileCount && actual.bytes === lock.byteCount, 'upstream snapshot size differs from UPSTREAM.json');
  const plugin = await readJson(path.join(upstream, 'plugin.json'));
  check(plugin.version === lock.pluginVersion, 'upstream plugin version differs from lock');
  check(plugin.license === 'MIT' && lock.license === 'MIT', 'upstream MIT license mismatch');
  check((await text(path.join(upstream, 'LICENSE'))).includes('Copyright (c) 2026 Lauren Tan'), 'upstream copyright notice missing');
  const coverage = await readJson(path.join(REPO_ROOT, manifest.coverage));
  const byId = new Map(coverage.items.map((item) => [item.id, item]));
  const upstreamSkills = (await fs.readdir(path.join(upstream, 'skills'), { withFileTypes: true })).filter((e) => e.isDirectory()).map((e) => e.name).sort();
  for (const name of upstreamSkills) check(byId.has(`skill:${name}`), `coverage missing upstream skill ${name}`);
  const agents = (await fs.readdir(path.join(upstream, 'agents'))).filter((n) => n.endsWith('.md')).map((n) => n.slice(0, -3)).sort();
  for (const name of agents) check(byId.has(`agent:${name}`), `coverage missing upstream agent ${name}`);
  check(byId.has('automation:benny'), 'coverage missing benny automation pack');
  check(coverage.summary.upstreamSkills === upstreamSkills.length && coverage.summary.agents === agents.length, 'coverage totals differ from upstream');
  check(coverage.summary.adaptedAndVerified === 0, 'v0.1 must not claim adapted or verified pstack behavior');
  for (const item of coverage.items) {
    if (item.status === 'verified') check(Array.isArray(item.verification) && item.verification.length > 0, `${item.id}: verified without evidence`);
    check(!/^v0\.1/.test(item.plannedRelease || ''), `${item.id}: pstack adaptation incorrectly scheduled in v0.1`);
  }
  const inventory = await readJson(path.join(REPO_ROOT, 'inventory', 'local-assets.json'));
  check(inventory.count === 24 && inventory.assets.length === 24, 'local asset inventory must account for 24 skills');
  check(inventory.assets.filter((a) => a.bundled).length === manifest.skills.length, 'bundled inventory count differs from manifest');
  for (const a of inventory.assets) {
    if (a.bundled) check(manifest.skills.some((s) => s.name === a.name), `${a.name}: bundled asset missing from manifest`);
    else check(!manifest.skills.some((s) => s.name === a.name), `${a.name}: excluded asset leaked into manifest`);
  }
  const roots = ['skills', 'docs', 'scripts', 'tests', 'inventory'];
  const scan = [];
  for (const dir of roots) { const full = path.join(REPO_ROOT, dir); if (await pathExists(full)) { for (const rel of await walkFiles(full)) scan.push(path.join(full, ...rel.split('/'))); } }
  for (const file of ['README.md', 'README.zh-CN.md', 'LICENSE', 'stack.json', 'coverage.json', 'THIRD_PARTY_NOTICES.md']) { const p = path.join(REPO_ROOT, file); if (await pathExists(p)) scan.push(p); }
  const bs = String.fromCharCode(92);
  const privateMarkers = ['KDds' + '001', 'DESKTOP-' + 'V0L0489', 'C:' + bs + 'Users' + bs + 'dby', 'D:' + bs + 'dby'];
  for (const file of scan) {
    if (path.relative(REPO_ROOT, file).split(path.sep)[0] === 'upstream') continue;
    const body = await text(file);
    const hit = privateMarkers.find((m) => body.toLowerCase().includes(m.toLowerCase())) || body.match(/gh[pousr]_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9_-]{20,}/);
    check(!hit, `possible private data in ${path.relative(REPO_ROOT, file)}: ${hit?.[0]}`);
  }
  if (problems.length) { console.error(`dbstack verify: ${problems.length} problem(s)`); for (const p of problems) console.error(`  - ${p}`); process.exitCode = 1; return; }
  console.log(`dbstack verify OK: ${manifest.version}; ${manifest.skills.length} skills; upstream ${lock.pluginVersion} locked at ${lock.commit.slice(0, 12)} (${actual.files} files); coverage ${coverage.items.length} items, ${coverage.summary.adaptedAndVerified} verified adaptations; inventory ${inventory.count} local assets with ${inventory.excluded} exclusions.`);
}
main().catch((e) => { console.error(`dbstack verify: ${e.message}`); process.exitCode = 1; });

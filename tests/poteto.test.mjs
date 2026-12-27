import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'pstack-poteto-mode');
const TOOLS = path.join(SKILL, 'scripts');
const UPSTREAM = path.join(ROOT, 'upstream', 'pstack', 'skills', 'poteto-mode');
const read = (file) => fs.readFile(file, 'utf8');

async function markdownFiles(dir) {
  const out = [];
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...await markdownFiles(full));
    else if (entry.name.endsWith('.md')) out.push(full);
  }
  return out;
}

function findGitBash() {
  if (process.platform !== 'win32') return 'bash';
  const candidates = [];
  const execPath = spawnSync('git', ['--exec-path'], { encoding: 'utf8', timeout: 5000 });
  if (execPath.status === 0) candidates.push(path.resolve(execPath.stdout.trim(), '../../../bin/bash.exe'));
  const where = spawnSync('where.exe', ['git'], { encoding: 'utf8', timeout: 5000 });
  if (where.status === 0) {
    for (const line of where.stdout.split(/\r?\n/)) {
      const exe = line.trim();
      if (!exe) continue;
      candidates.push(path.join(path.dirname(exe), 'bash.exe'));
      candidates.push(path.resolve(path.dirname(exe), '..', 'bin', 'bash.exe'));
    }
  }
  return candidates.find((candidate) => existsSync(candidate)) || null;
}
const GIT_BASH = findGitBash();

function git(args, cwd, message) {
  const result = spawnSync('git', args, { cwd, encoding: 'utf8', timeout: 30000 });
  assert.equal(result.status, 0, message + ': ' + result.error?.message + ' ' + result.stderr + ' ' + result.stdout);
  return result.stdout;
}

test('Poteto ships every playbook and preserves provenance and DSH boundaries', async () => {
  const upstreamNames = (await fs.readdir(path.join(UPSTREAM, 'playbooks'))).filter((name) => name.endsWith('.md')).sort();
  const shippedNames = (await fs.readdir(path.join(SKILL, 'playbooks'))).filter((name) => name.endsWith('.md')).sort();
  assert.equal(upstreamNames.length, 22);
  assert.deepEqual(shippedNames, upstreamNames);
  assert.equal((await read(path.join(SKILL, 'LICENSE'))).replace(/\r\n/g, '\n'), (await read(path.join(ROOT, 'upstream', 'pstack', 'LICENSE'))).replace(/\r\n/g, '\n'));
  assert.ok(await read(path.join(SKILL, 'LICENSE')).then((text) => text.includes('Copyright (c) 2026 Lauren Tan')));
  for (const name of shippedNames) {
    const adapted = await read(path.join(SKILL, 'playbooks', name));
    const upstream = await read(path.join(UPSTREAM, 'playbooks', name));
    assert.match(adapted, /^### .+/);
    assert.ok(adapted.trim().length > 300, name + ': playbook is unexpectedly thin');
    assert.notEqual(adapted.replace(/\r\n/g, '\n').trim(), upstream.replace(/\r\n/g, '\n').trim(), name + ': not adapted');
  }
  for (const relative of ['worker.md', 'references/poteto-delegate.md', 'references/comment-audit.md', 'references/dsh-adaptation.md', 'references/bugbot-triage.md', 'scripts/worktree-audit.sh', 'scripts/watch-pr/watch-pr', 'scripts/watch-pr/cli.ts', 'scripts/watch-pr/github.ts', 'scripts/watch-pr/policy.ts', 'scripts/watch-pr/node-test-adapter.ts']) {
    assert.ok((await read(path.join(SKILL, relative))).length > 0, relative + ': missing');
  }
  for (const relative of ['scripts/bootstrap.ts', 'scripts/bun.lock', 'scripts/watch-pr/watch-pr.ts']) await assert.rejects(fs.access(path.join(SKILL, relative)));
  const pkg = JSON.parse(await read(path.join(TOOLS, 'package.json')));
  assert.equal(pkg.private, true);
  assert.equal(pkg.dependencies, undefined);
  assert.equal(pkg.devDependencies, undefined);
  assert.match(pkg.engines.node, />=22\.18/);
  assert.match(pkg.scripts.test, /^node --test watch-pr/);
});

test('adapted docs contain no hardcoded model shortcuts or unresolved Markdown links', async () => {
  const docs = await markdownFiles(SKILL);
  assert.equal(docs.length, 28);
  let links = 0;
  for (const file of docs) {
    const text = await read(file);
    const relative = path.relative(SKILL, file);
    assert.doesNotMatch(text, /\b(?:claude|opus|sonnet|gemini|gpt|composer|fable)-[a-z0-9][a-z0-9.-]*/i, relative + ': vendor model slug remains');
    for (const match of text.matchAll(/\[[^\]]*\]\(([^)]+)\)|\(`([^`]+)`\)/g)) {
      const target = (match[1] || match[2]).trim().replace(/^<|>$/g, '');
      if (/^(?:https?:|mailto:|#)/i.test(target)) continue;
      const dest = path.resolve(path.dirname(file), decodeURIComponent(target.split('#')[0]));
      await fs.access(dest);
      links += 1;
    }
  }
  assert.ok(links >= 1, 'expected at least the upstream triage cross-link');
  const watcherSources = (await fs.readdir(path.join(TOOLS, 'watch-pr'))).filter((name) => name.endsWith('.ts'));
  for (const name of watcherSources) {
    const text = await read(path.join(TOOLS, 'watch-pr', name));
    assert.doesNotMatch(text, /from\s+['"]bun:test['"]/, name + ': Bun-only test import remains');
    assert.doesNotMatch(text, /from\s+['"]commander['"]/, name + ': runtime Commander dependency remains');
  }
  assert.match(await read(path.join(TOOLS, 'watch-pr', 'watch-pr')), /^#!\/usr\/bin\/env node\r?\n/);
});

test('Node watcher suite passes all 54 upstream behavior assertions without a package install', () => {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const result = spawnSync(process.execPath, ['--test', '--test-reporter=tap', 'watch-pr/cli.test.ts', 'watch-pr/github.test.ts', 'watch-pr/policy.test.ts'], { cwd: TOOLS, encoding: 'utf8', timeout: 30000, env });
  assert.equal(result.status, 0, 'status ' + result.status + ' ' + result.error?.message + ' ' + result.stderr + ' ' + result.stdout);
  assert.match(result.stdout, /^# tests 54$/m);
  assert.match(result.stdout, /^# pass 54$/m);
  assert.match(result.stdout, /^# fail 0$/m);
});

test('CLI help succeeds, malformed numeric input fails as usage, and no live GitHub API is called', () => {
  const cli = path.join(TOOLS, 'watch-pr', 'watch-pr');
  const help = spawnSync(process.execPath, [cli, '--help'], { cwd: TOOLS, encoding: 'utf8', timeout: 10000, env: { ...process.env } });
  assert.equal(help.status, 0, help.stderr);
  assert.match(help.stdout, /watch-pr/);
  assert.match(help.stdout, /--queued-stack/);
  const invalid = spawnSync(process.execPath, [cli, '--interval', '0'], { cwd: TOOLS, encoding: 'utf8', timeout: 10000, env: { ...process.env } });
  assert.equal(invalid.status, 64, invalid.stderr);
  assert.equal(invalid.stdout, '');
  assert.match(invalid.stderr, /--interval <seconds>/);
});

test('git-only worktree audit classifies merged, unmerged, and dirty checkouts without changing them', { skip: GIT_BASH ? false : 'Git Bash unavailable' }, async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'dbstack-poteto-audit-'));
  const repo = path.join(root, 'repo');
  const merged = path.join(root, 'merged-wt');
  const pending = path.join(root, 'pending-wt');
  const dirty = path.join(root, 'dirty-wt');
  try {
    await fs.mkdir(repo);
    git(['init', '-q', '-b', 'main'], repo, 'git init');
    git(['config', 'user.name', 'DBStack Fixture'], repo, 'git config name');
    git(['config', 'user.email', 'fixture@example.invalid'], repo, 'git config email');
    git(['config', 'commit.gpgsign', 'false'], repo, 'git config signing');
    await fs.writeFile(path.join(repo, 'README.md'), 'fixture base\n');
    git(['add', 'README.md'], repo, 'git add base');
    git(['commit', '-q', '-m', 'base'], repo, 'git commit base');
    git(['worktree', 'add', '-q', '-b', 'merged-fixture', merged, 'main'], repo, 'add merged worktree');
    await fs.writeFile(path.join(merged, 'merged.txt'), 'merged\n');
    git(['add', 'merged.txt'], merged, 'git add merged');
    git(['commit', '-q', '-m', 'merged fixture commit'], merged, 'git commit merged');
    git(['merge', '-q', '--ff-only', 'merged-fixture'], repo, 'fast-forward main');
    git(['worktree', 'add', '-q', '-b', 'pending-fixture', pending, 'main'], repo, 'add pending worktree');
    await fs.writeFile(path.join(pending, 'pending.txt'), 'not merged\n');
    git(['add', 'pending.txt'], pending, 'git add pending');
    git(['commit', '-q', '-m', 'pending fixture commit'], pending, 'git commit pending');
    git(['worktree', 'add', '-q', '-b', 'dirty-fixture', dirty, 'main'], repo, 'add dirty worktree');
    await fs.writeFile(path.join(dirty, 'README.md'), 'tracked local edit\n');
    const result = spawnSync(GIT_BASH, [path.join(TOOLS, 'worktree-audit.sh'), '-b', 'main', repo], { encoding: 'utf8', timeout: 30000, env: { ...process.env, PATH: path.dirname(GIT_BASH) + path.delimiter + process.env.PATH } });
    assert.equal(result.status, 0, result.error?.message + ' ' + result.stderr + ' ' + result.stdout);
    const rows = result.stdout.split(/\r?\n/).filter((line) => line.includes('\t') && !line.startsWith('SIZE\t')).map((line) => line.trimEnd().split('\t'));
    assert.equal(rows.length, 3, result.stdout + ' ' + result.stderr);
    const byName = new Map(rows.map((row) => [path.win32.basename(row[8].replaceAll('/', '\\')), row]));
    const mergedRow = byName.get('merged-wt');
    const pendingRow = byName.get('pending-wt');
    const dirtyRow = byName.get('dirty-wt');
    assert.ok(mergedRow && pendingRow && dirtyRow, result.stdout);
    assert.equal(mergedRow[2], 'YES');
    assert.equal(mergedRow[3], 'clean');
    assert.equal(mergedRow[6], '-');
    assert.equal(mergedRow[7], 'safe');
    assert.equal(pendingRow[2], 'no');
    assert.equal(pendingRow[3], 'clean');
    assert.equal(pendingRow[7], 'review');
    assert.equal(dirtyRow[3], 'wip:1');
    assert.equal(dirtyRow[6], '-');
    assert.equal(dirtyRow[7], 'hold-wip');
    for (const dir of [merged, pending, dirty]) assert.ok(existsSync(dir), dir + ': audit removed a worktree');
    assert.equal(await read(path.join(dirty, 'README.md')), 'tracked local edit\n');
    assert.equal(git(['worktree', 'list', '--porcelain'], repo, 'list after audit').match(/^worktree /gm).length, 4);
  } finally {
    await fs.rm(root, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
  }
});

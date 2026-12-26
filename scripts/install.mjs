#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { REPO_ROOT, defaultDshHome, displayOrigin, digestIfPresent, frontmatterName, loadManifest, pathExists, readState, skillsRoot, statePath, toPosix, treeDigest, writeJsonAtomic } from './lib.mjs';

function usage() {
  return [
    'dbstack installer',
    '',
    'Usage: node scripts/install.mjs [options]',
    '',
    'Options:',
    '  --home <path>   DSH_HOME to install into (default: DSH_HOME or ~/.dsh)',
    '  --dry-run      Show the plan without writing anything',
    '  --force        Back up conflicting local skills before replacing them',
    '  --uninstall    Remove only dbstack-managed skills; restore recorded backups',
    '  --json         Print machine-readable JSON',
    '  --help         Show this help',
    '',
    'Exit codes: 0 ok, 1 conflict or doctor-style failure, 2 usage or refused plan.'
  ].join('\n');
}

function parseArgs(argv) {
  const opts = { home: null, dryRun: false, force: false, uninstall: false, json: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--dry-run') opts.dryRun = true;
    else if (arg === '--force') opts.force = true;
    else if (arg === '--uninstall') opts.uninstall = true;
    else if (arg === '--json') opts.json = true;
    else if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg === '--home') { if (!argv[++i]) throw new Error('--home needs a path'); opts.home = argv[i]; }
    else if (arg.startsWith('--home=')) opts.home = arg.slice(7);
    else throw new Error(`Unknown option: ${arg}`);
  }
  return opts;
}

async function inspectManifest(manifest, root) {
  const items = [];
  for (const skill of manifest.skills) {
    const source = path.join(root, skill.path);
    const entry = path.join(source, 'SKILL.md');
    if (!await pathExists(entry)) throw new Error(`Manifest skill is missing SKILL.md: ${skill.name}`);
    const actualName = frontmatterName(await fs.readFile(entry, 'utf8'));
    if (actualName !== skill.name) throw new Error(`Frontmatter name mismatch for ${skill.name}: ${String(actualName)}`);
    items.push({ ...skill, source, sourceDigest: (await treeDigest(source)).sha256 });
  }
  return items;
}

async function buildPlan(home, manifest, state, opts) {
  const root = skillsRoot(home);
  const skills = await inspectManifest(manifest, REPO_ROOT);
  const actions = [];
  for (const skill of skills) {
    const dest = path.join(root, skill.name);
    const current = await digestIfPresent(dest);
    const tracked = state.skills[skill.name] || null;
    let action;
    if (!current) action = tracked ? 'restore' : 'install';
    else if (current.sha256 === skill.sourceDigest) action = tracked ? 'noop' : 'identical-unmanaged';
    else if (tracked && current.sha256 === tracked.digest) action = 'update';
    else action = 'conflict';
    if (action === 'conflict' && opts.force) action = 'replace-conflict';
    actions.push({ name: skill.name, action, source: skill.source, sourceDigest: skill.sourceDigest, currentDigest: current?.sha256 || null, tracked, license: skill.license, origin: skill.origin });
  }
  for (const [name, tracked] of Object.entries(state.skills)) {
    if (manifest.skills.some((s) => s.name === name)) continue;
    const current = await digestIfPresent(path.join(root, name));
    if (!current) actions.push({ name, action: 'forget-obsolete', tracked });
    else if (current.sha256 === tracked.digest || opts.force) actions.push({ name, action: 'remove-obsolete', tracked });
    else actions.push({ name, action: 'obsolete-modified', tracked });
  }
  const conflicts = actions.filter((a) => a.action === 'conflict' || a.action === 'obsolete-modified');
  return { actions, conflicts };
}

function actionSummary(plan) {
  const counts = {};
  for (const a of plan.actions) counts[a.action] = (counts[a.action] || 0) + 1;
  return counts;
}

function printPlan(plan, manifest, home, opts) {
  console.log(`dbstack ${manifest.version} -> ${home}`);
  for (const a of plan.actions) {
    const flags = a.tracked ? '' : a.action === 'identical-unmanaged' ? '' : ' (not managed)';
    console.log(`  ${a.action.padEnd(20)} ${a.name}${a.action === 'conflict' ? flags : ''}`);
  }
  if (!plan.actions.length) console.log('  (no managed skills)');
  if (plan.conflicts.length && !opts.force) console.log(`Refusing to overwrite ${plan.conflicts.length} existing or locally modified skill(s). Re-run with --force after reviewing the backup behavior.`);
}

async function touchStateMetadata(state, manifest) {
  state.stackVersion = manifest.version;
  state.updatedAt = new Date().toISOString();
}

async function install(opts, home, manifest) {
  const state = await readState(home);
  const plan = await buildPlan(home, manifest, state, opts);
  if (plan.conflicts.length && !opts.force) {
    return { exitCode: opts.dryRun ? 2 : 2, result: { ok: false, dryRun: opts.dryRun, refused: true, stackVersion: manifest.version, dshHome: home, actions: plan.actions.map(publicAction), counts: actionSummary(plan) } };
  }
  if (opts.dryRun) {
    return { exitCode: 0, result: { ok: true, dryRun: true, stackVersion: manifest.version, dshHome: home, actions: plan.actions.map(publicAction), counts: actionSummary(plan) } };
  }
  const working = new Set(['install', 'restore', 'update', 'replace-conflict', 'remove-obsolete']);
  const changes = plan.actions.filter((a) => working.has(a.action));
  const next = JSON.parse(JSON.stringify(state));
  await touchStateMetadata(next, manifest);
  for (const a of plan.actions) {
    if (a.action === 'noop' && a.tracked) next.skills[a.name] = { digest: a.sourceDigest, path: `skills/${a.name}`, license: a.license, origin: a.origin };
    if (['install', 'restore', 'update', 'replace-conflict'].includes(a.action)) next.skills[a.name] = { digest: a.sourceDigest, path: `skills/${a.name}`, license: a.license, origin: a.origin };
    if (a.action === 'forget-obsolete' || a.action === 'remove-obsolete') delete next.skills[a.name];
  }
  if (!changes.length && !plan.actions.some((a) => a.action === 'noop' && !a.tracked)) {
    // True no-op: do not rewrite the state or any installed file.
    return { exitCode: 0, result: { ok: true, dryRun: false, stackVersion: manifest.version, dshHome: home, actions: plan.actions.map(publicAction), counts: actionSummary(plan), changed: 0 } };
  }
  const dbDir = path.join(home, 'dbstack');
  const runId = `${new Date().toISOString().replace(/[-:.]/g, '')}-${process.pid}-${randomUUID().slice(0, 8)}`;
  const txn = path.join(dbDir, 'transactions', runId);
  const staged = path.join(txn, 'new');
  const old = path.join(txn, 'old');
  const backupDir = path.join(dbDir, 'backups', runId);
  const changed = [];
  let madeStateBackups = false;
  try {
    await fs.mkdir(staged, { recursive: true });
    await fs.mkdir(old, { recursive: true });
    for (const a of changes) {
      if (a.action === 'remove-obsolete') continue;
      const dst = path.join(staged, a.name);
      await fs.cp(a.source, dst, { recursive: true, errorOnExist: true, force: false });
      const stagedDigest = (await treeDigest(dst)).sha256;
      if (stagedDigest !== a.sourceDigest) throw new Error(`Staging verification failed for ${a.name}`);
    }
    const backupsToRecord = [];
    for (const a of changes.filter((x) => x.action === 'replace-conflict')) {
      const dest = path.join(skillsRoot(home), a.name);
      const backup = path.join(backupDir, a.name);
      await fs.mkdir(path.dirname(backup), { recursive: true });
      await fs.cp(dest, backup, { recursive: true, errorOnExist: true, force: false });
      backupsToRecord.push({ skill: a.name, path: toPosix(path.relative(home, backup)), savedAt: new Date().toISOString() });
      madeStateBackups = true;
    }
    await fs.mkdir(skillsRoot(home), { recursive: true });
    for (const a of changes) {
      const dest = path.join(skillsRoot(home), a.name);
      const record = { name: a.name, dest, oldPath: null, placed: false };
      if (await pathExists(dest)) { record.oldPath = path.join(old, a.name); await fs.rename(dest, record.oldPath); }
      changed.push(record);
      if (a.action !== 'remove-obsolete') { await fs.rename(path.join(staged, a.name), dest); record.placed = true; }
    }
    if (backupsToRecord.length) next.backups.push(...backupsToRecord);
    await writeJsonAtomic(statePath(home), next);
    await fs.rm(txn, { recursive: true, force: true });
    return { exitCode: 0, result: { ok: true, dryRun: false, stackVersion: manifest.version, dshHome: home, actions: plan.actions.map(publicAction), counts: actionSummary(plan), changed: changes.length, backups: backupsToRecord } };
  } catch (error) {
    for (const record of changed.reverse()) {
      try {
        if (record.placed) await fs.rm(record.dest, { recursive: true, force: true });
        if (record.oldPath && await pathExists(record.oldPath)) await fs.rename(record.oldPath, record.dest);
      } catch (rollbackError) { error.message += `; rollback issue for ${record.name}: ${rollbackError.message}`; }
    }
    try { await fs.rm(txn, { recursive: true, force: true }); } catch {}
    if (madeStateBackups) { try { await fs.rm(backupDir, { recursive: true, force: true }); } catch {} }
    throw error;
  }
}

function publicAction(a) {
  return { name: a.name, action: a.action, digest: a.sourceDigest || a.tracked?.digest || null, ...(a.tracked ? { tracked: true } : {}) };
}

function backupWithin(home, rel) {
  const base = path.resolve(home, 'dbstack', 'backups');
  const target = path.resolve(home, ...String(rel).split('/'));
  if (target !== base && !target.startsWith(base + path.sep)) throw new Error(`Unsafe backup path: ${rel}`);
  return target;
}

async function uninstall(opts, home, manifest) {
  const state = await readState(home);
  const entries = Object.entries(state.skills);
  const actions = [];
  const next = JSON.parse(JSON.stringify(state));
  let failed = false;
  for (const [name, tracked] of entries) {
    const dest = path.join(skillsRoot(home), name);
    const current = await digestIfPresent(dest);
    if (!current) { actions.push({ name, action: 'already-absent' }); delete next.skills[name]; continue; }
    if (current.sha256 !== tracked.digest && !opts.force) { actions.push({ name, action: 'modified-kept' }); failed = true; continue; }
    actions.push({ name, action: 'remove' });
    const backups = next.backups.filter((b) => b.skill === name);
    const latest = backups.at(-1);
    if (latest) actions.push({ name, action: 'restore-backup', path: latest.path });
    if (!opts.dryRun) {
      await fs.rm(dest, { recursive: true, force: true });
      if (latest) {
        const backup = backupWithin(home, latest.path);
        if (await pathExists(backup)) await fs.cp(backup, dest, { recursive: true, errorOnExist: true, force: false });
      }
      delete next.skills[name];
      next.backups = next.backups.filter((b) => b.skill !== name);
    }
  }
  if (!opts.dryRun) {
    await touchStateMetadata(next, manifest);
    if (Object.keys(next.skills).length || next.backups.length) await writeJsonAtomic(statePath(home), next);
    else await fs.rm(statePath(home), { force: true });
  }
  return { exitCode: failed ? 1 : 0, result: { ok: !failed, dryRun: opts.dryRun, mode: 'uninstall', dshHome: home, actions } };
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) { console.log(usage()); return 0; }
  const home = path.resolve(opts.home || defaultDshHome());
  const manifest = await loadManifest(REPO_ROOT);
  const outcome = opts.uninstall ? await uninstall(opts, home, manifest) : await install(opts, home, manifest);
  if (opts.json) console.log(JSON.stringify(outcome.result, null, 2));
  else if (opts.uninstall) {
    console.log(`dbstack ${opts.dryRun ? 'uninstall plan' : 'uninstall'} -> ${home}`);
    for (const a of outcome.result.actions) console.log(`  ${a.action.padEnd(20)} ${a.name}`);
    if (outcome.result.actions.some((a) => a.action === 'modified-kept')) console.log('Locally modified skills were kept. Re-run with --force only if you really want them removed.');
  } else {
    const plan = { actions: outcome.result.actions.map((a) => ({ ...a, tracked: a.tracked ? {} : null })), conflicts: outcome.result.actions.filter((a) => a.action === 'conflict' || a.action === 'obsolete-modified') };
    const title = outcome.result.dryRun ? 'dry run' : outcome.result.ok ? 'installed' : 'refused';
    console.log(`dbstack ${manifest.version} ${title} -> ${home}`);
    for (const a of plan.actions) console.log(`  ${a.action.padEnd(20)} ${a.name}`);
    if (outcome.result.refused) console.log('Refusing to overwrite existing or locally modified skills. Review them, then use --force to back up and replace.');
    else if (outcome.result.dryRun) console.log('No files were changed.');
  }
  return outcome.exitCode;
}

main().then((code) => { process.exitCode = code; }).catch((error) => { console.error(`dbstack installer: ${error.message}`); process.exitCode = 1; });

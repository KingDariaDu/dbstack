#!/usr/bin/env node
import path from 'node:path';
import { REPO_ROOT, defaultDshHome, digestIfPresent, frontmatterName, loadManifest, pathExists, readState, skillsRoot, treeDigest } from './lib.mjs';
import fs from 'node:fs/promises';

function parse(argv) {
  const opts = { home: null, json: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--json') opts.json = true;
    else if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--home') { if (!argv[++i]) throw new Error('--home needs a path'); opts.home = argv[i]; }
    else if (a.startsWith('--home=')) opts.home = a.slice(7);
    else throw new Error(`Unknown option: ${a}`);
  }
  return opts;
}

async function main() {
  const opts = parse(process.argv.slice(2));
  if (opts.help) { console.log('Usage: node scripts/doctor.mjs [--home <DSH_HOME>] [--json]'); return 0; }
  const home = path.resolve(opts.home || defaultDshHome());
  const manifest = await loadManifest(REPO_ROOT);
  const state = await readState(home);
  const rows = [];
  for (const skill of manifest.skills) {
    const source = path.join(REPO_ROOT, skill.path);
    const sourceDigest = (await treeDigest(source)).sha256;
    const actual = frontmatterName(await fs.readFile(path.join(source, 'SKILL.md'), 'utf8'));
    const dest = path.join(skillsRoot(home), skill.name);
    const current = await digestIfPresent(dest);
    const tracked = state.skills[skill.name] || null;
    let status;
    if (!current) status = 'missing';
    else if (actual !== skill.name) status = 'invalid-source';
    else if (current.sha256 === sourceDigest) status = tracked ? 'ok' : 'present-unmanaged';
    else if (tracked && current.sha256 === tracked.digest) status = 'outdated';
    else status = tracked ? 'modified' : 'conflict';
    rows.push({ name: skill.name, status, expected: sourceDigest, actual: current?.sha256 || null });
  }
  const blocking = rows.filter((r) => !['ok', 'present-unmanaged'].includes(r.status));
  const report = { ok: blocking.length === 0, dshHome: home, stackVersion: manifest.version, stateVersion: state.stackVersion, checked: rows.length, rows, issues: blocking.map((r) => `${r.name}: ${r.status}`) };
  if (opts.json) console.log(JSON.stringify(report, null, 2));
  else {
    console.log(`dbstack doctor -> ${home}`);
    for (const r of rows) console.log(`  ${r.status.padEnd(20)} ${r.name}`);
    if (report.ok) console.log(state.stackVersion === manifest.version ? `All ${rows.length} skills are present and current (${manifest.version}).` : `Skills are present and current; state records ${String(state.stackVersion)} while the repo is ${manifest.version}. Run the installer to refresh metadata.`);
    else console.log(`Found ${blocking.length} issue(s). Run node scripts/install.mjs --home <path> --dry-run to inspect the repair.`);
  }
  return report.ok ? 0 : 1;
}

main().then((c) => { process.exitCode = c; }).catch((e) => { console.error(`dbstack doctor: ${e.message}`); process.exitCode = 1; });

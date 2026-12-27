#!/usr/bin/env node
// Executed by the installed DSH Electron runtime in Node mode. Imports the packaged filesystem skill provider, not a copy.
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

function parse(argv) {
  const options = { asar: null, skills: null };
  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i];
    if (flag === '--asar' || flag === '--skills') {
      if (i + 1 >= argv.length) throw new Error(flag + ' needs a value');
      const value = argv[++i];
      if (flag === '--asar') options.asar = value; else options.skills = value;
    } else throw new Error('Unknown option: ' + flag);
  }
  if (!options.asar || !options.skills) throw new Error('--asar and --skills are required');
  return { asar: path.resolve(options.asar), skills: path.resolve(options.skills) };
}

async function main() {
  const options = parse(process.argv.slice(2));
  const skillsStat = await fs.stat(options.skills);
  if (!skillsStat.isDirectory()) throw new Error('skills path is not a directory: ' + options.skills);
  const asarStat = await fs.stat(options.asar);
  // Electron's patched asar-aware fs reports the archive itself as a directory; plain Node reports a file.
  if (!asarStat.isFile() && !asarStat.isDirectory()) throw new Error('app.asar is neither a readable archive nor a directory: ' + options.asar);
  const entry = path.join(options.asar, 'dsh', 'node_modules', '@deepseek-ai', 'dsh-skill-filesystem', 'lib', 'index.js');
  const module = await import(pathToFileURL(entry).href);
  if (typeof module.FileSystemSkillProvider !== 'function') throw new Error('packaged provider export FileSystemSkillProvider is unavailable');
  // Read-only composition mirrors the installed provider check; no default user roots, no watcher, unused nonexistent homes.
  const ctx = { get() { return undefined; }, inject() {}, effect() {}, on() {}, logger: { write() {}, warn() {}, error() {}, debug() {}, info() {} } };
  const unused = path.join(os.tmpdir(), 'dbstack-runtime-check-unused-' + process.pid);
  const provider = new module.FileSystemSkillProvider(ctx, { invalidate() {}, signal: new AbortController().signal }, {
    includeDefaultRoots: false, customSkillDirs: [options.skills], watch: false, dshHome: path.join(unused, 'home'), agentsHome: path.join(unused, 'agents'),
  });
  try {
    const candidates = [];
    for await (const candidate of await provider.list({ cwd: path.dirname(options.skills) })) candidates.push(candidate);
    if (candidates.length === 0) throw new Error('DSH provider returned no skill candidates from ' + options.skills);
    const loaded = [];
    for (const candidate of candidates) {
      const entry = await provider.get(candidate, {});
      if (!entry || !entry.name || !entry.description || !entry.content || !entry.invocation) throw new Error('DSH provider did not fully load candidate ' + candidate.name);
      loaded.push(entry);
    }
    const names = loaded.map((entry) => entry.name).sort();
    if (new Set(names).size !== names.length) throw new Error('DSH provider returned duplicate skill names');
    const modelInvocable = loaded.filter((entry) => entry.invocation.modelInvocable === true);
    const userInvocable = loaded.filter((entry) => entry.invocation.userInvocable === true);
    const pstack = loaded.filter((entry) => entry.name.startsWith('pstack-'));
    const result = {
      schemaVersion: 1, kind: 'dbstack-skills-provider-probe',
      runtimeVersion: process.version, electronVersion: process.versions.electron || null,
      candidates: candidates.length, loaded: loaded.length,
      modelInvocable: modelInvocable.length, userInvocable: userInvocable.length,
      pstackTotal: pstack.length, pstackModelInvocable: pstack.filter((entry) => entry.invocation.modelInvocable === true).length,
      hiddenFromModel: loaded.filter((entry) => entry.invocation.modelInvocable !== true).map((entry) => entry.name).sort(),
      names,
    };
    process.stdout.write('DBSTACK_PROBE_RESULT ' + JSON.stringify(result) + '\n');
  } finally { await Promise.resolve(provider.dispose()); }
}

main().catch((error) => { process.stderr.write('probe-skills: ' + (error?.stack || String(error)) + '\n'); process.exitCode = 2; });

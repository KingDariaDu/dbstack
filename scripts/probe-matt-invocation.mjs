#!/usr/bin/env node
// Run with the installed DSH Electron runtime in Node mode. Reads the frozen source, never writes it.
// Copies only to a temporary isolated skill root and asks the packaged rc1 provider to parse each file.
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';

const PREFIX = 'DBSTACK_MATT_INVOCATION_PROBE ';
function parse(argv) {
  const options = { asar: null, source: null };
  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i];
    if (flag !== '--asar' && flag !== '--source') throw new Error('Unknown option: ' + flag);
    if (i + 1 >= argv.length) throw new Error(flag + ' needs a value');
    options[flag.slice(2)] = path.resolve(argv[++i]);
  }
  if (!options.asar || !options.source) throw new Error('--asar and --source are required');
  return options;
}
async function stage(source, root) {
  const upstream = new Map();
  const buckets = await fs.readdir(source, { withFileTypes: true });
  for (const bucket of buckets.filter((entry) => entry.isDirectory()).sort((a, b) => a.name.localeCompare(b.name))) {
    const bucketDir = path.join(source, bucket.name);
    const dirs = (await fs.readdir(bucketDir, { withFileTypes: true })).filter((entry) => entry.isDirectory()).sort((a, b) => a.name.localeCompare(b.name));
    for (const dir of dirs) {
      const original = path.join(bucketDir, dir.name);
      const skillFile = path.join(original, 'SKILL.md');
      try { if (!(await fs.stat(skillFile)).isFile()) continue; } catch { continue; }
      if (upstream.has(dir.name)) throw new Error('Duplicate upstream skill directory name: ' + dir.name);
      await fs.cp(original, path.join(root, dir.name), { recursive: true, errorOnExist: true, force: false });
      upstream.set(dir.name, bucket.name + '/' + dir.name);
    }
  }
  if (upstream.size !== 39) throw new Error('Expected 39 skill directories in frozen source, got ' + upstream.size);
  const controls = {
    'probe-model-only': '---\nname: probe-model-only\ndescription: model-only control\ndisable-model-invocation: false\nuser-invocable: false\n---\nControl body.\n',
    'probe-user-only-control': '---\nname: probe-user-only-control\ndescription: user-only control\ndisable-model-invocation: true\nuser-invocable: true\n---\nControl body.\n',
    'probe-invalid-legacy': '---\nname: probe-invalid-legacy\ndescription: invalid legacy field\ndisableModelInvocation: true\n---\nControl body.\n',
    'probe-invalid-boolean': '---\nname: probe-invalid-boolean\ndescription: invalid boolean value\ndisable-model-invocation: sometimes\n---\nControl body.\n',
    'probe-missing-description': '---\nname: probe-missing-description\ndisable-model-invocation: true\n---\nControl body.\n',
  };
  for (const [name, content] of Object.entries(controls)) {
    const dir = path.join(root, name); await fs.mkdir(dir); await fs.writeFile(path.join(dir, 'SKILL.md'), content, 'utf8');
  }
  return { upstream, controls: Object.keys(controls) };
}
async function main() {
  const options = parse(process.argv.slice(2));
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'dbstack-matt-invocation-'));
  try {
    const staged = await stage(options.source, root);
    const entry = path.join(options.asar, 'dsh', 'node_modules', '@deepseek-ai', 'dsh-skill-filesystem', 'lib', 'index.js');
    const module = await import(pathToFileURL(entry).href);
    if (typeof module.FileSystemSkillProvider !== 'function') throw new Error('Packaged provider export FileSystemSkillProvider is unavailable');
    const warnings = [];
    const ctx = { get() { return undefined; }, inject() {}, effect() {}, on() {}, logger: { write() {}, warn(...args) { warnings.push(args.join(' ')); }, error() {}, debug() {}, info() {} } };
    const unused = path.join(root, '_unused_homes');
    const provider = new module.FileSystemSkillProvider(ctx, { invalidate() {}, signal: new AbortController().signal }, { includeDefaultRoots: false, customSkillDirs: [root], watch: false, dshHome: path.join(unused, 'home'), agentsHome: path.join(unused, 'agents') });
    try {
      const candidates = [];
      for await (const candidate of await provider.list({ cwd: options.source })) candidates.push(candidate);
      const entries = [];
      for (const candidate of candidates) {
        const loaded = await provider.get(candidate, {});
        if (!loaded) continue;
        entries.push({ name: loaded.name, invocation: loaded.invocation, descriptionChars: loaded.description.length, bodyChars: loaded.content.length, bodySha256: crypto.createHash('sha256').update(loaded.content, 'utf8').digest('hex') });
      }
      entries.sort((a, b) => a.name.localeCompare(b.name));
      const upstream = entries.filter((item) => staged.upstream.has(item.name));
      const controls = entries.filter((item) => !staged.upstream.has(item.name));
      const normalizedWarnings = warnings.map((warning) => warning.split(root).join('<fixture>').replace(/\r?\n/g, ' '));
      const result = {
        schemaVersion: 1, kind: 'dbstack-matt-invocation-probe', runtimeVersion: process.version, electronVersion: process.versions.electron || null,
        sourceDirectoryCount: staged.upstream.size, providerCandidateCount: candidates.length, loadedCount: entries.length,
        upstream, controls, warnings: normalizedWarnings,
      };
      process.stdout.write(PREFIX + JSON.stringify(result) + '\n');
    } finally { await Promise.resolve(provider.dispose()); }
  } finally { await fs.rm(root, { recursive: true, force: true }); }
}
main().catch((error) => { process.stderr.write('probe-matt-invocation: ' + (error?.stack || String(error)) + '\n'); process.exitCode = 2; });

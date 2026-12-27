#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { REPO_ROOT, readJson } from './lib.mjs';

const NAME = 'dbstack-runtime-self-check';
const PREFIX = 'DBSTACK_PROBE_RESULT ';
const HELP = [
  'Usage: node scripts/check-runtime.mjs [options]',
  '',
  'Read-only, no-model checks against the installed DSH runtime and this repository.',
  'Runs static verification, loads skills through the installed packaged provider, and activates the optional presets in an isolated temporary DSH_HOME.',
  '',
  'Options:',
  '  --dsh-cli <path>      Installed dsh launcher (.cmd on Windows). Default: DBSTACK_DSH_CLI, then dsh.cmd/dsh on PATH.',
  '  --dsh-node <path>     Same-install Electron executable used as Node. Default: derive from DSH launcher layout.',
  '  --app-asar <path>     Same-install app.asar. Default: derive from DSH launcher layout.',
  '  --json                Print one JSON object; suppress human output.',
  '  --timeout-ms <number> Per-child timeout 5000..300000 (default 60000).',
  '  --help, -h             Show this help.',
  '',
  'Exit codes: 0 all checks passed; 2 a check failed, the runtime was unavailable, or could not be probed; 1 usage.',
  'No model is called. No DSH profile, installed skills, or repository file is intentionally written.',
  '',
].join('\n');

export function parse(argv) {
  const options = { json: false, dshCli: null, dshNode: null, appAsar: null, timeoutMs: 60000, help: false };
  const value = (argv, i, flag) => { if (i + 1 >= argv.length) throw new Error(flag + ' needs a value'); const v = argv[i + 1]; if (!v || v.startsWith('--')) throw new Error(flag + ' needs a value'); return v; };
  for (let i = 0; i < argv.length; i++) {
    let arg = argv[i]; let inline = null;
    if (arg.startsWith('--') && arg.includes('=')) { const cut = arg.indexOf('='); inline = arg.slice(cut + 1); arg = arg.slice(0, cut); }
    if (arg === '--json' && inline === null) options.json = true;
    else if ((arg === '--help' || arg === '-h') && inline === null) options.help = true;
    else if (['--dsh-cli', '--dsh-node', '--app-asar', '--timeout-ms'].includes(arg)) {
      let v = inline; if (v === null) { v = value(argv, i, arg); i++; }
      if (!v) throw new Error(arg + ' needs a value');
      if (arg === '--dsh-cli') options.dshCli = v;
      else if (arg === '--dsh-node') options.dshNode = v;
      else if (arg === '--app-asar') options.appAsar = v;
      else options.timeoutMs = Number(v);
    } else throw new Error('Unknown option: ' + argv[i]);
  }
  if (!Number.isInteger(options.timeoutMs) || options.timeoutMs < 5000 || options.timeoutMs > 300000) throw new Error('--timeout-ms must be an integer from 5000 to 300000');
  return options;
}

function isFile(file) { try { return fs.statSync(file).isFile(); } catch { return false; } }
export function findExecutable(name) {
  const exts = process.platform === 'win32' ? (process.env.PATHEXT || '.COM;.EXE;.BAT;.CMD').split(';').filter(Boolean) : [''];
  const hasExt = process.platform !== 'win32' || Boolean(path.extname(name));
  for (const dir of (process.env.PATH || '').split(path.delimiter).filter(Boolean)) {
    const candidates = hasExt ? [name] : exts.map((ext) => name + ext.toLowerCase());
    for (const candidate of candidates) { const full = path.resolve(dir, candidate); if (isFile(full)) return full; }
  }
  return null;
}

export function deriveRuntime(options) {
  const requested = options.dshCli || process.env.DBSTACK_DSH_CLI || (process.platform === 'win32' ? 'dsh.cmd' : 'dsh');
  let cli;
  if (requested.includes('/') || requested.includes('\\')) cli = path.resolve(requested);
  else { cli = findExecutable(requested); if (!cli) throw new Error('cannot find DSH launcher ' + requested + ' on PATH; pass --dsh-cli with the installed launcher path'); }
  if (!isFile(cli)) throw new Error('DSH launcher not found: ' + cli);
  const installDir = path.resolve(path.dirname(cli), '..', '..', '..', '..');
  const dshNode = options.dshNode ? path.resolve(options.dshNode) : path.join(installDir, 'DeepSeek Harness.exe');
  const appAsar = options.appAsar ? path.resolve(options.appAsar) : path.join(installDir, 'resources', 'app.asar');
  if (!isFile(dshNode)) throw new Error('DSH runtime executable not found: ' + dshNode + '. Pass --dsh-node for a non-default layout.');
  let asarStat; try { asarStat = fs.statSync(appAsar); } catch { throw new Error('DSH app.asar not found: ' + appAsar + '. Pass --app-asar for a non-default layout.'); }
  if (!asarStat.isFile() && !asarStat.isDirectory()) throw new Error('DSH app.asar is neither a readable archive nor a directory: ' + appAsar);
  return { cli, dshNode, appAsar, installDir };
}

export function assessProvider(result, manifest) {
  const issues = [];
  const expected = manifest.skills.map((skill) => skill.name).sort();
  const actual = Array.isArray(result.names) ? [...result.names].sort() : [];
  const want = expected.length;
  const pstackExpected = expected.filter((name) => name.startsWith('pstack-')).length;
  if (result.candidates !== want) issues.push('candidates ' + result.candidates + ' != manifest skills ' + want);
  if (result.loaded !== want) issues.push('loaded ' + result.loaded + ' != manifest skills ' + want);
  if (actual.length !== want) issues.push('returned names ' + actual.length + ' != manifest skills ' + want);
  if (new Set(actual).size !== actual.length) issues.push('returned names contain duplicates');
  const missing = expected.filter((name) => !actual.includes(name));
  const extra = actual.filter((name) => !expected.includes(name));
  if (missing.length) issues.push('missing manifest skills: ' + missing.join(', '));
  if (extra.length) issues.push('skills absent from manifest: ' + extra.join(', '));
  if (result.userInvocable !== want) issues.push('userInvocable ' + result.userInvocable + ' != ' + want);
  if (result.pstackTotal !== pstackExpected) issues.push('pstack skills ' + result.pstackTotal + ' != ' + pstackExpected);
  if (result.pstackModelInvocable !== pstackExpected) issues.push('model-invocable pstack skills ' + result.pstackModelInvocable + ' != ' + pstackExpected);
  if (!Array.isArray(result.hiddenFromModel)) issues.push('hiddenFromModel is not an array');
  else if (result.modelInvocable + result.hiddenFromModel.length !== result.loaded) issues.push('modelInvocable + hiddenFromModel != loaded');
  if (result.hiddenFromModel?.some((name) => !actual.includes(name))) issues.push('hiddenFromModel names are not loaded skills');
  return { ok: issues.length === 0, issues };
}

export function parseTap(output) {
  const number = (label) => { const m = output.match(new RegExp('^# ' + label + ' (\\d+)\\s*$', 'm')); return m ? Number(m[1]) : null; };
  return { tests: number('tests'), passed: number('pass'), failed: number('fail'), skipped: number('skipped') };
}

function clipped(text, max = 1800) {
  const clean = String(text || '').replace(/\r/g, '').trim();
  return clean.length > max ? clean.slice(-max) : clean;
}

function spawnCli(cmd, args, options) {
  const base = { encoding: 'utf8', timeout: options.timeoutMs, windowsHide: true, maxBuffer: 4 * 1024 * 1024 };
  if (/\.(?:cmd|bat)$/i.test(cmd)) {
    const command = '"' + [cmd, ...args].map((entry) => '"' + entry.replace(/"/g, '\\"') + '"').join(' ') + '"';
    return spawnSync(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', command], { ...base, windowsVerbatimArguments: true });
  }
  return spawnSync(cmd, args, base);
}

function runRepositoryVerify(options) {
  const began = Date.now();
  const r = spawnSync(process.execPath, [path.join(REPO_ROOT, 'scripts', 'verify.mjs')], { cwd: REPO_ROOT, encoding: 'utf8', timeout: options.timeoutMs, windowsHide: true, maxBuffer: 4 * 1024 * 1024 });
  const ok = r.status === 0;
  const check = { id: 'repository', status: ok ? 'pass' : 'fail', command: 'node scripts/verify.mjs', exitCode: r.status, durationMs: Date.now() - began, evidence: clipped(r.stdout).split(/\r?\n/)[0] || null };
  if (r.error) check.error = clipped(r.error.message); else if (!ok) check.error = clipped((r.stderr || r.stdout || '').slice(0, 1800));
  return check;
}

function runProvider(options, runtime, manifest) {
  const began = Date.now();
  const probe = path.join(REPO_ROOT, 'scripts', 'probe-skills.mjs');
  const r = spawnSync(runtime.dshNode, ['--expose-internals', probe, '--asar', runtime.appAsar, '--skills', path.join(REPO_ROOT, 'skills')], { cwd: REPO_ROOT, encoding: 'utf8', timeout: options.timeoutMs, windowsHide: true, maxBuffer: 4 * 1024 * 1024, env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' } });
  const check = { id: 'skills-provider', status: 'fail', command: 'installed DSH runtime -> packaged file-system provider', exitCode: r.status, durationMs: Date.now() - began };
  if (r.error) { check.error = clipped(r.error.message); return check; }
  const line = String(r.stdout || '').split(/\r?\n/).find((entry) => entry.startsWith(PREFIX));
  if (r.status !== 0 || !line) { check.error = clipped((r.stderr || r.stdout || 'probe returned no result').trim()); return check; }
  let result; try { result = JSON.parse(line.slice(PREFIX.length)); } catch (error) { check.error = 'probe result is not JSON: ' + error.message; return check; }
  const assessed = assessProvider(result, manifest);
  check.evidence = { runtimeVersion: result.runtimeVersion, electronVersion: result.electronVersion, candidates: result.candidates, loaded: result.loaded, modelInvocable: result.modelInvocable, userInvocable: result.userInvocable, pstackTotal: result.pstackTotal, pstackModelInvocable: result.pstackModelInvocable, hiddenFromModel: result.hiddenFromModel };
  if (assessed.ok) check.status = 'pass'; else check.error = assessed.issues.join('; ');
  return check;
}

function runPresets(options, runtime) {
  const began = Date.now();
  const childEnv = { ...process.env, DBSTACK_DSH_CLI: runtime.cli };
  // A self-check launched inside another node:test file must not inherit its runner role.
  delete childEnv.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, ['--test', '--test-reporter=tap', path.join(REPO_ROOT, 'tests', 'dsh-presets.test.mjs')], { cwd: REPO_ROOT, encoding: 'utf8', timeout: options.timeoutMs, windowsHide: true, maxBuffer: 4 * 1024 * 1024, env: childEnv });
  const counts = parseTap(String(r.stdout || ''));
  const ok = r.error === undefined && r.status === 0 && counts.tests === 1 && counts.passed === 1 && counts.failed === 0 && counts.skipped === 0;
  const check = { id: 'preset-activation', status: ok ? 'pass' : 'fail', command: 'node --test --test-reporter=tap tests/dsh-presets.test.mjs (isolated DSH_HOME)', exitCode: r.status, durationMs: Date.now() - began, evidence: { tests: counts.tests, passed: counts.passed, failed: counts.failed, skipped: counts.skipped } };
  if (!ok) check.error = r.error ? clipped(r.error.message) : clipped((r.stderr || r.stdout || '').trim());
  return check;
}

function formatHuman(report) {
  if (report.status === 'error') return 'dbstack runtime self-check: ERROR\n  ' + report.message + '\n';
  const lines = ['dbstack runtime self-check: ' + report.status.toUpperCase(), '  stack ' + report.stackVersion + ' · ' + report.host.platform + ' · Node ' + report.host.node];
  for (const check of report.checks) {
    let summary = '';
    if (check.id === 'repository') summary = check.evidence || '';
    else if (check.id === 'skills-provider' && check.evidence) { const e = check.evidence; summary = 'DSH ' + (report.runtime.dshVersion || 'version unknown') + ' · bundled Node ' + e.runtimeVersion + ' (Electron ' + e.electronVersion + '): ' + e.loaded + '/' + e.candidates + ' loaded; model ' + e.modelInvocable + ', user ' + e.userInvocable + '; pstack model ' + e.pstackModelInvocable + '/' + e.pstackTotal + '; hidden [' + e.hiddenFromModel.join(', ') + ']'; }
    else if (check.id === 'preset-activation' && check.evidence) summary = 'tests ' + check.evidence.tests + ', passed ' + check.evidence.passed + ', failed ' + check.evidence.failed + ', skipped ' + check.evidence.skipped;
    lines.push('  [' + check.status.toUpperCase() + '] ' + check.id + (summary ? ': ' + summary : ''));
    if (check.error) lines.push('    ' + check.error.split(/\r?\n/)[0]);
  }
  lines.push('  No model calls. Preset activation used an isolated temporary DSH_HOME; no installed profile or skill was changed by this check.');
  lines.push('  Check scope: integrity, loading and composition only; it is not LLM behavior evaluation.');
  return lines.join('\n') + '\n';
}

async function main(argv) {
  const wantsJson = argv.includes('--json');
  let options;
  try { options = parse(argv); } catch (error) { process.stderr.write('check-runtime: ' + error.message + '\nRun with --help for usage.\n'); if (wantsJson) process.stdout.write(JSON.stringify({ schemaVersion: 1, name: NAME, status: 'error', message: error.message }) + '\n'); process.exitCode = 1; return; }
  if (options.help) { process.stdout.write(HELP); return; }
  const began = Date.now();
  try {
    const stack = await readJson(path.join(REPO_ROOT, 'stack.json'));
    if (!stack.version || !Array.isArray(stack.skills)) throw new Error('stack.json does not contain a versioned skill manifest');
    const runtime = deriveRuntime(options);
    const versionResult = spawnCli(runtime.cli, ['--version'], options);
    const dshVersion = versionResult.status === 0 ? clipped(versionResult.stdout).split(/\r?\n/)[0] : null;
    const checks = [runRepositoryVerify(options), runProvider(options, runtime, stack), runPresets(options, runtime)];
    const ok = checks.every((check) => check.status === 'pass');
    const report = { schemaVersion: 1, name: NAME, status: ok ? 'pass' : 'fail', stackVersion: stack.version, host: { platform: process.platform, arch: process.arch, node: process.version }, runtime: { cli: runtime.cli, node: runtime.dshNode, appAsar: runtime.appAsar, dshVersion }, modelCalls: 0, writesToInstalledProfileOrSkills: false, checks, durationMs: Date.now() - began };
    process.stdout.write(options.json ? JSON.stringify(report) + '\n' : formatHuman(report));
    if (!ok) process.exitCode = 2;
  } catch (error) {
    process.stderr.write('check-runtime: ' + error.message + '\n');
    if (options.json) process.stdout.write(JSON.stringify({ schemaVersion: 1, name: NAME, status: 'error', message: error.message, modelCalls: 0 }) + '\n');
    process.exitCode = 2;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) await main(process.argv.slice(2));

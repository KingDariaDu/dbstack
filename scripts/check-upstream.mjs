#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { REPO_ROOT, readJson } from './lib.mjs';

const HELP = [
  'Usage: node scripts/check-upstream.mjs [options]',
  '',
  'Compare the pinned cursor/plugins commit with upstream main. Read-only: never updates lock, snapshot, or skills.',
  '',
  'Options:',
  '  --json                  Print one JSON object; suppress human output.',
  '  --remote-head <sha>     Compare with a supplied full 40-hex commit (offline, no network).',
  '  --remote-url <url>      Git repository URL to query with git ls-remote.',
  '  --timeout-ms <number>   Network query timeout, 1000..120000 (default 20000).',
  '  --help                  Show this help.',
  '',
  'Exit codes: 0 pin matches upstream main; 3 upstream moved (re-audit needed); 2 query error; 1 usage.',
  '',
].join('\n');

function parse(argv) {
  const options = { json: false, remoteHead: null, remoteUrl: null, timeoutMs: 20000, help: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--json') options.json = true;
    else if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg === '--remote-head' || arg === '--remote-url' || arg === '--timeout-ms') {
      if (i + 1 >= argv.length) throw new Error(arg + ' needs a value');
      const value = argv[++i];
      if (arg === '--remote-head') options.remoteHead = value;
      else if (arg === '--remote-url') options.remoteUrl = value;
      else options.timeoutMs = Number(value);
    } else throw new Error('Unknown option: ' + arg);
  }
  if (options.remoteHead !== null && !/^[a-f0-9]{40}$/i.test(options.remoteHead)) throw new Error('--remote-head must be a full 40-hex commit');
  if (!Number.isInteger(options.timeoutMs) || options.timeoutMs < 1000 || options.timeoutMs > 120000) throw new Error('--timeout-ms must be an integer from 1000 to 120000');
  if (options.remoteUrl !== null && !/^(?:https?:\/\/[^\s]+|ssh:\/\/[^\s]+|git@[^\s:]+:[^\s]+)$/.test(options.remoteUrl)) throw new Error('--remote-url must be an https/ssh git URL');
  return options;
}

export function classify(lock, remoteHead) {
  const pinned = lock.commit;
  const observed = remoteHead.toLowerCase();
  const matches = pinned.toLowerCase() === observed;
  return {
    schemaVersion: 1,
    name: 'dbstack-upstream-drift',
    status: matches ? 'current' : 'drifted',
    pinnedCommit: pinned,
    pinnedVersion: lock.pluginVersion,
    observedCommit: observed,
    observedRef: 'refs/heads/main',
    audited: matches,
    requiresReaudit: !matches,
    automaticChanges: false,
    nextStep: matches ? 'No action: the pin matches upstream main at this observation. Repeat later; the lock remains immutable.' : 'Upstream main differs from the pin. Keep the existing lock and skills unchanged; re-audit, adapt and verify in a new release before moving the pin.',
  };
}

function query(remoteUrl, timeoutMs) {
  const result = spawnSync('git', ['ls-remote', '--exit-code', remoteUrl, 'refs/heads/main'], { encoding: 'utf8', timeout: timeoutMs, windowsHide: true });
  if (result.error) throw new Error('cannot query upstream: ' + result.error.message);
  if (result.status !== 0) throw new Error('git ls-remote exited ' + result.status + ': ' + String(result.stderr || result.stdout || '').trim().slice(0, 500));
  const line = String(result.stdout).split(/\r?\n/).find((entry) => /^[a-f0-9]{40}\trefs\/heads\/main$/.test(entry));
  if (!line) throw new Error('upstream ref refs/heads/main was absent from git ls-remote output');
  return line.slice(0, 40);
}

async function main(argv) {
  let options;
  try { options = parse(argv); } catch (error) { console.error('check-upstream: ' + error.message); console.error('Run with --help for usage.'); process.exitCode = 1; return; }
  if (options.help) { process.stdout.write(HELP); return; }
  try {
    const lock = await readJson(path.join(REPO_ROOT, 'upstream', 'UPSTREAM.json'));
    if (!/^[a-f0-9]{40}$/.test(lock.commit || '')) throw new Error('upstream/UPSTREAM.json has no valid pinned commit');
    const remoteHead = options.remoteHead ?? query(options.remoteUrl || lock.repository + '.git', options.timeoutMs);
    const result = { ...classify(lock, remoteHead), upstreamRepository: lock.repository, source: options.remoteHead ? 'supplied-remote-head' : 'git-ls-remote' };
    if (options.json) process.stdout.write(JSON.stringify(result) + '\n');
    else if (result.audited) process.stdout.write('dbstack upstream: current\n  pin ' + result.pinnedCommit + ' (pstack ' + result.pinnedVersion + ')\n  observed refs/heads/main ' + result.observedCommit + '\n  Read-only check; lock and skills were not changed.\n');
    else process.stdout.write('dbstack upstream: drifted\n  pin ' + result.pinnedCommit + ' (pstack ' + result.pinnedVersion + ')\n  observed refs/heads/main ' + result.observedCommit + '\n  ' + result.nextStep + '\n');
    if (!result.audited) process.exitCode = 3;
  } catch (error) {
    process.stderr.write('check-upstream: ' + error.message + '\n');
    if (options?.json) process.stdout.write(JSON.stringify({ schemaVersion: 1, name: 'dbstack-upstream-drift', status: 'error', message: error.message, automaticChanges: false }) + '\n');
    process.exitCode = 2;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) await main(process.argv.slice(2));

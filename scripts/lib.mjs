import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

export const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SKILL_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const OWN_ORIGINS = new Set(['dbstack-authored']);

export function toPosix(value) {
  return value.split(path.sep).join('/');
}

export async function readJson(file) {
  return JSON.parse(await fs.readFile(file, 'utf8'));
}

export async function writeJsonAtomic(file, value) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  const temp = `${file}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(temp, JSON.stringify(value, null, 2) + '\n', 'utf8');
  await fs.rename(temp, file);
}

export async function pathExists(file) {
  try { await fs.lstat(file); return true; } catch (error) { if (error.code === 'ENOENT') return false; throw error; }
}

export async function walkFiles(root, relative = '') {
  const out = [];
  const entries = await fs.readdir(root, { withFileTypes: true });
  for (const entry of entries) {
    const rel = relative ? `${relative}/${entry.name}` : entry.name;
    const full = path.join(root, entry.name);
    if (entry.isSymbolicLink()) throw new Error(`Symlink is not allowed in a skill tree: ${rel}`);
    if (entry.isDirectory()) out.push(...await walkFiles(full, rel));
    else if (entry.isFile()) out.push(rel);
  }
  return out;
}

// Deterministic: sorted POSIX paths; update with path, NUL, bytes, NUL.
export async function treeDigest(root) {
  const files = (await walkFiles(root)).sort();
  const hash = createHash('sha256');
  let bytes = 0;
  for (const rel of files) {
    const data = await fs.readFile(path.join(root, ...rel.split('/')));
    hash.update(rel); hash.update('\0'); hash.update(data); hash.update('\0');
    bytes += data.length;
  }
  return { sha256: hash.digest('hex'), files: files.length, bytes };
}

export function frontmatterName(text) {
  const clean = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  if (!clean.startsWith('---\n')) return null;
  const end = clean.indexOf('\n---', 4);
  if (end < 0) return null;
  const front = clean.slice(4, end);
  const match = front.match(/^name:\s*([^\n]+)$/m);
  if (!match) return null;
  return match[1].trim().replace(/^(['"])(.*)\1$/, '$2');
}

export async function loadManifest(root = REPO_ROOT) {
  const manifest = await readJson(path.join(root, 'stack.json'));
  if (manifest.name !== 'dbstack' || manifest.schemaVersion !== 1) throw new Error('Unsupported stack manifest');
  if (!Array.isArray(manifest.skills)) throw new Error('stack.json: skills must be an array');
  const seen = new Set();
  for (const skill of manifest.skills) {
    if (!SKILL_NAME.test(skill.name)) throw new Error(`Invalid skill name: ${String(skill.name)}`);
    if (seen.has(skill.name)) throw new Error(`Duplicate skill: ${skill.name}`);
    seen.add(skill.name);
    if (skill.path !== `skills/${skill.name}`) throw new Error(`Skill path must be skills/${skill.name}`);
    if (!skill.origin || !skill.license) throw new Error(`Skill ${skill.name} needs origin and license`);
  }
  return manifest;
}

export function defaultDshHome() {
  return process.env.DSH_HOME ? path.resolve(process.env.DSH_HOME) : path.join(os.homedir(), '.dsh');
}

export function statePath(home) { return path.join(home, 'dbstack', 'state.json'); }
export function skillsRoot(home) { return path.join(home, 'skills'); }

export async function readState(home) {
  const file = statePath(home);
  if (!await pathExists(file)) return { schemaVersion: 1, managedBy: 'dbstack', stackVersion: null, skills: {}, backups: [] };
  const state = await readJson(file);
  if (state.managedBy !== 'dbstack' || state.schemaVersion !== 1 || typeof state.skills !== 'object') throw new Error(`Unrecognized dbstack state: ${file}`);
  if (!Array.isArray(state.backups)) state.backups = [];
  return state;
}

export async function digestIfPresent(dir) {
  if (!await pathExists(dir)) return null;
  const stat = await fs.lstat(dir);
  if (!stat.isDirectory()) return { sha256: 'not-a-directory', files: 0, bytes: stat.size };
  return await treeDigest(dir);
}

export function displayOrigin(origin) {
  return origin === 'dbstack-authored' ? 'dbstack' : origin;
}

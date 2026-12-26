#!/usr/bin/env node
// Rebuild the upstream-derived bodies in the v0.2 pstack adaptation layer.
// Hand adapted skills stay authored under skills/; this script never rewrites them.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const UPSTREAM = path.join(ROOT, 'upstream', 'pstack', 'skills');
const MANUAL = new Set(['architect', 'benchmark-checklist', 'blast-radius', 'correct', 'figure-it-out', 'how', 'no-comments', 'no-prose', 'poteto-help', 'poteto-mode', 'reflect', 'show-me-your-work']);
const DESCRIPTION = {
  sharpen: "Use when the user explicitly asks to sharpen, deepen, or rewrite a request before acting on it.",
  typescript: "Use when writing or reviewing TypeScript: boundary discipline, explicit types, and principled patterns.",
  'typescript-best-practices': "Use when writing or reviewing TypeScript: boundary discipline, explicit types, and principled patterns.",
  unslop: "Audit and remove slop from writing, code, tests, or interfaces: make the artefact clearer and more purposeful.",
  'technical-writing': 'Use for clear, rigorous technical writing and documentation.',
  why: 'Use when explaining or establishing why a design, change, or constraint exists.',
  tdd: 'Use for test-driven development and reproducing bugs before fixing them.',
};
const coverage = JSON.parse(await fs.readFile(path.join(ROOT, 'coverage.json'), 'utf8'));
const targets = coverage.items.filter((item) => item.kind === 'skill' && item.plannedRelease === 'v0.2').map((item) => item.id.replace(/^skill:/, ''));
if (targets.length !== 42) throw new Error('Expected 42 v0.2 skill targets, got ' + targets.length);
const names = new Set(targets);
const tokens = new Set(targets.map((n) => n.replace(/^principle-/, '')));
for (const n of targets) tokens.add(n);
function normalize(text) { return text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n'); }
function parse(text) {
  if (!text.startsWith('---\n')) throw new Error('missing frontmatter');
  const end = text.indexOf('\n---', 4); if (end < 0) throw new Error('unterminated frontmatter');
  const head = text.slice(4, end);
  const raw = head.match(/^description:\s*(.*)$/m)?.[1]?.trim();
  if (!raw) throw new Error('missing description');
  let description; try { description = raw.startsWith('\"') ? JSON.parse(raw) : raw.replace(/^'|'$/g, '').replace(/''/g, "'"); } catch { description = raw; }
  return { description, body: text.slice(text.indexOf('\n', end + 1) + 1).trimStart() };
}
function rewrite(text) {
  return text.replace(/\*\*([a-z][a-z0-9-]+)\*\*/g, (whole, token) => {
    if (names.has(token)) return '**pstack-' + token + '**';
    if (token === 'unslop' || token === 'tdd' || token === 'sharpen' || names.has('principle-' + token)) return '**pstack-' + token + '**';
    return whole;
  }).replace(/\(\.\.\/([a-z0-9-]+)\/SKILL\.md\)/g, (whole, target) => names.has(target) ? '(../pstack-' + target + '/SKILL.md)' : whole);
}
const license = normalize(await fs.readFile(path.join(ROOT, 'upstream', 'pstack', 'LICENSE'), 'utf8'));
for (const name of targets) {
  const dir = path.join(ROOT, 'skills', 'pstack-' + name);
  await fs.mkdir(dir, { recursive: true });
  // Keep each adapted skill's MIT notice LF-normalized; the raw upstream snapshot stays byte-exact.
  await fs.writeFile(path.join(dir, 'LICENSE'), license, 'utf8');
  if (MANUAL.has(name)) continue;
  const text = normalize(await fs.readFile(path.join(UPSTREAM, name, 'SKILL.md'), 'utf8'));
  const { description, body } = parse(text);
  const output = ['---', 'name: pstack-' + name, 'description: ' + JSON.stringify(DESCRIPTION[name] || description), 'user-invocable: true', '---', '', rewrite(body)].join('\n').trimEnd() + '\n';
  await fs.mkdir(path.join(dir, 'references'), { recursive: true });
  await fs.writeFile(path.join(dir, 'SKILL.md'), output, 'utf8');
  if (name === 'typescript-best-practices') {
    let patterns = normalize(await fs.readFile(path.join(UPSTREAM, name, 'references', 'patterns.md'), 'utf8'));
    patterns = patterns.replace(/\*\*([a-z][a-z0-9-]+)\*\*/g, (whole, token) => names.has(token) ? '**pstack-' + token + '**' : whole);
    await fs.writeFile(path.join(dir, 'references', 'patterns.md'), patterns, 'utf8');
  } else { await fs.rmdir(path.join(dir, 'references')); }
  console.log('generated pstack-' + name);
}
console.log('Upstream-derived skills rebuilt; ' + MANUAL.size + ' hand-adapted skills left untouched.');
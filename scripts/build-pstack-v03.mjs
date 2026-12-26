#!/usr/bin/env node
// Build the v0.3 pstack adaptation layer. Manual rewrites are authored files under skills/.
// This generator only writes the mechanically localized entry points and their upstream support files.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const UPSTREAM = path.join(ROOT, 'upstream', 'pstack', 'skills');
const DERIVED = new Set(['bro', 'in-your-own-words', 'reframe', 'create-verification-skill', 'create-formal-verification-skill', 'maintain-formal-verification-skill', 'statechart']);
const coverage = JSON.parse(await fs.readFile(path.join(ROOT, 'coverage.json'), 'utf8'));
const targets = coverage.items.filter((item) => item.kind === 'skill' && item.plannedRelease === 'v0.3').map((item) => item.id.replace(/^skill:/, ''));
if (targets.length !== 18) throw new Error('Expected 18 v0.3 skill targets, got ' + targets.length);
const everySkill = new Set(coverage.items.filter((item) => item.kind === 'skill').map((item) => item.id.replace(/^skill:/, '')));

function normalize(text) { return text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n'); }
function parse(text) {
  if (!text.startsWith('---\n')) throw new Error('missing frontmatter');
  const end = text.indexOf('\n---', 4); if (end < 0) throw new Error('unterminated frontmatter');
  const raw = text.slice(4, end).match(/^description:\s*(.*)$/m)?.[1]?.trim();
  if (!raw) throw new Error('missing description');
  return { description: raw, body: text.slice(text.indexOf('\n', end + 1) + 1).trimStart() };
}
function rewrite(text) {
  let out = text.replace(/\*\*([a-z][a-z0-9-]+)\*\*/g, (whole, token) => everySkill.has(token) ? '**pstack-' + token + '**' : whole);
  out = out.replace(/\(\.\.\/([a-z0-9-]+)\/SKILL\.md\)/g, (whole, target) => everySkill.has(target) ? '(../pstack-' + target + '/SKILL.md)' : whole);
  out = out.replace(/`\/([a-z][a-z0-9-]+)`/g, (whole, token) => everySkill.has(token) ? '`pstack-' + token + '`' : whole);
  out = out.replaceAll('.cursor/skills', '.dsh/skills');
  return out;
}
const license = normalize(await fs.readFile(path.join(ROOT, 'upstream', 'pstack', 'LICENSE'), 'utf8'));
for (const name of targets) {
  const src = path.join(UPSTREAM, name);
  const dir = path.join(ROOT, 'skills', 'pstack-' + name);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, 'LICENSE'), license, 'utf8');
  if (!DERIVED.has(name)) { console.log('manual  pstack-' + name); continue; }
  if (name === 'statechart') {
    await fs.cp(path.join(src, 'scripts'), path.join(dir, 'scripts'), { recursive: true, filter: (source) => !path.relative(path.join(src, 'scripts'), source).split(path.sep).includes('test') });
    await fs.cp(path.join(src, 'references'), path.join(dir, 'references'), { recursive: true });
  } else {
    for (const entry of await fs.readdir(src, { withFileTypes: true })) {
      if (entry.name === 'SKILL.md' || entry.name === 'LICENSE') continue;
      await fs.cp(path.join(src, entry.name), path.join(dir, entry.name), { recursive: true });
    }
  }
  const { description, body } = parse(normalize(await fs.readFile(path.join(src, 'SKILL.md'), 'utf8')));
  let desc = rewrite(description).replace(/^\"|\"$/g, '').replace(/\\\"/g, '\"').replace(/\/([a-z][a-z0-9-]+)/g, (whole, token) => everySkill.has(token) ? 'pstack-' + token : whole);
  const output = ['---', 'name: pstack-' + name, 'description: ' + JSON.stringify(desc), 'user-invocable: true', '---', '', rewrite(body)].join('\n').trimEnd() + '\n';
  await fs.writeFile(path.join(dir, 'SKILL.md'), output, 'utf8');
  console.log('derived pstack-' + name);
}
console.log('v0.3 targets rebuilt: ' + DERIVED.size + ' mechanically localized, ' + (targets.length - DERIVED.size) + ' hand-authored files untouched.');

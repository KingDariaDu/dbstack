#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const COLUMNS = ['ts', 'phase', 'decision', 'why', 'evidence', 'result'];
export const HEADER = COLUMNS.join('\t');

export function sanitizeCell(value) {
  let clean = String(value).replace(/[\u0000-\u001f\u007f]+/g, ' ').trim();
  if (/^[=+\-@]/.test(clean)) clean = "'" + clean;
  return clean;
}

export function formatRow(cells, now = new Date()) {
  if (!Array.isArray(cells) || cells.length !== 5) throw new Error('Expected five TSV cells: phase, decision, why, evidence, result');
  return [now.toISOString(), ...cells.map(sanitizeCell)].join('\t');
}

async function main() {
  const [logfile, ...cells] = process.argv.slice(2);
  if (!logfile || cells.length !== 5) {
    process.stderr.write('Usage: node log.mjs <logfile> <phase> <decision> <why> <evidence> <result>\n');
    process.exitCode = 2;
    return;
  }
  const row = formatRow(cells);
  await fs.mkdir(path.dirname(path.resolve(logfile)), { recursive: true });
  let prefix = HEADER + '\n';
  try {
    const existing = await fs.readFile(logfile, 'utf8');
    if (existing.length > 0) {
      if (existing.split(/\r?\n/, 1)[0] !== HEADER) throw new Error('Existing log does not start with the expected TSV header');
      prefix = existing.endsWith('\n') ? '' : '\n';
    }
  } catch (error) { if (error.code !== 'ENOENT') throw error; }
  await fs.appendFile(logfile, prefix + row + '\n', 'utf8');
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  await main().catch((error) => { process.stderr.write(error.message + '\n'); process.exitCode = 1; });
}

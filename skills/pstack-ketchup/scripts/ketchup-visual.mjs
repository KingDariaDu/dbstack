#!/usr/bin/env node
// Deterministic small diagrams from known facts. SVG is the source; an installed
// Chromium browser (normally Edge) is the optional SVG-to-PNG rasterizer.
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { randomUUID } from 'node:crypto';

export const WIDTH = 1280;
export const HEIGHT = 720;
export const FONT_FAMILY = 'Segoe UI, Aptos, Arial, Microsoft YaHei UI, sans-serif';
const MAX_NODES = 6;
const MAX_WORDS = 8;
const COLORS = { paper: '#F7F0E5', ink: '#172334', accent: '#C9402C', text: '#FFF9F1', edge: '#26364B' };

export class VisualError extends Error {
  constructor(message) { super(message); this.name = 'VisualError'; }
}
function fail(message) { throw new VisualError(message); }
function object(value, where) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) fail(where + ' must be an object');
  return value;
}
function keys(value, allowed, where) {
  for (const key of Object.keys(value)) if (!allowed.includes(key)) fail(where + ': unknown field "' + key + '"');
}
function text(value, where, maxChars) {
  if (typeof value !== 'string' || !value.trim()) fail(where + ' must be a non-empty string');
  const normalized = value.trim().replace(/\s+/gu, ' ');
  if ([...normalized].length > maxChars) fail(where + ' exceeds ' + maxChars + ' characters');
  return normalized;
}
export function wordCount(value) {
  if (typeof value !== 'string' || !value.trim()) return 0;
  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    return [...new Intl.Segmenter('und', { granularity: 'word' }).segment(value)].filter((part) => part.isWordLike).length;
  }
  return value.trim().split(/\s+/u).length;
}

export function validateDiagram(input) {
  const spec = object(input, 'diagram');
  keys(spec, ['schemaVersion', 'title', 'orientation', 'nodes', 'edges', 'highlight'], 'diagram');
  if (spec.schemaVersion !== 1) fail('diagram.schemaVersion must be 1');
  const title = spec.title === undefined ? undefined : text(spec.title, 'title', 96);
  if (title && wordCount(title) > 12) fail('title must contain at most 12 words');
  const orientation = spec.orientation === undefined ? 'auto' : spec.orientation;
  if (!['auto', 'horizontal', 'vertical'].includes(orientation)) fail('orientation must be auto, horizontal or vertical');
  if (!Array.isArray(spec.nodes) || spec.nodes.length < 2 || spec.nodes.length > MAX_NODES) fail('nodes must contain 2 to ' + MAX_NODES + ' boxes');
  const nodes = [], ids = new Set();
  for (const [index, raw] of spec.nodes.entries()) {
    const where = 'nodes[' + index + ']';
    const node = object(raw, where); keys(node, ['id', 'label'], where);
    if (typeof node.id !== 'string' || !/^[A-Za-z][A-Za-z0-9_-]{0,31}$/.test(node.id)) fail(where + '.id must be a short identifier');
    if (ids.has(node.id)) fail('duplicate node id: ' + node.id);
    ids.add(node.id);
    const label = text(node.label, where + '.label', 64);
    const words = wordCount(label);
    if (words > MAX_WORDS) fail(where + '.label has ' + words + ' words; maximum is ' + MAX_WORDS);
    nodes.push({ id: node.id, label, words });
  }
  if (!Array.isArray(spec.edges) || spec.edges.length < 1 || spec.edges.length > 15) fail('edges must contain 1 to 15 relationships');
  const edges = [], pairs = new Set(), outgoing = new Map(nodes.map((n) => [n.id, []]));
  for (const [index, raw] of spec.edges.entries()) {
    const where = 'edges[' + index + ']'; const edge = object(raw, where); keys(edge, ['from', 'to'], where);
    if (!ids.has(edge.from) || !ids.has(edge.to)) fail(where + ' references an unknown box');
    if (edge.from === edge.to) fail(where + ' must connect two different boxes');
    const key = edge.from + '\u0000' + edge.to;
    if (pairs.has(key)) fail(where + ' duplicates an existing relationship');
    pairs.add(key); edges.push({ from: edge.from, to: edge.to }); outgoing.get(edge.from).push(edge.to);
  }
  // Connectivity is checked on the undirected graph: every box must matter.
  const seen = new Set([nodes[0].id]), pending = [nodes[0].id];
  while (pending.length) {
    const id = pending.pop();
    for (const edge of edges) if (edge.from === id || edge.to === id) {
      const other = edge.from === id ? edge.to : edge.from;
      if (!seen.has(other)) { seen.add(other); pending.push(other); }
    }
  }
  if (seen.size !== nodes.length) fail('every box must be connected to the diagram; a status list without relationships is not a diagram');
  const highlight = spec.highlight === undefined ? [] : spec.highlight;
  if (!Array.isArray(highlight) || highlight.some((id) => typeof id !== 'string')) fail('highlight must be an array of box ids');
  if (new Set(highlight).size !== highlight.length) fail('highlight contains a duplicate id');
  for (const id of highlight) if (!ids.has(id)) fail('highlight references an unknown box');
  // Longest-path layering also proves that the directed diagram is acyclic.
  const indegree = new Map(nodes.map((n) => [n.id, 0]));
  for (const edge of edges) indegree.set(edge.to, indegree.get(edge.to) + 1);
  const queue = nodes.filter((n) => indegree.get(n.id) === 0).map((n) => n.id);
  const layers = new Map(nodes.map((n) => [n.id, 0])); let visited = 0;
  while (queue.length) {
    const id = queue.shift(); visited++;
    for (const to of outgoing.get(id)) {
      layers.set(to, Math.max(layers.get(to), layers.get(id) + 1));
      indegree.set(to, indegree.get(to) - 1); if (indegree.get(to) === 0) queue.push(to);
    }
  }
  if (visited !== nodes.length) fail('edges must form an acyclic flow; a cycle or comparison needs another visual');
  return { schemaVersion: 1, ...(title ? { title } : {}), orientation, nodes, edges, highlight };
}

function glyphWidth(ch, font) {
  if (/\s/u.test(ch)) return font * 0.30;
  if (/[\u2E80-\u9FFF\uAC00-\uD7AF\uF900-\uFAFF]/u.test(ch)) return font;
  if (/[A-Z0-9]/.test(ch)) return font * 0.64;
  if (/[ilI.,:;'!|]/.test(ch)) return font * 0.30;
  if (/[mwMW]/.test(ch)) return font * 0.82;
  return font * 0.55;
}
export function lineWidth(line, font) { let width = 0; for (const ch of line) width += glyphWidth(ch, font); return width; }
function wrapLabel(label, font, maxWidth) {
  const lines = []; let current = '';
  for (const word of label.split(' ')) {
    const added = current ? current + ' ' + word : word;
    if (lineWidth(added, font) <= maxWidth) { current = added; continue; }
    if (current) { lines.push(current); current = ''; }
    if (lineWidth(word, font) <= maxWidth) { current = word; continue; }
    for (const ch of word) {
      if (current && lineWidth(current + ch, font) > maxWidth) { lines.push(current); current = ''; }
      current += ch;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function layoutDiagram(spec) {
  if (!spec.nodes || !spec.nodes[0].words) spec = validateDiagram(spec);
  const layers = new Map(spec.nodes.map((n) => [n.id, 0]));
  for (let pass = 0; pass < spec.nodes.length; pass++) for (const edge of spec.edges) layers.set(edge.to, Math.max(layers.get(edge.to), layers.get(edge.from) + 1));
  const count = Math.max(...layers.values()) + 1;
  const orientation = spec.orientation === 'auto' ? (count > 3 ? 'vertical' : 'horizontal') : spec.orientation;
  const grouped = Array.from({ length: count }, () => []);
  for (const node of spec.nodes) grouped[layers.get(node.id)].push(node);
  const maxCols = Math.max(...grouped.map((row) => row.length));
  const marginX = 64, mainTop = spec.title ? 146 : 52, mainBottom = HEIGHT - 52, mainHeight = mainBottom - mainTop;
  let hGap, nodeWidth;
  if (orientation === 'horizontal') {
    hGap = count === 2 ? 116 : 88;
    nodeWidth = Math.min(304, Math.floor((WIDTH - 2 * marginX - (count - 1) * hGap) / count));
  } else {
    hGap = maxCols === 1 ? 0 : maxCols === 2 ? 52 : 36;
    nodeWidth = Math.min(maxCols === 1 ? 480 : maxCols === 2 ? 370 : 304, Math.floor((WIDTH - 2 * marginX - (maxCols - 1) * hGap) / maxCols));
  }
  const fonts = [32, 30, 28, 26, 24, 22];
  for (const font of fonts) {
    const lineHeight = Math.round(font * 1.25);
    const verticalDense = orientation === 'vertical' && count >= 5;
    const minimumHeight = orientation === 'horizontal' || count <= 4 ? 84 : 62;
    const paddingY = verticalDense ? 22 : 44;
    const vGap = orientation === 'horizontal' ? 32 : count <= 3 ? 48 : count === 4 ? 34 : 24;
    const info = new Map();
    for (const layer of grouped) {
      let height = minimumHeight;
      for (const node of layer) {
        const lines = wrapLabel(node.label, font, nodeWidth - 44);
        const wanted = Math.max(minimumHeight, lines.length * lineHeight + paddingY);
        height = Math.max(height, wanted); info.set(node.id, { lines, height });
      }
      for (const node of layer) info.get(node.id).height = height;
    }
    let fixed = 0;
    if (orientation === 'horizontal') {
      const total = grouped.map((layer) => layer.reduce((sum, node) => sum + info.get(node.id).height, 0) + (layer.length - 1) * vGap).reduce((a, b) => Math.max(a, b), 0);
      if (total > mainHeight) continue;
      const startX = (WIDTH - (count * nodeWidth + (count - 1) * hGap)) / 2;
      for (let column = 0; column < count; column++) {
        const layer = grouped[column];
        const columnHeight = layer.reduce((sum, node) => sum + info.get(node.id).height, 0) + (layer.length - 1) * vGap;
        let y = mainTop + (mainHeight - columnHeight) / 2;
        for (const node of layer) {
          const n = info.get(node.id); n.x = Math.round(startX + column * (nodeWidth + hGap)); n.y = Math.round(y); n.width = nodeWidth; y += n.height + vGap;
        }
      }
    } else {
      fixed = 0;
      for (const layer of grouped) fixed += Math.max(...layer.map((node) => info.get(node.id).height));
      fixed += (count - 1) * vGap;
      if (fixed > mainHeight) continue;
      let y = mainTop + (mainHeight - fixed) / 2;
      for (const layer of grouped) {
        const rowHeight = Math.max(...layer.map((node) => info.get(node.id).height));
        const rowWidth = layer.length * nodeWidth + (layer.length - 1) * hGap;
        let x = (WIDTH - rowWidth) / 2;
        for (const node of layer) {
          const n = info.get(node.id); n.x = Math.round(x); n.y = Math.round(y + (rowHeight - n.height) / 2); n.width = nodeWidth; x += nodeWidth + hGap;
        }
        y += rowHeight + vGap;
      }
    }
    const placements = spec.nodes.map((node) => ({ ...node, ...info.get(node.id), fontSize: font, emphasis: spec.highlight.includes(node.id) }));
    return { width: WIDTH, height: HEIGHT, orientation, layers: count, nodeWidth, fontSize: font, placements };
  }
  fail('diagram is too dense for a readable small picture; use shorter labels or fewer branches');
}

function escapeXml(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[ch]));
}
function edgePath(a, b, layers, orientation) {
  const forward = layers.get(b.id) - layers.get(a.id) > 1;
  if (orientation === 'horizontal') {
    const sx = a.x + a.width, sy = a.y + a.height / 2, tx = b.x - 4, ty = b.y + b.height / 2, dx = tx - sx;
    if (!forward) return 'M ' + sx + ' ' + sy + ' C ' + (sx + dx * 0.48) + ' ' + sy + ', ' + (tx - dx * 0.48) + ' ' + ty + ', ' + tx + ' ' + ty;
    const bend = sy <= ty ? -34 : 34;
    return 'M ' + sx + ' ' + sy + ' C ' + (sx + dx * 0.32) + ' ' + (sy + bend) + ', ' + (tx - dx * 0.32) + ' ' + (ty + bend) + ', ' + tx + ' ' + ty;
  }
  const sx = a.x + a.width / 2, sy = a.y + a.height, tx = b.x + b.width / 2, ty = b.y - 5, dy = ty - sy;
  if (!forward) return 'M ' + sx + ' ' + sy + ' C ' + sx + ' ' + (sy + dy * 0.48) + ', ' + tx + ' ' + (ty - dy * 0.48) + ', ' + tx + ' ' + ty;
  const bend = 74;
  return 'M ' + sx + ' ' + sy + ' C ' + (sx + bend) + ' ' + (sy + dy * 0.32) + ', ' + (tx + bend) + ' ' + (ty - dy * 0.32) + ', ' + tx + ' ' + ty;
}

export function renderDiagramSvg(input) {
  const spec = validateDiagram(input); const layout = layoutDiagram(spec); const byId = new Map(layout.placements.map((node) => [node.id, node]));
  const layers = new Map(spec.nodes.map((n) => [n.id, 0]));
  for (let pass = 0; pass < spec.nodes.length; pass++) for (const edge of spec.edges) layers.set(edge.to, Math.max(layers.get(edge.to), layers.get(edge.from) + 1));
  const parts = ['<?xml version="1.0" encoding="UTF-8"?>', '<svg xmlns="http://www.w3.org/2000/svg" width="' + WIDTH + '" height="' + HEIGHT + '" viewBox="0 0 ' + WIDTH + ' ' + HEIGHT + '" role="img" aria-label="' + escapeXml(spec.title || 'Relationship diagram') + '">', '<defs>', '<pattern id="ketchup-dots" width="32" height="32" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.4" fill="#172334" opacity="0.075"/></pattern>', '<marker id="ketchup-arrow" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" fill="' + COLORS.edge + '"/></marker>', '<filter id="ketchup-shadow" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="9" stdDeviation="9" flood-color="#172334" flood-opacity="0.16"/></filter>', '</defs>', '<rect width="' + WIDTH + '" height="' + HEIGHT + '" fill="' + COLORS.paper + '"/>', '<rect width="' + WIDTH + '" height="' + HEIGHT + '" fill="url(#ketchup-dots)"/>', '<circle cx="1230" cy="36" r="188" fill="' + COLORS.accent + '" opacity="0.085"/>', '<circle cx="58" cy="692" r="128" fill="' + COLORS.ink + '" opacity="0.045"/>'];
  if (spec.title) parts.push('<rect x="76" y="49" width="52" height="8" rx="4" fill="' + COLORS.accent + '"/>', '<text x="76" y="111" font-family="' + FONT_FAMILY + '" font-size="48" font-weight="700" letter-spacing="-0.8" fill="' + COLORS.ink + '">' + escapeXml(spec.title) + '</text>');
  for (const edge of spec.edges) parts.push('<path d="' + edgePath(byId.get(edge.from), byId.get(edge.to), layers, layout.orientation) + '" fill="none" stroke="' + COLORS.edge + '" stroke-width="4.5" stroke-linecap="round" marker-end="url(#ketchup-arrow)"/>');
  for (const node of layout.placements) {
    const fill = node.emphasis ? COLORS.accent : COLORS.ink, cx = node.x + node.width / 2;
    parts.push('<g><rect x="' + node.x + '" y="' + node.y + '" width="' + node.width + '" height="' + node.height + '" rx="24" fill="' + fill + '" filter="url(#ketchup-shadow)"/>');
    const lineHeight = Math.round(node.fontSize * 1.25), top = node.y + (node.height - node.lines.length * lineHeight) / 2;
    let spans = ''; for (let i = 0; i < node.lines.length; i++) spans += '<tspan x="' + cx + '" ' + (i === 0 ? 'y="' + (top + node.fontSize) + '"' : 'dy="' + lineHeight + '"') + '>' + escapeXml(node.lines[i]) + '</tspan>';
    parts.push('<text font-family="' + FONT_FAMILY + '" font-size="' + node.fontSize + '" font-weight="600" text-anchor="middle" fill="' + COLORS.text + '">' + spans + '</text></g>');
  }
  parts.push('</svg>'); return parts.join('\n') + '\n';
}

export async function findBrowser(explicit) {
  const candidates = explicit ? [explicit] : [process.env.KETCHUP_BROWSER, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].filter(Boolean);
  for (const candidate of candidates) { try { if ((await fs.stat(candidate)).isFile()) return path.resolve(candidate); } catch {} }
  fail(explicit ? 'browser not found: ' + explicit : 'no Chromium browser found; install Edge/Chrome or set KETCHUP_BROWSER to a local executable');
}
async function exists(file) { try { await fs.access(file); return true; } catch { return false; } }

export async function renderPng({ svgPath, pngPath, browser, force = false, width: expectedWidth = WIDTH, height: expectedHeight = HEIGHT }) {
  svgPath = path.resolve(svgPath); pngPath = path.resolve(pngPath);
  if (path.extname(pngPath).toLowerCase() !== '.png') fail('PNG output must end in .png');
  if (!force && await exists(pngPath)) fail('output already exists (pass --force to replace): ' + pngPath);
  const browserPath = await findBrowser(browser);
  await fs.mkdir(path.dirname(pngPath), { recursive: true });
  const profile = await fs.mkdtemp(path.join(os.tmpdir(), 'ketchup-edge-'));
  const partial = pngPath + '.capture-' + process.pid + '-' + randomUUID().slice(0, 8) + '.png';
  try {
    const args = ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--force-device-scale-factor=1', '--force-color-profile=srgb', '--window-size=' + expectedWidth + ',' + expectedHeight, '--user-data-dir=' + profile, '--screenshot=' + partial, pathToFileURL(svgPath).href];
    const result = spawnSync(browserPath, args, { encoding: 'utf8', timeout: 60000, windowsHide: true, maxBuffer: 4 * 1024 * 1024 });
    if (result.error) fail('could not launch browser: ' + result.error.message);
    if (result.status !== 0) fail('browser exited with status ' + result.status + ': ' + String(result.stderr || result.stdout || '').slice(-1000));
    let bytes; try { bytes = await fs.readFile(partial); } catch { fail('browser produced no screenshot: ' + String(result.stderr || result.stdout || '').slice(-1000)); }
    if (bytes.length < 24 || bytes.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') fail('rasterizer did not produce a PNG signature');
    const width = bytes.readUInt32BE(16), height = bytes.readUInt32BE(20);
    if (width !== expectedWidth || height !== expectedHeight) fail('rasterizer size was ' + width + 'x' + height + ', expected ' + expectedWidth + 'x' + expectedHeight);
    if (force) await fs.rm(pngPath, { force: true });
    await fs.rename(partial, pngPath);
    return { path: pngPath, width, height, bytes: bytes.length, browser: browserPath };
  } finally { await fs.rm(profile, { recursive: true, force: true }); await fs.rm(partial, { force: true }); }
}

export async function renderDiagram({ spec, out, svg, browser, force = false }) {
  const input = typeof spec === 'string' ? JSON.parse(spec.replace(/^\uFEFF/, '')) : spec;
  const normalized = validateDiagram(input); const svgText = renderDiagramSvg(input); const layout = layoutDiagram(normalized);
  const pngPath = path.resolve(out); const svgPath = path.resolve(svg || pngPath.replace(/\.png$/i, '') + '.svg');
  if (path.extname(pngPath).toLowerCase() !== '.png') fail('output must end in .png');
  if (!force) for (const file of [pngPath, svgPath]) if (await exists(file)) fail('output already exists (pass --force to replace): ' + file);
  await fs.mkdir(path.dirname(pngPath), { recursive: true }); await fs.mkdir(path.dirname(svgPath), { recursive: true });
  await fs.writeFile(svgPath, svgText); const png = await renderPng({ svgPath, pngPath, browser, force });
  return { png, svg: svgPath, width: WIDTH, height: HEIGHT, orientation: layout.orientation, layers: layout.layers, fontSize: layout.fontSize, boxes: normalized.nodes.map((n) => ({ id: n.id, label: n.label, words: n.words })), edges: normalized.edges, highlight: normalized.highlight, renderedFromFactsOnly: true };
}

function usage() { return ['ketchup-visual — draw a small relationship diagram, SVG -> PNG', '', 'Usage:', '  node ketchup-visual.mjs preflight [--json]', '  node ketchup-visual.mjs validate --spec facts.json [--json]', '  node ketchup-visual.mjs render --spec facts.json --out picture.png [--svg picture.svg] [--browser edge.exe] [--force] [--json]', '', 'Spec (schemaVersion 1): title?, orientation? (auto|horizontal|vertical), 2-6 nodes [{id,label}],', 'edges [{from,to}] forming a connected acyclic flow, optional highlight ids. Every box label is at most', '8 words and 64 characters. No fabricated screenshots, status lists, or disconnected boxes are accepted.', '', 'Environment: KETCHUP_BROWSER overrides browser discovery. --out must not exist unless --force is passed.', 'The PNG is a rasterized diagram, not evidence of a real screen. Missing browser/tools return non-zero.'].join('\n'); }
function parse(args) {
  const result = { _: [] }; for (let i = 0; i < args.length; i++) { const arg = args[i];
    if (arg === '--json') result.json = true; else if (arg === '--force') result.force = true; else if (arg === '--help' || arg === '-h') result.help = true;
    else if (['--spec', '--out', '--svg', '--browser'].includes(arg)) { if (i + 1 >= args.length) fail(arg + ' needs a value'); result[arg.slice(2)] = args[++i]; } else if (arg.startsWith('-')) fail('unknown option: ' + arg); else result._.push(arg);
  } return result;
}
async function main() {
  let opts; try { opts = parse(process.argv.slice(2)); } catch (error) { process.stderr.write('ketchup-visual: ' + error.message + '\n'); process.exitCode = 2; return; }
  if (opts.help) { process.stdout.write(usage() + '\n'); return; }
  const command = opts._[0];
  try {
    if (command === 'preflight' && opts._.length === 1) { const browser = await findBrowser(opts.browser); const value = { rasterizer: 'chromium-svg-screenshot', browser, available: true, width: WIDTH, height: HEIGHT }; process.stdout.write(opts.json ? JSON.stringify(value) + '\n' : 'Ketchup diagram rendering available: ' + browser + '\n'); return; }
    if (command === 'validate' && opts._.length === 1 && opts.spec) {
      const spec = validateDiagram(JSON.parse((await fs.readFile(path.resolve(opts.spec), 'utf8')).replace(/^\uFEFF/, ''))); const layout = layoutDiagram(spec); const value = { valid: true, width: WIDTH, height: HEIGHT, orientation: layout.orientation, layers: layout.layers, fontSize: layout.fontSize, boxes: spec.nodes.map((n) => ({ id: n.id, label: n.label, words: n.words })) }; process.stdout.write(opts.json ? JSON.stringify(value) + '\n' : 'valid diagram: ' + value.boxes.length + ' boxes, ' + layout.orientation + ', ' + layout.layers + ' layers\n'); return;
    }
    if (command === 'render' && opts._.length === 1 && opts.spec && opts.out) { const raw = await fs.readFile(path.resolve(opts.spec), 'utf8'); const value = await renderDiagram({ spec: raw, out: opts.out, svg: opts.svg, browser: opts.browser, force: opts.force }); process.stdout.write(opts.json ? JSON.stringify(value) + '\n' : 'Rendered ' + value.png.width + 'x' + value.png.height + ' PNG: ' + value.png.path + '\nSVG source: ' + value.svg + '\n'); return; }
    fail('missing subcommand or arguments (try --help)');
  } catch (error) { process.stderr.write('ketchup-visual: ' + (error instanceof SyntaxError ? 'invalid JSON spec: ' + error.message : error.message) + '\n'); process.exitCode = error instanceof VisualError ? 1 : 2; }
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();

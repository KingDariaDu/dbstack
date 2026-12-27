import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { WIDTH, HEIGHT, FONT_FAMILY, VisualError, wordCount, validateDiagram, layoutDiagram, renderDiagramSvg, renderDiagram, findBrowser } from '../skills/pstack-ketchup/scripts/ketchup-visual.mjs';
import { WIDTH as VW, PICTURE_HEIGHT, SUBTITLE_HEIGHT, HEIGHT as VH, FPS, VideoError, planVideo, preflightCapabilities } from '../skills/pstack-ketchup-video/scripts/ketchup-video.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const visualScript = path.join(root, 'skills', 'pstack-ketchup', 'scripts', 'ketchup-visual.mjs');
const videoScript = path.join(root, 'skills', 'pstack-ketchup-video', 'scripts', 'ketchup-video.mjs');
const videoExample = path.join(root, 'skills', 'pstack-ketchup-video', 'examples', 'managed-routes-video.json');
const renderOptIn = process.env.KETCHUP_RENDER_TESTS === '1';

function diagram() {
  return {
    schemaVersion: 1, title: 'Advice becomes a managed policy', orientation: 'horizontal',
    nodes: [{ id: 'discover', label: 'Discover available routes' }, { id: 'approve', label: 'User approves policy' }, { id: 'apply', label: 'Write user AGENTS.md' }],
    edges: [{ from: 'discover', to: 'approve' }, { from: 'approve', to: 'apply' }], highlight: ['approve'],
  };
}

test('diagram validation enforces small connected acyclic boxes with explicit facts only', () => {
  const d = validateDiagram(diagram());
  assert.equal(d.nodes.length, 3); assert.equal(d.nodes[0].words, 3); assert.deepEqual(d.highlight, ['approve']);
  assert.equal(wordCount('Discover available routes'), 3); assert.ok(wordCount('可验证小图') >= 1); assert.equal(wordCount(' ... '), 0);
  const bad = (change, pattern) => { const s = diagram(); change(s); assert.throws(() => validateDiagram(s), (error) => error instanceof VisualError && pattern.test(error.message)); };
  bad((s) => { s.schemaVersion = 2; }, /schemaVersion/);
  bad((s) => { s.invented = true; }, /unknown field/);
  bad((s) => { s.nodes = [s.nodes[0]]; }, /2 to 6 boxes/);
  bad((s) => { s.nodes = Array.from({ length: 7 }, (_, i) => ({ id: 'n' + i, label: 'A label' })); }, /2 to 6 boxes/);
  bad((s) => { s.nodes.push({ ...s.nodes[0] }); }, /duplicate node id/);
  bad((s) => { s.nodes[0].label = 'one two three four five six seven eight nine'; }, /maximum is 8/);
  bad((s) => { s.nodes[0].label = ' '; }, /non-empty string/);
  bad((s) => { s.edges = []; }, /1 to 15 relationships/);
  bad((s) => { s.edges.push({ ...s.edges[0] }); }, /duplicates an existing/);
  bad((s) => { s.edges.push({ from: 'apply', to: 'discover' }); }, /acyclic flow/);
  bad((s) => { s.edges.push({ from: 'approve', to: 'approve' }); }, /different boxes/);
  bad((s) => { s.edges = [{ from: 'discover', to: 'approve' }]; }, /every box must be connected/);
  bad((s) => { s.edges[0].to = 'nowhere'; }, /unknown box/);
  bad((s) => { s.highlight = ['nowhere']; }, /unknown box/);
  bad((s) => { s.highlight = ['approve', 'approve']; }, /duplicate id/);
  bad((s) => { s.orientation = 'diagonal'; }, /orientation must/);
  bad((s) => { s.title = Array(13).fill('word').join(' '); }, /title must contain at most 12 words/);
});

test('diagram layout uses the flow, keeps emphasis consistent, and emits deterministic SVG', () => {
  const d = diagram(), layout = layoutDiagram(d);
  assert.equal(layout.orientation, 'horizontal'); assert.equal(layout.layers, 3); assert.equal(layout.placements.length, 3);
  assert.deepEqual(layout.placements.filter((n) => n.emphasis).map((n) => n.id), ['approve']);
  const xs = layout.placements.map((n) => n.x); assert.ok(xs[0] < xs[1] && xs[1] < xs[2]);
  const chain = { schemaVersion: 1, nodes: ['a', 'b', 'c', 'd'].map((id) => ({ id, label: 'Step ' + id })), edges: [{ from: 'a', to: 'b' }, { from: 'b', to: 'c' }, { from: 'c', to: 'd' }] };
  const vertical = layoutDiagram(chain); assert.equal(vertical.orientation, 'vertical'); assert.equal(vertical.layers, 4);
  const first = renderDiagramSvg(d); assert.equal(first, renderDiagramSvg(d));
  assert.match(first, /^<\?xml version="1\.0" encoding="UTF-8"\?>\n<svg /);
  assert.match(first, /width="1280" height="720" viewBox="0 0 1280 720"/);
  assert.match(first, /Advice becomes a managed policy/); assert.match(first, /Discover/); assert.match(first, /AGENTS\.md/);
  assert.match(first, /marker-end="url\(#ketchup-arrow\)"/); assert.match(first, /fill="#C9402C"/); assert.match(first, /role="img"/);
  assert.doesNotMatch(first, /<script|onerror=|href=["']http/i);
  assert.ok(first.includes(FONT_FAMILY)); assert.equal(WIDTH, 1280); assert.equal(HEIGHT, 720);
});

test('diagram CLI validates without writing and reports bad input clearly', async (t) => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'dbstack-ketchup-')); t.after(() => fs.rm(dir, { recursive: true, force: true }));
  const valid = path.join(dir, 'valid.json'), invalid = path.join(dir, 'invalid.json'), malformed = path.join(dir, 'malformed.json');
  await fs.writeFile(valid, JSON.stringify(diagram())); const bad = diagram(); bad.nodes[0].label = 'one two three four five six seven eight nine'; await fs.writeFile(invalid, JSON.stringify(bad)); await fs.writeFile(malformed, '{');
  const ok = spawnSync(process.execPath, [visualScript, 'validate', '--spec', valid, '--json'], { encoding: 'utf8' }); assert.equal(ok.status, 0, ok.stderr);
  const value = JSON.parse(ok.stdout); assert.equal(value.valid, true); assert.equal(value.orientation, 'horizontal'); assert.equal(value.layers, 3); assert.equal(value.boxes.length, 3);
  assert.deepEqual((await fs.readdir(dir)).sort(), ['invalid.json', 'malformed.json', 'valid.json']);
  const no = spawnSync(process.execPath, [visualScript, 'validate', '--spec', invalid], { encoding: 'utf8' }); assert.equal(no.status, 1); assert.match(no.stderr, /maximum is 8/);
  const syntax = spawnSync(process.execPath, [visualScript, 'validate', '--spec', malformed], { encoding: 'utf8' }); assert.equal(syntax.status, 2); assert.match(syntax.stderr, /invalid JSON spec/);
});

test('missing browser discovery fails explicitly, never fabricates a PNG', async () => {
  await assert.rejects(() => findBrowser('Z:/definitely-missing/ketchup-browser.exe'), /browser not found/);
  const probe = await preflightCapabilities({ browser: 'Z:/definitely-missing/ketchup-browser.exe' });
  assert.equal(probe.available, false); assert.ok(probe.missing.some((line) => /browser not found/.test(line)));
});

function slide(subtitle, labels = [], image = 'slide.png') { return { image, subtitle, labels }; }
function videoSpec(slides, extra = {}) { return { schemaVersion: 1, slides, ...extra }; }
function basicSpec() { return videoSpec([slide('A new route is ready.', ['Open gate'], 'a.png'), slide('Open the gate now.', ['Open the old gate'], 'b.png'), slide('It opens again.', ['Open a gate'], 'c.png')]); }

test('video planning counts the new subtitle plus label words absent from the previous slide', () => {
  const plan = planVideo(basicSpec());
  assert.deepEqual(plan.slides.map((s) => [s.subtitleWords, s.labelWords, s.newLabelWords, s.addedWords, s.requiredHoldMs, s.holdFrames]), [[5, 2, 2, 7, 3000, 90], [4, 4, 2, 6, 2000, 60], [3, 3, 1, 4, 2000, 60]]);
  assert.equal(plan.transition, 'fade'); assert.equal(plan.transitionMs, undefined); assert.equal(plan.effectiveTransitionMs, 300); assert.equal(plan.transitionFrames, 9);
  assert.equal(plan.totalFrames, 228); assert.equal(plan.totalDurationMs, 7600); assert.equal(plan.width, 1280); assert.equal(plan.height, 832); assert.equal(plan.fps, 30);
  assert.equal(plan.subtitleHeight, 112); assert.equal(plan.pictureHeight, 720); assert.match(plan.countingRule, /previous slide/); assert.match(plan.countingRule, /screenshots/);
  // Slide 3's 'a' was on slide 1 but absent on slide 2, so it is new relative to the immediately previous slide.
  const s1 = planVideo(videoSpec([slide('A new route is ready.', ['Open gate'])]));
  assert.equal(s1.slides[0].requiredHoldMs, 3000); assert.equal(s1.totalFrames, 90);
  const cut = planVideo(videoSpec(basicSpec().slides, { transition: 'cut' })); assert.equal(cut.transitionFrames, 0); assert.equal(cut.totalFrames, 210); assert.equal(cut.totalDurationMs, 7000);
  const rounded = planVideo(videoSpec(basicSpec().slides, { transition: 'fade', transitionMs: 333 })); assert.equal(rounded.transitionFrames, 10); assert.equal(rounded.effectiveTransitionMs, 1000 / 3); assert.equal(rounded.totalFrames, 90 + 60 + 60 + 20);
  assert.equal(cut.slides[0].subtitleFont, 38);
});

test('screenshot pixels never contribute: labels=[] leaves only subtitle words for timing', () => {
  const plan = planVideo(videoSpec([slide("A screenshot's own labels are not read.", [], 'existing-rich-diagram.png')]));
  assert.equal(plan.slides[0].labelWords, 0); assert.equal(plan.slides[0].newLabelWords, 0); assert.equal(plan.slides[0].addedWords, wordCount("A screenshot's own labels are not read.")); assert.ok(plan.slides[0].addedWords < 11);
  assert.ok(plan.slides[0].requiredHoldMs <= 4000);
});

test('video planning normalizes whitespace, uses a smaller single-line font, and rejects unreadable input', () => {
  const clean = planVideo(videoSpec([slide('  One\t  line.  ', ['  A   label '])])); assert.equal(clean.slides[0].subtitle, 'One line.'); assert.deepEqual(clean.slides[0].labels, ['A label']); assert.equal(clean.slides[0].subtitleWords, 2); assert.equal(clean.slides[0].subtitleFont, 38);
  const longer = planVideo(videoSpec([slide('This deliberately longer subtitle should choose a smaller readable font size.', [])])); assert.ok(longer.slides[0].subtitleFont < 38); assert.ok(longer.slides[0].subtitle.length > 20);
  const bad = (change, pattern) => { const s = basicSpec(); change(s); assert.throws(() => planVideo(s), (error) => error instanceof VideoError && pattern.test(error.message)); };
  bad((s) => { s.schemaVersion = 2; }, /schemaVersion/); bad((s) => { s.extra = true; }, /unknown field/); bad((s) => { s.slides = []; }, /1 to 10/); bad((s) => { s.slides = Array.from({ length: 11 }, () => slide('One point.')); }, /1 to 10/); bad((s) => { s.slides[0].extra = true; }, /unknown field/);
  bad((s) => { s.slides[0].image = ' '; }, /non-empty file path/); bad((s) => { s.slides[0].image = 'x.png\u0000'; }, /non-empty file path/); bad((s) => { s.slides[0].image = 4; }, /non-empty file path/);
  bad((s) => { s.slides[0].subtitle = ' '; }, /non-empty string/); bad((s) => { s.slides[0].subtitle = Array(15).fill('word').join(' '); }, /maximum 14/); bad((s) => { s.slides[0].subtitle = 'x'.repeat(113); }, /exceeds 112/); bad((s) => { s.slides[0].subtitle = 'W'.repeat(112); }, /does not fit/);
  bad((s) => { delete s.slides[0].labels; }, /labels must be an array/); bad((s) => { s.slides[0].labels = 'Open gate'; }, /labels must be an array/); bad((s) => { s.slides[0].labels = [' ']; }, /non-empty strings/); bad((s) => { s.slides[0].labels = ['x'.repeat(161)]; }, /exceeds 160/); bad((s) => { s.slides[0].labels = Array(61).fill('label'); }, /too many items/);
  bad((s) => { s.transition = 'wipe'; }, /fade or cut/); bad((s) => { s.transitionMs = 99; }, /integer from 100 to 1000/); bad((s) => { s.transitionMs = 1001; }, /integer from 100 to 1000/); bad((s) => { s.transitionMs = 150.5; }, /integer from 100 to 1000/); bad((s) => { s.transitionMs = '300'; }, /integer from 100 to 1000/);
  const c = basicSpec(); c.transition = 'cut'; c.transitionMs = 300; assert.throws(() => planVideo(c), /must be 0 or omitted for cut/); c.transitionMs = 0; assert.equal(planVideo(c).totalFrames, 210);
  assert.throws(() => planVideo(null), /must be an object/); assert.throws(() => planVideo([]), /must be an object/);
});

test('video CLI plan is JSON and exits nonzero on an invalid spec', async (t) => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'dbstack-video-plan-')); t.after(() => fs.rm(dir, { recursive: true, force: true }));
  const good = path.join(dir, 'good.json'), bad = path.join(dir, 'bad.json'); await fs.writeFile(good, JSON.stringify(basicSpec())); await fs.writeFile(bad, '{');
  const ok = spawnSync(process.execPath, [videoScript, 'plan', '--spec', good, '--json'], { encoding: 'utf8' }); assert.equal(ok.status, 0, ok.stderr); assert.equal(JSON.parse(ok.stdout).totalFrames, 228);
  const no = spawnSync(process.execPath, [videoScript, 'plan', '--spec', bad], { encoding: 'utf8' }); assert.equal(no.status, 2); assert.match(no.stderr, /invalid JSON spec/);
  const missing = spawnSync(process.execPath, [videoScript, 'plan', '--spec', path.join(dir, 'missing.json')], { encoding: 'utf8' }); assert.notEqual(missing.status, 0); assert.match(missing.stderr, /ENOENT|no such file/i);
});

test('demo label inventories exactly match the authored diagram labels, not guessed OCR', async () => {
  const spec = JSON.parse(await fs.readFile(videoExample, 'utf8'));
  assert.equal(spec.slides.length, 3);
  for (const [i, stem] of ['route-discover', 'route-approve', 'route-apply'].entries()) {
    const d = JSON.parse(await fs.readFile(path.join(root, 'skills', 'pstack-ketchup-video', 'examples', 'diagrams', stem + '.json'), 'utf8'));
    const expected = [d.title, ...d.nodes.map((n) => n.label)].filter(Boolean);
    assert.deepEqual(spec.slides[i].labels, expected); assert.deepEqual(d.highlight, [[ 'discover', 'approve', 'apply'][i]]);
    const png = await fs.readFile(path.join(root, 'skills', 'pstack-ketchup-video', 'assets', stem + '.png'));
    assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a'); assert.equal(png.readUInt32BE(16), 1280); assert.equal(png.readUInt32BE(20), 720);
  }
  const plan = planVideo(spec); assert.deepEqual(plan.slides.map((s) => s.addedWords), [23, 9, 10]); assert.deepEqual(plan.slides.map((s) => s.requiredHoldMs), [8000, 3000, 4000]); assert.equal(plan.totalFrames, 468); assert.equal(plan.totalDurationMs, 15600);
  assert.equal(VW, 1280); assert.equal(VH, 832);
});

test('real Edge rasterizes the known diagram and refuses accidental overwrite', { skip: renderOptIn ? false : 'set KETCHUP_RENDER_TESTS=1 to test installed Edge/Chrome' }, async (t) => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'dbstack-ketchup-render-')); t.after(() => fs.rm(dir, { recursive: true, force: true }));
  const out = path.join(dir, 'diagram.png'), svg = path.join(dir, 'diagram.svg'); const result = await renderDiagram({ spec: diagram(), out, svg });
  assert.equal(result.width, 1280); assert.equal(result.height, 720); assert.equal(result.orientation, 'horizontal'); assert.equal(result.layers, 3); assert.equal(result.fontSize, 32); assert.equal(result.renderedFromFactsOnly, true);
  const bytes = await fs.readFile(out); assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a'); assert.equal(bytes.readUInt32BE(16), 1280); assert.equal(bytes.readUInt32BE(20), 720); assert.ok(bytes.length > 10000);
  assert.equal(await fs.readFile(svg, 'utf8'), renderDiagramSvg(diagram()));
  await assert.rejects(() => renderDiagram({ spec: diagram(), out, svg }), /already exists/);
});

test('real Edge plus FFmpeg produces and independently measures a three-slide captioned MP4', { skip: renderOptIn ? false : 'set KETCHUP_RENDER_TESTS=1 to test installed Chromium/FFmpeg/FFprobe' }, async (t) => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'dbstack-video-render-')); t.after(() => fs.rm(dir, { recursive: true, force: true }));
  const out = path.join(dir, 'managed-routes.mp4'), work = path.join(dir, 'work');
  const run = spawnSync(process.execPath, [videoScript, 'render', '--spec', videoExample, '--out', out, '--work', work, '--json'], { cwd: root, encoding: 'utf8', timeout: 180000, maxBuffer: 64 * 1024 * 1024 });
  assert.equal(run.status, 0, run.stderr); const result = JSON.parse(run.stdout), report = result.verification;
  assert.equal(result.ok, true); assert.equal(result.output, out); assert.ok(result.bytes > 100000);
  assert.equal(report.ok, true); assert.deepEqual(report.failures, []); assert.equal(report.file, 'managed-routes.mp4'); assert.match(report.slides[0].evidenceFrame, /^verification[\/\\]slide-01\.png$/); assert.equal(path.isAbsolute(report.slides[0].evidenceFrame), false); assert.equal(result.evidenceFrames[0], path.join(work, report.slides[0].evidenceFrame)); assert.equal(report.codec, 'h264'); assert.equal(report.pixelFormat, 'yuv420p'); assert.equal(report.width, 1280); assert.equal(report.height, 832); assert.equal(report.fps, 30);
  assert.equal(report.frameCount, 468); assert.equal(report.plannedFrameCount, 468); assert.equal(report.actualDurationMs, 15600); assert.equal(report.plannedDurationMs, 15600); assert.equal(report.fadeFramesNotCounted, 8); assert.ok(report.maxPtsJitterMs < 0.1);
  assert.deepEqual(report.slides.map((s) => s.addedWords), [23, 9, 10]); assert.deepEqual(report.slides.map((s) => s.requiredHoldMs), [8000, 3000, 4000]); assert.deepEqual(report.slides.map((s) => s.measuredHoldMs), [8100, 3166.667, 4066.667]);
  for (const s of report.slides) { assert.equal(s.ok, true); assert.ok(s.measuredHoldMs >= s.requiredHoldMs); assert.ok(s.pureFrames >= s.plannedHoldFrames); assert.equal(s.subtitleCheck.insideDedicatedStrip, true); assert.ok(s.subtitleCheck.glyphPixels >= 200); assert.ok(s.subtitleCheck.contrastGap >= 120); assert.ok(s.measuredHoldMs >= Math.ceil(s.addedWords / 3) * 1000); const frame = await fs.readFile(path.join(work, s.evidenceFrame)); assert.equal(frame.subarray(0, 8).toString('hex'), '89504e470d0a1a0a'); assert.equal(frame.readUInt32BE(16), 1280); assert.equal(frame.readUInt32BE(20), 832); }
  const ffprobe = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_name,codec_type,width,height,pix_fmt:format=nb_streams', '-of', 'json', out], { encoding: 'utf8' }); assert.equal(ffprobe.status, 0, ffprobe.stderr); const probed = JSON.parse(ffprobe.stdout); assert.equal(probed.streams.length, 1); assert.equal(probed.streams[0].codec_type, 'video'); assert.equal(probed.streams[0].codec_name, 'h264'); assert.equal(probed.streams[0].pix_fmt, 'yuv420p'); assert.equal(Number(probed.format.nb_streams), 1);
  const again = spawnSync(process.execPath, [videoScript, 'render', '--spec', videoExample, '--out', out, '--json'], { cwd: root, encoding: 'utf8', timeout: 180000 }); assert.equal(again.status, 1); assert.match(again.stderr, /output already exists/);
});

#!/usr/bin/env node
// Ketchup video: verified silent captioned MP4s from actual artifact images.
// Node orchestrates; Chrome/Edge rasterizes composited slide SVGs; ffmpeg encodes;
// ffprobe plus decoded actual frames supply the timeline/subtitle measurement.
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { renderPng, findBrowser, wordCount, lineWidth, FONT_FAMILY } from '../../pstack-ketchup/scripts/ketchup-visual.mjs';

export const WIDTH = 1280, PICTURE_HEIGHT = 720, SUBTITLE_HEIGHT = 112, HEIGHT = 832, FPS = 30, MAX_SLIDES = 10;
const SUBTITLE_FONTS = [38, 36, 34, 32, 30, 28, 26, 24];
const MAX_SUBTITLE_WORDS = 14, MAX_SUBTITLE_CHARS = 112;
export class VideoError extends Error { constructor(message) { super(message); this.name = 'VideoError'; } }
function fail(message) { throw new VideoError(message); }
function object(value, where) { if (!value || typeof value !== 'object' || Array.isArray(value)) fail(where + ' must be an object'); return value; }
function keys(value, allowed, where) { for (const key of Object.keys(value)) if (!allowed.includes(key)) fail(where + ': unknown field "' + key + '"'); }
function tokens(text) { return [...new Intl.Segmenter('und', { granularity: 'word' }).segment(text)].filter((part) => part.isWordLike).map((part) => part.segment.toLowerCase()); }
export function planVideo(input) {
  const spec = object(input, 'video spec'); keys(spec, ['schemaVersion', 'transition', 'transitionMs', 'slides'], 'video spec');
  if (spec.schemaVersion !== 1) fail('video spec schemaVersion must be 1');
  const transition = spec.transition === undefined ? 'fade' : spec.transition;
  if (!['fade', 'cut'].includes(transition)) fail('transition must be fade or cut');
  let transitionFrames = 0, effectiveTransitionMs = 0;
  if (transition === 'fade') {
    const ms = spec.transitionMs === undefined ? 300 : spec.transitionMs;
    if (!Number.isInteger(ms) || ms < 100 || ms > 1000) fail('transitionMs for fade must be an integer from 100 to 1000');
    transitionFrames = Math.round(ms / 1000 * FPS); if (transitionFrames < 1) fail('fade is too short for the 30 fps timeline');
    effectiveTransitionMs = transitionFrames * 1000 / FPS;
  } else if (spec.transitionMs !== undefined && spec.transitionMs !== 0) fail('transitionMs must be 0 or omitted for cut');
  if (!Array.isArray(spec.slides) || spec.slides.length < 1 || spec.slides.length > MAX_SLIDES) fail('slides must contain 1 to ' + MAX_SLIDES + ' items');
  let totalFrames = 0, previousVisibleWords = new Set();
  const slides = spec.slides.map((raw, index) => {
    const where = 'slides[' + index + ']'; const slide = object(raw, where); keys(slide, ['image', 'subtitle', 'labels'], where);
    if (typeof slide.image !== 'string' || !slide.image.trim() || slide.image.length > 2000 || slide.image.includes('\u0000')) fail(where + '.image must be a non-empty file path');
    if (typeof slide.subtitle !== 'string' || !slide.subtitle.trim()) fail(where + '.subtitle must be a non-empty string');
    const subtitle = slide.subtitle.trim().replace(/\s+/gu, ' '); if ([...subtitle].length > MAX_SUBTITLE_CHARS) fail(where + '.subtitle exceeds ' + MAX_SUBTITLE_CHARS + ' characters');
    const subtitleWords = wordCount(subtitle); if (subtitleWords > MAX_SUBTITLE_WORDS) fail(where + '.subtitle has ' + subtitleWords + ' words; keep one subtitle to about ten (maximum ' + MAX_SUBTITLE_WORDS + ')');
    const subtitleFont = SUBTITLE_FONTS.find((font) => lineWidth(subtitle, font) <= WIDTH - 96);
    if (!subtitleFont) fail(where + '.subtitle does not fit on one readable line at 1280 px; shorten it');
    if (!Array.isArray(slide.labels)) fail(where + '.labels must be an array of every authored label visible on this slide (use [] for a label-free screenshot)');
    if (slide.labels.length > 60) fail(where + '.labels has too many items');
    const labels = slide.labels.map((label) => { if (typeof label !== 'string' || !label.trim()) fail(where + '.labels entries must be non-empty strings'); const clean = label.trim().replace(/\s+/gu, ' '); if ([...clean].length > 160) fail(where + '.labels entry exceeds 160 characters'); return clean; });
    const labelTokens = labels.flatMap(tokens), subtitleTokens = tokens(subtitle);
    const newLabelWords = labelTokens.filter((token) => !previousVisibleWords.has(token)).length;
    const addedWords = subtitleWords + newLabelWords;
    // Safe overestimate if a label repeats a word already present in this subtitle: both occurrences were absent on the previous slide.
    const requiredHoldMs = Math.ceil(addedWords / 3) * 1000, holdFrames = requiredHoldMs / 1000 * FPS;
    previousVisibleWords = new Set([...subtitleTokens, ...labelTokens]); totalFrames += holdFrames;
    return { index: index + 1, image: slide.image.trim(), subtitle, labels, subtitleWords, labelWords: labelTokens.length, newLabelWords, subtitleFont, addedWords, requiredHoldMs, holdFrames, holdMs: holdFrames * 1000 / FPS };
  });
  totalFrames += (slides.length - 1) * transitionFrames;
  return { schemaVersion: 1, width: WIDTH, pictureHeight: PICTURE_HEIGHT, subtitleHeight: SUBTITLE_HEIGHT, height: HEIGHT, fps: FPS, transition, transitionFrames, effectiveTransitionMs, slides, totalFrames, totalDurationMs: totalFrames * 1000 / FPS, countingRule: 'Each slide adds every word occurrence in its subtitle plus every word occurrence in its declared authored labels that was absent from the previous slide (previous subtitle and labels, case-insensitive Unicode word tokens). Words inside supplied screenshots are never counted. Required hold is ceil(addedWords / 3) seconds; fade time is excluded from the planned hold.' };
}

function escapeXml(value) { return String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[ch])); }
function frameSvg(slide, mime, bytes) {
  const baseline = PICTURE_HEIGHT + SUBTITLE_HEIGHT / 2 + slide.subtitleFont * 0.33;
  return ['<?xml version="1.0" encoding="UTF-8"?>', '<svg xmlns="http://www.w3.org/2000/svg" width="' + WIDTH + '" height="' + HEIGHT + '" viewBox="0 0 ' + WIDTH + ' ' + HEIGHT + '">', '<rect width="' + WIDTH + '" height="' + HEIGHT + '" fill="#0E1624"/>', '<image x="0" y="0" width="' + WIDTH + '" height="' + PICTURE_HEIGHT + '" preserveAspectRatio="xMidYMid meet" href="data:' + mime + ';base64,' + bytes.toString('base64') + '"/>', '<rect x="0" y="' + PICTURE_HEIGHT + '" width="' + WIDTH + '" height="' + SUBTITLE_HEIGHT + '" fill="#172334"/>', '<text x="640" y="' + baseline + '" font-family="' + FONT_FAMILY + '" font-size="' + slide.subtitleFont + '" font-weight="600" text-anchor="middle" fill="#FFF9F1">' + escapeXml(slide.subtitle) + '</text>', '</svg>'].join('\n') + '\n';
}
async function loadPicture(image, baseDir) {
  const file = path.resolve(baseDir, image); let stat;
  try { stat = await fs.stat(file); } catch { fail('slide image not found: ' + file); }
  if (!stat.isFile() || stat.size < 8 || stat.size > 30 * 1024 * 1024) fail('slide image must be a regular PNG/JPEG file no larger than 30 MB: ' + file);
  const bytes = await fs.readFile(file); let mime;
  if (bytes.length >= 8 && bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a') mime = 'image/png';
  else if (bytes[0] === 0xFF && bytes[1] === 0xD8 && bytes[2] === 0xFF) mime = 'image/jpeg';
  else fail('slide image must be a real PNG or JPEG artifact: ' + file);
  return { file, bytes, mime };
}

function versionLine(executable) { const r = spawnSync(executable, ['-version'], { encoding: 'utf8', timeout: 10000, windowsHide: true, maxBuffer: 2 * 1024 * 1024 }); if (r.error || r.status !== 0) fail('cannot run ' + executable + ': ' + (r.error ? r.error.message : String(r.stderr || r.stdout).slice(0, 500))); return String(r.stdout).split(/\r?\n/)[0].trim(); }
async function resolveMediaTool(explicit, envName, fallback) {
  const chosen = explicit || process.env[envName]; if (chosen) { try { if ((await fs.stat(chosen)).isFile()) return { executable: path.resolve(chosen), version: versionLine(path.resolve(chosen)) }; } catch (error) { if (error instanceof VideoError) throw error; } fail(envName + ' path is not a local executable: ' + chosen); }
  try { return { executable: fallback, version: versionLine(fallback) }; } catch { fail(fallback + ' unavailable; install it or set ' + envName + ' to its local executable'); }
}
export async function preflightCapabilities({ browser, ffmpeg, ffprobe } = {}) {
  const out = { available: false, width: WIDTH, height: HEIGHT, fps: FPS, subtitleStripPx: SUBTITLE_HEIGHT, picturePx: PICTURE_HEIGHT, modelCalls: 0, missing: [] }; let browserPath;
  try { browserPath = await findBrowser(browser); out.browser = { executable: browserPath, rasterizer: 'headless Chromium SVG screenshot' }; } catch (error) { out.missing.push(error.message); }
  for (const [name, explicit] of [['ffmpeg', ffmpeg], ['ffprobe', ffprobe]]) try { out[name] = await resolveMediaTool(explicit, 'KETCHUP_' + name.toUpperCase(), name); } catch (error) { out.missing.push(error.message); }
  out.available = out.missing.length === 0; return out;
}
function mediaArgs(plan, frames, output) {
  const n = plan.slides.length, T = plan.transition === 'fade' ? plan.transitionFrames : 0, args = ['-hide_banner', '-loglevel', 'error', '-nostdin', '-y'];
  for (const frame of frames) args.push('-loop', '1', '-framerate', String(FPS), '-i', frame);
  const filters = [], labels = [];
  for (let i = 0; i < n; i++) {
    const duration = plan.slides[i].holdFrames + T * (i > 0 ? 1 : 0) + T * (i < n - 1 ? 1 : 0);
    filters.push('[' + i + ':v]trim=end_frame=' + duration + ',setpts=PTS-STARTPTS,fps=' + FPS + ',format=yuv420p,settb=AVTB[v' + i + ']'); labels.push('v' + i);
  }
  let final = labels[0]; if (n > 1 && T > 0) {
    let current = final, cursor = plan.slides[0].holdFrames;
    for (let i = 1; i < n; i++) { const next = i === n - 1 ? 'vout' : 'x' + i; filters.push('[' + current + '][v' + i + ']xfade=transition=fade:duration=' + (T / FPS) + ':offset=' + (cursor / FPS) + '[' + next + ']'); cursor += T + plan.slides[i].holdFrames; current = next; }
    final = 'vout';
  } else if (n > 1) { filters.push('[' + labels.join('][') + ']concat=n=' + n + ':v=1:a=0[vout]'); final = 'vout'; }
  args.push('-filter_complex', filters.join(';'), '-map', '[' + final + ']', '-an', '-r', String(FPS), '-frames:v', String(plan.totalFrames), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', output); return args;
}
function runMedia(executable, args, { buffer = false, timeout = 30000 } = {}) { const r = spawnSync(executable, args, { encoding: buffer ? undefined : 'utf8', timeout, windowsHide: true, maxBuffer: 96 * 1024 * 1024 }); if (r.error) fail('could not run ' + executable + ': ' + r.error.message); if (r.status !== 0) fail(executable + ' exited ' + r.status + ': ' + String(r.stderr || r.stdout || '').slice(-1800)); return buffer ? r.stdout : String(r.stdout); }
function thumbnail(bytes) { const out = Buffer.alloc(160 * 104); for (let i = 0; i < out.length; i++) out[i] = bytes[i]; return out; }
function mae(a, b) { let sum = 0; for (let i = 0; i < a.length; i++) sum += Math.abs(a[i] - b[i]); return sum / a.length; }
const THUMB_W = 160, THUMB_H = 104, PURE_THRESHOLD = 2.2;

export async function renderVideo({ spec, specPath = process.cwd(), out, work, keepWork = false, browser, ffmpeg, ffprobe, force = false }) {
  let input; try { input = typeof spec === 'string' ? JSON.parse(spec.replace(/^\uFEFF/, '')) : spec; } catch (error) { fail('invalid video spec JSON: ' + error.message); }
  const plan = planVideo(input); const output = path.resolve(out);
  if (path.extname(output).toLowerCase() !== '.mp4') fail('video output must end in .mp4');
  try { await fs.access(output); if (!force) fail('output already exists (pass --force to replace): ' + output); } catch (error) { if (error instanceof VideoError) throw error; }
  const browserPath = await findBrowser(browser), ff = await resolveMediaTool(ffmpeg, 'KETCHUP_FFMPEG', 'ffmpeg'), fp = await resolveMediaTool(ffprobe, 'KETCHUP_FFPROBE', 'ffprobe');
  const baseDir = typeof spec === 'string' ? path.dirname(path.resolve(specPath)) : path.resolve(specPath);
  const explicitWork = Boolean(work), workDir = path.resolve(work || await fs.mkdtemp(path.join(os.tmpdir(), 'ketchup-video-work-')));
  const framesDir = path.join(workDir, 'frames'), evidenceDir = path.join(workDir, 'verification'); await fs.mkdir(framesDir, { recursive: true }); await fs.mkdir(evidenceDir, { recursive: true }); await fs.mkdir(path.dirname(output), { recursive: true });
  const frames = []; const pictures = [];
  for (const slide of plan.slides) {
    const picture = await loadPicture(slide.image, baseDir); pictures.push(picture);
    const stem = 'slide-' + String(slide.index).padStart(2, '0'); const svg = path.join(framesDir, stem + '.svg'), png = path.join(framesDir, stem + '.png');
    await fs.writeFile(svg, frameSvg(slide, picture.mime, picture.bytes)); await renderPng({ svgPath: svg, pngPath: png, browser: browserPath, force: true, width: WIDTH, height: HEIGHT }); frames.push(png);
  }
  const partial = output + '.render-' + process.pid + '-' + randomUUID().slice(0, 8) + '.mp4';
  try {
    runMedia(ff.executable, mediaArgs(plan, frames, partial), { timeout: 180000 });
    let stat; try { stat = await fs.stat(partial); } catch { fail('ffmpeg reported success but produced no video'); } if (stat.size < 1000) fail('ffmpeg produced an implausibly small file');
    const report = await verifyRenderedVideo({ videoPath: partial, plan, workDir, ffmpeg: ff.executable, ffprobe: fp.executable, sourceFrames: frames }); report.file = path.basename(output); await fs.writeFile(path.join(evidenceDir, 'report.json'), JSON.stringify(report, null, 2) + '\n');
    if (!report.ok) { const error = new VideoError('rendered video failed verification: ' + report.failures.join('; ')); error.report = report; error.workDir = workDir; throw error; }
    if (force) await fs.rm(output, { force: true }); await fs.rename(partial, output); const cleanup = !explicitWork && !keepWork; if (cleanup) await fs.rm(workDir, { recursive: true, force: true });
    return { ok: true, output, bytes: stat.size, workDir: cleanup ? undefined : workDir, evidenceFrames: cleanup ? undefined : report.slides.map((s) => path.join(workDir, s.evidenceFrame)), plan, verification: report };
  } finally { await fs.rm(partial, { force: true }); }
}

export async function verifyRenderedVideo({ videoPath, plan, workDir, ffmpeg = 'ffmpeg', ffprobe = 'ffprobe', sourceFrames }) {
  const video = path.resolve(videoPath); workDir = path.resolve(workDir); const framesDir = sourceFrames ? null : path.join(workDir, 'frames'); const evidence = path.join(workDir, 'verification'); await fs.mkdir(evidence, { recursive: true });
  const failures = [], ffargs = (a) => runMedia(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-nostdin', '-y', ...a], { buffer: false, timeout: 60000 });
  const probe = JSON.parse(runMedia(ffprobe, ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=codec_name,codec_type,width,height,pix_fmt,r_frame_rate,avg_frame_rate,nb_frames:format=duration,nb_streams', '-of', 'json', video]));
  const stream = probe.streams && probe.streams[0]; if (!stream || probe.streams.length !== 1) { failures.push('expected exactly one video stream'); fail('invalid video stream count: ' + failures.at(-1)); }
  if (stream.codec_name !== 'h264' || stream.pix_fmt !== 'yuv420p') failures.push('expected H.264 yuv420p, got ' + stream.codec_name + '/' + stream.pix_fmt);
  if (stream.width !== WIDTH || stream.height !== HEIGHT) failures.push('unexpected dimensions ' + stream.width + 'x' + stream.height);
  if (Number(probe.format.nb_streams) !== 1) failures.push('silent video must contain only one stream (no audio)');
  const frameProbe = JSON.parse(runMedia(ffprobe, ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'frame=best_effort_timestamp_time', '-of', 'json', video]));
  const pts = (frameProbe.frames || []).map((f) => Number(f.best_effort_timestamp_time)).filter(Number.isFinite); const totalFrames = plan.totalFrames;
  if (pts.length !== totalFrames) failures.push('timeline has ' + pts.length + ' frames, planned ' + totalFrames);
  let maxPtsJitterMs = 0, averageFrameMs = 1000 / FPS;
  if (pts.length > 1) { averageFrameMs = (pts.at(-1) - pts[0]) * 1000 / (pts.length - 1); for (let i = 1; i < pts.length; i++) maxPtsJitterMs = Math.max(maxPtsJitterMs, Math.abs((pts[i] - pts[i - 1]) * 1000 - averageFrameMs)); if (maxPtsJitterMs > 0.1) failures.push('frame timestamps are not evenly spaced'); }
  const actualDurationMs = pts.length > 1 ? (pts.at(-1) - pts[0]) * 1000 + averageFrameMs : 0;
  if (Math.abs(actualDurationMs - plan.totalDurationMs) > 1000 / FPS + 0.1) failures.push('actual duration ' + actualDurationMs + ' ms differs from planned ' + plan.totalDurationMs + ' ms');

  const reference = [];
  for (let i = 0; i < plan.slides.length; i++) {
    const frame = sourceFrames ? sourceFrames[i] : path.join(framesDir, 'slide-' + String(i + 1).padStart(2, '0') + '.png'); let ref;
    try { ref = runMedia(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-nostdin', '-i', frame, '-vf', 'scale=' + THUMB_W + ':' + THUMB_H + ':flags=area,format=gray', '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'gray', 'pipe:1'], { buffer: true, timeout: 30000 }); } catch (error) { failures.push('missing expected composed frame ' + frame + ': ' + error.message); continue; }
    if (ref.length !== THUMB_W * THUMB_H) { failures.push('could not make a thumbnail of ' + frame); continue; } reference.push(thumbnail(ref));
  }
  let decoded = Buffer.alloc(0);
  if (reference.length === plan.slides.length) { decoded = runMedia(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-nostdin', '-i', video, '-vf', 'scale=' + THUMB_W + ':' + THUMB_H + ':flags=area,format=gray', '-f', 'rawvideo', '-pix_fmt', 'gray', 'pipe:1'], { buffer: true, timeout: 120000 }); if (decoded.length !== pts.length * THUMB_W * THUMB_H) failures.push('decoded frame payload size did not match probed timeline'); }
  const frameBytes = THUMB_W * THUMB_H, decodedFrames = Math.floor(decoded.length / frameBytes), pure = [], nearest = [], mistakes = [];
  for (let i = 0; i < decodedFrames; i++) {
    const frame = thumbnail(decoded.subarray(i * frameBytes, (i + 1) * frameBytes)); let winner = -1, minimum = Infinity;
    for (let j = 0; j < reference.length; j++) { const error = mae(frame, reference[j]); if (error < minimum) { minimum = error; winner = j; } }
    nearest.push(winner); pure.push(minimum <= PURE_THRESHOLD ? winner : -1); mistakes.push(Math.round(minimum * 1000) / 1000);
  }
  let lastPure = -1; for (const p of pure) if (p >= 0) { if (p < lastPure) { failures.push('pure slide frames are out of order'); break; } lastPure = p; }
  let allPure = pure.filter((p) => p < 0).length === 0;
  const slidesReport = []; let totalMeasured = 0;
  for (let i = 0; i < plan.slides.length; i++) {
    const source = plan.slides[i], indices = pure.map((v, index) => v === i ? index : -1).filter((x) => x >= 0), first = indices[0], last = indices.at(-1), contiguous = first !== undefined && last - first + 1 === indices.length;
    let duration = 0; for (const index of indices) { const end = index + 1 < pts.length ? pts[index + 1] : pts[index] + averageFrameMs / 1000; duration += (end - pts[index]) * 1000; } duration = Math.round(duration * 1000) / 1000;
    const ok = contiguous && duration + 0.1 >= source.requiredHoldMs; if (!contiguous && indices.length) failures.push('slide ' + (i + 1) + ' pure frames are not contiguous'); if (duration + 0.1 < source.requiredHoldMs) failures.push('slide ' + (i + 1) + ' held ' + duration + ' ms; needs at least ' + source.requiredHoldMs + ' ms for ' + source.addedWords + ' added words');
    // At exact fade endpoints xfade repeats an unblended frame, so a fully visible slide may gain boundary frames. Never allow fewer full frames than its planned hold. A cut has no blended boundary frames and must match exactly.
    if (indices.length < source.holdFrames || (plan.transition === 'cut' && indices.length !== source.holdFrames)) failures.push('slide ' + (i + 1) + ' measured ' + indices.length + ' full frames, expected at least ' + source.holdFrames + (plan.transition === 'cut' ? ' exactly' : ''));
    if (first === undefined) { failures.push('slide ' + (i + 1) + ' was never classified as fully on screen'); slidesReport.push({ index: i + 1, subtitle: source.subtitle, sourceImage: source.image, subtitleWords: source.subtitleWords, labelWords: source.labelWords, newLabelWords: source.newLabelWords, addedWords: source.addedWords, requiredHoldMs: source.requiredHoldMs, plannedHoldMs: source.holdMs, plannedHoldFrames: source.holdFrames, measuredHoldMs: 0, pureFrames: 0, ok: false }); continue; }
    const mid = indices[Math.floor(indices.length / 2)]; const png = path.join(evidence, 'slide-' + String(i + 1).padStart(2, '0') + '.png');
    try { ffargs(['-ss', String(pts[mid]), '-i', video, '-frames:v', '1', '-an', png]); } catch (error) { failures.push('could not extract actual frame for slide ' + (i + 1) + ': ' + error.message); }
    let subtitle = { checked: false }; let subtitleOk = false;
    try {
      const gray = runMedia(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-nostdin', '-ss', String(pts[mid]), '-i', video, '-frames:v', '1', '-vf', 'format=gray', '-f', 'rawvideo', '-pix_fmt', 'gray', 'pipe:1'], { buffer: true, timeout: 30000 });
      if (gray.length !== WIDTH * HEIGHT) throw Error('decoded gray bytes ' + gray.length + ', expected ' + WIDTH * HEIGHT);
      let glyphPixels = 0, xMin = WIDTH, xMax = -1, yMin = HEIGHT, yMax = -1, lowSum = 0, lowCount = 0, peak = 0;
      for (let y = PICTURE_HEIGHT; y < HEIGHT; y++) for (let x = 0; x < WIDTH; x++) { const v = gray[y * WIDTH + x]; if (v > peak) peak = v; if (v > 140) { glyphPixels++; if (x < xMin) xMin = x; if (x > xMax) xMax = x; if (y < yMin) yMin = y; if (y > yMax) yMax = y; } if (v < 90) { lowSum += v; lowCount++; } }
      const backgroundGray = lowCount ? Math.round(lowSum / lowCount) : 0; const hasInk = glyphPixels >= 200 && peak - backgroundGray >= 120; const contained = glyphPixels >= 200 && yMin >= PICTURE_HEIGHT + 6 && yMax < HEIGHT - 6 && xMin >= 24 && xMax < WIDTH - 24;
      subtitle = { checked: true, fontPx: source.subtitleFont, glyphPixels, peakGray: peak, backgroundGray, bbox: glyphPixels ? { xMin, xMax, yMin, yMax } : null, insideDedicatedStrip: contained, contrastGap: peak - backgroundGray }; subtitleOk = hasInk && contained; if (!hasInk) failures.push('slide ' + (i + 1) + ' subtitle glyphs are missing or too faint in the encoded frame'); if (glyphPixels >= 200 && !contained) failures.push('slide ' + (i + 1) + ' subtitle touches the strip edge or leaves its dedicated strip');
    } catch (error) { failures.push('subtitle check failed for slide ' + (i + 1) + ': ' + error.message); }
    const measuredHoldMs = duration; totalMeasured += measuredHoldMs;
    slidesReport.push({ index: i + 1, subtitle: source.subtitle, sourceImage: source.image, addedWords: source.addedWords, subtitleWords: source.subtitleWords, labelWords: source.labelWords, newLabelWords: source.newLabelWords, requiredHoldMs: source.requiredHoldMs, plannedHoldMs: source.holdMs, plannedHoldFrames: source.holdFrames, measuredHoldMs, pureFrames: indices.length, firstPureFrame: first, lastPureFrame: last, visibleFrameRange: [first, last], midFrame: mid, midPtsSeconds: pts[mid], medianFrameError: mistakes[mid], evidenceFrame: 'verification/' + path.basename(png), subtitleCheck: subtitle, ok: ok && subtitleOk });
  }
  if (plan.transition === 'cut' && !allPure) failures.push('cut-only render contains unclassified blended frames');
  const report = { schemaVersion: 1, measurement: 'Decoded grayscale thumbnails of the actual encoded video are compared with each expected composited frame. Pure frames are within MAE ' + PURE_THRESHOLD + '/255; fade frames are not counted as hold. Per-frame durations come from ffprobe timestamps.', file: path.basename(video), bytes: (await fs.stat(video)).size, codec: stream.codec_name, pixelFormat: stream.pix_fmt, width: stream.width, height: stream.height, pixFmt: stream.pix_fmt, fps: FPS, frameCount: pts.length, plannedFrameCount: totalFrames, actualDurationMs: Math.round(actualDurationMs * 1000) / 1000, plannedDurationMs: plan.totalDurationMs, maxPtsJitterMs: Math.round(maxPtsJitterMs * 10000) / 10000, averageFrameMs, fadeFramesNotCounted: pure.filter((p) => p < 0).length, pureThresholdMae: PURE_THRESHOLD, decodedFrames, allFramesMatchAPureSlide: allPure, subtitleStrip: { yFrom: PICTURE_HEIGHT, yToExclusive: HEIGHT, heightPx: SUBTITLE_HEIGHT, design: 'dedicated solid strip below the 1280x720 picture; subtitle is burned in by the compositor and verified on decoded encoded frames' }, slides: slidesReport, failures: [...new Set(failures)], ok: failures.length === 0 };
  return report;
}

export function usage() { return ['ketchup-video — verified silent captioned MP4 from actual PNG/JPEG artifacts', '', 'Usage:', '  node ketchup-video.mjs preflight [--json]', '  node ketchup-video.mjs plan --spec video.json [--json]', '  node ketchup-video.mjs render --spec video.json --out catch-up.mp4 [--work DIR] [--keep-work] [--browser edge.exe] [--ffmpeg ffmpeg.exe] [--ffprobe ffprobe.exe] [--force] [--json]', '  node ketchup-video.mjs verify --video catch-up.mp4 --spec video.json --work DIR [--report report.json] [--json]', '', 'Spec schemaVersion 1: slides [{image: relativePNGorJPEG, subtitle: one sentence, labels: [authored labels]}],', 'optional transition "fade" (default) or "cut", optional transitionMs 100..1000 for fade. 1..10 slides.', 'Each subtitle is one line (max 14 words/112 characters), about ten words. labels is the complete word', 'inventory of every label drawn on that slide; use [] for a label-free screenshot. Screenshot pixels never', 'contribute words. Hold = ceil((all subtitle word occurrences + label word occurrences absent on the', 'previous slide) / 3) seconds. A label word already visible on the previous slide does not add time; a', 'changed or newly revealed word does. Fade frames are excluded from hold. Output is H.264 yuv420p,', '1280x832 (720 picture + 112 subtitle strip), 30 fps, no audio.', '', 'The render command composes frames in a work directory, encodes, then verifies the actual MP4. Bitmap inputs', 'are shown as supplied: never pass a fabricated screen. If any tool is missing or verification fails, no', 'deliverable is reported ready; return the plain-text ketchup calls instead. Environment: KETCHUP_BROWSER,', 'KETCHUP_FFMPEG, KETCHUP_FFPROBE override local executable discovery. Existing outputs need --force.'].join('\n'); }
function parse(args) { const out = { _: [] }; for (let i = 0; i < args.length; i++) { const arg = args[i]; if (arg === '--json') out.json = true; else if (arg === '--force') out.force = true; else if (arg === '--keep-work') out.keepWork = true; else if (arg === '--help' || arg === '-h') out.help = true; else if (['--spec', '--out', '--work', '--browser', '--ffmpeg', '--ffprobe', '--video', '--report'].includes(arg)) { if (i + 1 >= args.length) fail(arg + ' needs a value'); out[arg.slice(2)] = args[++i]; } else if (arg.startsWith('-')) fail('unknown option: ' + arg); else out._.push(arg); } return out; }
async function main() {
  let opts; try { opts = parse(process.argv.slice(2)); } catch (error) { process.stderr.write('ketchup-video: ' + error.message + '\n'); process.exitCode = 2; return; } if (opts.help) { process.stdout.write(usage() + '\n'); return; }
  const command = opts._[0];
  try {
    if (command === 'preflight' && opts._.length === 1) { const value = await preflightCapabilities(opts); process.stdout.write(opts.json ? JSON.stringify(value) + '\n' : (value.available ? 'Ketchup video rendering available: ' + value.browser.executable + ' + ' + value.ffmpeg.executable + ' + ' + value.ffprobe.executable + '\n' : 'Video rendering is unavailable here: ' + value.missing.join('; ') + '\n')); if (!value.available) process.exitCode = 1; return; }
    if (command === 'plan' && opts._.length === 1 && opts.spec) { const raw = JSON.parse((await fs.readFile(path.resolve(opts.spec), 'utf8')).replace(/^\uFEFF/, '')); const value = planVideo(raw); process.stdout.write(opts.json ? JSON.stringify(value) + '\n' : 'Ketchup video plan: ' + value.slides.length + ' slides, ' + (value.totalDurationMs / 1000).toFixed(3) + ' s\n' + value.slides.map((s) => '  ' + s.index + '. ' + s.addedWords + ' new words -> hold ' + s.holdMs / 1000 + ' s | ' + s.subtitle).join('\n') + '\n'); return; }
    if (command === 'render' && opts._.length === 1 && opts.spec && opts.out) { const value = await renderVideo({ spec: await fs.readFile(path.resolve(opts.spec), 'utf8'), specPath: path.resolve(opts.spec), out: opts.out, work: opts.work, keepWork: opts.keepWork, browser: opts.browser, ffmpeg: opts.ffmpeg, ffprobe: opts.ffprobe, force: opts.force }); process.stdout.write(opts.json ? JSON.stringify(value) + '\n' : 'Verified ketchup video: ' + value.output + '\n' + value.verification.slides.map((s) => '  slide ' + s.index + ': ' + s.addedWords + ' added words, held ' + s.measuredHoldMs + ' ms (needs ' + s.requiredHoldMs + ' ms); ' + (s.ok ? 'OK' : 'FAILED')).join('\n') + '\n'); return; }
    if (command === 'verify' && opts._.length === 1 && opts.video && opts.spec && opts.work) { const raw = JSON.parse((await fs.readFile(path.resolve(opts.spec), 'utf8')).replace(/^\uFEFF/, '')); const plan = planVideo(raw); const fp = await resolveMediaTool(opts.ffprobe, 'KETCHUP_FFPROBE', 'ffprobe'), ff = await resolveMediaTool(opts.ffmpeg, 'KETCHUP_FFMPEG', 'ffmpeg'); const report = await verifyRenderedVideo({ videoPath: opts.video, plan, workDir: opts.work, ffmpeg: ff.executable, ffprobe: fp.executable }); if (opts.report) { await fs.mkdir(path.dirname(path.resolve(opts.report)), { recursive: true }); await fs.writeFile(path.resolve(opts.report), JSON.stringify(report, null, 2) + '\n'); } process.stdout.write(opts.json ? JSON.stringify(report) + '\n' : 'Ketchup video verification: ' + (report.ok ? 'PASS' : 'FAIL') + ' (' + report.frameCount + ' frames, ' + report.actualDurationMs + ' ms)\n' + report.slides.map((s) => '  slide ' + s.index + ': ' + s.addedWords + ' added words, measured ' + s.measuredHoldMs + ' ms, needs ' + s.requiredHoldMs + ' ms; subtitle ' + (s.subtitleCheck.insideDedicatedStrip ? 'inside its strip' : 'FAILED')).join('\n') + '\n' + report.failures.map((f) => '  failure: ' + f).join('\n') + '\n'); if (!report.ok) process.exitCode = 1; return; }
    fail('missing subcommand or arguments (try --help)');
  } catch (error) { process.stderr.write('ketchup-video: ' + (error instanceof SyntaxError ? 'invalid JSON spec: ' + error.message : error.message) + '\n'); if (error.workDir) process.stderr.write('Evidence kept in ' + error.workDir + '\n'); process.exitCode = error instanceof VideoError ? 1 : 2; }
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();

---
name: pstack-ketchup-video
description: "Optionally present a ketchup-style chat catch-up as a short subtitled silent video when the host and user environment can genuinely render and verify one. Use for ketchup video or catch me up on video."
user-invocable: true
---

# Ketchup video for DSH

Follow `pstack-ketchup» for the window, read-only gathering, action items, and reply. The window starts at the user's last authored message, not an earlier ketchup. Production writes only temporary artifacts outside the repository; it never changes the project or records the desktop screen.

## Preflight the real toolchain

This skill ships `scripts/ketchup-video.mjs». From the skill directory run:

```powershell
node scripts/ketchup-video.mjs preflight --json
```

A usable chain needs Node.js 20+, a local Chromium browser for SVG screenshots, plus `ffmpeg» and `ffprobe». Discovery uses `KETCHUP_BROWSER», `KETCHUP_FFMPEG», and `KETCHUP_FFPROBE», or standard Windows Edge/Chrome locations and executables on PATH. The binaries are not bundled. Do not install software or packages during a catch-up. If `available» is false or a command fails, say “Video rendering is unavailable here” (or “Video verification failed here” for a failed check) in one line and give the plain `pstack-ketchup» reply and calls instead. Never emit an unverified placeholder.

## Make slides from facts

Use screenshots, diffs, measurements, and other artifacts this work actually produced. Draft the one takeaway sentence and one line per slide, then drop any slide that does not change what the user knows. Use at most ten slides. One picture should build across slides through a consistent highlight; do not cut among unrelated layouts or make bullet, status, or table slides. Keep labels short and plain. State done, running, failed, blocked, and not checked honestly. If a visible change has no capture, say “No screenshot yet” on its slide and name what changed; never draw a fake screen or invent data.

The bundled video tool consumes **one supplied PNG/JPEG bitmap per slide**. Real captured artifacts are first choice. For a small factual flow, first render a deterministic diagram with the sibling `pstack-ketchup» tool; a diagram is not a screenshot. The video script does not author arbitrary slide graphics or animate within a bitmap slide.

Each slide has one subtitle line, about ten words (the tool accepts at most 14 words and 112 characters), that explains the point rather than reading its labels aloud. The compositor burns it into a fixed solid 112-pixel strip below the complete 1280×720 picture, so it covers none of the picture. It chooses a single-line font from 38 down to 24 pixels; input that cannot fit readably is rejected. Hold time is read from the encoded timeline, not guessed from a command.

### Declare authored labels for timing

Every slide object needs:

- `image»: a relative or absolute path to an actual PNG or JPEG bitmap. Relative paths resolve from the spec file.
- `subtitle»: the single point in plain words.
- `labels»: the **complete string inventory of authored text visible in that bitmap** for reading-time accounting, including any title. For a deterministic `pstack-ketchup» diagram this is its title plus every node label exactly as authored. For a captured screenshot or other bitmap with UI text, use `[]»: words inside a screenshot never count.

The script never OCRs a picture and cannot guess which pixels were authored labels. It deliberately trusts this declaration. If you cannot list the authored labels accurately, do not use the renderer for that slide; an undercount would make the hold too short and break this skill. Do not place screenshot-internal words into `labels» to lengthen a hold. A changed label contributes its newly visible words; unchanged labels do not.

A slide adds **every word occurrence in its subtitle** plus **every word occurrence in its labels that was absent from the immediately previous slide**. The previous slide's visible vocabulary is its subtitle plus its labels; matching is case-insensitive Unicode word-like tokenization. Words returning after disappearing on the previous slide count again. A repeated subtitle word still counts because the whole subtitle is added each slide. Required hold is `ceil(addedWords / 3)» seconds; the first slide adds all its words. Words inside screenshots never count. Fade time is excluded. The optional `transition» is `fade» (default, 300 ms, configurable 100–1000 ms integer) or `cut» (optional `transitionMs: 0»).

The full input schema is `{schemaVersion: 1, transition?, transitionMs?, slides: [{image, subtitle, labels}]}». Unknown fields and invalid/unreadable input are rejected. The [three-slide verified example](examples/managed-routes-video.json) uses [three known-fact diagrams](examples/diagrams/route-discover.json), changing the red highlight from discovery to approval to apply while keeping its meaning consistent.

```powershell
# From this skill directory; put temporary output outside the repository.
node scripts/ketchup-video.mjs plan --spec $spec --json
node scripts/ketchup-video.mjs render --spec $spec --out "$tmp/catch-up.mp4" --work "$tmp/work" --json > "$tmp/render.json"
```

Set `$spec» to the actual spec path and `$tmp» to a new temporary directory outside the repository. `plan» writes nothing and reports every slide's subtitle/label word split, added words, required hold, chosen font, total frames, and counting rule. The renderer creates composited frames and encodes a temporary MP4. It replaces an existing final output only with an explicit `--force», and only after the new file passes verification. Keep `--work» under the temporary directory to retain decoded evidence; without it the script uses a temporary directory and clears it after success (use `--keep-work» to retain it). Do not use the checked-in demo directory as output for a live catch-up.

## Verification and reply

`render» decodes the actual encoded MP4 and matches every frame thumbnail against the expected composited slides. A pure frame is within mean absolute error 2.2/255 of one expected slide; faint or blended frames do not count as pure. Holds sum the actual per-frame ffprobe durations of pure frames. At exact fade endpoints an unblended boundary frame may add a little visible time; never fewer full frames than planned. The report records frame count, dimensions, fps, timing jitter, pure ranges, measured hold, added words, required/planned hold, median frame error, and per-slide failures. It also decodes the mid-hold frame and checks that bright subtitle glyphs actually exist inside the dedicated dark strip with safe margins and contrast. The output is silent H.264 yuv420p, 1280×832 (720 picture + 112 subtitle strip), 30 fps; `cut» repeats frames and `fade» cross-fades whole frames between holds.

Metrics are structural evidence, not semantic proof. **Look at the actual decoded frame from every slide**, preferably also at about half size, and check wording, truth, readable type, unclipped text, and that the picture is unobscured. Fix and render again if anything fails. `render» exits nonzero and publishes no verified video if any check fails; return the text calls. The surviving JSON result has the verified `output», `plan», `workDir», absolute `evidenceFrames», and `verification». The saved report at `verification/report.json» uses portable relative evidence paths. `verify --video file.mp4 --spec spec.json --work work --json» rechecks an existing render against its retained source frames.

Then reply with the opening decision line, a playable link to the verified video when one exists, one line naming useful work left, and every action item with enough evidence to decide without watching. If rendering or verification fails, disclose it in one line and give only the text catch-up and calls.

## Verified example in this skill

The following is an actual MP4 rendered from the diagrams above, not a screen recording or mockup. Every displayed hold passes the reading-time rule, and the full decoded-frame report is saved beside it.

[Play/download the verified three-slide MP4](assets/managed-routes-demo.mp4) · [Measured verification report](examples/verification/managed-routes/verification/report.json) · [Final-slide decoded frame](examples/verification/managed-routes/verification/slide-03.png)

| Slide | Added subtitle + label words | Needed | Fully visible hold | Actual encoded format |
| --- | ---: | ---: | ---: | --- |
| 1 — discover routes | 9 + 14 = 23 | 8.000 s | 8.100 s | 243 pure frames, subtitle inside strip |
| 2 — user approves | 9 + 0 = 9 | 3.000 s | 3.167 s | 95 pure frames, subtitle inside strip |
| 3 — apply writes block | 10 + 0 = 10 | 4.000 s | 4.067 s | 122 pure frames, subtitle inside strip |

The file is 15.600 s / 468 frames total: 15.000 s of fully visible holds plus two 0.300 s fades. Eight blended frames are excluded from holds. The measured subtotals include exact full-visible boundary frames. Labels are unchanged across the three diagrams; only the shared red highlight evolves. The sample was checked visually at full size and at 640×416. See [the full measurement](examples/verification/managed-routes/verification/report.json) for its exact limitations and per-slide metrics.

### Known boundaries

Verified on Windows with Node.js 24.15.0, Edge 159 and FFmpeg/FFprobe 9.0.2. Other browsers/platforms can be supplied through the environment overrides but are not claimed tested here. Discovery is structural and the label inventory is declared, not OCR-verified. Motion is only a fade or cut between static bitmap slides, with no audio or recorded desktop UI. During a fade the two complete composited frames cross-fade, so subtitles briefly blend; those frames are motion, not hold, and do not satisfy reading time. These are explicit limits of the native implementation, not a claim of universal video-production equivalence.

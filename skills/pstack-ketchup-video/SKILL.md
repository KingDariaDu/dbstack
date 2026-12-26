---
name: pstack-ketchup-video
description: "Optionally present a ketchup-style chat catch-up as a short subtitled silent video when the host and user environment can genuinely render and verify one. Use for ketchup video or catch me up on video."
user-invocable: true
---

# Ketchup video for DSH (optional rendering)

This is a **partial capability adaptation**. The catch-up content contract is adapted; a video is not promised. Follow `pstack-ketchup` for the window, read-only gathering, action items, and reply. Its window starts at the user's last message, not an earlier ketchup.

## Preflight the capability

Before proposing video, check whether this environment actually has a real way to capture or render frames and encode a silent video, for example an installed ffmpeg plus an available renderer such as a local browser or image renderer. Checking installed tools is allowed; installing a browser, ffmpeg, fonts, or a package requires user permission and is not part of a catch-up. If no verified chain exists, do not fabricate a video or produce an unplayable placeholder: say briefly “Video rendering is unavailable here” and give the plain `pstack-ketchup` reply.

## Slides and evidence

Use screenshots, recordings, diffs, and measurements this work actually produced. Draft one takeaway sentence and one line per slide; cut anything that does not change what the user knows. At most ten slides, fewer when fewer points exist. One picture builds across slides, highlighting the change instead of cutting among unrelated layouts. Keep labels short and plain; no bullet lists, tables, or status cards. State done/running/failed/not checked honestly. If visible change lacks a capture, say “No screenshot yet” on that slide; never draw a screen you did not capture or invent numbers.

Each slide has one subtitle, about ten words, explaining the point rather than reading labels aloud. Keep it in a dedicated strip below the picture, same place every slide, never covering it, readable at chat size. Use short holds based on how many new words the slide adds; at least one second per three added words, not counting words already on screen or inside a screenshot. Motion between slides is not hold time.

## Render and verify only when available

If the user accepts video and the toolchain exists, render outside the repository into a temporary artifact location they authorize. Produce one silent landscape video; each slide stays fully on screen long enough to read, with its subtitle burned into those frames. For the first delivery, external tools and encoding are hypotheses until run. Verify the actual file: inspect frames for every slide at chat size, confirm subtitles are readable and uncovered, and measure holds from the rendered timeline (not from a fade-sensitive still detector). Re-render a slide that fails.

The reply is the opening decision line, the embedded video when it exists, one line for work you can still do, and every action item with enough evidence to decide without opening the video. If rendering or verification fails, say so in one line and still return the calls in text. Never call a script or video “done” based only on a planned command.

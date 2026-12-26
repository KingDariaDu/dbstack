---
name: dsh-client-plugin-bundle-verification
description: >-
  Verifies that a running Windows DSH host has recomposed and is serving a
  modified client plugin bundle after editing a client plugin's client.js or
  other client-side asset, and decides whether a browser refresh is needed.
whenToUse: >-
  After editing a client plugin's client.js (or other client-side asset) under
  the @local junction on Windows DSH, when you need to confirm the running host
  serves the new bytes (not a stale cached bundle) and to determine whether HMR
  pushes them automatically or a browser refresh is required.
version: 1.0.0
---

# Verify the running DSH host serves your modified client plugin bundle

## Background

Client plugin bundles are served by the DSH host over HTTP through a content-revisioned URL. The `rev` value is a short hash of the file the host reads (through the `@local` junction):

```
rev = sha1('plugin-artifact' + mtimeMs + ctimeMs + size).slice(0, 12)
```

`mtimeMs`, `ctimeMs`, `size` are the `statSync()` values of the file. The host recomputes `rev` whenever it recomposes the bundle graph, so editing the file produces a new rev. Versioned code is immutable: a request with a stale rev returns 404 — which is exactly what lets you prove the host has already recomposed.

The working URL is the combo form, not a plain `?rev=` query:

```
http://127.0.0.1:6445/plugins/??<package-name>/client.js&rev=<rev>
```

The `??` and `&rev=` are part of the combo route. Use the DSH host port from the GUI URL (here `6445`).

## Steps

The agent carries the following values across the steps (set them once from the conversation / file system, then reuse): `$profileDir`, `$sourceDir`, `$pkgName` (package.json `name`), `$junctionFolder` (folder under `@local`), `$base` (host URL), `$rev`, `$marker`.

### 1. Locate the plugin paths

Find the source directory, the `@local` junction the host reads, and the package name used in URLs.

```powershell
$profileDir = $env:DSH_PROFILE_DIR          # current DSH profile directory
$sourceDir  = '<PLUGIN_SOURCE_DIR>'         # YOUR source directory
$pkg        = Get-Content "$sourceDir\package.json" -Raw | ConvertFrom-Json
$pkgName    = $pkg.name                     # e.g. dsh-sensenova-quota (URL id)

# List the @local junction folders to find the one for your plugin
Get-ChildItem "$profileDir\node_modules\@local" -Directory |
  ForEach-Object { $_.FullName }
```

> **Note:** the junction folder name (`sensenova-quota`) can differ from the package name (`dsh-sensenova-quota`). The URL uses the **package name** from `package.json`, not the junction folder and not `@local/<folder>`.

Verify the junction resolves to your source (same file, same stat):

```powershell
$junctionFile = "$profileDir\node_modules\@local\$junctionFolder\client.js"
Get-Item $junctionFile | Select-Object FullName, LinkType, Target
```

### 2. Compute the bundle rev with a Node script

Never compute `rev` with PowerShell inline interpolation (see Pitfalls). Write a small Node script and run it on both the junction path (what the host reads) and the source path:

```powershell
cd $sourceDir
@'
import { createHash } from 'node:crypto';
import { statSync } from 'node:fs';
for (const f of process.argv.slice(2)) {
  const st = statSync(f);
  const payload = `plugin-artifact${st.mtimeMs}${st.ctimeMs}${st.size}`;
  const rev = createHash('sha1').update(payload).digest('hex').slice(0, 12);
  console.log(`${f}\n  mtime=${st.mtimeMs} ctime=${st.ctimeMs} size=${st.size}\n  rev=${rev}`);
}
'@ | Set-Content rev.mjs -Encoding UTF8
node rev.mjs "$junctionFile" "$sourceDir\client.js"
```

Both paths must report the **same** rev — that confirms the junction resolves to the edited source. Keep the `rev` (e.g. `95c19755825d`) for the probes. To re-confirm the host-side mechanism from source, see `references/understand-rev-mechanism.md`.

### 3. Probe the combo URL with the computed rev

```powershell
$base = 'http://127.0.0.1:6445'     # DSH host port (the GUI URL)
$rev  = '<computed-rev>'            # from step 2
$url  = "$base/plugins/??$pkgName/client.js&rev=$rev"
$r    = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 10
"status=$($r.StatusCode) bytes=$($r.Content.Length)"
```

- **200** means the host is serving a bundle at that rev. Now check the served body contains a marker from your edit:
  ```powershell
  $marker = '<unique-string-from-your-edit>'   # e.g. SENSENOVA_PROVIDER_IDS
  if ($r.Content.Contains($marker)) {
    "NEW CODE PRESENT in served bundle"
  } else {
    "NEW CODE MISSING — host is serving a different bundle"
  }
  ```
- **404** means the host has not recomposed (or the package name is wrong). Re-check the package name and the junction.

### 4. Probe with a bogus rev to prove the host recomposed

```powershell
$fake = "$base/plugins/??$pkgName/client.js&rev=000000000000"
try {
  $fr = Invoke-WebRequest -Uri $fake -UseBasicParsing -TimeoutSec 5 -ErrorAction Stop
  "fake rev status=$($fr.StatusCode)  (200 = host ignores rev, unexpected)"
} catch {
  "fake rev status=$($_.Exception.Response.StatusCode)  (404 = host recomposed, rev is authoritative)"
}
```

- **404** for a bogus rev + **200** for the computed rev proves the host already recomposed with your file's current mtime/ctime/size.
- **200** for the bogus rev means the host builds on demand and ignores rev — the bundle may still be stale.

### 5. Compare served vs local content

The served bundle is transformed (combo wrapper, source-map trailer removal), so it will not match the local file byte-for-byte (e.g. 38663 vs 39189 bytes). Confirm the marker and the edited logic are present in the served bytes:

```powershell
$marker = '<unique-string-from-your-edit>'
$served = $r.Content
$local  = Get-Content "$sourceDir\client.js" -Raw
"served len=$($served.Length) local len=$($local.Length)"
"marker in served : $($served.Contains($marker))"
"marker in local  : $($local.Contains($marker))"
```

### 6. Decide whether the browser needs a refresh

HMR pushes the new bundle automatically only if the client HMR plugin is installed in the profile. Check for it:

```powershell
$hmr = Get-ChildItem "$profileDir\node_modules" -Directory -ErrorAction SilentlyContinue |
  Where-Object { $_.Name -match 'client-hmr|dsh-client-hmr' } | Select-Object -First 1
if ($hmr) {
  "HMR installed ($($hmr.Name)) — the browser tab should get the new bundle automatically"
} else {
  "HMR NOT installed — ask the user to refresh the browser tab"
}
```

Clean up the helper script:

```powershell
Remove-Item "$sourceDir\rev.mjs" -ErrorAction SilentlyContinue
```

## Pitfalls

### Compute `rev` with Node, not PowerShell inline interpolation
In the source trajectory, an inline command broke because PowerShell parsed `$size'` as a variable name (the `'` after `$size` terminates the variable token). Worse, `LastWriteTimeUtc.Ticks/10000` gives .NET ticks from 1601, not Unix epoch milliseconds, so even a correct interpolation produces the wrong `rev`. Always write a `rev.mjs` script and run it with `node`.

### `grep`/`rg` cannot traverse `app.asar`
The host source lives inside `<DSH install>/resources/app.asar` (an Electron archive). `rg` on a path inside it fails with "IO error ... 系统找不到指定的路径" because the asar is a file, not a directory. Extract the relevant module first with `npx @electron/asar`, then read it (see `references/understand-rev-mechanism.md`).

### `/plugins/events` (SSE) is a long-lived stream
Probing `http://127.0.0.1:6445/plugins/events` with `Invoke-WebRequest` hangs because it is a server-sent-event stream, not a finite response; the tool call moves to a background job that must be killed (`job_kill`). Do not use it to check freshness — probe the combo URL instead.

### Wrong plugin id or URL shape in the probe
`/plugins/<id>/client.js?rev=<rev>` (plain `?`) returns 404 even for the correct id — the combo form `/plugins/??<id>/client.js&rev=<rev>` is required. The id must be the package name from `package.json` (`dsh-sensenova-quota`), not the junction folder (`sensenova-quota`) and not `@local/<folder>`.

### Served bytes differ from local bytes
The combo transform strips source-map trailers and debug directives, so the served bundle is smaller than the local file. Do not assert byte equality; assert that the unique marker and the edited logic are present in the served content.

### Other plugins may contribute the same UI feature
A reference plugin installed in the same profile can inject a similar element (e.g. a second pill), making a visual check ambiguous. Check the installed plugins / live graph for siblings before concluding the UI is correct.

## Verification

The verification succeeds when all of these hold:

1. `node rev.mjs` reports the **same rev** for the junction path and the source path.
2. The combo URL with the computed rev returns **200** and the served body contains the marker from your edit.
3. The combo URL with a bogus rev (`000000000000`) returns **404**.
4. The conclusion tells the user whether HMR will push the bundle or a browser refresh is required.

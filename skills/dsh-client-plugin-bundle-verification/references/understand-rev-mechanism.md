# Understand the host-side rev mechanism from source

The host code lives inside the Electron archive `E:\DSH\resources\app.asar`. It is not a directory, so `grep`/`rg` cannot read it directly. Extract the relevant module with `npx @electron/asar`, then inspect it.

## Extract the dsh-client-modules source

```powershell
$tmp        = "$env:TEMP\dsh_ws"
$extractDir = "$tmp\asar"
New-Item -ItemType Directory -Force -Path $extractDir | Out-Null
Push-Location $extractDir
cmd /c "npx --yes @electron/asar extract-file E:\DSH\resources\app.asar \dsh\node_modules\@deepseek-ai\dsh-client-modules\lib\index.js"
Pop-Location
$cmh = Get-ChildItem $extractDir -Recurse -Filter index.js |
  Where-Object { $_.FullName -match 'dsh-client-modules' } | Select-Object -First 1 -ExpandProperty FullName
"host index: $cmh"
```

If `extract-file` does not preserve the archive-relative path, fall back to `npx --yes @electron/asar extract E:\DSH\resources\app.asar $extractDir` (full extract, slower) and search again.

## What to look for

Search the extracted `index.js` for:

- `PLUGIN_ROUTE` — the `/plugins/...` route prefix.
- `artifactRevision` — the function that computes `rev`; it reads `statSync(file)` and builds
  `sha1('plugin-artifact' + mtimeMs + ctimeMs + size).slice(0, 12)`.
- The immutable-versioning guard — "mismatched revisions are rejected instead of serving newer bytes".

## The webserver side

The module `dsh-host-webserver/lib/index.js` wires the `/plugins` route and serves the bundle from disk. Index injections (the rows plugins contribute to the boot payload) are recomputed fresh per render, so a page load picks up the current graph.

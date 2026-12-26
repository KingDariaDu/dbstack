---
name: dsh-run-code-script-authoring
description: "在 DeepSeek Harness 的 run_code 工具内编写稳健的 Node.js 脚本，规避 PowerShell 命令串解析陷阱、cmd 退出码与日志捕获、模板串转义、CRLF 补丁失配、后台任务跨调用失效、grep/read 的路径与越界错误。当用户在 DSH 中编写或修复 run_code 脚本，或 run_code 报语法、引用、路径错拼、补丁找不到旧串、binary file、IO error、offset 越界、unknown tool、ErrorRecord、$env 不展开等错误时使用。"
whenToUse: "场景触发：在 DSH 中编写/修复 run_code 脚本；run_code 报语法/引用/路径/补丁/二进制读取/越界/IO 错误；需要后台任务与轮询；需要补丁 Python 文件；用 cmd 重定向日志并取退出码。错误串触发：run_code、tools.pwsh、Expected ','、Expected a semicolon、Expected unicode escape、Expected ',', got 'ident'、Expected ',', got 'string literal'、Expected ',' got '<lexing error>'、ReferenceError、pollJob 未定义、SyntaxError、Identifier 'tools' has already been declared、无法将...项识别、路径错拼、补丁找不到旧串、unknown tool、only run_code is callable directly、code run failed (timeout)、ImportError、binary file、IO error、offset ... is out of range、ErrorRecord、名为“$env”的驱动器不存在、binding arguments must be lossless JSON。"
version: 1.2.0
---

# DSH run_code 脚本编写（稳健模式）

`run_code` 的每次调用都是一个**独立的 Node 进程**：注入 `tools`（含 `tools.pwsh`、`tools.web_fetch`、`tools.read`、`tools.grep`、`tools.edit`、`tools.apply_patch`、`tools.write`、`tools.present`、`tools.compress` 等），无模块作用域、无跨调用变量，后台子进程随调用结束被回收。本技能收录在 DSH 内编写 run_code 脚本时反复出现的一批解析/引用/路径/退出码失败及其修法。

## 最小稳健骨架（先看这个）

新写 run_code 时，先套用下面这个骨架，再往里面填逻辑：

```js
// 1) 只用动态导入，不写静态 import/export；不重声明 tools
const fs = await import('node:fs');
const path = await import('node:path');

// 2) 路径：用 String.raw 或正斜杠，避免裸模板串吃反斜杠
const tmpDir = String.raw`<TMP_DIR>`;          // 例：C:/Users/<you>/AppData/Local/Temp/dsh
const projPath = String.raw`<PROJECT_DIR>/pkg/link.py`;

// 3) 复杂/含引号/含反引号的 PowerShell 命令：写 .ps1 再执行（见步骤 3）
//    含中文/长文本的 Python 脚本：数组行 join(String.fromCharCode(10))（见步骤 4）

// 4) 子命令退出码：cmd /c "... > log 2>&1 & echo EXIT=%ERRORLEVEL%"（见步骤 5）
//    读重定向日志：Get-Content -LiteralPath <log> -TotalCount N | Out-String（见步骤 8）

// 5) 后台任务：同一次调用内启动+等待端口+自测+清理，不把 pollJob 留到下一步（见步骤 11）

// 6) 补丁：readFileSync + 锚点定位 + replace + includes 校验 + writeFileSync 闭环（见步骤 13）

// 7) 单次调用闭环 + 打印校验标志
console.log('ok:', true);
```

## Steps

1. **只用动态导入，不写静态 import/export；不重声明 tools。** 每个 run_code 调用是独立进程，`tools` 已注入。重复声明 `tools` 会报 `Identifier 'tools' has already been declared`。

2. **路径用 String.raw 或正斜杠，避免裸模板串吃反斜杠。** 例：`const base = "D:\\work\\project";` 或 `String.raw`D:/work/project``。

3. **含单引号/含中文/长文本/含反引号的 PowerShell 命令：写成 .ps1 文件再执行。** 先 `tools.write` 写 `.ps1`（数组行 join `\n`），再 `tools.pwsh` 用 `powershell -NoProfile -ExecutionPolicy Bypass -File <ps1>` 执行；若 `pwsh` 不存在则回退 `powershell.exe`（用 `Get-Command pwsh` 探测）。直接内联的 here-string `@'...'@` 会报 `Expected ident`，单引号内联命令会报语法错误。

4. **含中文/长文本的 Python 脚本：数组行 join，不写模板串。** 内容里的反引号（Markdown 代码跨度）或 `${}` 会提前终止模板串，报 `Expected ','`、`Expected ',', got 'ident'` 或 `'**' cannot be applied to unary/await expression`。用 `const lines = ["...", "..."].join("\n");` 承载。

5. **记录子命令退出码，`& echo` 必须放在同一次 cmd 调用内部。** 正确写法：`cmd /c "pnpm run typecheck > tc.log 2>&1 & echo EXIT=%ERRORLEVEL%"`。错误写法 `cmd /c 'pnpm run typecheck > tc2.log 2>&1' & echo EXIT=%ERRORLEVEL%` 会把 `& echo` 放到 PowerShell 语句外，导致 `tc2.log` 未生成（tools.read 报 not found），且 `%ERRORLEVEL%` 在外部不展开。

6. **不要用 `cmd /c '...' 2>&1` 捕获输出。** PowerShell 会把 cmd 的报错转成 ErrorRecord：`exitCode=1` 且输出被噪音（`所在位置 行:1 字符:129`、`CategoryInfo`）淹没，即便子命令实际通过。改为写日志文件（见步骤 5）再读。

7. **PowerShell 变量展开：单引号不展开，双引号才展开。** `'$env:TEMP\dump3.txt'` 不展开，报『名为“$env”的驱动器不存在』；改 `"$env:TEMP\dump3.txt"` 或 `$env:TEMP + "\dump3.txt"`。同一行内设置环境变量用分号：`$env:DSH_HOME='...'; & 'E:\DSH\...\dsh.cmd' --help`。

8. **读 cmd 重定向的日志：tools.read 报 binary file，改用 Get-Content。** `tools.read({ file_path })` 对这类日志报 `binary file`；改用 `tools.pwsh` 执行 `Get-Content -LiteralPath '<log>' -TotalCount 60 | Out-String`（或 `-Tail 40`）。

9. **tools.grep(rg) 对符号链接与 app.asar 路径报 IO error。** 直接 grep `node_modules\@deepseek-ai\...` 报 `IO error ... 系统找不到指定的路径 (os error 3)`，grep `E:\DSH\resources\app.asar\...` 同样报错（rg 无法遍历 app.asar）。先用 pwsh `Resolve-Path`/`Get-Item -Force` 解析真实路径，或 grep `node_modules\.pnpm`（`include: "*.json"`）定位真实目录后再 `tools.read`。

10. **tools.read 的 offset 越界直接抛错。** `offset: 200` 对只有 101 行的文件报 `offset 200 is out of range for "..." (101 lines)`。先读 `totalLines` 或先 grep 定位行号，再按 `offset + limit <= totalLines` 读。

11. **后台任务/进程不跨调用。** `pollJob` 不跨 run_code 持久；Start-Process 仅对**原生 exe**（如 java.exe）才跨调用存活，用 `cmd.exe`/`.cmd`/`.bat` 包装或 `Start-Job` 启动的进程随调用结束被回收。把**启动 + 等待端口 + 自测 + 清理**放在同一 pwsh 调用内闭环。

12. **模板串内不要写 `${var}`。** run_code 的模板串会被外层当作 JS 模板解析，写 `${f}` 报 `ReferenceError: f is not defined`。用 `($f + '.bak')` 拼接，或用数组行 join。

13. **补丁用绝对路径 + 闭环。** `tools.apply_patch` 的 `Update File:` 必须给绝对路径（相对路径解析到工作区根而非目标目录，报 `Patch rejected ... not found`）。Python 补丁用 `readFileSync` + 锚点定位（`indexOf`/`includes` 找锚点）+ `replace` + `includes` 校验 + `writeFileSync` 闭环（不用 `fs.promises`），同一调用内打印校验结果并跑导入冒烟测试（`python -c "import ..."`）。

14. **CRLF 文件补丁失配：先探测换行。** `tools.edit`/`apply_patch` 报找不到旧串时，先用 `io.open(newline='')` 探测文件换行（CRLF/LF），按实际换行构造 `old_string`，或统一换行后写回。不要盲目重试 `tools.edit`，先独立脚本检查文件行尾与锚点出现次数。

15. **tools 调用绑定与垫片。** 工具绑定参数对象**不要含 undefined 值**（报 `binding arguments must be lossless JSON`）。直接工具在当前环境不可用时（`read_image`/`write`/`todo_write` 报 `unknown tool; tools you can call directly: run_code`），改用 run_code 内 `tools.read_image`/`tools.write`/`tools.compress`/`tools.present` 等垫片调用。

## Pitfalls

- **`cmd /c '...' 2>&1` 与日志未生成。** 失败证据：把 `& echo EXIT=%ERRORLEVEL%` 放在 PowerShell 语句外导致日志未生成、tools.read 报 not found；用 `cmd /c "... > log 2>&1 & echo EXIT=%ERRORLEVEL%"`（同一次 cmd 调用内）后 TYPECHECK_EXIT=0 / BUILD_EXIT=0。避免把 `& echo` 拆到 cmd 之外，也避免用 `2>&1` 捕获 cmd 输出（变 ErrorRecord）。
- **单引号变量不展开。** `Out-File '$env:TEMP\dump3.txt'` 报『找不到驱动器。名为“$env”的驱动器不存在』；改双引号后成功。
- **tools.read 报 binary file。** 对 cmd 重定向日志直接 read 失败；改 `Get-Content | Out-String` 成功。
- **tools.grep 报 IO error。** 符号链接 node_modules 与 `E:\DSH\resources\app.asar` 都是 rg 的 IO error；用 pwsh 解析真实路径或改 grep `.pnpm` 定位。
- **tools.read offset 越界。** 直接抛 `offset ... is out of range`；先读 totalLines 再限定范围。
- **模板串提前终止。** 内容含反引号或 `${}` 时，模板串被提前终止，报 `Expected ','`/`Expected ',', got 'ident'`；改数组行 join。
- **here-string 报 Expected ident。** `@'...'@` 内联 PowerShell 在 run_code 模板串里报错；改行数组或写 .ps1。
- **后台进程被回收。** 用 cmd/.bat 包装或 Start-Job 启动的进程跨调用即死；Start-Process 对原生 exe 才存活，且仍需同一调用内完成启动+测试+清理。
- **apply_patch 相对路径解析错。** `Update File: SETUP.md` 解析到工作区根而非目标目录；改绝对路径。
- **PowerShell WebSession 绑定失败。** 传裸标识符 `-WebSession s` 报 String→WebRequestSession 绑定失败；用 `New-Object Microsoft.PowerShell.Commands.WebRequestSession` 再传 `$session`。
- **PS 5.1 缺参数。** `-SkipHttpErrorCheck` 只在更高版本可用，报『找不到与参数名称...匹配的参数』；改用 Node `fetch(url, { redirect: 'manual' })` 取 `set-cookie`。

## Verification

1. **日志 + 退出码。** 执行后确认日志文件存在，且输出含 `EXIT=0`（或目标退出码），无 ErrorRecord 噪音（无 `所在位置 行:1`、`CategoryInfo`）。
2. **grep 无 IO error。** 确认返回 `matches` 非空且无 `IO error`；对符号链接/asar 路径先解析真实路径。
3. **read 成功。** 确认读取行数与目标一致，无 `binary file`、无 `out of range`。
4. **补丁闭环。** 确认输出含校验标志（`includes` 校验为真）、写回字节数，且补丁后模块 `python -c "import ..."` 冒烟通过。
5. **无解析错误。** 整个过程无 `Expected`、`ReferenceError`、`SyntaxError`、`Identifier 'tools' has already been declared`、`unknown tool`。

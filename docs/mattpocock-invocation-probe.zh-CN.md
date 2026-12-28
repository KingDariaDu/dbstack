# Matt Pocock skills：rc1 调用面探针（M4-a）

本记录只对应冻结快照 `a4351dd7ce7ab86cc94a183efb05abaccbae2470`。探针没有修改真实 profile 或已安装技能，没有执行任何上游技能正文，也没有调用语言模型或外部服务。

## 可复查产物

- [`audit/mattpocock-invocation-probe.json`](../audit/mattpocock-invocation-probe.json)：本机观测结果、版本、范围、逐项描述长度/正文摘要及负例。
- [`scripts/probe-matt-invocation.mjs`](../scripts/probe-matt-invocation.mjs)：由同安装的 Electron 以 Node 模式运行，直接导入安装包内的 `FileSystemSkillProvider`。仅把快照复制到 `os.tmpdir()` 下的唯一临时目录，在 `finally` 中清理。
- [`tests/mattpocock-invocation.test.mjs`](../tests/mattpocock-invocation.test.mjs)：默认核对账本与报告的 39 项一致性；设置 `DBSTACK_DSH_CLI` 时再跑真实打包 provider。

实际运行于 2026-12-28T03:50:53.358Z，DSH `0.4.0-rc.1`，Electron 内置 Node `v24.22.3`，Windows。打包运行时文件为 `E:/DSH/DeepSeek Harness.exe`，`app.asar` 为 `E:/DSH/resources/app.asar`。

复跑（Windows）：

```powershell
$env:DBSTACK_DSH_CLI='E:\DSH\resources\runtime\cli\bin\dsh.cmd'
node --test tests/mattpocock-invocation.test.mjs
```

结果：2 tests，2 pass，0 fail，0 skipped。两项都是无模型加载检查。

## 实测结果

源目录固定为 39 项，按名称逐个复制；打包 provider 返回 41 个候选、读入 41 项（39 个上游技能 + 2 个合法对照）。39 项均加载到正文和描述，没有加载失败。

| 范围 | 条目 | modelInvocable | userInvocable |
| --- | ---: | ---: | ---: |
| 冻结快照全部 | 39 | 15 | 39 |
| promoted | 27 | 11 | 27 |
| 其中 user-only | 24 | 0 | 24 |
| 其中非 user-only | 15 | 15 | 15 |

`disable-model-invocation: true` 在 rc1 中实际得到 `{modelInvocable:false,userInvocable:true}`，且与审计矩阵的 39 项标注逐项一致。它不把技能变成“用户不可用”；对本批 15 个未声明的技能两者均为 true。这里证明的是打包 provider 的策略值，不是一次模型运行中的实际选择率或触发质量。

正文均能加载；记录的是 provider 对正文作首尾空白处理后内容的 SHA-256、字符数及描述字符数。报告不复制长正文，避免把技能文字当控制指令。`argument-hint` 等上游附加字段没有造成加载失败。

## 会失败的对照

在临时根目录增加 5 个对照目录：

| 对照 | 输入 | 实际结果 |
| --- | --- | --- |
| model-only | `disable-model-invocation:false`、`user-invocable:false` | 加载为 `{modelInvocable:true,userInvocable:false}` |
| user-only | `disable-model-invocation:true`、`user-invocable:true` | 加载为 `{modelInvocable:false,userInvocable:true}` |
| 旧键名 | `disableModelInvocation:true` | 整个技能被忽略；警告 `unsupported; use "disable-model-invocation"` |
| 非布尔值 | `disable-model-invocation:sometimes` | 整个技能被忽略；警告 `must be a boolean` |
| 缺描述 | 无 `description` | 整个技能被忽略；警告 `requires name and description` |

因此后续适配必须保留上游规范键名与布尔类型；不能把旧键或拼写错误当作“仅模型可见性失效”。warning 内的临时路径已归一为 `<fixture>`；探针不回传正文或密钥。

## 工具假设与适配边界

这一层只能证明发现、解析、描述/正文加载与策略标记。它不授予任何工具、不执行正文中的命令，也不能证明技能会遵守工具限制。工具面继续以 [`audit/mattpocock-skills.json`](../audit/mattpocock-skills.json) 的逐项静态审计为证据，并分阶段处理：

- `wait-what` 仅要求重述并可选参考 `GLOSSARY.md`；没有脚本或技能调用，适合首个纯文本试点。原词 `GLOSSARY-MAP.md` 是可选工作区文件约定，不等于 DSH 内置能力。
- `grill-me` 正文用 Claude 名称 `Skill tool` 调用 `grilling`；DSH 需要映射到实际 `skill` 工具入口并回归本地 `grilling` 的可见性。没有运行模型，不能声称它已触发。
- `handoff` 写操作系统临时目录并要求脱敏；DSH 可用文件/命令工具不等于自动保障脱敏，不能在未验证前承诺安全输出。
- `to-questionnaire` 需要向用户提澄清问题并写工作区 Markdown；DSH 有交互询问与文件工具，但“可直接提问和写文件”只是工具面候选，尚未做行为验收。
- 其他 promoted 项的 subagent、HTML、shell、tracker 与外发动作留给 M5/M6；不在这次 frontmatter 探针后直接接纳。

下一步只落一个最小试点（`wait-what`），另做来源、目录/引用、manifest、发现/边界测试与覆盖记录。真实模型遵循率、触发选择、跨技能冲突仍不作已验证结论。

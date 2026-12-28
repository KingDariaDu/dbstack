# v1.11.0 验收：M6 tracker/local 流程组五项 DSH 指令适配与打包 provider 回归

日期：2026-12-28（Asia/Hong_Kong）。栈版本 **1.11.0**；可选 `dsh-dbstack` bundle 仍 **0.5.0**，技能清单由 88 增至 **93**。本轮没有调用真实模型、执行上游安装器或脚本、进行 tracker/issue/comment/label/commit/push/PR 写入，也没有改真实 DSH profile。上一版见 [v1.10.0 验收存档](verification-v1.10.0.zh-CN.md)。

## 交付与证据

- **M6 逐项结论。** [M6 tracker/local 流程审查](mattpocock-tracker-flows-review.zh-CN.md) 与 [`audit/mattpocock-tracker-flows-review.json`](../audit/mattpocock-tracker-flows-review.json) 复核冻结来源中的八项（原计划 M6 集合）。五项新适配：`to-spec`、`to-tickets`、`triage`、`implement`、`ask-matt`；`setup-matt-pocock-skills` 保留 v1.10 前已有基线（旧副本不静默覆盖）；`pr` 仍因 show-me 来源许可待核不打包；`implement-spec`、`wayfinder` 维持 reference-only。补查后承认的候选仍为五个（`pr`、`grill-me`、`handoff`、`teach`、`to-questionnaire`），尚未宣称最终完成整个 Matt 目标。
- **本地/确认优先的 guardrails。** `to-spec` 在展示确切内容并获授权前只保留草稿，获批本地持久化默认 `.scratch/<feature-slug>/spec.md`。`to-tickets` 保留纵向 tracer 原则、阻断边与两种模板，默认获批后逐个写 `.scratch/<feature-slug>/issues/<NN>-<slug>.md` 的文字阻断边，不能声称有 tracker 原生链接。`triage` 默认只给类别/状态建议和 brief/comment 草稿；观察或加载技能不等于授权修改；仅真实可用的读取工具可读取外部 issue/diff。`implement` 用 DSH `skill` 工具加载 `tdd`、`code-review`，提交只在用户明确要求时有授权，禁止擅推/建 PR。`ask-matt` 重写为只指路已交付或明确不可用的路径，不再假设 `/clear`、`/compact`、`/handoff` 等宿主命令。
- **来源、许可与支持文件。** 五项均保留冻结 MIT 根许可证（字节等于上游 `LICENSE`）、来源路径与上游 Codex 接口元数据。`triage` 的 `AGENT-BRIEF.md`、`OUT-OF-SCOPE.md` 原样保留；`ask-matt` 的旧 `PHASE-BOUNDARIES.md` 依赖未受支持的 slash 命令和启发式上下文阈值，因此未复制、未链接，只在报告中保留省略理由。每项的主文件哈希、改点、保留内容和未验证边界在 M6 JSON 中逐项可重算。
- **独立 Matt 账本。** [`audit/mattpocock-coverage.json`](../audit/mattpocock-coverage.json)：**10 adapted-verified**（上一里程碑五项 + M6 五项）、5 accepted-not-yet-adapted、8 existing-baseline-retained、15 reference-only、1 rejected；modelCalls 0。旧项证据保持原版本；新项指向 M6 测试与 v1.11.0。pstack 的 [`coverage.json`](../coverage.json) 仍为 73 项 = 61 verified + 2 partial + 5 reference-only + 5 excluded，不混入 Matt 计数；pstack 的 reconciliation release 仅同步到 v1.11.0，不新增假 verified。
- **真实打包调用策略。** 通过安装的 DSH 0.4.0-rc.1 打包 `FileSystemSkillProvider`（Electron Node v24.22.3）实测仓库 **93 candidates / 93 loaded / 84 modelInvocable / 93 userInvocable**；hidden 共9项：`ask-matt`、`grill-with-docs`、`implement`、`retro`、`setup-matt-pocock-skills`、`to-spec`、`to-tickets`、`triage`、`wait-what`。只在系统临时目录复制五项得到 5 loaded / 0 modelInvocable / 5 userInvocable；临时移除 `implement` 的 `disable-model-invocation` 后为 1 modelInvocable、hidden 只剩其他四项，证明 guard 回归检查能失败。仓库副本仍保持原 guard；未调用模型。

## 实测结果

| 命令 | 结果 |
| --- | --- |
| `node scripts/verify.mjs` | 退出0：`dbstack verify OK: 1.11.0; 93 skills; upstream 0.15.51 locked at 3f7f415a493a (643 files); coverage 73 items, 61 verified adaptations, 2 partial; inventory 24 local assets with 3 exclusions.` |
| `DBSTACK_DSH_CLI=E:/DSH/resources/runtime/cli/bin/dsh.cmd node --test tests/mattpocock-tracker-flows.test.mjs tests/mattpocock-tool-coupled.test.mjs tests/mattpocock-wait-what.test.mjs` | 9 tests，9 pass，0 fail，0 skipped；M6 三项、M5 三项、wait-what 两项及 M4/M5 账本回归。 |
| `DBSTACK_DSH_CLI=... node --test tests/mattpocock-*.test.mjs` | 19 tests，19 pass，0 fail，0 skipped；包含M1–M6总账、哈希与所有 Matt provider/guard 用例。 |
| `node --test tests/*.test.mjs`（不设 opt-in 环境） | 81 tests，70 pass，0 fail，11 skipped，约17s。默认仍自动运行已安装启动器可用的无模型 runtime 自检；其余需特殊环境的用例保持 opt-in。 |
| `DBSTACK_DSH_CLI=... node scripts/check-runtime.mjs --json` | status pass；stackVersion 1.11.0；runtime DSH 0.4.0-rc.1 / host Node v24.22.3；repository exit0；skills-provider 93/93、modelInvocable 84、userInvocable 93、pstackTotal 62 / pstackModelInvocable 62、hidden 9；preset-activation 1 passed；modelCalls 0，writesToInstalledProfileOrSkills false。 |

## 验证边界

`adapted-verified` 只表示：在冻结 MIT 来源上进行明确的 DSH 适配，保留可核对的修改与支持文件，并验证包结构、文本边界、user-only 调用策略，以及该静态合同测试可以失败。它不是模型遵循率、分类准确率、natural-language trigger 准确性、自动写 tracker 或本地 spec/tickets 实际被模型正确产出的结论。没有实际生成 LLM spec/tickets、执行 tdd/code-review 子流程、提交/推送、发 issue/PR/comment/label，或测试任何真实 tracker SDK；未默认安装到 profile。目标在 M7 逐项复核与独立公网复验后再决定；本版不宣称整个 Matt 目标已全部完成。

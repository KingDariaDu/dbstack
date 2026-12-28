# v1.12.0 最终逐项复核：四项低风险 DSH 适配与许可门控的参考项

日期：2026-12-28（Asia/Hong_Kong）。复核的是已冻结的 Matt Pocock skills 提交 `a4351dd7ce7ab86cc94a183efb05abaccbae2470`（包版本 1.3.2，MIT）。最终账本仍是 **39 项**，不把上游 main 或新发布当成这次审计的对象。机器可读来源是 [`audit/mattpocock-final-review.json`](../audit/mattpocock-final-review.json)，历史决策保存在 M2 矩阵及 M5/M6 审查，**不回写历史判定去迎合终态**。

## 最终结论

- **14 adapted-verified**：14 个随包交付的 Matt 来源技能均有固定来源、同源 MIT 许可、逐项适配说明、回归测试和相应调用策略证据。这里的 verified 是结构与打包调用策略范围，不是模型质量或真实外部流程成功率。
- **8 existing-baseline-retained**：既有八项继续保留，不伪算为新的适配，也不在此版强制刷新上游漂移。
- **16 reference-only**：未尝试承担高风险或宿主不支持的能力，不打包。其中 `pr` 从“可适配但待许可”正式落为参考项。
- **1 rejected**：`git-guardrails-claude-code` 继续拒绝适配。
- **0 accepted-not-yet-adapted**：39 项全部有可查询的最终 disposition；没有靠把待办改成空集合来宣称全部适配完成。

| 审计桶 | 总数 | adapted-verified | existing-baseline-retained | reference-only | rejected |
| --- | ---: | ---: | ---: | ---: | ---: |
| engineering | 20 | 8 | 7 | 5 | 0 |
| productivity | 7 | 6 | 1 | 0 | 0 |
| misc | 3 | 0 | 0 | 2 | 1 |
| in-progress | 9 | 0 | 0 | 9 | 0 |
| deprecated | 0 | 0 | 0 | 0 | 0 |
| **合计** | **39** | **14** | **8** | **16** | **1** |

已适配的 14 项为 engineering 的 `ask-matt`、`implement`、`prototype`、`research`、`retro`、`to-spec`、`to-tickets`、`triage`，以及 productivity 的 `grill-me`、`handoff`、`teach`、`to-questionnaire`、`wait-what`、`writing-for-agents`。八项基线为 `code-review`、`codebase-design`、`diagnosing-bugs`、`domain-modeling`、`grill-with-docs`、`grilling`、`setup-matt-pocock-skills`、`tdd`。

## 本轮四项：只承担低风险的本地/文字职责

四项都是 user-invoked（保留 `disable-model-invocation: true`），保留上游 `agents/openai.yaml` 原样字节与根 MIT LICENSE；各自主文件写明 DSH 执行边界。原文中可变的任务内容仍保留，适配没有把它们变成自动后台功能。

| 技能 | 保留与适配 | 明确没有做或没有保证 |
| --- | --- | --- |
| `grill-me` | 一个用户发起的短路由入口，用 DSH `skill` 工具加载真实的 `grilling`；不存在可加载技能时直说。 | 不假设 `/grill-me`、`/grilling` 命令；该入口不编辑代码、不发送消息、不授权写操作。 |
| `handoff` | 将可见会话与真实可读产物概括为交接草稿：实际写时时间、状态可能变化须复查、引用而非复制、标注建议技能。真实 OS 临时目录，不能静默覆盖。 | 脱敏是要求模型检查并省略敏感内容的指令，不是自动 DLP 保证；不自动创建新会话，不写入仓库或 tracker。未用真实密钥测试。 |
| `teach` | 同一用户发起工作区的多会话学习：保留 mission/资源/学习记录/课程/可复用 assets 的格式文件。读现实状态，只记实际提供或展示的证据，自包含本地 HTML/CSS/JS；来源须实际打开。 | 不假设 `/teach`；未生成真实课程，未打开浏览器，不宣称学习成效。没有调度器或持续运行承诺。`pstack-teach` 与上游 `teach` 是两个具名入口，后者保持 user-only，不静默合并。 |
| `to-questionnaire` | 两次简短交流询问收件人（角色/专长/关系）与所需具体决定/事实，再按模板写 `to-questionnaire-<slug>.md` 草稿；展示路径，已存在需先处理，不静默覆盖。 | 不假装收件人回答，不编造日期/归属；无邮件或表单自动发送，未生成真实问卷文件，不保证题项质量。 |

`pr` 留在冻结快照里供参考，不复制、不安装、不声称 adapted。M5 记录它只是写 PR 文案的低执行风险来源，但 `CREDITS.md` 承认部分视觉模板几乎逐字来自 Dex Horthy 的 `show-me`；Matt 根 MIT 不足以独立核实那部分的许可与通知。M2 的 `accept-for-adaptation` 是当时的审计建议，最终 `reference-only` 是更保守的发布决定；若将来许可明确，可作为另一次有证据的升级重开。

## 可重算证据与实际边界

- [`audit/mattpocock-coverage.json`](../audit/mattpocock-coverage.json) 记录四项的本地/冻结主文件 SHA-256、根许可、支持文件、调用策略与最终理由；`pr` 明确没有 `adaptedPath` 与 adaptation evidence。M1 的 244 文件冻结源和 M2–M6 原证据不变。
- 安装的 DSH 0.4.0-rc.1 打包 filesystem provider（Electron Node v24.22.3，v1.12.0 构建运行于 Windows）：仓库 **97/97 loaded、84 modelInvocable、97 userInvocable、pstack 62/62**，hidden 13 项包含四个新增。临时隔离只装四项得到 **4/4 loaded、0 modelInvocable、4 userInvocable**；仅移除 `handoff` 的 guard 后变 **1 modelInvocable、4 userInvocable**，其余三项仍 hidden。原始 guard 未修改，副本已清理。
- 冻结来源不变：先固定快照，再审后适配；复验应同时看上游锁、本地哈希、最终 disposition 与相应测试。无真实模型调用、无上游脚本/安装器执行、无外部写入、无 live profile 改动。
- 本版让审计与有界适配收口，不宣称完整上游 parity。尤其不证明模型遵循边界、教学/文案质量、真实脱敏、浏览器课程运行、真实问卷或 tracker 集成；这些残余继续公开，不能用 provider 加载测试代替。

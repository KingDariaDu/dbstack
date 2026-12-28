# v1.12.0 账本对账（历史）：Matt 审计收口，pstack 原计数不变

日期：2026-12-28（Asia/Hong_Kong）。之前对账见 [v1.11](reconciliation-v1.11.zh-CN.md)（历史文档）。本版是当前有效说明。

## Matt Pocock（独立账本）

`audit/mattpocock-coverage.json` 在 v1.12.0 的最终状态：39 项 = **14 adapted-verified + 8 existing-baseline-retained + 16 reference-only + 1 rejected + 0 accepted-not-yet-adapted**。modelCalls 0。

- adapted-verified：M4 pilot `wait-what`；M5 `prototype`、`research`、`retro`、`writing-for-agents`；M6 `to-spec`、`to-tickets`、`triage`、`implement`、`ask-matt`；M7 `grill-me`、`handoff`、`teach`、`to-questionnaire`。都是 Matt 来源，共14项；原八项按“保留基线”计，不混为新适配。
- existing-baseline-retained 八项：`code-review`、`codebase-design`、`diagnosing-bugs`、`domain-modeling`、`grill-with-docs`、`grilling`、`setup-matt-pocock-skills`、`tdd`。M3 漂移与刷新候选证据保留，本版不顺手覆盖。
- reference-only 十六项：M2 高风险项、in-progress 非 promoted 九项、misc 参考二项，加上 v1.12 正式参考化的 `pr`（继承 show-me 模板的许可/通知尚待独立核实）。拒绝仍为一项 `git-guardrails-claude-code`。
- 最后复核 [`audit/mattpocock-final-review.json`](../audit/mattpocock-final-review.json)、[M7 说明](mattpocock-final-review.zh-CN.md) 与 [`verification.zh-CN.md`](verification.zh-CN.md)。清单共97技能，其中14个 Matt 新适配；不是39项均可装。

## pstack（独立账本）

`coverage.json` 继续是 **73 = 61 verified + 2 partial + 5 reference-only + 5 explicitly excluded**。pstack 62 个适配入口全部 loaded/model-invocable（无模型调用验证）；两个 partial 没有升格为 verified：

- `skill:make-bot-ui`：v1.7 的本地 loopback relay 与 v1.8 官方 IM 服务/工具可用性探针不等于原生 routine/webhook 创建、secret UI、真实 provisioning/wake/消息验证。
- `automation:benny`：v1.8 实验性原生 GitHub ingress 真实创建带 provenance 的 read-only triage Session，但不提供真实模型完成、Slack 监听、tracker 写回、去重及完整唤醒/复现闭环。

## 残余口径

本版不消除既有 pstack 两 partial，也不把模型遵从、教学质量、真实密钥脱敏、浏览器课堂、外部问卷/tracker 或生产 webhook 写成已验证。Matt 的完成指冻结来源审计全覆盖与合理有界适配交付；未核实的许可仍不能复制。两账本、支持文件与历史证据各自追溯，不把 Matt 的14加到 pstack verified 61。

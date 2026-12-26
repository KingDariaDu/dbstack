# pstack 覆盖账本：v0.2.0 时点

机器可读真源是 [coverage.json](../coverage.json)。它锁定 [UPSTREAM.json](../upstream/UPSTREAM.json) 记录的 cursor/plugins commit `3f7f415a493a`、pstack v0.15.51，共 60 个上游技能、2 个 agent、1 个自动化包、5 个显式外部引用、5 组参考材料，合计 73 项。原始快照没有改动。

## v0.2.0 数量核对

| 类别 | 数量 | 当前去向／状态 |
|---|---:|---|
| pstack 技能：24 条原则 | 24 | 全部由上游正文改造，`pstack-principle-*`；结构、许可证、模型可见性和运行时载入已核验 |
| pstack 技能：核心入口 | 18 | 其中 17 项在相同边界验证；`pstack-poteto-mode` 为 `partial-adaptation` |
| 其余 pstack 技能 | 18 | 仍 `captured-not-adapted`；多数为原 playbook／专项方法，计划后续版本处理 |
| 角色 `poteto-agent`、`comment-sicko` | 2 | 仍计划 DSH 原生角色，未交付；v0.2 不谎称具有这些 agent |
| 自动化包 `benny` | 1 | 上游为 Cursor 自动化，需 DSH 等价能力，未交付 |
| 显式外部引用 | 5 | `external-not-vendored`／`needs-dsh-capability-review`；原上游说明它们不属于随包内容 |
| 参考材料分组 | 5 | 仅作来源与设计参考，不算可调用技能 |
| **合计** | **73** | **42 项有可安装的适配路径；41 项为 `verified`，1 项为 `partial-adaptation`；余项保持明确未完成状态** |

`summary.adaptedAndVerified: 41` 只计状态为 `verified` 的项；`partiallyAdapted: 1`、`adaptedEntryPoints: 42` 单独列出，避免把部分工作算成完全验证。v0.1 当时为 0，历史记录见 [v0.1.0 验收](verification-v0.1.0.zh-CN.md)。

## v0.2 的“verified”具体证明什么

每项 v0.2 适配的 `verification` 记录同类证据：在 Windows、DSH `0.4.0-alpha.1` 的 asar 能力运行时中，用安装的 `dsh-skill-filesystem` 提供器，以仓库 `skills/` 为 custom root 调用 `list` 和 `get`。实际结果 63 个候选、63 个正文成功、无错误；42 个 pstack 条目的候选与正文 invocation 均为 `modelInvocable: true`、`userInvocable: true`。原有 21 个里 19 个模型可见，`grill-with-docs`、`setup-matt-pocock-skills` 保持原设计的仅用户调用。

这个证据证明：来源可追溯、适配后的 SKILL.md 结构被 DSH 接受、描述与正文实际载入、适配没有继续用上游的 `disable-model-invocation` 把技能隐藏。它**不**证明某个模型一定遵循方法、带来多少质量提升或与 pstack 原版逐行为等价。后者没有做受控评测，本版不记作已验证。

`partial-adaptation` 的 `residual` 明确列出缺口：`pstack-poteto-mode` 是精简 DSH 工作方式，原版 45 文件中的 19 个 playbook、worker／complaint 助手以及 Bun／GitHub watch-pr 自动化未移植。它能被发现和载入，不等于完整包已迁移。

## 来源与适配方式

- 原始 `upstream/pstack/` 只读保存，不属于安装白名单，不能因为文件在仓库里就算可用。
- 所有适配以 `pstack-<上游名>` 命名并放在 `skills/` 下，所以不与本地精选成品的 `architect`、`sharpen`、`tdd` 冲突。
- 30 个技能由 [build-pstack-v02.mjs](../scripts/build-pstack-v02.mjs) 从锁定上游正文生成：重写技能引用名、去掉上游专用 frontmatter、使用明确的 DSH 描述，TypeScript 的 patterns 参考随正文带入。这些仍保留 MIT LICENSE。
- 12 个手工改写：`architect`、`benchmark-checklist`、`blast-radius`、`correct`、`figure-it-out`、`how`、`no-comments`、`no-prose`、`poteto-help`、`poteto-mode`、`reflect`、`show-me-your-work`。改写理由和剩余缺口由条目本身、`stack.json` 的 `adaptation` 字段与源码记录。

## 后续版本

- **v0.3+**：处理账本里其余 18 个技能、角色协作、并行评审、验证和自动化等价方案。是否把某些标为 blocked、修订或替代，要有逐项证据；当前不预先算完成。
- **v1.0**：对锁定的上游版本逐项完成审计与可复查验收。上游更新后重锁并重审，不把一次快照当成永久完整。

逐项名称、路径、状态、`plannedRelease`、`adaptedPath`、`verification`、`residual` 以 `coverage.json` 为准；本文是阅读说明，不替代账本。

# pstack 覆盖账本：v1.0.0 最终对账

机器可读真源是 [coverage.json](../coverage.json)。它锁定 [UPSTREAM.json](../upstream/UPSTREAM.json) 记录的 cursor/plugins commit `3f7f415a493a0d5d42c8a178469f0146e8e7f6a1`、pstack v0.15.51：60 个上游技能、2 个 agent、1 个自动化包、5 个显式外部引用、5 组参考材料，共 73 项。原始快照没有改动。v0.1、v0.2、v0.3 的原始验收记录保留在各自存档。

v1.1.0 没有新增或升级账本状态：仍是 **56 verified、7 partial、5 reference-only、5 excluded-upstream-external**。它向 `skill:tdd`、`skill:poteto-mode`、`agent:poteto-agent`、`agent:comment-sicko` 的 `verification` 数组追加带 `release:'v1.1.0'` 与 `dsh-model-behavior-*` kind 的有限真实观察，并保留独立[行为实验报告](../experiments/flashlite-v1/REPORT.md)。旧证据与计数仍是 v1.0 历史基线；行为观察不会把 partial 静默升级或把一次失败冒烟算作成功。v1.2.0 只新增无模型运行时自检工具，不新增、删除或改写任何覆盖观察，仍是同样的 56 verified／7 partial。

## 数量核对

| 账本类别 | 项数 | v1.0.0 最终状态 |
|---|---:|---|
| 上游技能：24 条原则 | 24 | 均有适配入口，全部 `verified`（安装的 DSH 文件系统提供器发现并载入） |
| 上游技能：v0.2 的 18 个核心 | 18 | 17 个 `verified`；`pstack-poteto-mode` 为 `partial-adaptation` |
| 上游技能：v0.3 其余 18 个 | 18 | **13 个 `verified`**：7 个上游文本派生 + `arena`、`automate-me`、`interrogate`、`swarm`、`teach`、`maintain-verification-skill`；**5 个部分**：`ketchup`、`ketchup-video`、`make-bot-ui`、`recall`、`setup-pstack` |
| 原生角色 `poteto-agent`、`comment-sicko` | 2 | 可选 bundle 的两个原生预设 `verified`；证据是隔离 profile 实际激活与模块组合，无模型或子 Agent 被调用 |
| 自动化包 `benny` | 1 | `partial-adaptation`：两个可明确调用的 DSH 工作流，未交付无人值守自动化 |
| 显式外部引用 | 5 | `excluded-upstream-external`：上游 README 明说这些不在 pstack，未收录；每项 `finalDecision` 记录具体理由 |
| 参考材料分组 | 5 | `reference-only`：保留来源指针或宿主参考，不算可调用技能或已验证功能 |
| **合计** | **73** | **56 verified + 7 partial + 5 reference-only + 5 excluded-upstream-external，未对账 0** |

汇总字段：`adaptedAndVerified: 56`、`verifiedAdaptations: 56`、`partiallyAdapted: 7`、`adaptedEntryPoints: 63`、`referenceOnly: 5`、`explicitlyExcluded: 5`、`unreconciled: 0`。其中技能级别 `verifiedSkills: 54`、`partiallyAdaptedSkills: 6`、`skillsWithAdaptedEntrypoint: 60`。63 条已适配项包含 60 个技能、2 个角色预设和 1 个自动化包；它们不是 63 个可安装技能目录。安装清单 83 个目录为 21 个本地精选 + 60 个上游 pstack 技能 + 2 个 benny 工作流。其余 10 项无 `adaptedPath`，不计入 63。

`statusVocabulary` 在 v1.0 只包含上述四种终态。原 `captured-not-adapted`、`needs-dsh-capability-review` 不再留在当前账本；参考和外部项都给出了明确终态与依据，没有以“以后再看”充当结论。

## verified 具体证明什么

### 技能：发现与载入边界

在 Windows、DSH `0.4.0-alpha.1` 的 asar 感知运行时里，直接实例化安装的 `dsh-skill-filesystem` 提供器，以本仓库 `skills/` 为 custom root 调 `list` 再对每个候选调 `get`：83 个候选、83 个正文成功载入，无缺失或多余项。全部 60 个 `pstack-*` 在候选和正文中 `modelInvocable:true`、`userInvocable:true`；整个仓库 83 项都 `userInvocable:true`。这项证据只证明 DSH 能解析、发现、载入适配正文且没有隐藏模型调用；不表示某模型会触发、遵循或获得与上游相同质量。

v0.2 的 42 个原有证据仍保留在自己的 `verification` 数组中；v0.3 的 18 个技能及 benny 两目录新增同类证据并记录当时时间。v1.0 最终对账不重写旧观测时间，v1.1 也给真实模型观察单独标注 kind/release/时间。v1.0 基础验收保存在 [v1.0.0 存档](verification-v1.0.0.zh-CN.md)，v1.1.0 回归在 [v1.1.0 验收存档](verification-v1.1.0.zh-CN.md)，当前无模型运行时自检与回归结果在 [v1.2.0 验收](verification.zh-CN.md)。

### 角色：隔离 profile 中的原生预设激活

独立可选 bundle `plugins/dsh-dbstack` 在一个临时 `DSH_HOME` 的 DSH web profile 中，通过 `--patch` 挂入。三个预设被 `agentPresets.list()` 列出且模块组合正确，无 `broken`，`inspectCompositions()` 报告的 `leakedServices` 全空。这只是配置被宿主接受并激活，不是模型行为。v1.1 的 bundle 0.4.0 另做了有限真实模型观察：Comment Sicko 的注释编辑 3/3 达标而完整声明契约仅 1/3；Poteto 首次真实委派失败，修复后单次探索冒烟成功。它们都是单独标注的行为证据，不回溯改变角色 v1.0 的配置激活证据或覆盖状态。Poteto 模式仍是部分适配；Comment Sicko 是实际可调用文件编辑工具加指令约束，并非内核级“只改注释”沙箱。见 [原生角色预设](presets.zh-CN.md)与[实验报告](../experiments/flashlite-v1/REPORT.md)。

### 其他：静态／程序测试的边界

- 每个适配目录校验许可证、frontmatter 名字、描述、可见性标志、相对链接指向真实文件；选择性地测了 Node 决策日志助手与 statechart 启动 usage。
- `statechart` 的 TLC/Lean 执行、Java／mise 外部工具链**未验证**；Node 24 实际打印 usage 并把我们的 `--help` 当未知选项报错，足以证明 TS 启动路径能运行到参数处理，不足以证明能完成证明检查。
- `poteto-mode` 保留精简缺口；所有 partial 的 `residual` 均超过 80 字符并写入具体缺失能力，不能因为“技能能被载入”就把它们改成 verified。v1.0 没有把任何一个 partial 静默升级。
- v1.0 基础证据层没有运行真实子模型；v1.1 只运行了授权的日日新 flash-lite low 小样本，不含付费跨厂商 judge、真实 Slack/tracker 外部写入，也没有做完整 pstack 行为等价测试。v1.2.0 新增的 `check-runtime` 没有调用任何模型，也不增加角色合规或技能效果证据。真实模型行为结果与偏差见[行为实验报告](../experiments/flashlite-v1/REPORT.md)，不能与 56 verified 的运行时定义混算。

## 规则如何固化

- **每个 adapted 项**要有被载入或激活的 `verification`，且指针能对应到清单／可选 bundle。`verified` 没有证据即失败；`partial-adaptation` 必须有超过 80 字符的明确 `residual`。
- **每个 reference-only 或 excluded 项**必须有 `v1.0.0` 的 `finalDecision`、足够长的理由，不能有 `adaptedPath`／`adaptedPaths` 或伪造的实测 `verification`。
- `scripts/verify.mjs` 和 `tests/maintenance.test.mjs` 都检查计数等于逐项实际分组，73 项无遗漏、无未知／待定状态。发布前运行两者，不靠人工改汇总数字。

## 新增 18 个技能怎么处理

- **7 个自动派生：** `bro`、`in-your-own-words`、`reframe`、`create-verification-skill`、`create-formal-verification-skill`、`maintain-formal-verification-skill`、`statechart`。`scripts/build-pstack-v03.mjs` 保留原许可、规范换行、增加 DSH 前缀、移除隐藏模型标志并重写已存在技能引用。statechart 保留上游 scripts／references（不含其测试）；派生结果不是裸拷上游。
- **11 个手工改写：** `arena`、`automate-me`、`interrogate`、`ketchup`、`ketchup-video`、`maintain-verification-skill`、`make-bot-ui`、`recall`、`setup-pstack`、`swarm`、`teach`。它们不用不存在的 Cursor 工具，不假设硬编码模型 slug，不伪造独立审查、跨会话记忆、视频渲染或无人值守触发。
- **2 个额外 benny 工作流：** `pstack-benny-triage`、`pstack-benny-reproduce` 在覆盖账本的 `automation:benny` 下；它们并非第 61、62 个上游技能。源材料是该自动化包内的 MIT 技能文档；没有把不需要触发凭据的 watcher 或发布流程改写成声称可无人值守的自动运行。

## 最终排除与仍然真实存在的缺口

5 个显式外部引用（`external:deslop`、`control-cli`、`control-ui`、`create-skill`、`autopilot`）由上游明说属于 Cursor 内置或 cursor-team-kit，不在随附源码。v1.0 决定不收录，不把本地 `de-slop`、`skill-creator` 或 DSH GUI 冒充其等价移植。5 组参考资料和上游插件清单只作溯源。逐项理由见 [v1.0 最终对账](reconciliation-v1.0.zh-CN.md)。

排除和仅参考不是剩余待办；七个 partial 是明确限制交付，也不能被“73/73 已对账”掩盖。v1.0 对账的是锁定上游的每一项和每条能力声明，不是声称全部行为等价。上游以后若改变，见 [维护说明](maintenance.zh-CN.md)；复审和适配须另开版本，不回写这份历史锁定。逐项名称、路径、状态、`plannedRelease`、`adaptedPath`、`verification`、`residual`、`finalDecision` 以 `coverage.json` 为准。

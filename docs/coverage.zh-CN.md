# pstack 覆盖账本：v0.3.0 时点

机器可读真源是 [coverage.json](../coverage.json)。它锁定 [UPSTREAM.json](../upstream/UPSTREAM.json) 记录的 cursor/plugins commit `3f7f415a493a0d5d42c8a178469f0146e8e7f6a1`、pstack v0.15.51：60 个上游技能、2 个 agent、1 个自动化包、5 个显式外部引用、5 组参考材料，共 73 项。原始快照没有改动。v0.1、v0.2 的原始记录保留在历史验收文档中。

## 数量核对

| 账本类别 | 项数 | v0.3.0 状态 |
|---|---:|---|
| 上游技能：24 条原则 | 24 | 均有适配入口，全部 `verified`（安装的 DSH 文件系统提供器发现并载入） |
| 上游技能：v0.2 的 18 个核心 | 18 | 17 个 `verified`；`pstack-poteto-mode` 为 `partial-adaptation` |
| 上游技能：v0.3 其余 18 个 | 18 | **13 个 `verified`**：7 个上游文本派生 + `arena`、`automate-me`、`interrogate`、`swarm`、`teach`、`maintain-verification-skill`；**5 个部分**：`ketchup`、`ketchup-video`、`make-bot-ui`、`recall`、`setup-pstack` |
| 原生角色 `poteto-agent`、`comment-sicko` | 2 | 可选 bundle 的两个原生预设 `verified`；证据是隔离 profile 实际激活与模块组合，无模型或子 Agent 被调用 |
| 自动化包 `benny` | 1 | `partial-adaptation`：两个可明确调用的 DSH 工作流，未交付无人值守自动化 |
| 显式外部引用 | 5 | 仍是 `external-not-vendored`／`needs-dsh-capability-review`；上游 README 明说这些不是随包内容 |
| 参考材料分组 | 5 | 保留来源指针，不算可调用技能或独立功能 |
| **合计** | **73** | **60 个上游技能全部有适配入口；连角色与 benny 共 63 条账本项有适配指针，56 项 verified、7 项 partial；余 10 项为显式外部引用／参考资料** |

汇总字段：`adaptedAndVerified: 56`、`verifiedAdaptations: 56`、`partiallyAdapted: 7`、`adaptedEntryPoints: 63`。其中技能级别 `verifiedSkills: 54`、`partiallyAdaptedSkills: 6`、`skillsWithAdaptedEntrypoint: 60`。63 条有指针的项包含 60 个技能、2 个角色预设和 1 个自动化包；它们不是 63 个可安装技能目录。安装清单 83 个目录为 21 个本地精选 + 60 个上游 pstack 技能 + 2 个 benny 工作流。

## v0.3 的 verified 具体证明什么

### 技能：发现与载入边界

在 Windows、DSH `0.4.0-alpha.1` 的 asar 感知运行时里，直接实例化安装的 `dsh-skill-filesystem` 提供器，以本仓库 `skills/` 为 custom root 调 `list` 再对每个候选调 `get`：83 个候选、83 个正文成功载入，无缺失或多余项。全部 60 个 `pstack-*` 在候选和正文中 `modelInvocable:true`、`userInvocable:true`；整个仓库 83 项都 `userInvocable:true`。这项证据只证明 DSH 能解析、发现、载入适配正文且没有隐藏模型调用；不表示某模型会触发、遵循或获得与上游相同质量。

v0.2 的 42 个原有证据仍保留在自己的 `verification` 数组中；v0.3 的 18 个技能及 benny 两目录新增同类证据并记录新的时间。当前实际发现／载入是 83 项，不是旧数字 63。

### 角色：隔离 profile 中的原生预设激活

独立可选 bundle `plugins/dsh-dbstack` 在一个临时 `DSH_HOME` 的 DSH web profile 中，通过 `--patch` 挂入。三个预设被 `agentPresets.list()` 列出且模块组合正确，无 `broken`，`inspectCompositions()` 报告的 `leakedServices` 全空。这只是配置被宿主接受并激活，不是模型行为。Poteto 模式仍是部分适配；Comment Sicko 是实际可调用文件编辑工具加指令约束，并非内核级“只改注释”沙箱。见 [原生角色预设](presets.zh-CN.md)。

### 其他：静态／程序测试的边界

- 每个适配目录校验许可证、frontmatter 名字、描述、可见性标志、相对链接指向真实文件；选择性地测了 Node 决策日志助手与 statechart 启动 usage。
- `statechart` 的 TLC/Lean 执行、Java／mise 外部工具链**未验证**；Node 24 实际打印 usage 并把我们的 `--help` 当未知选项报错，足以证明 TS 启动路径能运行到参数处理，不足以证明能完成证明检查。
- `poteto-mode` 保留精简缺口；所有 v0.3 partial 的 `residual` 均超过 80 字符并写入具体缺失能力，不能因为“技能能被载入”就把它们改成 verified。
- 未运行真实子模型、付费跨厂商 judge、真实 Slack/tracker 外部写入，也没有做完整 pstack 行为等价测试。

## 新增 18 个技能怎么处理

- **7 个自动派生：** `bro`、`in-your-own-words`、`reframe`、`create-verification-skill`、`create-formal-verification-skill`、`maintain-formal-verification-skill`、`statechart`。`scripts/build-pstack-v03.mjs` 保留原许可、规范换行、增加 DSH 前缀、移除隐藏模型标志并重写已存在技能引用。statechart 保留上游 scripts／references（不含其测试）；派生结果不是裸拷上游。
- **11 个手工改写：** `arena`、`automate-me`、`interrogate`、`ketchup`、`ketchup-video`、`maintain-verification-skill`、`make-bot-ui`、`recall`、`setup-pstack`、`swarm`、`teach`。它们不用不存在的 Cursor 工具，不假设硬编码模型 slug，不伪造独立审查、跨会话记忆、视频渲染或无人值守触发。
- **2 个额外 benny 工作流：** `pstack-benny-triage`、`pstack-benny-reproduce` 在覆盖账本的 `automation:benny` 下；它们并非第 61、62 个上游技能。源材料是该自动化包内的 MIT 技能文档；没有把不需要触发凭据的 watcher 或发布流程改写成声称可无人值守的自动运行。

## 仍开放的账本项

5 个显式外部引用（如 `/deslop`、control-cli、control-ui、create-skill、autopilot）由上游明说不在 bundles 内；dbstack 不复制它们，也未声称它们可在此环境中调用。5 组参考资料和上游插件清单只作溯源。它们没有 `adaptedPath`，不计入 63。v1.0 将复核这些项是否能在 DSH 获得真实证据或必须继续保持明确缺口，不会为凑数字改状态。

逐项名称、路径、状态、`plannedRelease`、`adaptedPath`、`verification`、`residual` 以 `coverage.json` 为准。

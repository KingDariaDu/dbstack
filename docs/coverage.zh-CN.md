# pstack 覆盖账本：v1.4.0 当前对账

机器可读真源是 [coverage.json](../coverage.json)。它锁定 [UPSTREAM.json](../upstream/UPSTREAM.json) 记录的 cursor/plugins commit `3f7f415a493a0d5d42c8a178469f0146e8e7f6a1`、pstack v0.15.51：60 个上游技能、2 个 agent、1 个自动化包、5 个显式外部引用、5 组参考材料，共 73 项。原始快照没有改动。v0.1、v0.2、v0.3 与 v1.0 的历史验收记录保留在各自存档。

v1.0 的记账基线是 **56 verified、7 partial、5 reference-only、5 excluded-upstream-external**。v1.1.0 向 `skill:tdd`、`skill:poteto-mode`、`agent:poteto-agent`、`agent:comment-sicko` 的 `verification` 追加有限真实模型观察，保留[行为实验报告](../experiments/flashlite-v1/REPORT.md)，没有升级状态；v1.2.0 只增加无模型运行时自检，不改观察。

v1.3.0 把 `skill:recall` 升级为 verified：追加 `release:'v1.3.0'`、`kind:'dsh-model-native-recall'` 的真实双会话证据，指向[原生召回报告](../experiments/native-recall-v1.3/REPORT.md)，同时保留小样本和大历史限制。v1.1 的旧观察和原 `finalDecision` 没有删除。

**v1.4.0 只升级 `skill:setup-pstack`：从 partial-adaptation 改为 verified，追加 `release:'v1.4.0'`、`kind:'dsh-native-managed-routing'` 的契约证据，不改其他项。** 升级依据是实际 DSH 0.4.0-rc.1 环境下的隔离受管文件测试，不是模型行为测试。当前 **58 verified、5 partial、5 reference-only、5 excluded-upstream-external**；历史 v1.0 文档继续表示当时的基线。

## 数量核对（v1.4.0）

| 账本类别 | 项数 | 当前状态 |
|---|---:|---|
| 上游技能：24 条原则 | 24 | 均有适配入口，全部 `verified`（安装的 DSH 文件系统提供器发现并载入） |
| 上游技能：v0.2 的 18 个核心 | 18 | 17 个 `verified`；`pstack-poteto-mode` 为 `partial-adaptation` |
| 上游技能：v0.3 其余 18 个 | 18 | **15 个 `verified`**：7 个上游文本派生、`arena`、`automate-me`、`interrogate`、`swarm`、`teach`、`maintain-verification-skill`，以及 v1.3 升级的 `recall`、v1.4 升级的 `setup-pstack`；**3 个部分**：`ketchup`、`ketchup-video`、`make-bot-ui` |
| 原生角色 `poteto-agent`、`comment-sicko` | 2 | 可选 bundle 的两个原生预设 `verified`；证据是隔离 profile 实际激活与模块组合，而不是全行为等价 |
| 自动化包 `benny` | 1 | `partial-adaptation`：两个可明确调用的 DSH 工作流，未交付无人值守自动化 |
| 显式外部引用 | 5 | `excluded-upstream-external`：上游 README 明说这些不在 pstack，未收录；每项 `finalDecision` 记录具体理由 |
| 参考材料分组 | 5 | `reference-only`：保留来源指针或宿主参考，不算可调用技能或已验证功能 |
| **合计** | **73** | **58 verified + 5 partial + 5 reference-only + 5 excluded-upstream-external，未对账 0** |

汇总字段：`adaptedAndVerified: 58`、`verifiedAdaptations: 58`、`partiallyAdapted: 5`、`adaptedEntryPoints: 63`、`referenceOnly: 5`、`explicitlyExcluded: 5`、`unreconciled: 0`。其中技能级别 `verifiedSkills: 56`、`partiallyAdaptedSkills: 4`、`skillsWithAdaptedEntrypoint: 60`。63 条已适配项包含 60 个技能、2 个角色预设与 1 个自动化包；它们不是 63 个可安装技能目录。安装清单 83 个目录为 21 个本地精选 + 60 个上游 pstack 技能 + 2 个 benny 工作流。其余 10 项无 `adaptedPath`，不计入 63。

`statusVocabulary` 只有上述四种状态。原 `captured-not-adapted`、`needs-dsh-capability-review` 不在当前账本；没有以“以后再看”充当结论。`reconciliation.release` 现在是 `v1.4.0`，锁定上游 commit/version 不变。

## verified 具体证明什么

### 普通技能：发现、载入及适用范围

在 Windows、DSH `0.4.0-alpha.1` 的 asar 感知运行时里，直接实例化安装的 `dsh-skill-filesystem` 提供器，以本仓库 `skills/` 为 custom root 调 `list` 再对每个候选调 `get`：83 个候选、83 个正文成功载入，无缺失或多余项。全部 60 个 `pstack-*` 的 `modelInvocable:true`、`userInvocable:true`；整个仓库 83 项都 `userInvocable:true`。这项证据证明 DSH 能解析、发现、载入适配正文且没有隐藏模型调用；不表示某模型会触发、遵循或得到与上游相同质量。

v0.2 的 42 个原有证据仍保留在自己的 `verification` 数组中；v0.3 的 18 个技能及 benny 两目录新增同类证据并记录当时时间。v1.0 不重写旧观测时间；v1.1、v1.3 与 v1.4 追加的证据单独标注 kind、release、测试和运行时间。历史见 [v1.0.0 验收](verification-v1.0.0.zh-CN.md)、[v1.1.0 验收](verification-v1.1.0.zh-CN.md)、[v1.2.0 验收](verification-v1.2.0.zh-CN.md)。

### recall：原生工具的真实跨会话运行（v1.3 新增）

普通载入证据之外，`pstack-recall` 还要用原生工具找到前一会话。验收在全新临时 `DSH_HOME` 与独立空工作区，仅使用授权的日日新 `sensenova/sensenova-6.8-flash-lite` low：种子回合写下合成项目 `cobalt-badger` 的决定与状态；第二个真实模型回合加载技能、调用 `session_search` 命中一个旧会话，调用 `session_event_search`/`session_trace`/`session_event_read` 核实，并最终报告正确决定及状态，把无真实产物支持的部分标成 reported/unverified。公开证据只是脱敏可见投影，不含隐藏推理、原始完整事件或私密路径。详见[报告](../experiments/native-recall-v1.3/REPORT.md)。

这只是新鲜小语料上的能力级验收，不是普适召回质量或大历史可靠性的承诺。早期针对本机完整历史的探索性 headless 检查曾返回默认 30 秒超时，延长后返回 `SESSION_QUERY_PERSISTENCE_FAILED`；根因未确立，未改桌面 profile、未挪动真实历史，也未把这些失败当成通过。官方 bundle 仍是实验性的，且不是技能安装器自动安装的东西。

### setup-pstack：受管路由的契约测试（v1.4 新增）

升级证据不是“模型读到了说明”或“提供了路由工具”。`scripts/pstack-routes.mjs` 用 `normalizeConfig` / `validateCatalog` 校验九种角色的显式路由或候选池，只接受所给真实目录中的 provider、model、effort；自动把 `inherit-parent` 归一为明确继承，单角色仅一个路由，候选池按声明顺序，跨角色 judges 不允许整池继承。`apply` 需要 `--confirm-user-approved` 与明确的 `--home`：先核对目标，再将 `dbstack:pstack-routes` 受管块写进该 home 的 `AGENTS.md`（DSH 的 always-applied 用户级指令）和 `pstack-routes.json`。无关前后文、换行风格、重复 apply 的零变动，以及 `status` 漂移、仅修复受管块、`remove` 回滚由 [7 项隔离行为测试及 1 项账本一致性检查](../tests/pstack-routes.test.mjs)验证。同日真实 `check-runtime` 在 DSH 0.4.0-rc.1 通过仓库、83 项技能载入与可选预设激活，没有调用模型。

边界：持久生效的是 DSH 原生加载的指令与配置文件；dbstack 没有在调度器里拦截或覆写每次调用，也没有实机检验模型遵循程度；实际工具参数仍决定当次路由。升级不声称 Cursor 的预算标签能机械换成固定 effort，也不把推荐角色写成强制隔离。完整桌面 home 未被该测试修改。

### 角色：隔离 profile 中的原生预设激活及有限行为观察

独立可选 bundle `plugins/dsh-dbstack` 在临时 `DSH_HOME` 的 DSH web profile 通过 `--patch` 挂入。三个预设被 `agentPresets.list()` 列出且模块组合正确，无 `broken`，`inspectCompositions()` 报告的 `leakedServices` 全空。这是配置被宿主接受并激活，不是全行为合规。v1.3 的 bundle 0.5.0 新增官方 `optional-session-search` 组及工具超时配置；隔离激活检查确认五个原生工具已注册。

v1.1 的 bundle 0.4.0 有限真实模型观察保留：Comment Sicko 注释编辑 3/3 达标而完整声明契约仅 1/3；Poteto 首次真实委派失败，修复后单次探索冒烟成功。Poteto 模式仍是部分适配；Comment Sicko 是实际可调用文件编辑工具加指令约束，并非内核级“只改注释”沙箱。见[原生 bundle](presets.zh-CN.md)与[行为实验报告](../experiments/flashlite-v1/REPORT.md)。

### 其他：静态／程序测试的边界

- 每个适配目录校验许可证、frontmatter 名字、描述、可见性标志、相对链接指向真实文件；选择性测了 Node 决策日志助手与 statechart 启动 usage。
- `statechart` 的 TLC/Lean 执行、Java／mise 外部工具链**未验证**；Node 24 实际打印 usage 并把我们的 `--help` 当未知选项报错，只证明 TS 启动路径到达参数处理，不证明完成证明检查。
- 四个部分技能和 benny 自动化保留具体 `residual`，均超过 80 字符。只有追加了相应证据的 recall 与 setup-pstack 被升级，其他既能被载入也可部分使用的项仍保留缺口；载入或失败冒烟不会自动变成 verified。v1.3 的 recall 报告还记录原生完整事件读取返回隐藏推理，故技能明确要求不引用或公开。
- v1.0 基础证据层没有运行真实子模型；v1.1 与 v1.3 只运行授权的日日新 flash-lite low 小样本，不含付费跨厂商 judge、真实 Slack/tracker 外部写入或完整 pstack 行为等价测试。v1.2–v1.4 `check-runtime` 不调用模型；v1.4 路由测试也未调用模型。角色合规与技能效果结果以各自报告为准。

## 规则如何固化

- **每个 adapted 项**要有被载入或激活的 `verification`，且指针能对应到清单／可选 bundle。`verified` 没有证据即失败；`partial-adaptation` 必须有超过 80 字符的明确 `residual`。升级需追加真实证据、更新计数和说明，不删除历史记录。
- **每个 reference-only 或 excluded 项**必须有 `v1.0.0` 的 `finalDecision`、足够长的理由，不能有 `adaptedPath`／`adaptedPaths` 或伪造的实测 `verification`。
- `scripts/verify.mjs` 和 `tests/maintenance.test.mjs` 都检查计数等于逐项实际分组，73 项无遗漏、无未知／待定状态。`tests/native-recall.test.mjs` 另核对 v1.3 原生工具配置、报告计数和升级字段；`tests/pstack-routes.test.mjs` 核对目录校验、授权、文件保留、幂等、漂移与回滚，`verify.mjs` 与维护测试同时核对 v1.4 聚合。

## 新增 18 个技能怎么处理

- **7 个自动派生：** `bro`、`in-your-own-words`、`reframe`、`create-verification-skill`、`create-formal-verification-skill`、`maintain-formal-verification-skill`、`statechart`。`scripts/build-pstack-v03.mjs` 保留原许可、规范换行、增加 DSH 前缀、移除隐藏模型标志并重写已存在技能引用。statechart 保留上游 scripts／references（不含其测试）；派生结果不是裸拷上游。
- **11 个手工改写：** `arena`、`automate-me`、`interrogate`、`ketchup`、`ketchup-video`、`maintain-verification-skill`、`make-bot-ui`、`recall`、`setup-pstack`、`swarm`、`teach`。它们不调用不存在的 Cursor 工具，不假设硬编码模型 slug，不伪造独立审查、跨会话检索、视频渲染或无人值守触发。`recall` 在 v1.3 改为原生实现并升级，`setup-pstack` 在 v1.4 加入受管路由契约并通过隔离测试后升级；其他手工文件的缺口仍在。
- **2 个额外 benny 工作流：** `pstack-benny-triage`、`pstack-benny-reproduce` 在账本 `automation:benny` 下；并非第 61、62 个上游技能。源材料是该自动化包的 MIT 技能文档；没有把 watcher 或发布流程冒充为已可无人值守。

## 排除与仍然真实存在的缺口

5 个显式外部引用（`external:deslop`、`control-cli`、`control-ui`、`create-skill`、`autopilot`）由上游明说属于 Cursor 内置或 cursor-team-kit，不在随附源码。v1.0 决定不收录，不把本地 `de-slop`、`skill-creator` 或 DSH GUI 冒充其等价移植。5 组参考资料和上游插件清单只作溯源。理由见历史 [v1.0 最终对账](reconciliation-v1.0.zh-CN.md)，当前计数见 [v1.4 对账](reconciliation-v1.4.zh-CN.md)。

排除和仅参考不是剩余待办；五个 partial 是明确限制交付，也不能被“73/73 已对账”掩盖。上游若变化，见[维护说明](maintenance.zh-CN.md)；复审和适配另开版本，不回写锁定历史。逐项名称、路径、状态、`verification`、`residual`、`finalDecision` 以 `coverage.json` 为准。

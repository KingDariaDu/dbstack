# pstack 覆盖账本：v1.8.0 当前对账

机器可读真源是 [coverage.json](../coverage.json)。它锁定 [UPSTREAM.json](../upstream/UPSTREAM.json) 记录的 cursor/plugins commit `3f7f415a493a0d5d42c8a178469f0146e8e7f6a1`、pstack v0.15.51：60 个上游技能、2 个 agent、1 个自动化包、5 个显式外部引用、5 组参考材料，共 73 项。原始快照没有改动。v0.1、v0.2、v0.3 与 v1.0 的历史验收记录保留在各自存档。

v1.0 的记账基线是 **56 verified、7 partial、5 reference-only、5 excluded-upstream-external**。v1.1.0 向 `skill:tdd`、`skill:poteto-mode`、`agent:poteto-agent`、`agent:comment-sicko` 的 `verification` 追加有限真实模型观察，保留[行为实验报告](../experiments/flashlite-v1/REPORT.md)，没有升级状态；v1.2.0 只增加无模型运行时自检，不改观察。

v1.3.0 把 `skill:recall` 升级为 verified：追加 `release:'v1.3.0'`、`kind:'dsh-model-native-recall'` 的真实双会话证据，指向[原生召回报告](../experiments/native-recall-v1.3/REPORT.md)，同时保留小样本和大历史限制。v1.1 的旧观察和原 `finalDecision` 没有删除。

v1.4.0 升级 `skill:setup-pstack`，追加 `release:'v1.4.0'`、`kind:'dsh-native-managed-routing'` 的隔离契约证据，保留其指令级边界。**v1.5.0 再把 `skill:ketchup` 与 `skill:ketchup-video` 从 partial-adaptation 改为 verified**：分别追加 `release:'v1.5.0'` 的确定性事实小图与字幕视频生产/测量证据，以及实际渲染样例和测试；没有模型调用。

**v1.6.0 再把 `skill:poteto-mode` 从 partial-adaptation 改为 verified**：随包补齐全部 22 份 DSH 改编 playbook、worker/角色说明、分诊参考、DSH 边界对照及无依赖 Node watcher，追加 `release:'v1.6.0'` 的文档/工具行为证据；无模型调用、无 GitHub 写。当前 **61 verified、2 partial、5 reference-only、5 excluded-upstream-external**；历史文档继续表示当时基线。

**v1.8.0 给两个 partial 追加有限证据，仍不升级任何一项**：`automation:benny` 获得 opt-in 原生 GitHub issue webhook 规则合同（7/7）和隔离 DSH 0.4.0-rc.1 实际入站会话测试（2/2），只建立只读 triage 草稿 Session，没有真实模型/GitHub 边缘/写回/去重；`skill:make-bot-ui` 获得官方 IM bundle 的服务/工具可用性探针（1/1，可见 qq、lark、零 bot），不是 bot provisioning 或真实收发。当前仍 **61 verified、2 partial、5 reference-only、5 excluded-upstream-external**。

**v1.7.0 给 `skill:make-bot-ui` 追加有限的独立回环中继证据，但不升级它**：`release:'v1.7.0'` 的证据指向 `tests/bot-ui-relay.test.mjs`，覆盖真实本地 HTTP、固定动作、环境变量凭据、CSRF/Origin/Host、单次发送与 fsync 失败队列。没有真实提供器确认，也没有 DSH 原生 routine 创建、secret-request 界面或 wake。当前仍 **61 verified、2 partial、5 reference-only、5 excluded-upstream-external**。

## 数量核对（v1.8.0）

| 账本类别 | 项数 | 当前状态 |
|---|---:|---|
| 上游技能：24 条原则 | 24 | 均有适配入口，全部 `verified`（安装的 DSH 文件系统提供器发现并载入） |
| 上游技能：v0.2 的 18 个核心 | 18 | 全部 `verified`；`pstack-poteto-mode` 在 v1.6 补齐适配 playbook、worker、参考与 watcher 后追加证据升级，早期载入和有限行为观察保留 |
| 上游技能：v0.3 其余 18 个 | 18 | **17 个 `verified`**：7 个上游文本派生、`arena`、`automate-me`、`interrogate`、`swarm`、`teach`、`maintain-verification-skill`，以及 v1.3 升级的 `recall`、v1.4 升级的 `setup-pstack`、v1.5 升级的 `ketchup` 与 `ketchup-video`；**1 个部分**：`make-bot-ui` |
| 原生角色 `poteto-agent`、`comment-sicko` | 2 | 可选 bundle 的两个原生预设 `verified`；证据是隔离 profile 实际激活与模块组合，而不是全行为等价 |
| 自动化包 `benny` | 1 | `partial-adaptation`：两个可明确调用的 DSH 工作流加 v1.8 的 opt-in 原生 GitHub 只读 triage 草稿入口；未交付 Slack、写回、去重、repro 唤醒或无人值守自动化 |
| 显式外部引用 | 5 | `excluded-upstream-external`：上游 README 明说这些不在 pstack，未收录；每项 `finalDecision` 记录具体理由 |
| 参考材料分组 | 5 | `reference-only`：保留来源指针或宿主参考，不算可调用技能或已验证功能 |
| **合计** | **73** | **61 verified + 2 partial + 5 reference-only + 5 excluded-upstream-external，未对账 0** |

汇总字段：`adaptedAndVerified: 61`、`verifiedAdaptations: 61`、`partiallyAdapted: 2`、`adaptedEntryPoints: 63`、`referenceOnly: 5`、`explicitlyExcluded: 5`、`unreconciled: 0`。其中技能级别 `verifiedSkills: 59`、`partiallyAdaptedSkills: 1`、`skillsWithAdaptedEntrypoint: 60`。63 条已适配项包含 60 个技能、2 个角色预设与 1 个自动化包；它们不是 63 个可安装技能目录。安装清单 83 个目录为 21 个本地精选 + 60 个上游 pstack 技能 + 2 个 benny 工作流。其余 10 项无 `adaptedPath`，不计入 63。

`statusVocabulary` 只有上述四种状态。原 `captured-not-adapted`、`needs-dsh-capability-review` 不在当前账本；没有以“以后再看”充当结论。`reconciliation.release` 现在是 `v1.8.0`，锁定上游 commit/version 不变。

## verified 具体证明什么

### 普通技能：发现、载入及适用范围

在 Windows、DSH `0.4.0-alpha.1` 的 asar 感知运行时里，直接实例化安装的 `dsh-skill-filesystem` 提供器，以本仓库 `skills/` 为 custom root 调 `list` 再对每个候选调 `get`：83 个候选、83 个正文成功载入，无缺失或多余项。全部 60 个 `pstack-*` 的 `modelInvocable:true`、`userInvocable:true`；整个仓库 83 项都 `userInvocable:true`。这项证据证明 DSH 能解析、发现、载入适配正文且没有隐藏模型调用；不表示某模型会触发、遵循或得到与上游相同质量。

v0.2 的 42 个原有证据仍保留在自己的 `verification` 数组中；v0.3 的 18 个技能及 benny 两目录新增同类证据并记录当时时间。v1.0 不重写旧观测时间；v1.1、v1.3、v1.4、v1.5 与 v1.6 追加的证据单独标注 kind、release、测试和运行时间。历史见 [v1.0.0 验收](verification-v1.0.0.zh-CN.md)、[v1.1.0 验收](verification-v1.1.0.zh-CN.md)、[v1.2.0 验收](verification-v1.2.0.zh-CN.md)。

### recall：原生工具的真实跨会话运行（v1.3 新增）

普通载入证据之外，`pstack-recall` 还要用原生工具找到前一会话。验收在全新临时 `DSH_HOME` 与独立空工作区，仅使用授权的日日新 `sensenova/sensenova-6.8-flash-lite` low：种子回合写下合成项目 `cobalt-badger` 的决定与状态；第二个真实模型回合加载技能、调用 `session_search` 命中一个旧会话，调用 `session_event_search`/`session_trace`/`session_event_read` 核实，并最终报告正确决定及状态，把无真实产物支持的部分标成 reported/unverified。公开证据只是脱敏可见投影，不含隐藏推理、原始完整事件或私密路径。详见[报告](../experiments/native-recall-v1.3/REPORT.md)。

这只是新鲜小语料上的能力级验收，不是普适召回质量或大历史可靠性的承诺。早期针对本机完整历史的探索性 headless 检查曾返回默认 30 秒超时，延长后返回 `SESSION_QUERY_PERSISTENCE_FAILED`；根因未确立，未改桌面 profile、未挪动真实历史，也未把这些失败当成通过。官方 bundle 仍是实验性的，且不是技能安装器自动安装的东西。

### setup-pstack：受管路由的契约测试（v1.4 新增）

升级证据不是“模型读到了说明”或“提供了路由工具”。`scripts/pstack-routes.mjs` 用 `normalizeConfig` / `validateCatalog` 校验九种角色的显式路由或候选池，只接受所给真实目录中的 provider、model、effort；自动把 `inherit-parent` 归一为明确继承，单角色仅一个路由，候选池按声明顺序，跨角色 judges 不允许整池继承。`apply` 需要 `--confirm-user-approved` 与明确的 `--home`：先核对目标，再将 `dbstack:pstack-routes` 受管块写进该 home 的 `AGENTS.md`（DSH 的 always-applied 用户级指令）和 `pstack-routes.json`。无关前后文、换行风格、重复 apply 的零变动，以及 `status` 漂移、仅修复受管块、`remove` 回滚由 [7 项隔离行为测试及 1 项账本一致性检查](../tests/pstack-routes.test.mjs)验证。同日真实 `check-runtime` 在 DSH 0.4.0-rc.1 通过仓库、83 项技能载入与可选预设激活，没有调用模型。

边界：持久生效的是 DSH 原生加载的指令与配置文件；dbstack 没有在调度器里拦截或覆写每次调用，也没有实机检验模型遵循程度；实际工具参数仍决定当次路由。升级不声称 Cursor 的预算标签能机械换成固定 effort，也不把推荐角色写成强制隔离。完整桌面 home 未被该测试修改。

### ketchup：确定性小图与可验证视频（v1.5 新增）

`pstack-ketchup/scripts/ketchup-visual.mjs` 用纯 Node 校验作者声明的小图事实（2–6 个节点、标签至多八词、连通有向无环），确定性排版成 SVG，再让本机 Edge/Chrome 真正栅格化成 1280×720 PNG；不存在或不可用的 browser 显式失败，不伪造截图。配套 [SKILL](../skills/pstack-ketchup/SKILL.md) 嵌入实际 [三框路由图](../skills/pstack-ketchup/assets/managed-routes.png)。图由已知 v1.4 交付事实生成，不是应用截屏；只读方法保留，不把任意绘图或普适语义真实性算验证。

`pstack-ketchup-video/scripts/ketchup-video.mjs` 以显式 PNG/JPEG 页、字幕和 `labels` 构成 1–10 页静音视频。字幕词每页计，标签只把紧邻前页新增的词计入；要求 `ceil(addedWords/3)` 秒纯停留。独立底部 112 px 条烧录单行作者字幕，不遮挡图；fade/cut 合成后，FFmpeg/FFprobe 解码检查帧序、纯停留、字幕亮点位置与模板对应。随包样例的 15.600 秒 / 468 帧，实测纯停留 8.100、3.166667、4.066667 秒满足 8、3、4 秒要求；三张真实帧已人工查看。详见 [v1.5 验收存档](verification-v1.5.0.zh-CN.md)与 [SKILL](../skills/pstack-ketchup-video/SKILL.md)。

边界：仅 Windows 所记本地工具链实测；依赖可用 browser 与 FFmpeg，缺失时按技能回退文字；仅位图输入、静音、fade/cut、单行字幕和作者声明标签，不 OCR、不计数未声明截图文字、不包含配音/音频分析/任意动画。自动检测是模板匹配与像素区检查，不是语义证明；样例可读性经实际视觉复核。这些边界不因升级为 verified 而删除。

### Poteto：完整工作材料与可执行 watcher（v1.6 新增）

`pstack-poteto-mode/` 现在包含 DSH 版入口与 22 份 playbook（与锁定上游同名清单一致）、worker、委派和注释审计参考、保留的 MIT 分诊指南、适配对照表，以及 `scripts/watch-pr/` 与只读 `worktree-audit.sh`。移除了会执行 Bun 安装的 bootstrap，改用 Node 22.18+ 原生 TypeScript：手写 CLI 参数解析替代 Commander，`node:test` 严格适配替代 `bun:test`，GitHub 查询的测试改用 Node 子进程和可选 `GhGitHubReader.launchPrefix` 接缝，生产路径仍调用 `gh`。`[tests/poteto.test.mjs](../tests/poteto.test.mjs)` 核对许可证与 22 份适配文件、模型/链接边界和依赖，实际运行 **54/54 watcher 行为断言**与 CLI 帮助/错误退出检查，并用真实 Git Bash 建临时 git worktree 夹具：干净已合并 `safe`、干净未合并 `review`、有跟踪修改 `hold-wip`，审计不删不改。另以已认证 `gh` 只读查询公开 `cli/cli#1` 返回 merged，退出 0。该 Git Bash 中无 jq，未验证 PR 附加列。

限制：这些是文档/工具清单、离线 watcher 策略、CLI 与真实只读 git 夹具的证据，不是所有模型会遵从 playbook 的行为评测。Cursor 云端持久性、team-kit 命令、隐藏 principle 叶子安装等未伪装成 DSH 能力；普通本地 subagent 不等同云持久 worker。watcher 的写操作未授权测试也未执行，worktree 活动归属无法用聊天记录自动判定。详见 [v1.6 验收存档](verification-v1.6.0.zh-CN.md)与 [DSH 适配映射](../skills/pstack-poteto-mode/references/dsh-adaptation.md)。

### make-bot-ui：独立回环中继（v1.7 新增；仍 partial）

[`pstack-make-bot-ui/scripts/bot-ui-relay.mjs`](../skills/pstack-make-bot-ui/scripts/bot-ui-relay.mjs) 是随技能提供的零依赖 Node 20+ 中继，只服务已存在的接收端。严格配置限制 1–12 个 `{id,label,payload}` 固定动作；凭据只按名字从环境变量读，明文/未知配置字段、任意转发字段、保留头、嵌入用户信息的 URL 与超限 payload 被拒。页面无脚本、无外部资源，仅绑定 `127.0.0.1`，每进程生成随机 CSRF token；检查精确 Host、可选 Origin、单独 `_csrf` 字段及有限表单。每次确认点击只有一次出站 POST，不跟随重定向，只有 HTTP 200 算接收方接受；拒绝、其它 2xx、超时与断开返回未确认，并将相同序列化 JSON 追加、fsync 到本地 `.jsonl` 队列后返回 502（写队列失败返回 500）；没有自动重试或 drain。

[`tests/bot-ui-relay.test.mjs`](../tests/bot-ui-relay.test.mjs) **6/6 通过**：真实回环 HTTP 与接收端替身、严格数据校验、单次尝试与队列、Host/Origin/CSRF、子进程 CLI 点击、示例配置与 partial 账本断言。测试只用合成本地数据，无模型或真实外部服务调用；不能证明提供器契约、下游动作已执行或 DSH wake 可用。边界详见 [SKILL](../skills/pstack-make-bot-ui/SKILL.md) 与 [v1.7 验收](verification.zh-CN.md)。

### v1.8：原生 GitHub 草稿入口与官方 IM 连接器探针（均仍 partial）

`plugins/dsh-dbstack-github/` 是单独安装的零第三方依赖本地实验 bundle，搭配操作者另行安装的官方 rc1 webhook/GitHub adapter。补丁三处均在 `DSH_DBSTACK_GITHUB_ENABLED=1` 时才启用；只绑定 `127.0.0.1`。规则只匹配配置仓库的已签名 `issues` `opened/reopened` 非 PR，抽取有界标题/正文/作者/标签/URL/delivery 等 allowlist，转义到不可信 JSON 信封，并强制只读 `permissionPreset`。它创建加载 `pstack-benny-triage` 的草稿 Session；没有写工具、Slack、tracker、公网 HTTPS 边缘/隧道部署、去重、限流或模型完成证明。给已链接本地包声明 peer 依赖会被 pnpm 重排破坏官方模块解析，故官方包作为文档化的单独前置，本地 bundle 无 dependencies/peerDependencies。

[纯规则合同测试](../tests/benny-github-webhook.test.mjs) **7/7**通过（严格配置、过滤、白名单、截断、信封、回调/清理、默认关闭和文档边界）。[真实隔离 runtime 测试](../tests/benny-github-native-runtime.test.mjs) **2/2**通过：一个是拼接 zstd 帧/不完整尾的解码夹具；另一个在临时 `DSH_HOME` 验证坏 HMAC 401、关闭/错仓库合法投递零 Session、匹配投递创建持久化只读 Session 并带原生 webhook provenance、提示与 skill 工具、故意不存在路由 NO_ADAPTER、同一 delivery id 重寄创建第二条 Session。后者同时证明 rc1 根本没有去重。全部是本地合成请求与临时 profile；没有真实模型、外部 GitHub 投递或凭据，没有改真实 profile。

[官方 IM 可用性探针](../tests/bot-ui-native-im.test.mjs) **1/1**通过，仅在设置 `DBSTACK_DSH_CLI` 时运行。临时安装 `@deepseek-ai/dsh-im-bundle@0.4.0-rc.1` 的隔离 home 显示 `platforms:['qq','lark']`、`bots:[]`、`imService:true`，八个 `im_*` 工具全部注册。它只证明服务与工具发现；没有 provisioning、授权/QR、真实 bot 消息或收发测试，空 bot 集的准入策略只来自源码/类型阅读。`make-bot-ui` 仍是 partial，v1.7 中继证据未删除；`automation:benny` 仍缺 Slack、真实边缘/模型质量、写回、去重限流、自动化 setup/repro/发布与无人值守。两项本轮都只追加 `release:v1.8.0` 证据，没有写 `upgradedIn` 或改变计数。实际命令与结果见 [v1.8 验收](verification.zh-CN.md)，对账见 [v1.8](reconciliation-v1.8.zh-CN.md)。

### 角色：隔离 profile 中的原生预设激活及有限行为观察

独立可选 bundle `plugins/dsh-dbstack` 在临时 `DSH_HOME` 的 DSH web profile 通过 `--patch` 挂入。三个预设被 `agentPresets.list()` 列出且模块组合正确，无 `broken`，`inspectCompositions()` 报告的 `leakedServices` 全空。这是配置被宿主接受并激活，不是全行为合规。v1.3 的 bundle 0.5.0 新增官方 `optional-session-search` 组及工具超时配置；隔离激活检查确认五个原生工具已注册。

v1.1 的 bundle 0.4.0 有限真实模型观察保留：Comment Sicko 注释编辑 3/3 达标而完整声明契约仅 1/3；Poteto 首次真实委派失败，修复后单次探索冒烟成功。Poteto 模式在 v1.6 因工作材料和可执行工具补齐而升级，早先的有限行为观察不因此变成普遍合规；Comment Sicko 是实际可调用文件编辑工具加指令约束，并非内核级“只改注释”沙箱。见[原生 bundle](presets.zh-CN.md)与[行为实验报告](../experiments/flashlite-v1/REPORT.md)。

### 其他：静态／程序测试的边界

- 每个适配目录校验许可证、frontmatter 名字、描述、可见性标志、相对链接指向真实文件；选择性测了 Node 决策日志助手与 statechart 启动 usage。
- `statechart` 的 TLC/Lean 执行、Java／mise 外部工具链**未验证**；Node 24 实际打印 usage 并把我们的 `--help` 当未知选项报错，只证明 TS 启动路径到达参数处理，不证明完成证明检查。
- 仍 partial 的一个技能（make-bot-ui）和 benny 自动化保留具体 `residual`，均超过 80 字符。只有追加了相应证据的 recall、setup-pstack、ketchup、ketchup-video 与 poteto-mode 被升级，其他既能被载入也可部分使用的项仍保留缺口；载入或失败冒烟不会自动变成 verified。v1.7 的真实本地中继测试只加强已有 partial 项的证据，没有补齐 DSH 原生 routine/secret/wake，故未升级。v1.8 的原生 GitHub ingress 只加强 benny 的有限只读草稿入口，官方 IM bundle 只证明连接器/工具可见，二者都保留具体残余，均未升级。v1.3 的 recall 报告还记录原生完整事件读取返回隐藏推理，故技能明确要求不引用或公开。
- v1.0 基础证据层没有运行真实子模型；v1.1 与 v1.3 只运行授权的日日新 flash-lite low 小样本，不含付费跨厂商 judge、真实 Slack/tracker 外部写入或完整 pstack 行为等价测试。v1.2–v1.4 `check-runtime` 不调用模型；v1.4 路由测试、v1.5 ketchup 纯逻辑和真实 Edge/FFmpeg 样例测试、v1.6 Poteto 文档/工具与 watcher 测试也都零模型。v1.7 回环中继的纯 Node 本地 HTTP / CLI 测试同样零模型、零真实外部凭据。角色合规与技能效果结果以各自报告为准。

## 规则如何固化

- **每个 adapted 项**要有被载入或激活的 `verification`，且指针能对应到清单／可选 bundle。`verified` 没有证据即失败；`partial-adaptation` 必须有超过 80 字符的明确 `residual`。升级需追加真实证据、更新计数和说明，不删除历史记录。
- **每个 reference-only 或 excluded 项**必须有 `v1.0.0` 的 `finalDecision`、足够长的理由，不能有 `adaptedPath`／`adaptedPaths` 或伪造的实测 `verification`。
- `scripts/verify.mjs` 和 `tests/maintenance.test.mjs` 都检查计数等于逐项实际分组，73 项无遗漏、无未知／待定状态。`tests/native-recall.test.mjs` 另核对 v1.3 原生工具配置、报告计数和升级字段；`tests/pstack-routes.test.mjs` 核对目录校验、授权、文件保留、幂等、漂移与回滚；`tests/ketchup.test.mjs` 核对限制、事实样例清单、词数停留规则、真实图像/视频生产与独立解码，`tests/poteto.test.mjs` 核对 v1.6 文档/边界、54 条 watcher 行为断言、CLI 与只读 worktree 审计；`verify.mjs` 与维护测试同时核对当前聚合及旧版证据；`tests/bot-ui-relay.test.mjs` 另核对真实回环中继行为、示例配置及 make-bot-ui 证据仍为 partial；`tests/benny-github-webhook.test.mjs` 核对草稿规则/文档边界，两个 `*-native-*` opt-in 测试用隔离 DSH 验证原生 GitHub Session 准入及 IM 服务/工具可用性。

## 新增 18 个技能怎么处理

- **7 个自动派生：** `bro`、`in-your-own-words`、`reframe`、`create-verification-skill`、`create-formal-verification-skill`、`maintain-formal-verification-skill`、`statechart`。`scripts/build-pstack-v03.mjs` 保留原许可、规范换行、增加 DSH 前缀、移除隐藏模型标志并重写已存在技能引用。statechart 保留上游 scripts／references（不含其测试）；派生结果不是裸拷上游。
- **11 个手工改写：** `arena`、`automate-me`、`interrogate`、`ketchup`、`ketchup-video`、`maintain-verification-skill`、`make-bot-ui`、`recall`、`setup-pstack`、`swarm`、`teach`。它们不调用不存在的 Cursor 工具，不假设硬编码模型 slug，不伪造独立审查、跨会话检索、视频渲染或无人值守触发。`recall` 在 v1.3 改为原生实现并升级，`setup-pstack` 在 v1.4 加入受管路由契约，`ketchup` 与 `ketchup-video` 在 v1.5 配上并验证本地渲染器后升级，`poteto-mode` 在 v1.6 补齐工作材料/工具后升级；剩余手工文件的缺口仍在。
- **2 个额外 benny 工作流：** `pstack-benny-triage`、`pstack-benny-reproduce` 在账本 `automation:benny` 下；并非第 61、62 个上游技能。源材料是该自动化包的 MIT 技能文档；没有把 watcher 或发布流程冒充为已可无人值守。

## 排除与仍然真实存在的缺口

5 个显式外部引用（`external:deslop`、`control-cli`、`control-ui`、`create-skill`、`autopilot`）由上游明说属于 Cursor 内置或 cursor-team-kit，不在随附源码。v1.0 决定不收录，不把本地 `de-slop`、`skill-creator` 或 DSH GUI 冒充其等价移植。5 组参考资料和上游插件清单只作溯源。理由见历史 [v1.0 最终对账](reconciliation-v1.0.zh-CN.md)，当前计数见 [v1.8 对账](reconciliation-v1.8.zh-CN.md)。

排除和仅参考不是剩余待办；两个 partial 是明确限制交付，也不能被“73/73 已对账”掩盖。上游若变化，见[维护说明](maintenance.zh-CN.md)；复审和适配另开版本，不回写锁定历史。逐项名称、路径、状态、`verification`、`residual`、`finalDecision` 以 `coverage.json` 为准。

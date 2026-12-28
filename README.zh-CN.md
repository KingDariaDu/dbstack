# dbstack

**一套可迁移、对 DSH 原生友好的工程栈。** 方法论来自 [cursor/plugins 中的 pstack](https://github.com/cursor/plugins/tree/main/pstack)。dbstack 保留不可变上游快照和逐项来源，把经过整理的本地技能与 DSH 适配合分层、分版本发布。

> **当前 v1.14.0：Benny GitHub ingress 的可选全局滑动准入限额。** 实验性 DSH rc1 GitHub issues 桥可在原有 opt-in 持久 delivery-ID 账本上加独立滑动限额：以已准入 receipt 时间戳计，窗口内最多1..2048次，窗口不得长于 dedupe TTL；默认关闭，必须同时显式配两个整数与同一绝对账本文件。同ID重复仍优先、不新占配额；窗口满时不同的匹配新 ID 原生 HTTP 仍202，但不建 Session、不写账；过期后新 ID 可准入，已有 Session 不取消。这是本地全局准入上限，不是按报告者公平限流、排队/退避、exactly-once 或真实 GitHub/Slack/tracker 集成。可选日志钩子只接收固定 reason/repository/短摘要；纯 logger 路由测试通过，但真实运行默认 stdout 未显示 info/debug，不断言可见审计。本版零模型调用：纯测 **13/13**、真实隔离原生 **2/2**、默认套件 **92 tests / 80 pass / 12 skipped**、runtime 自检通过。pstack 仍 **73 = 61 verified + 2 partial + 5 reference-only + 5 excluded**；清单97技能、bundle 0.5.0、Matt 账本不重审。见 [v1.14.0 验收](docs/verification.zh-CN.md) 与 [当前对账](docs/reconciliation-v1.14.zh-CN.md)。

[English](README.md) · [v1.14 当前对账](docs/reconciliation-v1.14.zh-CN.md) · [v1.13 历史对账](docs/reconciliation-v1.13.zh-CN.md) · [v1.12 历史对账](docs/reconciliation-v1.12.zh-CN.md) · [v1.11 历史对账](docs/reconciliation-v1.11.zh-CN.md) · [v1.10 历史对账](docs/reconciliation-v1.10.zh-CN.md) · [v1.9 历史对账](docs/reconciliation-v1.9.zh-CN.md) · [v1.8 历史对账](docs/reconciliation-v1.8.zh-CN.md) · [v1.7 历史对账](docs/reconciliation-v1.7.zh-CN.md) · [v1.6 历史对账](docs/reconciliation-v1.6.zh-CN.md) · [v1.5 历史对账](docs/reconciliation-v1.5.zh-CN.md) · [v1.4 路由历史对账](docs/reconciliation-v1.4.zh-CN.md) · [v1.3 历史对账](docs/reconciliation-v1.3.zh-CN.md) · [v1.0 历史对账](docs/reconciliation-v1.0.zh-CN.md) · [逐项覆盖账本](docs/coverage.zh-CN.md) · [v1.13.0 验收存档](docs/verification-v1.13.0.zh-CN.md) · [v1.12.0 验收存档](docs/verification-v1.12.0.zh-CN.md) · [v1.11.0 验收存档](docs/verification-v1.11.0.zh-CN.md) · [v1.9.0 验收存档](docs/verification-v1.9.0.zh-CN.md) · [v1.7.0 验收存档](docs/verification-v1.7.0.zh-CN.md) · [v1.6.0 验收存档](docs/verification-v1.6.0.zh-CN.md) · [v1.5.0 验收存档](docs/verification-v1.5.0.zh-CN.md) · [v1.4.0 验收存档](docs/verification-v1.4.0.zh-CN.md) · [v1.3.0 验收存档](docs/verification-v1.3.0.zh-CN.md) · [v1.2.0 验收存档](docs/verification-v1.2.0.zh-CN.md) · [v1.1.0 验收存档](docs/verification-v1.1.0.zh-CN.md) · [v1.0.0 验收存档](docs/verification-v1.0.0.zh-CN.md) · [原生角色预设](docs/presets.zh-CN.md) · [v0.3.0 验收存档](docs/verification-v0.3.0.zh-CN.md) · [v0.2.0 验收存档](docs/verification-v0.2.0.zh-CN.md) · [v0.1.0 验收存档](docs/verification-v0.1.0.zh-CN.md)

## 新设备：先在隔离 home 试用

需要 Node.js 20 或更新版本，无 npm 依赖；核心安装与校验只需要 Node。可选 ketchup 小图另需本机 Edge/Chrome 可执行文件，视频还需 FFmpeg 与 FFprobe；生成前先确认工具可用，缺失时按各技能说明回退，不伪造产物。v1.5 在 Windows、Node 24.15.0、Edge 159、FFmpeg/FFprobe 9.0.2 实测，零模型调用。v1.4 路由契约与运行时自检另在 Windows + DSH `0.4.0-rc.1` 实测；更早证据保留各自记录的 `0.4.0-alpha.1` 运行。 v1.6 在 Windows、Node 24.15.0、Git Bash 与已认证 GitHub CLI 的只读查询上实测；watcher 的 Node 原生 TypeScript 执行需要 Node 22.18+，核心安装与校验仍要求 Node 20+。本轮 Poteto 移植零模型调用。v1.7 追加 Node 24.15.0 / Windows 回环中继测试，只使用合成本地接收端；未调用真实外部服务或模型。v1.8 的 GitHub issue ingress 单独安装，只在隔离的 DSH 0.4.0-rc.1 home 中用本地合成签名请求和故意不可用的模型路由测试；另有官方 IM bundle 服务/工具隔离探针。没有真实模型、真实提供器、GitHub 外网入口或已安装 profile 变更。

```powershell
git clone --branch v1.14.0 --depth 1 https://github.com/KingDariaDu/dbstack.git
cd dbstack
node scripts/verify.mjs
node scripts/install.mjs --home D:\temp\dsh-dbstack --dry-run
node scripts/install.mjs --home D:\temp\dsh-dbstack
node scripts/doctor.mjs --home D:\temp\dsh-dbstack --json
```

要检查真实安装而无需调用模型，运行 `node scripts/check-runtime.mjs`（或 `npm run check-runtime`）；加 `--json` 可获得机器可读结果。它从 `PATH` 或 `DBSTACK_DSH_CLI` 查找 `dsh.cmd`，再从该安装推导运行时可执行文件和 `resources/app.asar`。非默认布局可传 `--dsh-cli`、`--dsh-node` 或 `--app-asar`，详细参数与时限见 `--help`。退出 `0` 表示三项检查全通过，`2` 表示检查失败或无法验证运行时，`1` 是用法错误。它检查仓库完整性、已安装技能载入和预设组成，不是 LLM 行为评测。

省略 `--home` 时目标是 `$env:DSH_HOME` 或 `~/.dsh`。技能安装器只写选定 home 下的 `skills/<名称>/`、`dbstack/state.json` 以及备份和事务目录；不会改 DSH profile、不会自动安装插件，也不写账号、凭据、会话或缓存。写盘后运行中的 DSH 是否重新加载技能发现由宿主决定，请重启后在真实会话里确认。

同名同内容且未受管的技能原样保留；未受管冲突默认拒绝，`--force` 先备份再替换，`--uninstall` 可恢复备份；受管技能的本地修改默认保留。详见 `node scripts/install.mjs --help`。

## 交付内容与验证层级（v1.7 当前账本；保留此前证据层级）

| 组件 | 实际交付与边界 |
|---|---|
| 本地精选与原基线及 Matt 改编 | 21 个原精选沿用 v0.1；另保留 v1.8 的既有 Matt 八项基线。Matt 来源新增14项适配：v1.9 的 `wait-what`（user-only）；v1.10 的 `writing-for-agents`、`research`、`retro`（user-only）、`prototype`；v1.11 的 `to-spec`、`to-tickets`、`triage`、`implement`、`ask-matt`（均 user-only）；v1.12 的 `grill-me`、`handoff`、`teach`、`to-questionnaire`（均 user-only）。都只在来源、结构、静态边界与调用策略范围 verified，不当成模型行为或自动集成已验证。 |
| pstack 全部 60 个上游技能 | 24 条原则、v0.2 的 18 个核心、v0.3 的 18 个，统一用 `pstack-<上游名>`。**59 个技能 verified，1 个技能 partial；60 个入口都已适配并可被发现、载入。** 逐项以 `coverage.json` 为准。 |
| v0.3 新增 18 个技能 | `arena`、`automate-me`、`bro`、`create-formal-verification-skill`、`create-verification-skill`、`in-your-own-words`、`interrogate`、`ketchup`、`ketchup-video`、`maintain-formal-verification-skill`、`maintain-verification-skill`、`make-bot-ui`、`recall`、`reframe`、`setup-pstack`、`statechart`、`swarm`、`teach`。其中 7 个由上游文本派生，其余为手工 DSH 版（含 v1.3–v1.5 升级）。 |
| 剩余一个技能部分适配 | `pstack-make-bot-ui` 在 v1.7 新增面向已有接收端、由用户手动启动且经过测试的本地中继；DSH 仍无原生 Cursor webhook/routine 创建器、secret-request 界面或 Grok wake 管线，中继没有补齐这些缺口。`pstack-poteto-mode` 在 v1.6 追加证据后升为 verified；recall、setup-pstack 与两个 ketchup 技能分别在 v1.3–v1.5 升级。有限验证不等同于所有情况下行为等价。 |
| benny 两个按需工作流 | `pstack-benny-triage`、`pstack-benny-reproduce` 由 pstack 自动化 MIT 材料手工改写；只在用户选定报告或授权复现时调用，没有后台监听，没有 Slack 状态回写、tracker 适配或自动发布。自动化包整体仍是 `partial-adaptation`。 |
| 可选原生 bundle `dsh-dbstack` v0.5.0 | 配置型独立 bundle，在 `plugins/dsh-dbstack/`；贡献 **DBStack Engineering**、**Poteto Agent (dbstack)**、**Comment Sicko (dbstack)** 三个预设，并组合官方的原生会话检索工具组。技能安装器不会自动安装，也不改已有 standard 会话预设。保留 Comment Sicko 的完整适配契约和去掉阻塞性宿主 Cordis introspection 的 Poteto 委派；Engineering 标准工具保持。 |
| 运行时载入与激活证据（v1.0 基础） | 安装的 DSH `0.4.0-alpha.1` 文件系统提供器发现 83、载入正文 83；60 个 `pstack-*` 全部 `modelInvocable:true`、`userInvocable:true`。隔离 web profile 启动可选 bundle 后，三个预设全部列出且模块组合正确，无 broken、无 leakedServices。该层证据本身没有调用模型或子 Agent。 |
| 小样本真实模型行为证据（v1.1 新增） | 独立临时 profile、仅授权 flash-lite low。TDD 每臂 3 次：全部正确、treatment 加载技能 3/3、先测红绿 1/3 对 3/3、严格完整 TDD 1/3 对 2/3；无正确率优势结论。[报告](experiments/flashlite-v1/REPORT.md)逐项列出偏差。原生 Poteto 首次实际委派因 `tool-cordis` 等待而失败，已丢弃为行为证据；修复后的新会话成功。Comment Sicko 的编辑结果 3/3，但首次签名与报告边界各有偏离，完整契约 1/3。 |
| 原生跨会话召回（v1.3 新增） | `pstack-recall` 使用五个 DSH 原生只读工具：`session_search`、`session_event_search`、`session_trace`、`session_event_trace`、`session_event_read`；它们按精确工作区授权并始终排除发起查询的当前会话。一个全新临时 `DSH_HOME` 里仅预先写入合成事实，第二个真实 flash-lite low 会话加载技能后检索，取回了 square widgets、保留 audit log、原型已检查但未交付；因为空工作区没有实际产物，模型正确把该状态标为 reported/unverified。隔离激活检查还确认可选 bundle 已注册全部五个工具。这只是小历史验证，不证明超大真实历史总能及时索引。 |
| 受管的 pstack 路由（v1.4 新增） | `skills/pstack-setup-pstack/scripts/pstack-routes.mjs` 用捕获的真实可选目录结构校验 `provider` / `model` / `reasoning_effort`，拒绝不可用或有歧义的值，为九个 pstack 角色输出有序策略。apply 必须显式批准并指定 home；写入该 home 的 always-applied `AGENTS.md` 中受限的 `dbstack:pstack-routes` 块及 `pstack-routes.json`。隔离测试覆盖保留无关指令和 CRLF、未知提供器/模型/effort、未授权不写、幂等、漂移、修复与移除。没有改真实桌面 home，没有调用模型。 |
| 确定性小图与字幕视频（v1.5 新增） | `skills/pstack-ketchup/scripts/ketchup-visual.mjs` 校验作者声明的有向无环事实（2–6 框，每标签至多八词），经本地 Edge/Chrome 确定性输出 1280×720 SVG/PNG；随包样例是作者声明的流程示意图，不是截图。`skills/pstack-ketchup-video/scripts/ketchup-video.mjs` 接受 1–10 张 PNG/JPEG、显式字幕与标签清单，在图片下方独立条烧录字幕并合成 H.264/yuv420p、30 fps、fade/cut、静音 MP4。时长把字幕词加上相对紧邻前页新增的显式标签词，以 `ceil(newWords/3)` 秒要求纯停留，fade 不计；检验实际解码帧顺序、停留与字幕像素。随包样例 15.600 秒、468 帧，实测纯停留 8.100/3.166667/4.066667 秒，对应要求 8/3/4 秒；所有实际帧已人工检查。边界：需本机工具，不含 OCR、音频、任意动画或普适语义证明。 |
| Poteto 工作材料与 watcher（v1.6 新增） | `skills/pstack-poteto-mode/` 包含适配 DSH 的全部 22 份上游 playbook、worker 规则、委派与注释审计说明、原上游分诊参考和 DSH 改编对照表。`scripts/watch-pr/` 用无依赖的 Node 22.18+ CLI 与 54 条行为断言替代 Commander 和 Bun 测试/依赖引导；`watch-pr` 仍通过认证的 `gh` 读取，自身代码只读。`worktree-audit.sh` 仅看 git、只读且保守：夹具中干净已合并→safe、干净未合并→review、有跟踪修改→hold-wip；不猜聊天活跃状态。本轮真实 Git Bash 审计没有 jq，因此该次 PR 附加信息不可用；另一次实时只读 `gh` 查询正确返回 `cli/cli#1` 已合并。 |
| 独立回环 bot UI 中继（v1.7 新增） | [`pstack-make-bot-ui`](skills/pstack-make-bot-ui/SKILL.md) 随包提供零依赖 Node 20+ [`scripts/bot-ui-relay.mjs`](skills/pstack-make-bot-ui/scripts/bot-ui-relay.mjs)，只面向已存在的接收端。严格配置 1–12 个固定动作及环境变量引用（不接受明文字段），仅绑定 `127.0.0.1`，提供禁外部资源/禁脚本 CSP 的页面，检查精确 Host、可选 Origin、每进程随机 CSRF 与有限表单正文。点击后仅一次出站 POST，不跟随重定向，只把 HTTP 200 当确认；其它结果在返回 502 前将同一序列化 payload 追加并 fsync 到队列，不重试，也没有自动 drain worker。6 项测试用真实本地回环 HTTP 与启动的 CLI 验证；这是有限本地夹具，不是真实提供器已确认。[示例配置](skills/pstack-make-bot-ui/examples/relay-config.example.json)、[测试](tests/bot-ui-relay.test.mjs)。 |
| 可执行的无模型运行时自检（v1.2） | `node scripts/check-runtime.mjs` 做三项只读检查：仓库校验；安装的 DSH 文件系统提供器报告 **83/83** 正文载入、**81** 个允许模型调用、**83** 个允许用户调用、**62/62** 个 pstack 条目允许模型调用，只有两个本地精选用户专用技能对模型隐藏；隔离原生预设回归 **1 个测试，1 通过，0 失败，0 跳过**。JSON 记录 `modelCalls: 0` 与 `writesToInstalledProfileOrSkills: false`。 |
| 安装、诊断、测试 | 自动测试在隔离 home 安装全部 83 个，doctor 全通过，第二次安装 `changed:0` 且状态文件逐字节相同；还覆盖冲突备份恢复、受管升级、本地修改保护。普通 Node 默认套件仍把两个 asar 提供器用例和一个 CLI 激活用例显式 opt-in；新增自检通过安装自身的 asar 运行时跑真实提供器与隔离预设回归，不改变这些默认跳过项。 |
| v1.7 当前对账 | 73 项都有终态、证据或明确的排除理由。5 组参考只作参考，5 个上游明确引用的外部项目不收录；仍保留 2 个部分适配件（`pstack-make-bot-ui` 与 `automation:benny`）。v1.7 仅向 make-bot-ui 追加有限的本地中继证据，不升级任何状态；Poteto 是 v1.6 追加证据后升级，先前 recall、setup-pstack、两个 ketchup 技能也各自升级。详见[当前对账](docs/reconciliation-v1.7.zh-CN.md)、[v1.6 历史对账](docs/reconciliation-v1.6.zh-CN.md)与 [v1.5 ketchup 历史对账](docs/reconciliation-v1.5.zh-CN.md)。 |
| 维护入口 | `node scripts/check-upstream.mjs` 只读比较锁定 commit 与上游 `main`；发现漂移退出 3，不改任何文件。`node scripts/check-runtime.mjs` 是安装运行时回归入口；校验器与测试强制当前账本闭合，隐私扫描覆盖 `experiments/`。可选预设 bundle 独立版本 `0.5.0`，随栈 `1.8.0` 发布；实验性 GitHub ingress 是另装且默认关闭的独立插件，详见其安装说明。 |
| 伴侣插件 | [dsh-persistent-mode v0.7.0](https://github.com/KingDariaDu/dsh-persistent-mode) 在独立仓库和 Release；dbstack 只引用，不自动安装。 |

### 可选原生角色预设：需要你明确安装

技能安装器 **不安装** npm/插件 bundle。在信任的本地 clone 中，可通过 DSH 插件管理器的 `install_bundle`，把 `target` 指向该 clone 下的 `plugins\dsh-dbstack` 绝对路径；也可以在会话里明确说“从 `<我的仓库绝对路径>\plugins\dsh-dbstack` 安装本地插件包，装完重启”。安装后要重启 Host（只刷新浏览器不够），新开会话再选 dbstack 预设。细节见 [原生角色预设](docs/presets.zh-CN.md)。

- **DBStack Engineering**：完整工程工具集，加两个需要显式委派的工具 `poteto_agent`、`comment_sicko`。现有 standard 会话不会被改掉。
- **同一可选 bundle 还提供原生会话检索**：包含官方的 `optional-session-search` 组、`:memory:` SQLite 索引和读取同工作区旧会话的工具。若想用 `pstack-recall` 搜索历史，需要明确启用该 bundle；技能会识别工具缺失或调用失败，退回并声明有限摘要。不会用直接读原始会话文件绕过工作区授权。原生完整事件读取可能返回隐藏推理，技能明确禁止引用或公开它。
- **Poteto Agent (dbstack)**：角色先通过 DSH `skill` 工具读 `pstack-poteto-mode` 并按需使用适用原则，再在授权范围内工作。v0.4.0 去掉可选委派中不必要的宿主 introspection，保留普通 coding 工具。v1.6 起模式中已包含全部适配 playbook、worker 规则与 watcher 工具；可选预设仍是普通 DSH 角色契约，不等于上游命名云端 agent，也不证明模型总能服从。
- **Comment Sicko (dbstack)**：只挂载读取／搜索、技能读取和文件编辑，写新文件、apply patch、读图关闭。角色指令是审计当前范围、删除越界注释及报告需要重构的代码位置，不许改应用代码。最小工具集降低了误写风险，但不是技术上无法改代码的安全沙箱；真实 heldout 编辑 3/3 达标，不能推出低 effort 下每次完整服从。

## 来源、含义和边界

- **不可变上游：** cursor/plugins commit `3f7f415a493a0d5d42c8a178469f0146e8e7f6a1` 的 pstack v0.15.51 原样保留，643 文件、MIT。`upstream/pstack/` 仅供溯源，安装器不会把它当技能装进去。
- **命名空间：** 所有上游技能适配为 `pstack-<上游名>`，不覆盖本地精选。适配移除了上游的 `disable-model-invocation: true`；名字、描述、方法、许可和证据在 [stack.json](stack.json) 与 [coverage.json](coverage.json)。v1.4 的 setup-pstack 升级要求用户显式批准并改写 always-applied 指令块，不构成硬性调度拦截。
- **状态阈值：** 普通技能 `verified` 的起点是 DSH 接受、发现、载入且开放模型调用；角色 `verified` 指隔离 profile 中预设激活、模块组合符合预期、没有报告 broken 或泄漏服务。v1.3 对 recall 追加真实原生工具运行；v1.4 对 setup-pstack 要求路由参数经真实目录校验及隔离受管文件测试；v1.5 对两个 ketchup 技能要求真实排版出图 / 产出并检验视频；v1.6 对 Poteto 要求适配文档与工具清单齐全，并通过有限 watcher、CLI 和 worktree 审计检查。v1.7 为 make-bot-ui 追加有限的真实回环中继测试，但不升级该项：原生 routine、凭据界面与 wake 边界仍在。v1.1 的行为观察没有升级任何状态。`partial-adaptation` 必须保留 `residual`。任何状态或小样本都不等于模型总会遵守、索引总能成功或与上游完全等价。当前合计 61 verified、2 partial、5 仅参考、5 上游显式排除。
- **不复制私人环境：** 凭据、cookie、会话、私人 AGENTS 规则、账号、缓存、机器例外都不入库。第三方许可原样保留。`statechart` 随包带 MIT 许可的上游脚本和参考（不带其测试）；Node 24 下仅验证启动脚本能打印 usage／报未知 `--help`，没有执行 TLC/Lean 证明，也没验证外部 Java、mise、TLC、Lean 工具链。
- **其余账本项：** 73 项全部定性：61 verified、2 partial、5 仅参考、5 上游显式外部排除，无待审项。五个外部引用是上游说明属于 Cursor 内置或 cursor-team-kit、并不在 pstack 源码的能力；本地精选 `de-slop`、`skill-creator` 有独立来源，不冒充其等价移植。

## 路线与发布

- **v0.1.0 基础（已发布）**：本地精选包、来源账本、校验器、安装器和 doctor。
- **v0.2.0 pstack 核心（已发布）**：42 个带命名空间的适配；41 个发现／载入验证，1 个部分。
- **v0.3.0 剩余技能与原生协作、可选预设、benny 工作流（已发布）**：新增 18 个技能入口；全部 60 个上游技能有适配和明确状态；三个原生预设激活、两个部分自动化工作流。
- **v1.0.0 锁定上游上的最终对账（已发布）**：每项账本条目有终态和依据；加入只读上游漂移检查与回归。七个部分适配和五组明确排除继续如实保留，不冒充已交付；上游若变化，另做锁、审计与独立验证发布。
- **v1.1.0 真实模型观察与角色修复（已发布）**：用授权的日日新 flash-lite low 做预注册小样本 TDD 对照、Comment Sicko 未调参确认和 Poteto Agent 真实委派。修复 Comment Sicko 过简 persona 与 Poteto 委派中的宿主工具阻塞，bundle 升为 0.4.0，并公开脱敏证据与失败记录。没有升级账本状态、没有宣称质量提升或全角色稳定合规。
- **v1.2.0 可迁移的无模型运行时自检（已发布）**：新增 `scripts/check-runtime.mjs`、asar 感知探测和可执行回归。命令依次运行仓库校验、真实已安装提供器检查、在临时 `DSH_HOME` 激活可选预设，并给出机器可读证据；全程零模型调用。技能、上游源码、bundle 配置和账本终态均未改，也不取代 v1.1 的有限行为证据。

- **v1.3.0 通过可选 bundle 原生跨会话召回（已发布）**：加入官方工作区授权会话检索组，围绕五个原生工具重写 `pstack-recall`；只把 recall 升为 verified，附小样本 flash-lite 真实证据、脱敏轨迹和明确的超大历史／运行时限制。栈 1.3.0，bundle 0.5.0。
- **v1.5.0 ketchup 确定性小图与可验证字幕视频（已发布）**：新增本地 Node/Edge 图像渲染与 Node/Edge/FFmpeg 静音视频工作流，带真实随包样例、人工可读的帧证据与逐页实测停留。该版只把 `skill:ketchup` 和 `skill:ketchup-video` 升为 verified，当时账本为 **60 verified、3 partial**；没有新增模型调用、音频、OCR、任意视觉或 bundle 变更，具体限制写入技能。
- **v1.4.0 受管 pstack 路由策略（已发布）**：新增 `pstack-routes.mjs` 与重写的 `pstack-setup-pstack` 流程：从真实目录发现路由、提出显式角色和候选池、要求批准，只写用户级 `AGENTS.md` 的 `dbstack:pstack-routes` 受管块与 `pstack-routes.json`；检测漂移、可修复或移除且不碰无关文本。该版只把 `skill:setup-pstack` 升为 verified，未实现调度器拦截或 Cursor 档位到 effort 的自动换算。

## 许可

dbstack 自写部分 MIT；第三方精选技能保留各自 MIT 或 Apache-2.0 声明；改编的 pstack 材料为 MIT，Copyright (c) 2026 Lauren Tan，每个适配目录附许可。默认参考 DSH standard 预设的模板只用于组合可选 bundle，归属与范围见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

[问题与反馈](https://github.com/KingDariaDu/dbstack/issues)
- **v1.8.0 实验性原生 GitHub triage 草稿入口与 IM 可用性探针（本次发布）**：新增 `plugins/dsh-dbstack-github`（默认关闭、零依赖规则/本地 bundle，官方 rc1 webhook 前置另行安装）、操作/安全 README、7 项规则合同测试及含拼接 zstd 会话解码的真实隔离原生测试（2 个用例）。匹配的签名 opened/reopened issue 事件创建只读 `pstack-benny-triage` 草稿 Session，带原生 webhook 来源；没有真实模型、公网边缘、去重、tracker/Slack 写入或 repro 唤醒。另有官方 IM bundle 隔离探针（`qq`/`lark`、八个工具、零 bot），不做 provisioning 或真实消息。两个 partial 均保留，账本 **61 verified、2 partial**；83 技能与可选 bundle 0.5.0 未变。
- **v1.7.0 独立回环 bot UI 中继，原生 wake 边界保留（上次发布）**：为已存在接收端新增严格配置、环境变量凭据、Host/Origin/CSRF 边界与 fsync 失败队列的本地中继。6 项真实回环 HTTP / CLI 测试通过；仅给 `skill:make-bot-ui` 追加有限证据，仍为 partial，账本保持 **61 verified、2 partial**。未新增模型调用、外部服务确认、routine 创建、凭据界面或 wake。
- **v1.6.0 Poteto 全套材料与 Node 原生 watcher（上次发布）**：把全部 22 份上游 playbook、worker 及角色/说明材料改写适配为 DSH；随包无依赖 watcher CLI、Node 测试适配器测试与仅 git 的只读 worktree 审计。仅 `skill:poteto-mode` 追加证据后升为 verified，账本为 **61 verified、2 partial**；没有模型调用或 GitHub 写入。Cursor 云端持久性、team-kit 命令与隐藏原则叶子技能继续明确标为边界，不冒充等价能力。

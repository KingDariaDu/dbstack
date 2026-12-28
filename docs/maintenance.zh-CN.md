# 维护、溯源与再发布

## 锁定上游

- 上游真源：https://github.com/cursor/plugins/tree/main/pstack 。`backnotprop/pstack` 是独立镜像，不作为真源。
- 锁：`upstream/UPSTREAM.json`。哈希对 `upstream/pstack/` 全部常规文件按相对 POSIX 路径排序，逐项更新“路径 + NUL + 字节 + NUL”；不跟随符号链接。文件数、字节数与版本一并核对。
- `upstream/pstack/` 保持原样，不直接修或升级；修改在适配层，映射与实测写进 `stack.json`／`coverage.json`。`.gitattributes` 禁止行尾转换，确保跨平台取出的快照一致。

## 只读上游漂移检查与更新检查单

- 日常先运行 `node scripts/check-upstream.mjs`（可加 `--json` 或 `--remote-head <40位commit>`）。它用 `git ls-remote` 只读查看 cursor/plugins `refs/heads/main`，与 `UPSTREAM.json` 固定 commit 比较；退出 `0`＝本次观察一致，`3`＝上游已移动、需要重审，`2`＝查询失败，`1`＝参数错误。JSON 中 `automaticChanges:false`；脚本没有升级、写锁或改技能的路径。查询失败不等于漂移，HEAD 一致也不保证 pstack 子目录内容等价。
- `tests/maintenance.test.mjs` 用注入的完整 commit 离线覆盖 current／drifted 和退出码，并核对检查前后锁与快照未变。真实网络检查的证据只在发布记录里声明当时观察。上游移动时保持现有锁定，按下面清单在新版本复审；不要为让检查变绿而改锁。

## 更新检查单

1. 确认新上游 commit 与 pstack 版本，保留旧锁、旧账本和旧验证记录用于比较。
2. 审阅新增、删除、改名、许可证变化，重生成快照锁；新增与消失项都要有来源和去向，不能悄悄丢失。
3. 把“上游已有”“dbstack 已适配”“在哪个 DSH 版本实测到哪一步”分开记录。`verified` 只能由能复查的证据支撑；行为没测就不写行为已验证。
4. 运行 `node scripts/verify.mjs` 和 `node --test tests/*.test.mjs`；在隔离 `--home` 做全新安装、doctor、幂等、升级、本地修改保护、冲突和回滚；用真正 DSH 运行时重跑 opt-in 探测；从 v1.2 起可先运行 `node scripts/check-runtime.mjs`（或 `npm run check-runtime`），它不需模型即可串行跑仓库校验、安装提供器和隔离预设激活。发布证据仍须记录实际版本、结果与时间。
5. 单独提交、annotated tag、推送、创建非草稿 GitHub Release，再从公开标签全新克隆复验；没有实际交付就不为凑版本号发空壳。

## 技能适配维护（v0.2 与 v0.3）

- 构造脚本读不可变上游与覆盖账本：`scripts/build-pstack-v02.mjs` 负责 v0.2 的 30 个派生技能；`scripts/build-pstack-v03.mjs` 负责 v0.3 的 7 个派生技能与每个新目录的 MIT 许可。两边都有真正的手工改写集合，不要整棵复制到 `skills/`；那会把隐藏模型调用的 frontmatter、Cursor 工具和不存在的引用带进来。
- v0.2 手工：`architect`、`benchmark-checklist`、`blast-radius`、`correct`、`figure-it-out`、`how`、`no-comments`、`no-prose`、`poteto-help`、`poteto-mode`、`reflect`、`show-me-your-work`。
- v0.3 手工：`arena`、`automate-me`、`interrogate`、`ketchup`、`ketchup-video`、`maintain-verification-skill`、`make-bot-ui`、`recall`、`setup-pstack`、`swarm`、`teach`；另外 `pstack-benny-triage`、`pstack-benny-reproduce` 改编自 MIT benny 自动化包，不是新增上游技能。
- 原则：只承诺当前 DSH 真有的工具；无独立子 Agent、渲染器、记忆源、网络或权限时说明没有执行或给诚实回退。不引入硬编码付费模型、不自动路由付费调用、不从聊天或日志挖秘密。
- `pstack-show-me-your-work/scripts/log.mjs` 是有测试的随包程序；`pstack-statechart/scripts/` 和 references 来自上游 MIT（不随其测试）。修改 statechart 后重建/测试启动行为还需单独验证真正 TLC/Lean，不可拿 usage 当证明。
- 修改派生的规则后重跑构造、校验、提供器探测、配置激活、自动测试和安装验收；不要保留 v0.2 的时间戳或计数当 v0.3 证据。

## 覆盖账本与部分适配

- `coverage.json` 是机器可读真源。v1.0 最终对账的 73 项为：56 `verified`、7 `partial-adaptation`、5 `reference-only`、5 `excluded-upstream-external`，未对账 0。全部 60 个上游技能有 `adaptedPath`；另有 2 个原生角色、1 个 benny 自动化适配项，共 63 项有指针。54 个技能 verified、6 个技能 partial；加 2 个角色 verified 和 1 个自动化 partial，共 56 verified／7 partial。安装目录有 83 个。v1.1 只向 `skill:tdd`、`skill:poteto-mode`、`agent:poteto-agent`、`agent:comment-sicko` 的 `verification` 追加独立标注的有限真实模型观察，`release:'v1.1.0'`，不改变计数、旧状态、旧证据或 `finalDecision`。更新 `verificationMeaning` 解释两层证据，行为偏差和无效尝试在 `experiments/flashlite-v1/REPORT.md` 保留。不要把追加证据解读为整类角色在所有任务已达到完全合规；若未来要以此升级 partial/verified，必须另定可复查标准与发布。v1.2.0 的无模型自检不新增或改写覆盖观察、状态与计数，只把 runtime 证据做成可重跑工具。**v1.5.0 当前为 60 verified、3 partial、5 reference-only、5 excluded-upstream-external；技能为 58 verified／2 partial。** v1.3 只升级 recall，v1.4 只升级 setup-pstack，v1.5 只升级 `skill:ketchup` 与 `skill:ketchup-video`：分别追加实际原生工具/受管契约/图像与视频生产的证据，释放过时的残余说明但保留边界。v1.1 的旧观察、旧状态与 `finalDecision` 没有删除。 **v1.6.0 当前为 61 verified、2 partial、5 reference-only、5 excluded-upstream-external；技能为 59 verified／1 partial。** v1.6 只把 `skill:poteto-mode` 升为 verified：全部 22 份适配 playbook、worker、参考与无 Bun 依赖的 Node watcher 已随包，[tests/poteto.test.mjs](../tests/poteto.test.mjs) 实跑 54/54 watcher 行为断言、CLI 检查和只读 Git Bash worktree 夹具，另有只读 gh 查询。它证明有限工具/文档行为，不是模型合规或 GitHub 写授权；旧发现、模型观察与 v1.1 记录保留。 **v1.7.0 仍为 61 verified、2 partial、5 reference-only、5 excluded-upstream-external；技能为 59 verified／1 partial。** **v1.8.0 维持同一计数，两个 partial 仍不升级。** v1.8 追加独立可选的 `plugins/dsh-dbstack-github` 规则、操作 README 和隔离 rc1 原生 GitHub Session 测试（先另装官方 rc1 webhook/GitHub adapter；本地链接包不加依赖，以避免 pnpm 重排破坏官方模块解析），以及官方 IM bundle 服务/工具探针。它们只证明草稿入口/连接器发现，不证明真实模型/GitHub 公网交付/IM 收发或完整 Cursor parity；没有改真实 profile。 v1.7 只向 `skill:make-bot-ui` 追加独立的 Node 回环中继行为证据（6/6）：严格配置、环境变量凭据、真实本地 HTTP、Host/Origin/CSRF、单次发送、fsync 失败队列与 CLI；不升级该 partial，因为它仍无原生 routine 创建、secret-request 界面或 wake。
- 当前仅一个部分技能：`pstack-make-bot-ui`（无 DSH 的 Cursor 式 routine／secret-request／wake 等价管线）。`automation:benny` 为部分：只改了两个显式、有权限边界的手工工作流，没有无人值守 Slack／tracker。`pstack-recall` 在 v1.3.0 已由原生会话工具补到 verified；`pstack-setup-pstack` 在 v1.4.0 因受管路由契约和隔离测试升级；`pstack-ketchup` 与 `pstack-ketchup-video` 在 v1.5.0 因真实本地渲染工作流和检查升级；`pstack-poteto-mode` 在 v1.6.0 因活动材料/工具补齐与有限行为测试升级。不能再抄旧表把它们算 partial，也不能把 v1.6 当作模型普适合规。v1.7 为 `pstack-make-bot-ui` 配备由用户启动的独立回环中继与真实本地测试，但原生 routine/凭据通道/wake 缺口未补，仍为 partial；`automation:benny` 未变。
- 不要为保证“全 verified”而改状态。未来补上真正缺口时另写证据、更新 residual；仍缺就保留 partial 或明确不可用。上游 5 个显式外部引用已是 `excluded-upstream-external`，5 组参考资料为 `reference-only`；每项有 `v1.0.0` 的 `finalDecision` 理由，都不算随包功能。`summary.statusVocabulary` 不再保留待审项，`verify.mjs` 与维护回归禁止新增未分类或没有依据的最终排除。
- `tests/pstack-v02.test.mjs`、`tests/pstack-v03.test.mjs` 的提供器用例由 `DBSTACK_DSH_PROVIDER` 启用；普通系统 Node 若不具 asar 能力会显式跳过，跳过不是通过。要用能载入安装模块的 DSH 运行时做实际探测，记录时间与结果；修改断言或正文导致证据不再支持时必须降级。

## 可选预设 bundle 维护

- `plugins/dsh-dbstack` 是可选、配置型 bundle，包名 `dsh-dbstack`，有独立组件版本。v0.3.0 的旧预设随栈 v1.0.0 发布；v1.1.0 的 bundle 是 `0.4.0`，v1.3.0 为 `0.5.0`；校验器要求包版本与清单 `optionalBundles[0].version` 一致，不要求等于栈版本。`scripts/templates/dsh-standard-plugins.v0.4.0-alpha.1.yml` 是从安装的 `@deepseek-ai/dsh-web-app` `presets/standard.patch.yml` 提取的 MIT 模板；`node scripts/build-dsh-bundle.mjs` 生成配置。DSH 升版必须先重审新模板、模块名、persona、工具配置与 preset API，不能盲换模板。
- 生成后检查三个预设：DBStack Engineering 保留 standard 工具（包括标准 `tool-cordis`）并仅在那里添加 `poteto_agent`、`comment_sicko` 两个固定角色的 subagent 委派工具；Poteto 角色去掉宿主专用 `tool-cordis`、保留普通 coding 工具并加载精简 `pstack-poteto-mode`；Comment Sicko 工具表面限定 persona、tool-fs、tool-fs-search、skill-filesystem、tool-skill，write/applyPatch/readImage 关闭但 edit 开启。移除 Poteto 的 introspection 是针对真实 `waiting for cordisInspect` 失败的修正，不要把它加回或声称模块激活测试已经覆盖子会话启动。
- **不是安全沙箱：** 文件编辑工具仍能改代码；指令约束不能替代宿主权限、测试、diff 审查。不要把角色描述改成已实现内核级 comments-only 强制。
- 技能安装器不安装 bundle、不改用户 profile。组合激活仍用临时 `DSH_HOME` 和显式 `--patch`，`tests/dsh-presets.test.mjs` 由 `DBSTACK_DSH_CLI` 启用；它只证明预设激活与模块组合，不调用模型或子 Agent。真实角色行为评测另记于 `experiments/flashlite-v1/`，带有自己的模型/overlay 边界，不替代激活回归；修改生成后的 persona 或插件块必须重建并重跑两层相关检查。v1.2.0 沿用 0.4.0，不改角色配置；v1.3.0 增组不改三个预设的模块列表，也不宣称完成了桌面插件管理器安装验收。
- 安装 bundle 后必须重启 Host；只刷新客户端不可靠。实际插件管理器安装流程没有在本 bundle 上验收前，不要写成已验证。

## 无模型运行时自检维护（v1.2）

- 日常回归：`node scripts/check-runtime.mjs` 或 `node scripts/check-runtime.mjs --json`。零依赖、无模型、无凭据读取，也不应写 DSH home；预设子进程显式在临时 `DSH_HOME` 中运行并在结束后清理。它报告 `modelCalls: 0` 和 `writesToInstalledProfileOrSkills: false`，含义是这条自检路径的设计与验收范围，不是对任意宿主进程的文件系统审计。
- 发现顺序：launcher 可由 `--dsh-cli`、`DBSTACK_DSH_CLI` 或 `PATH` 的 `dsh.cmd` 指定；默认从其目录形态推导同安装的 `DeepSeek Harness.exe` 与 `resources/app.asar`。非标准布局用 `--dsh-node`、`--app-asar` 覆盖。不要把它改成猜硬编码安装目录或自动查找账号。用法错误退出 1；运行时缺失或任一检查失败退出 2；三项全部通过退出 0。
- 三层证据分别检查：`scripts/verify.mjs` 的仓库与账本校验；`scripts/probe-skills.mjs` 在安装的 DSH 自带 Electron-as-Node 运行时中导入打包的 `dsh-skill-filesystem` 提供器，先 `list` 再对每项 `get`，校验候选数、正文载入数、名字、用户/模型可见性和对模型隐藏名单；`tests/dsh-presets.test.mjs` 通过真实隔离 CLI 核对三个预设的配置激活，子进程需清除继承的 `NODE_TEST_CONTEXT` 以免内层测试被递归跳过，并要求解析到恰好 1 测试通过、0 跳过。
- 普通系统 Node 不能直接载入安装目录的 asar 模块；因此 `tests/pstack-v02.test.mjs`、`tests/pstack-v03.test.mjs` 的提供器用例仍保留显式 opt-in，`tests/dsh-presets.test.mjs` 仍由 `DBSTACK_DSH_CLI` 启用，不能把普通套件的 3 个 skip 写成通过。`tests/runtime-check.test.mjs` 则可在找到 DSH 时实际跑自检，并在 PATH 无 DSH 的环境显式 skip 实机用例、仍跑纯逻辑和坏参数测试。
- 失败必须保持失败：损坏或错配的 asar、缺失启动器/运行时、计数或可见性不一致、非 1/1 的 TAP 结果都不能报 PASS。故意错 asar 的回归还应检查提供器检查报失败与错误，而独立预设检查仍然通过。不得用占位数据或硬编码版本冒充实装运行时。
- 自检的边界：它不调用模型，也不是 LLM 行为评测或完整 pstack 行为等价证明；它不执行 statechart 的 TLC/Lean，不验证 Slack/tracker，也不自动安装可选 bundle。历史自检基于 Windows + DSH `0.4.0-alpha.1`；v1.4.0 在 Windows + DSH `0.4.0-rc.1` 实际重跑三项全部通过（83/83 载入、模型 81、用户 83、pstack 模型 62/62；隔离预设 1/1 通过，0 跳过），未据此声称其他平台或版本。升级 DSH 后先重跑它；若服务 API/打包路径变化，按真实错误调整探测与测试，不要放松可见性断言。

## 受管 pstack 路由维护（v1.4）

- `skills/pstack-setup-pstack/scripts/pstack-routes.mjs` 是纯 Node、无模型、无第三方依赖的受管配置工具，由 `skills/pstack-setup-pstack/SKILL.md` 指导调用。沿用 v0.3 适配目录并随技能安装器整体安装。角色只有九种既定名字；配置键只写 `provider`、`model`、`reasoning_effort`；目录合法性以 `list_subagent_models` 的真实回包为准，不从 Cursor 模型标签猜 slug 或 effort 数值。
- `validate` 只读且不需批准；`apply` 必须显式 `--confirm-user-approved --home <path>`，任何无效或不在目录、未经授权的写入都会失败而不落盘。策略写指定 home 的 `AGENTS.md` 受管块与 `pstack-routes.json`，不直接编辑 `MEMORY.md`／`USER.md`，不读取或打印凭据，也不自动写运行中的真实 profile。测试只用临时 home。
- 该策略依赖 DSH 原生 always-applied 用户级 `AGENTS.md` 加载以及模型按提示向子 Agent 传参。**不是**调度器 hook、内核强制、模型合规实证或 Cursor `budget` 标签到实际 effort 的自动换算。能力表升级只代表准备、校验、授权与文件生命周期契约已被测试，不能把将来模型行为写成已验证。
- 改动目录格式或 DSH 发现接口时先重新取得真实 `list_subagent_models` 回包，更新技能和测试，再跑 `node --test tests/pstack-routes.test.mjs`、全量默认回归与 `node scripts/check-runtime.mjs`。若运行格式变化而工具尚未兼容，应报告不支持而不是伪造成功；注意 `status` 的漂移检查与 `apply` 修复都只改本工具的受管块。

## Ketchup 本地渲染维护（v1.5）

- `skills/pstack-ketchup/scripts/ketchup-visual.mjs` 是纯 Node 验证/布局/SVG 渲染库和 CLI；PNG 由本机 Edge/Chrome headless 将 SVG 真正栅格化。保持零第三方依赖，不调用模型或外部服务。输入只接受明确 schema 的 2–6 节点、标签至多八词、连通有向无环事实图；未知字段、环、断连、标签超限或不可读排版宁可拒绝，不静默裁字或臆造图。输出是事实示意图，不是屏幕截图。
- 可用 `preflight --json` 先确认 browser；找不到时报告不可用并由技能退回文字/省略图，不杜撰 PNG。`validate` 只读；`render` 需要 `--spec`、`--out`，可选 `--svg`、`--browser`；若不显式 `--force`，不得覆盖已有输出。临时 browser profile 和 ROM 临时 PNG 必须清理，最终只保留明确产物。修改布局/样式后实际重出随包样例并打开 PNG 检查文字可读性、是否越界与是否遮挡；不要仅凭 SVG 字符串或测试断了就当视觉正确。
- `skills/pstack-ketchup-video/scripts/ketchup-video.mjs` 复用真实 Edge PNG 合成，要求可用的 Edge/Chrome、FFmpeg、FFprobe。它接受 1–10 页作者提供的 PNG/JPEG、单行字幕及显式标签清单；`plan` 的词数/要求停留是纯逻辑，`render` 才写实际产物。标签不是 OCR：截图文字若未声明就不计入；作者必须诚实列全。不能把依赖缺失、编码失败或后期验证失败写成成功，也不能发布故障生成的半成品。
- 每页停留要求 `ceil((字幕词数 + 相对紧邻前页新增的标签词数)/3)` 秒；字幕每页重新计。`fade` 毫秒值限制为 100–1000 并在 30 fps 取整，混合帧排除纯停留；`cut` 必须精确。改动计词、字体或时间规则必须同步 SKILL、机器报告、样例与 `tests/ketchup.test.mjs`。验证用实际 FFprobe 流属性、整片解码缩略图的预期帧模板匹配、纯停留排序/长度，以及每页真实帧字幕区间像素检查；这不是语义判真，也不是任意播放器/平台的普适可读性证明。
- 默认 `node --test tests/ketchup.test.mjs` 只跑纯逻辑并显式跳过真实工具用例。需要验真实工具时在有 Edge 和 FFmpeg 的 Windows 节点设 `$env:KETCHUP_RENDER_TESTS='1'` 再跑；两例真实集成会写入临时目录并验证，不是跳过即通过。样例目前是 1280×832、30 fps、H.264/yuv420p 静音 MP4；若改字体或布局，重新打开实际每页全尺寸/半尺寸帧与过渡帧检查。证据报告不写私有机器路径，视频/PNG 是有意提交的样例产物，临时工作目录不入库。
- 已知边界保留在 SKILL 和账本：Windows 工具链、位图输入、显式标签、静音、单行字幕、fade/cut，无 OCR、音频或任意动画。browser 与 FFmpeg 版本行为变化后重跑 preflight/真实 opt-in，不要宣称跨平台已验。

## 发布与隐私

- 每个版本独立 commit、annotated tag、GitHub Release、push；发布后核对远端 main、标签解引与提交、从远端标签克隆复验。
- 根 LICENSE 只覆盖 dbstack 自写部分，第三方声明保留；提取模板来源与 pstack 改编见 `THIRD_PARTY_NOTICES.md`。校验包含隐私标记扫描，但提交前仍要人工看 `git status`、临时探针、用户路径和 token。
- 不上传临时 clone、测试 home、依赖缓存、会话、日志、凭据或 `.dsh` 配置。
- `dsh-persistent-mode` 是独立仓库，不把其发布混进 dbstack 版本。

## 行为实验证据维护（v1.1）

- `experiments/flashlite-v1/PROTOCOL.md` 是预注册方案，`HELDOUT-LABELS.md` 是运行前冻结的预期；报告优先给出实际结果、调参/污染/无效尝试和具体偏差，不把失败包装成模型质量差或成功。公开目录仅保存脱敏的可见文字与工具事件，不提交私有运行器日志、隐藏推理、系统提示、账号或原始会话。不要为了更漂亮的分数重写历史聚合。
- `tests/v1.1-behavior-evidence.test.mjs` 校验预注册聚合、最终文件、脱敏事件、角色修复与结果一致性；`verify.mjs` 扫描 `experiments/` 私人路径/令牌标记。测试只证明证据形状与声明一致，不重调模型，也不替代人工独立断言。若新增运行或修正分类，要独立说明原预注册样本，避免只保留结果更好的确认性运行。
- 直接模型复跑需要本机授权入口与隔离 harness；仓库默认测试零模型调用。新增有行为结论的版本时先更新报告、内部证据边界与相关覆盖观察，再独立提交、标签、推送、Release 与公开标签复验。
## 原生会话召回维护（v1.3）

- `scripts/build-dsh-bundle.mjs` 生成的 `optional-session-search` 对应安装内 `@deepseek-ai/dsh-experimental-session-search` 官方 `cordis.patch.yml`：保留 `cordis:group`、组级 `isolate.sessionQuery:true`、组内 SQLite 与 tool-session-query；dbstack 设 `path: :memory:`、`openAt: first-search`、`searchTimeoutMs:180000`。这些是第 4 个顶层插件项而不是第 4 个 agent preset；不要把工具组数、预设数、技能目录数混写。DSH 升级后重新从安装同版本核对包名及配置，验证隔离激活里五个工具确实注册、角色预设仍正确，不因版本号改了就盲认兼容。
- `skills/pstack-recall/SKILL.md` 是手工 DSH 版本，不由 v0.2/v0.3 派生脚本覆盖。必须保留五工具及仅同工作区授权的边界；不可为了减少失败绕过原生接口直接读原始 session 文件。`:memory:` 首次搜索需扫描持久化，大历史可能慢、超时或报 `SESSION_QUERY_PERSISTENCE_FAILED`；缺失、失败或不支持时明确 limited recap，不重复发近似查询、不编造摘要。
- `session_event_read`／`trace` 的完整保存事件可能包含模型隐藏推理、系统内容及重放状态。技能的可用部分只能是用户可见决定、工具结果与真实产物证据；公开报告和轨迹必须脱敏，不提交原始完整事件、带凭据的隔离 home 或私密 raw。v1.3 的 `experiments/native-recall-v1.3/` 样例是全新临时 home 的合成两回合（授权 flash-lite low，种子+查询实际调用两次，无额外模型调用）；读取约 1000 会话真实 home 的探索性失败单独保留在报告，不能写成成功。
- `tests/native-recall.test.mjs` 校验配置、超时、技能边界、账本升级、聚合与公开投影不含隐藏推理字段。默认测试需通过全量后备 `node scripts/verify.mjs`、`node scripts/check-runtime.mjs`、`node --test tests/*.test.mjs`；若更改生成器，重跑并检查 bundle0.5.0/config 与隔离预设/工具注册，记录新实际日期结果，不沿用 v1.3 旧时间。

## 原生 GitHub 草稿入口与 IM 探针维护（v1.8）

- `plugins/dsh-dbstack-github/` 是独立实验 bundle，不是默认栈安装器的一部分。`cordis.patch.yml` 的 runtime、rule、ingress 组均须 `DSH_DBSTACK_GITHUB_ENABLED=1` 才启用；环境变量含义与 GitHub/HTTPS 边缘责任见其 README。保持默认 `127.0.0.1` 和 `permissionPreset: read-only`；不要通过声明本地包 peerDependency 来“修”官方模块解析，独立隔离测试表明 pnpm 重排会破坏该路径。升级 rc1 前置或改规则后，用临时 `DSH_HOME` 重跑 `tests/benny-github-webhook.test.mjs` 与设置 `DBSTACK_DSH_CLI` 后的 `tests/benny-github-native-runtime.test.mjs`；不把合成不存在路由的 NO_ADAPTER 测试当模型行为验收。
- 原生 Session 文件使用拼接 zstd 帧；Node 同步/流解码可能只返回首帧。测试 `splitZstdFrames` 按帧头/块边界逐帧解码且容忍未写完尾帧；若上游压缩格式或 runtime API 变化，先重做真实会话观测，不改用猜测或把空日志当无会话。
- 官方 IM 路由是独立于本地中继的实验能力。`tests/bot-ui-native-im.test.mjs` 设 `DBSTACK_DSH_CLI` 才在临时 home 安装 bundle、启动探针并断言服务/工具可用性；不创建真实 bot、不使用外部凭据，也不证明准入配置或真实消息。不要因一支探针通过就把 make-bot-ui／benny 升为 verified。

# 可选原生角色预设（bundle v0.5.0，栈 v1.8.0）

`plugins/dsh-dbstack/` 是 dbstack 的可选 DSH 配置型 bundle，包名 `dsh-dbstack`，独立版本 `0.5.0`，随当前栈 v1.8.0 发布（bundle 自 v1.3.0 起未变）；此前依次是 v0.4.0（v1.1.0 起）和 v0.3.0。它不包含新的模型或凭据，也没有默认启动后台任务；给一个 profile 注册三个 `agent-preset`、把已随 dbstack 安装的技能交给角色使用，并显式组合 DSH 自带的实验性会话检索组。技能安装器不安装它，安装 dbstack 也不会自动改用户 profile。

## 如何显式启用

1. 先确认你信任这个 checkout，并让 dbstack 的技能已安装到将使用的 DSH home（或你已有自己的 `pstack-*` 技能）。
2. 在 DSH 中通过插件管理器显式安装本地 bundle；等效的插件管理请求是 `plugin_manager` 的 `install_bundle`，`target` 为该 clone 下 `plugins\dsh-dbstack` 的绝对路径。也可在对话中明确要求从该路径安装本地插件包，先核对解析到的源码目录。
3. 安装后 **重启 DSH Host**。客户端 Ctrl+R 只重新加载 Web 客户端，不足以可靠重载新 Host 插件；以运行实例实际导入的版本为准。
4. 新开一个会话，在预设选择里使用 dbstack 的预设。不要期待已有 standard 会话自动获得角色工具；为确保使用这个可选组合，要选择或新建相应会话。

v1.0/v0.3.0 的组合激活证据保存在 [v1.0.0 验收存档](verification-v1.0.0.zh-CN.md)；v1.1.0 的 bundle 0.4.0 角色行为、脱敏轨迹和限制见 [v1.1.0 验收存档](verification-v1.1.0.zh-CN.md)。v1.2.0 曾以无模型自检重跑已安装提供器和隔离预设激活，保存在 [v1.2.0 验收存档](verification-v1.2.0.zh-CN.md)。v1.3.0 的 `optional-session-search` 组合、工具注册和隔离模型证据见 [v1.3.0 验收存档](verification-v1.3.0.zh-CN.md)。v1.4.0 只改进 `pstack-setup-pstack` 的受管路由契约，不改任何角色、预设模块或 bundle 版本；此前 Windows + DSH 0.4.0-rc.1 的无模型预设激活回归通过，证明见 [v1.4.0 验收存档](verification-v1.4.0.zh-CN.md)；v1.5 的无模型回归见其验收存档。v1.6 只补齐 Poteto 的工作材料和 watcher；见 [v1.6.0 验收存档](verification-v1.6.0.zh-CN.md)。v1.7 新增独立的回环 bot UI 中继并保持 make-bot-ui 为 partial；v1.8 另加实验性的独立 GitHub triage 入口与 IM 可用性探针，同样不改预设角色或 bundle 版本；最新证据见 [v1.8.0 当前验收](verification.zh-CN.md)，上一版见 [v1.7.0 验收存档](verification-v1.7.0.zh-CN.md)。这些检查没有改用户真实 desktop profile，也没有验证实际插件管理器的桌面安装 UI 流程。旧的运行时与行为证据仍按下文日期解释。

## 三个预设

| 显示名 | 预设 id | order | 组成与用途 |
|---|---|---:|---|
| DBStack Engineering | `dbstack` | 40 | 以锁定的 DSH standard 预设模块为底，加上两个 `dsh-tool-subagent` 工具定义：`poteto_agent` → `dbstack-poteto-agent`，`comment_sicko` → `dbstack-comment-sicko`。普通工程工具仍在；两个角色按需显式委派。 |
| Poteto Agent (dbstack) | `dbstack-poteto-agent` | 41 | 带普通 coding 工具集的 DSH 委派角色。角色说明要求先读 `pstack-poteto-mode` 再按需使用适用原则；v1.6 起模式随包包含全部 22 份适配 playbook、worker 与 Node watcher 工具。预设本身仍是普通 DSH 角色与本地委派，不等同 Cursor 云端 agent。v0.4.0 起从该角色移除宿主专用 Cordis introspection，避免委派启动时等待不可用服务。 |
| Comment Sicko (dbstack) | `dbstack-comment-sicko` | 42 | 只有 persona、只读模式的 `dsh-tool-fs`（但启用了文件 edit）、`dsh-tool-fs-search`、技能文件系统和 `dsh-tool-skill`。用于用户授权的注释清理审计。 |

预设定义按 DSH `0.4.0-alpha.1` 自带的 standard.patch.yml 复制模块列表；原始模板保存在 `scripts/templates/dsh-standard-plugins.v0.4.0-alpha.1.yml`，`scripts/build-dsh-bundle.mjs` 生成插件配置。DSH 升版后应先重审模板、插件名和参数，再重新生成与实测，不能把旧版模块名视为永久兼容。

**bundle 0.5.0 新增的会话检索组。** `scripts/build-dsh-bundle.mjs` 在三个预设之外生成 `optional-session-search`：`cordis:group`、`isolate.sessionQuery:true`，内含官方 `@deepseek-ai/dsh-session-query-sqlite`（`path: :memory:`, `openAt: first-search`）与 `@deepseek-ai/dsh-tool-session-query`（`searchTimeoutMs:180000`）。五个只读工具是 `session_search`、`session_event_search`、`session_trace`、`session_event_trace`、`session_event_read`。组被挂载后会向宿主允许的会话提供工具；它不把这个组注入某个角色预设，也不保证自带 chat 等预设都把工具放进自己的 allowlist。它是 DSH 标记为实验性的官方组合，不是 dbstack 自写的检索后端；默认安装 dbstack 技能不会安装或启用本 bundle。

## 角色语义和实际能力

### Poteto Agent

- 它是编码／调查任务的委派者，不是新的模型端点。角色先读取 `pstack-poteto-mode` 并按需加载适用原则；技能未安装时应该停下报告，而不是假装已加载。
- 它接收父助手给的明确范围、上下文和产物路径，用真实挂载工具工作并验证产物；父助手仍负责整体计划与用户沟通。
- **v1.6 已补齐材料，边界仍明确：** `pstack-poteto-mode` 在 v1.6 随包提供全部 22 份 DSH 改编 playbook（锁定上游实际清单）、worker、委派与注释审计参考、上游分诊指南和无 Bun 依赖的 Node watcher。根测试实跑 54/54 watcher 行为断言、CLI 帮助/用法检查和只读 git worktree 夹具；认证 `gh` 的公开 PR 只读查询也通过。升级依据是这些有限的文档/工具与行为证据，不是宣称模型在所有任务都服从，也不表示 Cursor 云端持久性、team-kit 命令或隐藏叶子原则成为 DSH 功能。
- **保留的早期行为观察：** v0.3 的完整 standard 克隆曾把宿主专用 `tool-cordis` 带入委派，真实冒烟三次等待 `cordisInspect` 而无法启动 Poteto 子会话；v0.4.0 已只从该角色移除，Engineering 标准工具集保持。修复后的新会话真实加载当时 slim mode、先测后改并通过小任务，但只加载 mode，没有额外原则技能调用，也没有完整行为验证。该有限观察仍是历史证据，不因 v1.6 升级而扩大。
- `poteto_agent` 工具只在 DBStack Engineering 组合中提供；不要在其他预设里假设它存在。

### Comment Sicko

- 上游角色的实质是清理低价值注释，保留极少数有不可替代信息的注释：法律／许可头、无法避免的外部平台行为／工具指令、真正公开的 API 契约、指向 issue/RFC 的约束链接、必须保留的规则抑制及需要重构的符号提醒。自有业务理由不是例外：删掉说明，并报告承载它的符号应重构；不得把理由藏进公开 JSDoc。
- DSH 适配将 audit scope、证据和报告写进角色说明：只改当前审计范围，识别抑制规则是否掩盖真实缺陷，删除越界注释，报告必须通过重构修复的符号位置。
- 工具表面最小化：persona、`dsh-tool-fs`（`read:true, write:false, edit:true, applyPatch:false, readImage:false`）、`dsh-tool-fs-search`、`dsh-skill-filesystem`、`dsh-tool-skill`。没有 shell、web、子 Agent、文档编辑工具。
- **不是强制安全沙箱：** 文件编辑工具本身并不在技术上限制只能改注释，也不能阻止模型违背角色指令改应用代码。这里靠的是狭窄工具组合、提示约束和用户授权范围。对高风险改动仍应审阅 diff、运行测试并让写入权限由宿主控制。
- 串行审计、报告被删注释及剩余重构项；不要为了制造修改而删除入口、许可声明或安全约束。v0.4.0 起将完整 adapted 契约写入 persona，并在一个未调参夹具上做了 3 次确认：最终注释编辑、保留项、删除计数与不改应用代码都是 3/3；只标预期 MUST KILL 2/3，首次可见文本精确签名 1/3，完整声明契约精确 1/3。这是实际行为的部分证据，不是完全稳定合规。

## 已验证与未验证

**v1.3.0 新增原生工具边界（2026-12-27，隔离临时 DSH_HOME；bundle 0.5.0 保留到 v1.4.0）。** 在全新 home 用显式 `--patch` 挂 bundle 后，三个预设继续被真实列表接受，模块组合符合预期，`broken` 无报告、`leakedServices` 是 `[]`；`ctx.tools.getRegistration` 实际解析到五个 session-query 工具。专用隔离两回合真实模型实验还调用这些工具找到先前合成会话，说明组合不只是配置文本；详见 [v1.3 验收存档](verification-v1.3.0.zh-CN.md)和 [原生召回报告](../experiments/native-recall-v1.3/REPORT.md)。搜索只用内存索引，首次搜索才打开并可能重建；在用户完整历史上的分开 headless 探索遇到超时／持久化失败，根因未定，未当作通过，也未要求在真实桌面 profile 上启用。

运行时与行为分别记录（2026-12-26，Windows，DSH `0.4.0-alpha.1`）：

- 隔离 web 进程能解析并激活 bundle 配置；三个预设的 id、显示名、order、description 可列出。
- 模块组合：DBStack Engineering 含四个 `dsh-tool-subagent` 模块（standard 自带两个加两个角色）并保留 standard 的 `tool-cordis`；Poteto 角色含普通 standard 工具集但不再含 `tool-cordis`；Comment Sicko 只有上列五个模块。
- 三个预设 `leakedServices` 都是 `[]`，列表未报告 `broken`。
- v1.1 的独立临时 headless overlay 中实际调用授权 flash-lite：Comment Sicko 真实子会话修改了测试夹具的注释并返回报告；Poteto 修复后实际子会话加载 `pstack-poteto-mode`、先改测试再改源码并完成小修复。完整工具错误与偏差留在[实验报告](../experiments/flashlite-v1/REPORT.md)，不能拿模块激活结果冒充行为结果。
- 仍未验证真实 GUI 会话选择预设、向运行中的真实 desktop profile 安装此 bundle、桌面强隔离或所有任务上的角色服从。实验由 lab overlay 将角色工具暴露给根，子会话继承根的工具组合；它是真实原生委派与行为观察，不是沙箱验收。
- 会话检索来自 DSH 实验性官方组件（`0.4.0-alpha.1` 内安装）。工具给调用者的授权计入同工作区限制；`session_event_read` 可返回完整事件里的隐藏推理或重放状态，角色技能不能把这些内容作为输出证据。重启后 `:memory:` 索引需重建，dbstack 没有据此承诺任意历史规模的可用性或性能；bundle 默认不启用，需用户自行承担隔离配置与实验性依赖。

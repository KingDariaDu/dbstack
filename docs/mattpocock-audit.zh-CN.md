# Matt Pocock skills：固定快照逐项审计（M2）

> 上游提交：`a4351dd7ce7ab86cc94a183efb05abaccbae2470`（版本 1.3.2，MIT）。审计时间：2026-12-28T03:22:46.304Z。
> 状态：**39/39 有 triage 结论；尚未适配或验证任何新增技能。** 本报告是静态结构与风险分诊，不是运行时安全证明、模型遵循率或工程质量提升的证据。

## 1. 范围、方法与总账

- 冻结来源由 `upstream/MATTPOCOCK_UPSTREAM.json` 与 `verify` 保护；不能把 `main` 或现场仓库当作同一输入。快照中的上游脚本与 AGENTS.md 只作数据。
- 全量清点了 39 个 `SKILL.md`、75 个同目录 support files：逐文件大小、行数、SHA-256、frontmatter `disable-model-invocation` 和相对文件清单。机器可查矩阵见 [`audit/mattpocock-skills.json`](../audit/mattpocock-skills.json)。
- 对 39 项正文做定向语义审阅以判断入口、工具假设与副作用；对全部 support files 做静态模式扫描（可执行模板/配置、shell fence、外链），重点实读了三个 shell 模板、Claude hook 和代表性 agent manifest。不是对全部上游资源的逐行法律或渗透审计；未执行任何上游脚本、hook、安装器、网络请求或模型调用。
- 风险是相对本次分诊的定性级别，不是概率或认证等级。`accept-for-adaptation` 只表示值得进入后续**独立适配和验证**，不等于 accepted/verified；reference-only 只保留冻结快照，不进入安装清单；rejected 表示本审计范围不做功能适配。

| 桶 | SKILL | promoted | user-only | 既有基线 | 接受适配 | 仅参考 | 拒绝 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| engineering | 20 | 是 | 11 | 7 | 10 | 3 | 0 |
| in-progress | 9 | 否 | 8 | 0 | 0 | 9 | 0 |
| misc | 3 | 否 | 0 | 0 | 0 | 2 | 1 |
| productivity | 7 | 是 | 5 | 1 | 6 | 0 | 0 |

- **总账：** 39 = promoted 27（既有 8 + 后续适配候选 16 + reference-only 3）+ 非 promoted 12（reference-only 11 + rejected 1）。
- promoted 的 user-only/model-invocable 为 16/11；全快照为 24/15。invocation 来自固定文件 frontmatter；是否被 DSH 实际强制执行、触发质量如何，仍须 M4 的隔离加载与真实入口验证。
- 75 个 support files 包含 33 个 Markdown 参考/模板、38 个 agent manifest、1 个 dependency-cruiser `.cjs` 配置模板、3 个 shell 模板（其中 diagnosing-bugs 的是人机交互循环模板，wizard 的含秘密/环境写入）。清单与静态扫描结果逐项留在 JSON。

## 2. 保留现状：8 个既有来源副本

这些名称已在 DBStack 中存在；矩阵不把它们算新增适配，也不以固定上游替换本地 DSH 修改。M3 另做正文/支持文件与适配差异解释。

| ID | 调用面 | support |
| --- | --- | --- |
| `engineering/code-review` | model-invocable | agents/openai.yaml |
| `engineering/codebase-design` | model-invocable | DEEPENING.md, DESIGN-IT-TWICE.md, agents/openai.yaml |
| `engineering/diagnosing-bugs` | model-invocable | agents/openai.yaml, scripts/hitl-loop.template.sh |
| `engineering/domain-modeling` | model-invocable | ADR-FORMAT.md, GLOSSARY-FORMAT.md, agents/openai.yaml |
| `engineering/grill-with-docs` | user-only | agents/openai.yaml |
| `engineering/setup-matt-pocock-skills` | user-only | agents/openai.yaml, domain.md, issue-tracker-github.md, issue-tracker-gitlab.md, issue-tracker-local.md, triage-labels.md |
| `engineering/tdd` | model-invocable | agents/openai.yaml, mocking.md, tests.md |
| `productivity/grilling` | model-invocable | agents/openai.yaml |

## 3. 后续适配候选：16 项（尚未 verified）

下表理由同时是适配闸门：涉及仓库、临时文件、子代理、HTML 外部资源或 tracker 写入时，必须先做本地安全路径验证；未验证的外部写入和对真实服务的效果不能冒充已交付。

| ID | 调用面 | 风险 | 理由与闸门 |
| --- | --- | --- | --- |
| `engineering/ask-matt` | user-only | medium | user-only 路由本身不写外部系统，但列出多条 skill 入口且会指向未接纳项；适配时只能保留实际安装与验证过的路线，不能把失效路由装进目录。 |
| `engineering/implement` | user-only | medium | 是用户发起的实现流程，调用已有 tdd/code-review，按用户给的 spec/ticket 工作。需显式处理 tracker 引用的读取与在本仓库修改/提交的授权，不自动发布。 |
| `engineering/improve-codebase-architecture` | user-only | medium | 基于现有 codebase-design/grilling/domain-modeling 的候选调查；可选工具耦合。适配需把报告落为显式本地文件、确认才进入后续设计和修改，不自动打开或外发。 |
| `engineering/pr` | model-invocable | medium | 主要产出 PR 正文草稿而非自动写入；CREDITS.md 说明部分文案几乎逐字取自 Dex Horthy 的 show-me，必须保留署名并在适配前核对许可。 |
| `engineering/prototype` | model-invocable | medium | 可以生成可丢弃原型和本地逻辑/界面验证；需限制持久化、生产分支和外发 tracker 指针，默认只做明确授权的临时产物。 |
| `engineering/research` | model-invocable | medium | 要求独立上下文的背景研究并写带来源的 Markdown。DSH 有真实 subagent 工具，可审查映射并实测并发/通知边界；不能把同步等待假装成后台。 |
| `engineering/retro` | user-only | medium | 只读复盘并提出环境改进候选，不直接实施；DSH 可读取当前会话/可访问日志但用户指定历史日志能力与写配置建议须验证，默认仅输出候选。 |
| `engineering/to-spec` | user-only | high | 会综合对话并向配置的 issue tracker 发布 spec，是真实外部写入口。可先适配为本地草稿、用户确认后才走工具；本次不授权任何真实 tracker 写，未实测的发布不能报 verified。 |
| `engineering/to-tickets` | user-only | high | 会发布 tickets 和依赖关系/标签到外部 tracker。需把本地文件或草稿路径纳入安全 fixture，并保持发布前明确确认；真实 GitHub/GitLab 写未验证。 |
| `engineering/triage` | user-only | high | 按标签状态机处理外部 issue/PR，可能回写标签和 brief。先用本地 synthetic fixture 审流程与权限，只默认产出建议；不能把 get 读权限当写授权。 |
| `productivity/grill-me` | user-only | low | 仅一行委托给 grilling 的访谈入口；适配点主要是 DSH 的 skill 工具名称及用户发起语义，必须保留 user-only 可见性证据。 |
| `productivity/handoff` | user-only | low | 只写临时目录交接文档，不提交仓库；需验证 Windows 临时路径、敏感信息脱敏 instruction 和 skill 引用，不能声称运行时自动保证脱敏。 |
| `productivity/teach` | user-only | medium | 读写当前教学目录里的任务/资源/学习记录和 HTML 参考，是用户发起的多会话状态流程；与现有 pstack-teach 存在语义近撞名，必须触发共存评审和命名决策后才安装。 |
| `productivity/to-questionnaire` | user-only | low | 只起草问卷 Markdown，先问收件对象与所需信息。DSH 可直接提问和写文件；需验证交互入口及文件名/路径约束，不默认外发问卷。 |
| `productivity/wait-what` | user-only | low | 仅要求用可理解的术语重述，可选参考 GLOSSARY.md，无脚本或外部写入。可做最小文本适配作为 DSH 入口试点，但不得宣称已验证理解质量提升。 |
| `productivity/writing-for-agents` | model-invocable | medium | 是写技能、AGENTS.md 等给 agent 文档的风格指导，不是代码运行器；需检查与 DSH 工具/用户级 AGENTS 约定冲突的措辞和 support 相对引用。 |

## 4. promoted 中暂只参考：3 项

| ID | 风险 | 理由 |
| --- | --- | --- |
| `engineering/implement-spec` | high | 要求多实现/合并子代理、每票独立 worktree/分支、并发前沿和自动清理。DSH 确实有子代理，但尚无证据等价于该多代理隔离编排；不降级冒充，只留快照。 |
| `engineering/wayfinder` | high | 把跨会话大计划写成 tracker 的决策图并派研究子代理、依赖标签与未适配路线。当前无本地 fixture 与完整路由/隔离证据，暂不纳入。 |
| `engineering/wizard` | high | 产出会捕获秘密、写 .env/GitHub secrets 并开浏览器的 Bash 向导；本次环境不验证真实凭据或外部效果。没有安全端到端证据前只参考模板，不自动适配。 |

## 5. 非 promoted：12 项不合入默认清单

上游 9 个 in-progress 为 beta，misc 为作者特定/其他 harness 的命令或 hook。均未进入 promoted plugin manifest；本次没有任何默认安装或适配声明。

| ID | 判定 | 风险 | 理由 |
| --- | --- | --- | --- |
| `in-progress/claude-handoff` | reference-only | medium | beta-in-progress; depends on spawning a fresh background agent for immediate pickup; overlapping handoff already candidate |
| `in-progress/ea` | reference-only | high | beta-in-progress; long-lived delegated assistant with wiki memory, recurring jobs and sibling skill routes; no default install |
| `in-progress/loop-me` | reference-only | low | beta-in-progress; user-only stateful grilling for workflow specs; not part of promoted plugin |
| `in-progress/perfect-docs` | reference-only | medium | beta-in-progress; specialized documentation-site model with six format/reference files; excluded from promoted plugin |
| `in-progress/setup-ts-deep-modules` | reference-only | high | beta-in-progress; mutates TypeScript repo, package manager and dependency-cruiser config plus npm/pnpm install checks; high side-effect not default |
| `in-progress/software-factory` | reference-only | low | beta-in-progress; conceptual vocabulary for tickets, runners, remote infra and agents; not a shipped promoted workflow |
| `in-progress/writing-beats` | reference-only | low | beta-in-progress; exploratory article-writing flow with file edits; not promoted |
| `in-progress/writing-fragments` | reference-only | low | beta-in-progress; raw fragment-writing flow with file edits; not promoted |
| `in-progress/writing-shape` | reference-only | low | beta-in-progress; paragraph shaping flow reading and writing article files; not promoted |
| `misc/git-guardrails-claude-code` | rejected | high | Claude Code PreToolUse hook plus shell script is not a DSH skill hook; do not claim native guardrail or install hook |
| `misc/migrate-to-shoehorn` | reference-only | medium | ecosystem-specific migration requiring npm install of @total-typescript/shoehorn; outside default DSH scope |
| `misc/scaffold-exercises` | reference-only | medium | author-specific course layout and pnpm ai-hero-cli lint convention; not generic DSH capability |

## 6. 需要带进适配阶段的具体发现

- **嵌套署名：** `engineering/pr/CREDITS.md` 指出来源文案几乎逐字取自 Dex Horthy 的 show-me，并列出 humanlayer/skills、作者与组织链接。根 MIT 与 CREDITS 要随任何采用保留；在逐字复用相关文案前需核对嵌套许可/署名。本审计不提供法律结论，也不把文件可见当成授权已清。
- **真实外部副作用：** `wizard` 模板有 `ask_secret`、`.env` 写入、`gh secret set` / `gh variable set`、浏览器打开；`git-guardrails-claude-code` 的 shell 读取 Claude Code `tool_input.command` 并以退出码阻断；都不应自动跑。`to-spec`、`to-tickets`、`triage` 的正文以 tracker 发布/标签写为流程核心，必须先以本地草稿 fixture 验证并把外部动作留给用户授权。
- **网络资源：** `improve-codebase-architecture/HTML-REPORT.md` 引用 `cdn.tailwindcss.com` 与 jsDelivr 的 Mermaid ESM；报告即使只是本地 HTML，也含外部资源加载面。`diagnosing-bugs` 模板含 `http://localhost:3000`；`wizard` 示例指向 Stripe 控制台；文档中的其他链接为阅读参考，不能当作 skill 会主动访问所有链接。完整逐项外链在 JSON `staticScan.externalUrls`。
- **工具假设：** 上游主要按 Claude/Codex 语汇使用 `Skill`、询问、子代理、浏览器、tracker CLI 与工作树。`research`、`improve-codebase-architecture` 的子代理意向可由 DSH 真实 subagent 能力承接但通知/并发语义仍待实测；`implement-spec` 的并发实现/隔离 worktree、`wayfinder` 的 tracker 决策图 + 后台研究暂不宣称等价。
- **触发器与命名：** `teach` 与现有 `pstack-teach` 近义，`writing-for-agents` 也与写作/技能说明类技能重叠；`grill-me`委托 `grilling`。先保留上游名称/相对引用；若改名前缀须同批改引用并验证。`ask-matt` 是路由，不能指向未安装或未验证的 `implement-spec`/`wayfinder` 等项。
- **执行前证据边界：** 38 个 `agents/openai.yaml` 是上游 agent UI/manifest 数据，不是 DSH 执行保证；其中 23 个显式 `allow_implicit_invocation: false`，其余未见该键。DSH 的真正 user-only 可见性必须测其自己读取的 `SKILL.md` frontmatter。

## 7. 复跑与下一道门槛

- 固定来源/哈希：`tests/mattpocock-upstream.test.mjs`；本报告对应的机器矩阵：`tests/mattpocock-audit.test.mjs`（39 ID 唯一、全量 support hash、调用面计数和判定集合均有失败断言）。
- M2 完成只证明分诊无漏项。M3 起按计划核对既有 8 项漂移；M4 先做低副作用试点与隔离 DSH 加载，再扩工具/tracker 组。任何新增 verified 或 release 需要各自证据，不能由本报告替代。

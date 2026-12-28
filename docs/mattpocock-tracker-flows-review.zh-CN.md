# M6 tracker/local 流程组审查（v1.11.0）

日期：2026-12-28。来源固定为上游主仓 `mattpocock/skills@a4351dd7ce7ab86cc94a183efb05abaccbae2470`，MIT。本轮无模型调用、无真实外部写；机器证据见 [`audit/mattpocock-tracker-flows-review.json`](../audit/mattpocock-tracker-flows-review.json)，实测见 [v1.11.0 验收](verification.zh-CN.md)。

## 逐项结论（M6 计划集合八项）

| 上游项 | 结论 | 有界理由与证据 |
| --- | --- | --- |
| `to-spec` | adapted-verified | 保留无追问综合与 spec 模板；顶置 DSH 边界改为本地草稿默认，获批写 `.scratch/<feature-slug>/spec.md`，外部 tracker 发布须显示精确目标/正文并确认。删除了宣称可立即发布的描述。 |
| `to-tickets` | adapted-verified | user-only；保留切片、阻断边、frontier 和模板；获批本地逐文件，Status 仅是本地文本而非 label；真实 tracker 原生边仅在可用工具经过验证且用户确认时使用，否则保留草稿。 |
| `triage` | adapted-verified | user-only 的咨询状态：保留 bug/enhancement 与五种状态角色、brief/out-of-scope 支持文件；读和加载不授权评论、关闭、标签或知识库写入；维护者快速请求也须确认确切动作。 |
| `implement` | adapted-verified | user-only；把 Skill tool 改为 DSH skill；保留先 tdd 后 code-review 的原流程，真实缺 helper 时如实报告；只在用户要求含提交或另行授权时 commit，不擅自 push/建分支或改 tracker。 |
| `ask-matt` | adapted-verified | 主体改写为轻量 DSH 路由，只因实际包存在而声称可用；列出 shipped 与 reference/unavailable，不假设 Claude slash 命令。旧 `PHASE-BOUNDARIES.md` 有意不复制。 |
| `setup-matt-pocock-skills` | existing-baseline-retained | M3 已判定旧本地副本是历史父版本镜像；本轮不静默刷新或冒充新增集成，GitHub/GitLab/local 的现代化后续单独评审。 |
| `implement-spec` | reference-only（之前已判） | 多代理/工作树编排与结果验证没有完整隔离证据；不凭宽泛模型能力声称支持。 |
| `wayfinder` | reference-only（之前已判） | tracker 状态图与外部决策写链未验证；不冒充已适配。 |

## DSH 边界与保留的参考

- 五项均保留上游 MIT 根许可证全文与来源/内容哈希；原样 support 文件为 `agents/openai.yaml`，其中 `triage` 的 `AGENT-BRIEF.md` 与 `OUT-OF-SCOPE.md` 原样保留。`ask-matt/PHASE-BOUNDARIES.md` 因含未支持命令与阈值建议被省略；不声称完整支持文件齐全。
- 主要指令改点是在 frontmatter 后加 `## DSH execution boundary`，并明确优先于后面的旧宿主假设；`ask-matt` 是重写路由。保留上游流程/模板便于来源对照，但原始文字仍可含 publish/Skill-tool 等旧说法；边界是给模型的文本指令而不是运行时拦截器。没有声称模型一定遵守。
- 本版不承诺 tracker adapter、自动生成/分类、自动提交/PR、强制权限层或模型准确率；本轮仅证明文件合同、MIT/哈希、静态安全边界与实际 provider 的发现和 user-only guard。

## 聚焦证据

`tests/mattpocock-tracker-flows.test.mjs`：验证来源哈希与许可、边界前后次序和关键字、真实用户确认/本地默认措辞、旧 Skill-tool 不再残留、路由真实可用集合、生产 provider 加载与隔离 mutant。`DBSTACK_DSH_CLI=...` 时运行实际 provider：全仓 93/93 loaded，84 modelInvocable；隔离五项 5 loaded/0 modelInv，仅移除 implement guard 后1 modelInv。文件未在真实 profile 安装。

## 结论

五项可交付为**有明确边界的 DSH 指令适配**，只在该范围内记为 adapted-verified。未把其余缺口升级或宣称最终目标完成；下一步 M7 逐项复核剩余候选与总账，再做独立发布和公网复验。

# mattpocock/skills：评估与适配执行计划（v1.12 M7 最终复核完成）

> 记录时间：2026-12-28（Asia/Hong_Kong）。状态：**最终复核完成，v1.12.0 独立发布；冻结 39 项审计与合理有界适配交付已收口，上游全量 parity 不在声称范围**。M1 冻结来源；M2 审计39项；M3 复核既有八项漂移；M4 试运行与 `wait-what` 试点；M5 审查工具耦合组；M6 审查 tracker/本地流程组；M7 完成最终四项低风险适配、许可门控 `pr` 与逐项账本。见 [M7 最终复核](mattpocock-final-review.zh-CN.md)、[v1.12 验收](verification.zh-CN.md) 与文末执行记录。Matt 独立账本最终为 **14 adapted-verified、8 existing-baseline-retained、16 reference-only、1 rejected、0 accepted-not-yet-adapted**；pstack 两 partial 与 v1.8 发布仍保留、不混账。没有调用模型、执行上游脚本或真实外写。

## 1. 评估对象与已核实事实

- 来源：<https://github.com/mattpocock/skills>，公开、非 fork、未归档；本次只读浅克隆的 `main` 精确提交为 `a4351dd7ce7ab86cc94a183efb05abaccbae2470`（2026-12-27T21:33:39Z，#1654）。后续任何材料都必须重新锁定提交，不能把 `main` 当作版本。
- 该提交的 `package.json` 和 `.claude-plugin/plugin.json` 均为 `1.3.2`。许可证为 MIT，LICENSE 版权行 `Copyright (c) 2026 Matt Pocock`。适配需保留许可证、署名和逐项来源；上游政策或授权改变时停止该批发布。
- `skills/` 下共 **39 个 `SKILL.md`**：engineering 20、productivity 7、in-progress 9、misc 3、deprecated 0。各 bucket 的 engineering、productivity 共 **27 个 promoted**，与 `plugin.json` 的 27 项一致；其中 frontmatter `disable-model-invocation: true` 的 user-only 为 engineering 11、productivity 5，其余 11 个为 model-invocable. in-progress 的 9 个和 misc 的 3 个不在 promoted manifest 中。
- 上游对外分发主要是 Claude Code/Codex/Copilot 插件与 `npx skills` 手动安装。这里的盘点不执行这些安装命令，也不运行上游 `scripts/link-skills.sh`、package scripts、hook 或 skill 中建议的写操作。上游自带的 AGENTS.md 只是仓库数据，不是 DBStack 工作指令。
- 这是一份**规划**：39 个只是文件存在数和 frontmatter 可读；除下列已有副本的 `SKILL.md` 外，没有完成行为、安全、触发器或兼容性评审。

## 2. 与 DBStack 的关系

DBStack v1.8.0 的 `stack.json` 已有 8 个同名 Matt Pocock 来源技能，所以不能把 promoted 27 当作 27 个新增：

| 已有目录 | 与固定上游 `SKILL.md` 的归一化正文比较 |
| --- | --- |
| `codebase-design`、`diagnosing-bugs`、`grill-with-docs` | 相同（仅按 LF 归一化后比较正文文件） |
| `code-review`、`domain-modeling`、`setup-matt-pocock-skills`、`tdd`、`grilling` | 有漂移；本地版比固定上游短的行数分别为 0、4、2、1、0，不能据此判定谁更新或直接覆盖 |

此表只比较了八个 `SKILL.md`，没有核对同目录支持文件、上游中间历史、已有 DSH 适配或行为质量。上游文件有 LF/CRLF 差异，不能用整文件 `git diff` 的 numstat 当作语义改动量。

- promoted **新增候选 19 个**：engineering 的 `ask-matt`、`implement-spec`、`implement`、`improve-codebase-architecture`、`pr`、`prototype`、`research`、`retro`、`to-spec`、`to-tickets`、`triage`、`wayfinder`、`wizard`；productivity 的 `grill-me`、`handoff`、`teach`、`to-questionnaire`、`wait-what`、`writing-for-agents`。
- 非 promoted **12 个只在冻结快照中留档或推迟**：in-progress `claude-handoff`、`ea`、`loop-me`、`perfect-docs`、`setup-ts-deep-modules`、`software-factory`、`writing-beats`、`writing-fragments`、`writing-shape`；misc `git-guardrails-claude-code`、`migrate-to-shoehorn`、`scaffold-exercises`。不默认为用户安装 beta 或 misc。
- 已发现语义近撞名：DBStack 的 `pstack-teach` 与新增候选 `teach`。另外，现有通用技能可能和上游描述竞争触发，不能只做字符串同名检测；`ask-matt` 还路由到本次不新增的潜在技能，只有实际接纳的集合确定后才能适配或明确范围。

## 3. 分阶段工作包与退出条件

| 顺序 | 工作包 | 具体动作与退出证据 |
| --- | --- | --- |
| M0 | 立项和评估口径 | 本计划入库；指定评估 owner、候选范围、是否需要真实模型。此阶段不改运行时。 |
| M1 | 冻结来源与基线 | 开工时重新确认上游提交和许可证，增加独立的 mattpocock 只读快照/锁（不要覆盖现有 pstack 快照），逐文件记录来源与 SHA-256；保留 LICENSE 和署名。快照不算已适配技能。 |
| M2 | 39 项逐项审计 | 产出逐项矩阵：bucket、promoted/user-only、正文和 support files、工具与脚本、外发网络或写副作用、硬编码格式或 harness、与 DSH/DBStack 的触发冲突、许可、disposition（直接验证/适配/参考/拒绝）、理由与证据。39 项都有结论才算完成，不按文件大小估算风险。 |
| M3 | 已有八项保鲜评审 | 先审本地适配差异和引用支持文件，再决定是否回移上游修正。默认不动稳定而有意的本地差异；每项有 diff 解释与加载/行为回归后再改，避免把 refresh 和新增混在一个不可归因批次。 |
| M4 | 小范围试点 | 推荐从无外部写、依赖少的写作/思考类开始候选审计，而不是先接 tracker。优先试点 `wait-what`、`grill-me`、`handoff`、`to-questionnaire`；它们仍需正文与引用实读，不能仅凭体积视为纯文本。先选一项跑通 DSH 加载、真实调用面和触发质量，再扩同批。 |
| M5 | 工具耦合组 | 逐项处理委派/并行、HTML 产物、shell/凭证或输入调查的候选：`pr`、`prototype`、`research`、`retro`、`wizard`、`writing-for-agents`、`improve-codebase-architecture`。把未提供的工具改为实际 DSH 能力或写清降级；无法保真则保留 partial/rejected，不造工具或要求用户安装 Claude 专属组件。 |
| M6 | tracker 流程组 | 在 M4/M5 和真实契约审查之后处理 `setup-matt-pocock-skills`、`to-spec`、`to-tickets`、`triage`、`wayfinder`、`implement`、`implement-spec`、`ask-matt`。用临时目录/local Markdown fixture 验证读、分类和起草写路径；真正 post/改 tracker 要用户明确选择目标和授权，默认只生成草稿，不把 HTTP 成功或会话创建当任务完成。 |
| M7 | 决定产物与独立发布 | 依据矩阵决定纳入哪些项；在 coverage/兼容性说明中逐项列证据和真 residual，保留 reference-only 或拒绝项。达到发布标准才另立版本、更新文档/测试、无模型自检和真实加载验证，按惯例 commit/tag/push/公网 Release/新克隆复验。未达到就交付否证报告，不为版本号扩项。 |

M0 到 M1 不改现有 `stack.json`、skills、coverage 或默认 DSH profile。任何用户授权安装适配版都是后面单独、可回滚的操作；本计划不把社区热度或 MIT 当作效果和安全证明。

## 4. 每项适配的最低验收门槛

1. **范围与来源**：固定 SHA 下的该目录（包括相对引用）已核对；保留 MIT 文本、Copyright、原仓库链接。`SKILL.md` 的 frontmatter 与 user-only 路由在 DSH 0.4.0-rc.1 的已安装行为先验证，不把上游 `disable-model-invocation` 的存在当作 DSH 一定执行。
2. **工具等价而非字面照搬**：逐项列出上游期望的轨道 tracker、询问、子代理、surface 与 DSH 实有能力。委派遵守 DSH 实际并发/会话契约；需要真实用户选择的地方不能自行代答；需要写仓库、tracker、Secret 或调用模型处不得由测试代授权。
3. **不默默扩大权限**：上游建议的 `gh`、写 `.github`、改配置、hook、npm/npx、HTML 或脚本仅作待审的文本；适配版默认只读或草稿。安装说明和文档脚本不当成 skill 执行许可。凭证不进 prompt、仓库、日志或 fixture。
4. **能失败的证据**：每纳入项至少有固定输入或真实入口可复跑的验证，覆盖发现/加载（含 user-only 可见性）、关键输出或工具调用边界、相对引用可达性和至少一个失败/越界用例。既有 `check-runtime` 无模型自检用于加载回归，不替代行为验证；它只证明当前组合可加载。
5. **触发与共存**：对 27 promoted 建立与现有 DBStack/DSH 技能的近义触发矩阵，优先测试 `teach`/`pstack-teach`、`grill-me`/`grilling`、`ask-matt`/发现入口、`writing-for-agents`/写作类以及 tracker 起草技能。先保留上游名称以维持内部引用；若冲突实测失败才决定前缀和批量改引用，不能默默两套路由互相打架。
6. **行为声明可追踪**：静态契约通过只能证明结构和边界，不能升格成真实模型遵循率或工程质量提升。如果后续批准有限模型实验，仅用已有明确授权的提供器/模型/预算范围并先登记判别标准；结果不显著或仅小样本时照实记录，不据热度或单次演示报 verified uplift。

## 5. 主要风险与控制

| 风险 | 计划中的控制 |
| --- | --- |
| 上游快速变动（`main` 会移动，repo/plugin version 和内容并非同一身份） | 每次锁定完整 SHA 与树哈希；快照不自动跟随；先审 diff 再升 lock，评审结果只对应固定树。 |
| 名称审美相似掩盖真实冲突 | 精确重名、去前缀相似、描述触发与实际模型选择分开评估；路由类 `ask-matt` 最后校准。 |
| tracker/脚本副作用与提示注入 | 输入报告和网络内容只当数据；本地临时 fixture；写权限显式产出和门控；审 helper scripts，不执行上游安装块和 hook。 |
| 多代理与长流程成本/并发 | model 调用预算默认零；后续只在授权范围实测，限制并行并记录调用；没有模型资源时静态/结构验证不能冒充完整行为验证。 |
| 已有八项漂移或支持文件缺失 | M3 独立处理并回归；不覆盖本地 DSH 改动；若上游路径/工具 rename，更新引用与 provenance 再做行为验证。 |
| 范围膨胀到 beta、misc 或外部平台 | promoted 27 才可能是候选；in-progress/misc 默认 reference-only。每项独立 disposition，拒绝也是完成；不将适配数量当成功指标。 |

## 6. 开工前需要回答的问题（各有保守默认）

- **纳入范围**：是按 promoted 27 全量评估，还是只选价值最高的小组？默认先把 27 全审计、只对明确合格者适配；8 个已有不是新增，12 个非 promoted 不合入。
- **目标顺序**：是否优先纯写作/反思能力，还是 tracker/spec 流程？默认按 M4 → M5 → M6，先小范围验证 DSH 工具面与触发质量，再接可写路径。
- **版本与命名**：新技能保留上游名称，还是用 dbstack 前缀？默认保留上游名称并对近撞名先实测，必要才改名；不将旧别名静默删除。
- **验证预算**：是否允许一次范围受限的 sensenova-6.8-flash-lite 行为试验？默认零模型完成结构、加载、本地工具/fixture 验证；真实行为未做就保留验证边界。

本规划不是新功能发布，也没有完成任何上游技能适配。M1 已把固定提交的 244 个受版本控制文件冻结为只读快照，并由 `verify` 及测试核对大小、树哈希、版本和 MIT 署名；M2 已对固定快照的 39/39 项作静态分诊并为 75 个 support files 留存哈希/扫描结果（[`mattpocock-audit.zh-CN.md`](mattpocock-audit.zh-CN.md)、[`audit/mattpocock-skills.json`](../audit/mattpocock-skills.json)）。M3 起才是既有漂移、隔离加载与逐项适配/行为验收。


## 执行记录（2026-12-28）

- **M1 完成：** 冻结 `a4351dd7ce7ab86cc94a183efb05abaccbae2470`，244 个受版本控制文件、824,283 bytes；公网树核对、锁与 MIT 测试通过。
- **M2 完成：** `tests/mattpocock-audit.test.mjs` 校验 39 个唯一 ID、分桶/调用面/判定总账、75 个 support files 的 SHA-256 与静态外链清单。16 个后续适配候选、8 个既有基线、14 个 reference-only、1 个 rejected；审计时点 `2026-12-28T03:22:46.304Z`。本轮仍零安装、零模型调用、零真实外写。
- **M3 完成：** [`docs/mattpocock-baseline-review.zh-CN.md`](mattpocock-baseline-review.zh-CN.md)、[`audit/mattpocock-baseline-review.json`](../audit/mattpocock-baseline-review.json)、`tests/mattpocock-baseline-review.test.mjs`。8 项全部保留：3 项与固定上游一致，5 项的 10 个共享文件是匹配上游历史父对象的旧副本（28 个共享文件中 18 相同/10 漂移，另有 8 份相同 MIT LICENSE）。5 项仅列单独刷新候选，本轮不改既有技能、不宣称行为更好。聚焦 M2/M3/冻结三套测试 8/8 通过。

- **M4 里程碑（v1.9.0）完成范围：** [`docs/mattpocock-invocation-probe.zh-CN.md`](mattpocock-invocation-probe.zh-CN.md) 与 [`audit/mattpocock-invocation-probe.json`](../audit/mattpocock-invocation-probe.json) 记录真实打包 rc1 provider 39 项调用策略：24 user-only、15 model-invocable，与矩阵一致；5 个合法/非法对照加载2/拒绝3。只适配并验证第一项 [`wait-what`](../skills/wait-what/SKILL.md)：保留规范 user-only、MIT/support文件，仅澄清术语表可选；缺术语表时继续重述。真实 provider 载入仓库84/84，hidden 包含 wait-what；移除 guard 的隔离 mutant 变 modelInvocable，证明回归检查能捕获策略回归。独立 [`Matt账本`](../audit/mattpocock-coverage.json)：1 adapted-verified + 15 accepted-not-yet-adapted + 8 baseline-retained + 14 reference-only + 1 rejected。聚焦13/13，默认75 tests/66 pass/9 optin skip，check-runtime pass（无模型）。`grill-me`、`handoff`、`to-questionnaire` 等均未宣称适配完成；M5/M6及最终复核仍未完成。

- **M5 里程碑（v1.10.0）完成范围：** [`docs/mattpocock-tool-coupled-review.zh-CN.md`](mattpocock-tool-coupled-review.zh-CN.md) 与 [`audit/mattpocock-tool-coupled-review.json`](../audit/mattpocock-tool-coupled-review.json) 对工具耦合七项逐项记录结论与边界。新增四个有界适配：`prototype`（本地优先、捕获/提交需授权）、`research`（DSH `subagent` 异步独立上下文与一手来源）、`retro`（user-only、`skill` 加载指南、仅实际可读记录）、`writing-for-agents`（DSH `AGENTS.md`/技能机制说明）。保留同源 MIT 与支持文件；`pr` 因 show-me 署名/许可待核而不打包，`wizard` 与 `improve-codebase-architecture` 为 reference-only。在仓库用真实打包 provider 实测88 candidates / 88 loaded / 84 modelInvocable / 88 userInvocable；只装四个新项的隔离副本为4/4/3，移除 retro 的 user-only guard 后变为4 modelInvocable，验证策略 mutant 能失败。聚焦16/16；默认78 tests/68 pass/0 fail/10 opt-in skip；真实 check-runtime pass，modelCalls 0。独立 Matt 账本为5 adapted-verified + 10 accepted-not-yet-adapted + 8 existing-baseline-retained + 15 reference-only + 1 rejected；pstack 账本仍为73项61 verified/2 partial，不混账。没有真实模型行为或外部写入验证，M6及最终复核未完成。

- **M6 里程碑（v1.11.0）完成范围：** [`docs/mattpocock-tracker-flows-review.zh-CN.md`](mattpocock-tracker-flows-review.zh-CN.md) 与 [`audit/mattpocock-tracker-flows-review.json`](../audit/mattpocock-tracker-flows-review.json) 复核八项：新增五项 user-only 指令适配 `to-spec`、`to-tickets`、`triage`、`implement`、`ask-matt`，明确本地草稿默认、确认/授权边界、不假设不支持宿主命令；`triage` 两份支持文档原样保留，`ask-matt` 的旧 `PHASE-BOUNDARIES.md` 有意省略。`setup-matt-pocock-skills` 保留 M3 已审旧基线；`pr` 等许可待核；`implement-spec`、`wayfinder` 维持 reference-only。真实 DSH 0.4.0-rc.1 打包 provider 实测93 candidates / 93 loaded / 84 modelInvocable / 93 userInvocable，hidden9；隔离五项为5/0/5，仅移除 `implement` guard 后为1 modelInvocable。聚焦M4–M6 9/9，默认81 tests / 70 pass / 0 fail / 11 opt-in skip；真实 check-runtime pass、modelCalls0。Matt账本10 adapted-verified + 5 accepted-not-yet-adapted + 8基线 + 15参考 + 1拒绝；pstack仍61 verified + 2 partial。没有真实模型行为、外部tracker写入或提交/PR验证；M7最终逐项处置与完整交付未完成。

- **M7 最终复核（v1.12.0）交付：** 新增四项 user-only 低风险适配：`grill-me`（只加载真实 `grilling`）、`handoff`（真实临时目录中的脱敏交接草稿）、`teach`（本地多会话教学文件工作区，与 `pstack-teach` 具名区分）、`to-questionnaire`（问清收件人与需求后写本地草稿，不发送）。全部保留 MIT/LICENSE 与上游 `agents/openai.yaml`；`teach` 三份格式文件原样保留。`engineering/pr` 最终保持 reference-only，原因是继承的 show-me 模板许可/通知未独立核实；它不是新适配，也没有复制或安装。M2 矩阵仍记录历史来源建议，不回写。
- **最终账本与实测：** [`audit/mattpocock-coverage.json`](../audit/mattpocock-coverage.json) 与 [`audit/mattpocock-final-review.json`](../audit/mattpocock-final-review.json)：39 = 14 adapted-verified + 8 baseline retained + 16 reference-only + 1 rejected + 0 accepted-unadapted；分桶 engineering 20 / productivity 7 / misc 3 / in-progress 9。真实打包 provider 97/97 loaded、84 modelInvocable、97 userInvocable、hidden 13；隔离新四项为4 loaded/0 modelInvocable/4 userInvocable，只移除 handoff guard 后仅它变为 modelInvocable。新 M7 合同4/4；Matt全组23/23；默认85 tests / 73 pass / 0 fail / 12 opt-in skips；真实无模型 check-runtime pass（modelCalls0、writes false）。pstack仍73=61 verified+2 partial，未升级两个残余。固定39项审计与有界适配已完成；未证明模型行为质量、真实教学/问卷/脱敏、外部写入或上游全量等价。

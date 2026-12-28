# Matt Pocock 既有 8 项：固定上游漂移评审（M3）

> 固定上游 `a4351dd7ce7ab86cc94a183efb05abaccbae2470`（1.3.2，MIT）。审阅时间：2026-12-28T03:35:55.859Z。状态：**8/8 已判定；本轮未编辑任何既有技能、未刷新正文、未作模型行为声明。**

## 1. 结论

- **8 个既有技能全部保留。** 其中 3 个与固定上游正文及支持文件一致；5 个正文落后，且其中 4 个还带支持文件漂移。
- **共比较 28 个共享文件：18 个相同，10 个归一化后不同。** 另有 8 个本地专属 `LICENSE`，逐一等于上游根 MIT 文本；无缺失的对应上游支持文件、无其他本地专属共享文件。
- **这 10 个漂移文件不是本地自写 DSH 改法。** 在临时完整上游历史中，所有 10 个本地文件的 Git blob 都精确等于某个上游变更提交的父对象；对应迁移提交、日期、主题、父 blob 与当前上游 blob 都在 [`audit/mattpocock-baseline-review.json`](../audit/mattpocock-baseline-review.json)。这是版本来源证据，不代表旧文本更差或有意的设计取舍。
- **不盲目回移，也不宣称刷新完成。** 固定上游在这些文件中改变了审查范围、提问等待顺序、配置判定或 TDD 规则；本轮只完成归因与闸门，列为“单独受审的刷新候选”。新候选适配和旧基线升级分开，避免把一个未经行为验证的 prompt 更新混进新技能发布。
- 证据边界：比较了全部共享文件的内容/哈希/支持文件，读了逐行 diff；没有调用模型衡量新提示词的质量，也没有把“更新”说成“更好”。历史提交探测是来源核对，不是标准或安全认证。

## 2. 方法与可复查证据

1. 以 LF 归一化比较正文，并分别保留 raw equality、本地/上游字节数、Git blob SHA-1。固定上游的完整树哈希仍由现有 `tests/mattpocock-upstream.test.mjs` 与 `verify` 核对。
2. 本地技能目录的完整文件清单与上游该技能目录/正文支持文件清单逐项对齐；本地唯一额外项是 8 份 `LICENSE`，均等于固定 `upstream/mattpocock/LICENSE`，不是对上游正文的自定义修改。
3. 为归因使用一次性完整上游历史克隆：对每个本地 blob 查上游历史，再把其与变更提交父树对象比较；10/10 匹配到历史父对象，当前固定版本已不同。临时克隆用完已删除，报告与 JSON 保留提交/blob 证据；离线测试只重新计算当前固定快照与本地文件的哈希，不断言那张历史图仍在本机。
4. `tests/mattpocock-baseline-review.test.mjs` 复算目录清单、raw/归一化相等、blob 哈希、LICENSE、判定与计数；`tests/mattpocock-audit.test.mjs`、`tests/mattpocock-upstream.test.mjs` 一并回归。三份聚焦测试共 8 项，本轮结果 8 pass / 0 fail。

## 3. 八项逐项判定

| 技能 | 对照固定上游 | 本地保留决定 | 漂移共享文件 | 后续 |
| --- | --- | --- | --- | --- |
| `code-review` | older-upstream-revision-mirrored-locally | retain-local-defer-upstream-refresh | `SKILL.md` | separate-reviewed-upgrade-candidate |
| `codebase-design` | matches-pinned-upstream | keep-identical | 无 | none-identical |
| `diagnosing-bugs` | matches-pinned-upstream | keep-identical | 无 | none-identical |
| `domain-modeling` | older-upstream-revision-mirrored-locally | retain-local-defer-upstream-refresh | `SKILL.md`、`ADR-FORMAT.md`、`GLOSSARY-FORMAT.md` | separate-reviewed-upgrade-candidate |
| `grill-with-docs` | matches-pinned-upstream | keep-identical | 无 | none-identical |
| `grilling` | older-upstream-revision-mirrored-locally | retain-local-defer-upstream-refresh | `SKILL.md` | separate-reviewed-upgrade-candidate |
| `setup-matt-pocock-skills` | older-upstream-revision-mirrored-locally | retain-local-defer-upstream-refresh | `SKILL.md`、`issue-tracker-github.md`、`issue-tracker-gitlab.md`、`issue-tracker-local.md` | separate-reviewed-upgrade-candidate |
| `tdd` | older-upstream-revision-mirrored-locally | retain-local-defer-upstream-refresh | `SKILL.md` | separate-reviewed-upgrade-candidate |

### 3.1 与固定版本一致的 3 项

- **`codebase-design`**：本地 SKILL.md 与所有对应支持文件均与固定上游等价，仅多本地 MIT LICENSE；无需刷新。
- **`diagnosing-bugs`**：本地 SKILL.md、agent manifest 与 HITL 模板均与固定上游一致，仅多本地 MIT LICENSE；无需刷新。
- **`grill-with-docs`**：本地 SKILL.md 与 agent manifest 均与固定上游等价，仅多本地 MIT LICENSE；无需刷新。

### 3.2 保留本地旧契约、单列刷新候选的 5 项

- **`code-review`**：本地正文与固定上游的历史父对象一致，属于较旧的上游副本而非自写 DSH 差异。上游后来把未跟踪文件纳入 review，并移除了子代理报告的固定字数上限、改了命令措辞；会影响范围与成本，故本轮保留旧契约，列为单独刷新候选。
- **`domain-modeling`**：本地正文和两个格式参考匹配较早的上游父对象，上游已补限定通用名词、术语关系表达与有界上下文链接等；会改变建模写作规则，本轮不盲合，列单独刷新候选。
- **`grilling`**：本地正文匹配较早上游对象；上游后来调整了子代理探索期间的前沿询问顺序与事实/结束条件措辞，会改变提问时机，需独立回归后再刷新。
- **`setup-matt-pocock-skills`**：本地正文与三个 tracker 参考文档匹配较早上游对象；上游改进了 monorepo/上下文判定、GitLab MR 指引和 GitHub/GitLab/local 决策图记录。会改变配置行为，本轮保留稳定版并列单独刷新候选。
- **`tdd`**：本地正文匹配较早上游对象，缺少上游新增的 Mock drift 反模式；属于规则补强，列为单独刷新候选而非与本批新增混改。

## 4. 逐文件漂移到底改了什么

- **`code-review/SKILL.md`（本地旧、上游新）**：上游固定版用 `git diff --merge-base` 并加上未跟踪文件，要求确认 ref/非空 diff；本地基线用 `git diff <fixed>...HEAD`，不纳入 untracked。上游还移除了子代理报告的 “Under 400 words” 上限，两个 prompt 及结果篇幅预期随之变化。适配前要判断把未跟踪文件送入两个子代理的范围/成本，而不是机械刷新。
- **`domain-modeling/SKILL.md`、`ADR-FORMAT.md`、`GLOSSARY-FORMAT.md`（双向增删）**：SKILL 上游固定版含 “Qualify generic nouns” 和 BoundedContext 链接，本地没有；ADR-FORMAT 反而含上游固定版没有的 Status frontmatter 建议与 “When a decision changes” 段；GLOSSARY-FORMAT 上游固定版增加在定义中加粗其他术语的规范，本地没有。说明固定上游期间发生过增改/回退，不能把本地差异简单叫增量过时，也不能据提交日期推断全部内容谁更好。
- **`grilling/SKILL.md`**：上游固定版说明子代理探索时不应阻塞其他已可提问的前沿分支，并调整结束条件措辞；本地是较早文本。它影响提问时机与会话何时结束，属于实质流程行为变化，需专门回归。
- **`setup-matt-pocock-skills/SKILL.md` 与 GitHub/GitLab/local 三个 tracker 参考（上游新）**：上游用 monorepo 信号决定是否多上下文，调整 legacy glossary 检查、GitLab 用 `pr` 的指引、安装总结与部分写入语义；GitHub frontier 查询改走 `gh issue list` 的可用回退而非本地旧 API 表达式，GitLab/local 的决策指针写法也改变。配置动作与 tracker 读写说明受影响，不应混进本轮新增。
- **`tdd/SKILL.md`（上游新）**：上游增加 “Mock drift” 反模式（mock 返回值/异常/写入不能背离真实依赖的独立事实），本地旧文没有这一条。虽有明显参考价值，仍按单独升级记录，待真实读取/加载、回归与文档决定是否刷新。
- **没有漂移的三个技能**：`codebase-design`、`diagnosing-bugs`、`grill-with-docs` 的 SKILL 与全部本地对应支持文件与固定上游一致（agent manifest、HITL 模板等）；保留它们，不重装、不重复计为新增。

## 5. M3 的处置与交接

- 本轮处置是 **保留全部 8 项旧基线；5 项列为单独刷新候选**。没有为了制造版本差异改这些稳定技能，也没有把它们标成已刷新。
- 后续若批准刷新，只对 5 项逐个处理：固定上游来源与 MIT、正文/支持文件一起更新、回归 `check-runtime` 和实际入口；本报告中的旧 blob/提交对比可作为 rollback 依据。
- M2 的 39 项静态分诊与实际验证仍是两回事。下一道关卡是隔离 DSH 的 frontmatter/可见性/工具边界的无模型实验，再进入低副作用试点与独立发布。

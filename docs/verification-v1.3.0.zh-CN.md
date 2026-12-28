# v1.3.0 验收：原生跨会话召回

> 归档：本轮记录保留发布当时的结果。现行记录见 [v1.7.0 验收存档](verification-v1.7.0.zh-CN.md) 与 [v1.6.0 验收存档](verification-v1.6.0.zh-CN.md)；最新版本见 [v1.8.0 验收](verification.zh-CN.md)。

日期：2026-12-27（Asia/Hong_Kong）。栈 **1.3.0**，可选 `dsh-dbstack` bundle **0.5.0**。本版只在 Windows + DSH `0.4.0-alpha.1` 实测。上游快照、许可证和锁定 commit 不变，安装清单仍 83 项。上一版记录保留在 [v1.2.0 验收存档](verification-v1.2.0.zh-CN.md)。

## 交付与账面变化

- `scripts/build-dsh-bundle.mjs` 生成的 bundle 0.5.0 增加官方 `optional-session-search` 组：`cordis:group`、`isolate.sessionQuery:true`、`@deepseek-ai/dsh-session-query-sqlite` 的 `:memory:`／`openAt:first-search` 和 `@deepseek-ai/dsh-tool-session-query` 的 `searchTimeoutMs:180000`。这是可选的实验性原生功能，不把后端源码假称 dbstack 自写，也不自动写进真实桌面 profile。
- `skills/pstack-recall/SKILL.md` 改为使用五个原生会话工具；仅同工作区授权查询，失败／缺失明确披露降级，不允许绕过原生接口读取原始文件。完整事件可能带隐藏推理或重放状态，只能引用用户可见决定与真实产物证据。
- `coverage.json` **仅升级 `skill:recall`**：追加 `dsh-model-native-recall` 证据并删除已补齐的残余说明；保留旧载入证据。当前账本 **57 verified／6 partial／5 reference-only／5 excluded-upstream-external**；技能为 55 verified／5 partial，另有 2 个角色 verified 与 1 个 benny 自动化 partial。v1.0 历史对账与 v1.1 行为观察没有改写。
- 新增 `tests/native-recall.test.mjs`，更新 v1.3 配置/计数/证据断言；依赖、上游技能或私有运行器未新增到包内。

## 原生检索能力与真实模型运行

### 隔离挂载与注册

使用全新临时 `DSH_HOME` 和显式 `--patch` 加载 bundle；实际 DSH 预设服务列出三个既有预设，模块组合检查通过，`broken` 无报告、`leakedServices` 为 `[]`。工具服务实际 `getRegistration` 到 `session_search`、`session_event_search`、`session_trace`、`session_event_trace`、`session_event_read`。`tests/dsh-presets.test.mjs` 的隔离 opt-in 实测 **1 pass、0 fail、0 skip**，不调用模型。它确认组合与注册，不证明每个内置 chat 预设都为这些工具放行，也不表示已在真实 GUI 或桌面 profile 安装。

### 两回合真实召回（授权 flash-lite）

只在授权的日日新 `sensenova/sensenova-6.8-flash-lite`、`low` 下进行；模型辅助调用 0。模型实际调用合计 2 次：第一回合在新临时 home 和独立空工作区写下合成种子；第二回合由另一个模型回合加载 `pstack-recall`，调用原生工具恢复它。没有将本机完整历史、真实用户资料或凭据复制进公开证据。

| 第二回合工具 | 次数 | 实际结果 |
|---|---:|---|
| `skill` | 1 | 载入改写的 `pstack-recall` |
| `session_search` | 3 | 首次查询命中一个先前合成会话；后续完成，最后更宽查询无匹配 |
| `session_event_search` | 1 | 在命中的旧会话找到用户与助手两条相关事件 |
| `session_trace` | 1 | 正确报告旧会话为 root、无祖先和后代 |
| `session_event_read` | 1 | 完成；原始事件含隐藏推理／重放状态，公开投影已脱敏省略 |
| `pwsh` | 1 | 核实新工作区为空、没有 git |

最终实际恢复两项决定：square widgets、保留 audit log；把“prototype checked, not shipped”标为报告中的陈述、未经 live artifact 验证，并说明没有代码、提交、PR 或 tracker 证据。回合 `completed`、exit 0、零工具错误；公开摘要的 `modelCalls:2` 包含种子和查询。证据为 `experiments/native-recall-v1.3/REPORT.md`、`summary.json`、`seed.json`、`query-transcript.json`；最后者是可见调用／结果投影，不是原始会话或隐藏推理。账本证据时间 **2026-12-27T13:41:37.147Z**。

### 这条证据的边界

它证明新的 DSH 原生工作流能在新鲜小语料上发现旧会话并核实来源，不证明召回准确率、任意大历史性能或所有模型都服从。分开 headless 进程针对用户约千个真实会话的早期探索，默认 30 秒超时，放宽到 180 秒后仍返回 `SESSION_QUERY_PERSISTENCE_FAILED`，根因未确立；该失败保留在报告，未移真实历史、未改桌面 profile，也未充当通过证据。公开证据审计发现原始事件读取会暴露隐藏推理／重放状态，因此技能和投影均明确隔离这些内容。独立隔离 home 只复制实验 profile 与临时凭据副本；交付前已核对绝对路径并清理该隔离目录，公开仓库不包含它们。

## 本轮实际检查结果

| 检查 | 实际结果 |
|---|---|
| `node scripts/build-dsh-bundle.mjs` | 从安装模板重新生成成功；bundle 0.5.0 内容与最终生成结果一致；不动上游和技能适配正文生成流程 |
| `node scripts/verify.mjs` | exit 0：1.3.0；83 skills；上游 0.15.51、643 文件；73 项中 57 verified、6 partial；24 个本地资产、3 个排除 |
| `node --test tests/*.test.mjs`（2026-12-27 21:54，Asia/Hong_Kong） | **22 tests：19 pass、0 fail、3 skip**；跳过的是需要显式运行时变量的 2 个真实提供器用例与 1 个隔离预设用例，不当作通过。新 native-recall 2 项通过；安装/冲突/升级/备份、账本和维护回归仍通过 |
| `DBSTACK_DSH_CLI=<installed dsh.cmd> node --test tests/dsh-presets.test.mjs`（同日 21:55） | **1 pass、0 fail、0 skip**；真实隔离组合及五工具注册通过 |
| `node scripts/check-runtime.mjs` 与 `--json`（开始 21:55:30，Asia/Hong_Kong） | 两者 exit 0；仓库 738 ms、提供器 493 ms、隔离预设 4322 ms，总 5908 ms；`modelCalls:0`、`writesToInstalledProfileOrSkills:false` |

自检报告 `PASS`：栈 1.3.0，宿主 Node v24.15.0；安装的 DSH `0.4.0-alpha.1` 自带 Node v24.22.3（Electron 44.11.5）。真实文件系统提供器从本仓库发现并载入 **83/83**，模型可见 81、用户可见 83、`pstack-*` 模型可见 **62/62**；仅 `grill-with-docs` 和 `setup-matt-pocock-skills` 两个本地精选技能对模型隐藏。自检的隔离预设 TAP 为 1/1。它没有凭自检宣称模型行为；真正的原生召回另见上节。

## 如何解释与复验

- 默认测试不调用模型、不读取真实历史；隔离模型实验记录的是受限小样本，不是 CI 默认重复动作。公开 `tests/native-recall.test.mjs` 只验证证据一致性与配置，要再测真实模型需要另行授权和隔离设置。
- 只重跑 `check-runtime` 及测试不会自动让模型再次召回，也不会在本机验证完整历史性能；只应把它说成可重跑的无模型加载／组合回归。
- 其余五个技能和 benny 自动化的明确缺口仍在 [v1.3 对账](reconciliation-v1.3.zh-CN.md) 与 `coverage.json`。原生 recall 缺口补齐不等于 73 项一切完成。
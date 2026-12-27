# dbstack v1.3.0：历史对账

> 归档：以下为 v1.3.0 发布时的账本。现行说明见 [v1.4.0 对账存档](reconciliation-v1.4.zh-CN.md)。

这是 v1.3.0 的当前账本说明。[v1.0.0 历史对账](reconciliation-v1.0.zh-CN.md)记录当时的 56 verified／7 partial 基线，不回写为当前计数。锁定上游不变：cursor/plugins 的 pstack v0.15.51，commit `3f7f415a493a0d5d42c8a178469f0146e8e7f6a1`，MIT，Copyright (c) 2026 Lauren Tan；`upstream/pstack/` 下 643 文件保持原样。

## 现在账面

`coverage.json` 的 73 项只有四种状态。v1.0 的 5 个仅参考和 5 个上游显式排除继续不收录。

| 状态 | 数量 | 含义 |
|---|---:|---|
| `verified` | 57 | 55 个技能的 DSH 适配入口被发现、载入并开放模型调用；v1.3 的 recall 另有真实原生工具运行证据。2 个角色预设经隔离 profile 激活、模块组合符合预期。不同项目证据层级不同，不等于普遍行为等价。 |
| `partial-adaptation` | 6 | 5 个技能仍有明确缺口；benny 自动化有 2 个按需工作流但无无人值守监听、状态回写或唤醒。 |
| `reference-only` | 5 | 仅来源／参考材料，不是技能或可执行能力。 |
| `excluded-upstream-external` | 5 | 上游明说自己不随 pstack 提供的外部项目；不假称适配。 |

**合计 73 = 57 + 6 + 5 + 5，未对账 0。** 安装清单仍是 83 个技能：21 个本地精选、60 个 pstack 技能适配、2 个 benny 工作流。63 条已适配项＝60 技能＋2 角色＋1 自动化包。当前 `reconciliation.release` 为 `v1.3.0`。

v1.1 的真实模型观察与偏差保留为[行为实验报告](../experiments/flashlite-v1/REPORT.md)，没有自行改动终态。v1.2 的无模型运行时自检和回归保留，见[v1.2.0 存档](verification-v1.2.0.zh-CN.md)。v1.3 只把 `skill:recall` 从 partial 升为 verified。

## v1.3 为什么升级 recall

原生 DSH 已提供实验性会话检索工具；可选 bundle `dsh-dbstack` v0.5.0 组合 `@deepseek-ai/dsh-session-query-sqlite` 与 `@deepseek-ai/dsh-tool-session-query`。新 `pstack-recall` 使用 `session_search`、`session_event_search`、`session_trace`、`session_event_trace`、`session_event_read`，只读同工作区已授权旧会话，不用原始文件绕过，缺失或失败时明确降级。

真实验收使用授权的日日新 flash-lite low、全新临时 `DSH_HOME` 和空工作区；先写下一段合成种子，再由第二个会话用技能检索。工具完成、找到唯一旧会话，最终回复恢复正确决定并把无产物支持的状态标为 reported/unverified。公开证据仅脱敏投影。

**限制不删除：** 原生搜索是可选实验性依赖；只验证了一个新鲜小语料，不证明超大真实历史能够及时索引。早期以分开的 headless 进程读取用户完整历史的探索先后遇到默认超时与 `SESSION_QUERY_PERSISTENCE_FAILED`，根因未确立，未改桌面 profile、未移动历史，也未算作通过。`session_event_read` 可返回完整事件中的隐藏推理／重放状态；技能禁止引用或公开这些内容，公开投影已删除。报告见 [v1.3 原生召回证据](../experiments/native-recall-v1.3/REPORT.md)。

## 仍然真实存在的六个部分适配

| 条目 | 已有入口 | 未交付／未验证 |
|---|---|---|
| `pstack-poteto-mode` | 精简 DSH 工作方式、按需加载原则；可选两个角色 | 原版完整包、独立 worker、Worker 引用的完整 playbook 集、complaint 助手、Bun/GitHub watch-pr 自动化等未迁入。 |
| `pstack-ketchup` | 只读纯文本追进度 | 原版视觉／图形呈现路线未达到完整适配。 |
| `pstack-ketchup-video` | 文字型降级入口 | 尚无随包并逐页验证的字幕幻灯片视频渲染器。 |
| `pstack-make-bot-ui` | 有条件的 webhook UI 安全设计指导 | DSH 尚无 Cursor routine、secret-request、Grok wake 等价管线。 |
| `pstack-setup-pstack` | 按次路由建议，说明实际可用工具 | 尚未自动写入并生效的模型角色路由配置；不编造模型 slug。 |
| `automation:benny` | `pstack-benny-triage`、`pstack-benny-reproduce` 两个明确调用工作流 | 尚无自动 Slack 触发、状态回写、tracker 适配、唤醒和原 setup 自动化。 |

完整缺口原文以各条 `residual` 为准；`benny` 的适配路径是 `adaptedPaths` 两个技能。保留的 [v1.0 历史表](reconciliation-v1.0.zh-CN.md)含当时 recall 的旧限制，不能作为当前状态。

## 未适配不代表丢失的上游外部引用

`external:deslop`、`external:control-cli`、`external:control-ui`、`external:create-skill`、`external:autopilot` 由上游说明属于 Cursor 内置或 cursor-team-kit。五项 `excluded-upstream-external` 不收录、不标成适配；本地精选 `de-slop`、`skill-creator` 等有独立来源，不冒充这些引用。参考组同样不标为可调用技能。以后若探索这些缺口，应另建来源、适配、验证和版本，不改写历史快照。

## 校验与维护

- `node scripts/verify.mjs` 检查不可变上游摘要、来源、许可证、当前计数、证据指针和公开隐私标记；通过时报告 57 verified、6 partial。
- `node scripts/check-upstream.mjs` 只读比较上游 `main`；漂移退出 3，不改历史锁。查询失败 2，参数错误 1。
- `node scripts/check-runtime.mjs` 做无模型仓库校验、已安装技能提供器探测、隔离预设组合检查；它不代表 LLM 行为。
- `node --test tests/*.test.mjs` 覆盖安装、受管升级、备份恢复、本地修改保护、证据、账本和维护边界；目标运行时与模型行为证据按报告中的专门条件另跑。

历史快照、旧观测和 v1.0 基准保留；下一次升级应有自己的可复查证据。

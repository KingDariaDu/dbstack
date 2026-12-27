# v1.3.0：DSH 原生跨会话召回

## 结论

`pstack-recall` 从“只能读当前上下文，不能搜旧会话”的部分适配升级为可以使用 DSH 原生会话检索的工作流。普通 DSH 安装中的官方实验 bundle `@deepseek-ai/dsh-experimental-session-search` 提供只读工具；dbstack 的可选 `plugins/dsh-dbstack` v0.5.0 将它组合成可加载的 bundle。技能仍尊重未安装/未启用/调用失败的情况，退回有限摘要并明确说出限制。

这只证明召回链路在现场真实模型调用中工作，不表示原生搜索完美、总是可靠，或已经获得上游 Cursor 的全部外部数据连接器。

## 本次修改

- 可选 bundle 加入官方的 `optional-session-search` 组：`@deepseek-ai/dsh-session-query-sqlite`（`:memory:`、`openAt: first-search`）和 `@deepseek-ai/dsh-tool-session-query`。后者的 `searchTimeoutMs` 配置为 180000；该值只放宽单次调用截止时间，不改变授权边界或结果数量。
- `skills/pstack-recall/SKILL.md` 改为先 `session_search`，再用 `session_event_search`、`session_trace`、`session_event_trace`、`session_event_read` 核实；以真实工作区文件、git 和可用的 PR/tracker 验证可变状态，给出来源、capsule、线程、问题、下个动作。旧原文中的只读范围、最近优先、区分 session-pickup / automate-me / human summary 和限制声明仍保留。
- 检索按 DSH 的工作区精确相等规则授权，结果始终排除当前查询会话。技能明确禁止用原始会话文件或其他工作区绕过；缺失工具、超时或存储错误不能当成“没有历史”。
- `session_event_read` 会返回完整存储事件，测试中确实看到了其包含的隐藏推理与重放状态。因此技能明确要求只提取与当前任务有关的用户可见决定或产物证据，不引用、总结或公开隐藏推理与系统指示。证据投影也照此删除。

## 实际验收

环境：DSH 0.4.0-alpha.1 / Windows；仅使用已获授权的日日新 `sensenova/sensenova-6.8-flash-lite`，low。未调用其他模型。

为了验证真实跨会话行为而不是只检查工具名，在一个全新的临时 `DSH_HOME` 中只放专用 headless 实验 profile，使用独立空的临时工作区。第一次模型调用没有工具，只写下合成项目事实：代号 `cobalt-badger`，决定用 square widgets、保留 audit log，状态为 prototype checked, not shipped。第二次全新模型调用要求使用 `pstack-recall` 回忆该项目。

实际结果（[query-transcript.json](query-transcript.json)，这是可见调用/结果的脱敏投影，不是原始会话日志）：

| 调用 | 次数 | 结果 |
|---|---:|---|
| `skill` | 1 | 载入改写后的 `pstack-recall` |
| `session_search` | 3 | 首次 `cobalt-badger` 返回 1 个先前会话；后续查询也完成，最后一次更宽查询正确返回无匹配 |
| `session_event_search` | 1 | 在命中的旧会话找到用户与助手两条相关事件 |
| `session_trace` | 1 | 正确报告旧会话是 root、无祖先和后代 |
| `session_event_read` | 1 | 完成；原始完整事件在本公开投影中脱敏省略 |
| `pwsh` | 1 | 核实临时工作区为空、没有 git |

模型最终回答了 square widgets、保留 audit log，并把“prototype checked, not shipped”标为报告中未经实际产物验证的用户陈述；正确说明空工作区没有代码、提交、PR 或 tracker 证据。没有把助手自己的复述当独立证明，也没有把缺外部产物说成任务未做。最终返回 `completed`，exit 0，stderr 空，无辅助模型调用。`summary.json` 记录计数；`seed.json` 只保留合成种子回合的可见文字。

同时，`tests/dsh-presets.test.mjs` 对可选 bundle 的隔离激活检查确认五个工具 `session_search`、`session_event_search`、`session_trace`、`session_event_trace`、`session_event_read` 均已注册，三个预设模块组合未报 broken 或泄漏。该检查本身不调用模型。

## 限制与未冒充的验证

1. 原生工具来自 DSH 官方实验 bundle，随 dbstack 可选包提供，不是把文件复制进 `skills/` 就会自动出现的宿主功能。用户要启用可选 bundle 或官方实验 bundle；没有启用时技能会如实降级。
2. 本次行为验收是一个新鲜、仅含两段合成会话的隔离历史。它验证了发现、事件检索、血缘读取、事实表达和证据边界；不证明很大的真实历史总能及时索引。早期探索性检查在与活跃桌面 Host 分开的 headless 进程读取本机完整历史，默认 30 秒超时；放宽后返回 `SESSION_QUERY_PERSISTENCE_FAILED`。未确立根因，也没有改用户桌面 profile、挪动真实历史或把这些失败当作成功试验。
3. 原生工具只开放同工作区旧会话，不跨越用户未授权的工作区；PR、CI、tracker 的真实状态仍取决于已挂载并有权限访问的工具。未伪造这些远程证据。
4. 未证明所有合法查询、所有模型或所有历史规模都遵守该工作流；本报告只有一个真实模型、low 推理强度的针对性验收。

# 授权模型 GitHub ingress 端到端实验（v1.13.0）

## 结论

在隔离的 DSH 0.4.0-rc.1 环境里，带 HMAC 的 GitHub `issues/opened` 合成投递经真实原生适配器进入本仓库规则，DSH 自动创建只读 Session，唯一模型 `sensenova/sensenova-6.8-flash-lite`（low）自行装载 `pstack-benny-triage`，读取合成工作区并完成了可见的 draft triage 卡片。没有人工在投递后输入。它最终给出 `[benny:other]`、低置信度、未经 tracker 查重的建议；这是一条行为证据，不是模型评分的正确性基准，也不证明通用可靠性。

## 方法

- 使用全新临时 `DSH_HOME`、安装态官方 `@deepseek-ai/dsh-webhook@0.4.0-rc.1` / `@deepseek-ai/dsh-webhook-github@0.4.0-rc.1` 和本仓库链接插件；未改用户 profile。
- 仅模型 `sensenova/sensenova-6.8-flash-lite`，reasoningEffort `low`；模型路由写入隔离 profile 和请求头。未调用其他 provider。记录只保留最后一次完成运行；此前本地凭据解析导致的一次 401 及一次 120 秒中断的探索均未算成功。
- 向 loopback `/dbstack/github` 发送带有效 SHA-256 HMAC 的合成 issue #91；配置 workspace 是本实验的合成登录表单夹具（见 [fixture](fixture/README.md)，明确不是真实产品或 dbstack 仓库），另开启新去重账本。
- 实际运行耗时 218073 ms 从签字 POST 到 `turn/end`；返回 HTTP 202，生成一个 Session。模型请求数为 4，全部来自 `sensenova/sensenova-6.8-flash-lite`。

## 观察到的行为

1. 模型先调用 `skill` 加载 `pstack-benny-triage`；随后用 `pwsh`/`glob` 枚举夹具，再用 `read` 读 `src/login.js` 与 README，共 5 个工具调用。没有调用 write/edit/apply_patch、外部写工具或联网抓取。
2. 唯一可见结论是低置信度 `other`：本地夹具的 `email === email.trim().toLowerCase()` 可解释混合大小写邮箱为何不启用按钮，但 README 明示夹具非真实产品，因此它把根因列为假设，要求追问实际输入和浏览器版本；明确写“Duplicate status: not searched”“posts nothing”，最后的 `[benny:other]` 是本地草案标记而非 tracker 动作。
3. Session 事件最终 preset 为 `read-only`，`turn/end.reason.kind` 为 `completed`。原生创建期先记录默认 `workspace-write`，随后由 webhook session 创建流程切到 `read-only`，模型请求与所有工具活动都在该最终只读设置下发生。一次 PowerShell 列表输出夹有本地化编码 stderr 噪声，但工具结果仍列出夹具文件，后续 `glob`/`read` 正常。
4. 可选账本在该次运行后只记录 delivery ID `authorized-model-e2e-91` 与数字 receipt 时间，不含 issue 正文、模型输出或凭据。同一 ID 的原生去重回归由不调用模型的隔离测试单独验证，不拿这次模型实验冒充计时或 token 成本基准。

## 证据与边界

- [脱敏结果投影](evidence.json)：只包含合成输入、可见助手文字、工具调用参数/结果计数、请求路由和结束原因；省略 system prompt、隐藏推理、replay state、临时本地路径、web-auth 地址和凭据。
- [去重规则](../plugins/dsh-dbstack-github/rule.mjs) 是本地 admission receipt：界内同 ID 返回 null，不再建 Session；原生 HTTP 仍 202。它不是 exactly-once、失败重试排空、限流、Slack/真实 GitHub 边缘、tracker 回写或生产稳定性证明。
- 本实验未使用真实 GitHub 投递、未让模型访问真实产品或 tracker，也未验证多个 issue、长上下文、不同模型或长时间无人值守。`automation:benny` 与 `skill:make-bot-ui` 仍是 partial；本证据仅移除“从未验证 authorized-model webhook 草稿能完成”的空白。

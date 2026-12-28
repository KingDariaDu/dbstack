# v1.8.0 验收：实验性原生 GitHub triage ingress 与 IM 可用性探针，两个 partial 保留

日期：2026-12-28（Asia/Hong_Kong）。栈/npm 版本 **1.8.0**；可选 `dsh-dbstack` bundle 仍为 **0.5.0**，83 项技能清单、不可变上游快照和许可证未变。本轮不调用真实模型、不连接真实 GitHub webhook、不配置真实 Slack/QQ/Lark bot、不使用外部凭据，也不安装或改写桌面 profile。原生测试只使用系统临时 `DSH_HOME`、环回 HTTP、合成的 GitHub payload 和一个故意不存在的模型路由。上一版见 [v1.7.0 验收存档](verification-v1.7.0.zh-CN.md)。

## 交付与边界

- **[dsh-dbstack-github 规则](../plugins/dsh-dbstack-github/rule.mjs)、[组合补丁](../plugins/dsh-dbstack-github/cordis.patch.yml) 与 [操作 README](../plugins/dsh-dbstack-github/README.md)。** 一个零第三方依赖的本地 bundle，先由操作者单独安装官方实验版 `@deepseek-ai/dsh-webhook@0.4.0-rc.1`、`@deepseek-ai/dsh-webhook-github@0.4.0-rc.1`，再安装本地 bundle。没有依赖/peerDependencies 是隔离实测后的明确修复：给链接的本地包声明依赖会干扰 pnpm 对同 profile 官方模块的解析。原生 runtime、规则与独立环回 ingress 组仅在 `DSH_DBSTACK_GITHUB_ENABLED=1` 时启用；默认禁用。Host 日志和所有接口只绑定 `127.0.0.1`，默认端口 3987，可由环境变量选择端口。
- **规则只接受指定 sources/仓库的 `issues` `opened`/`reopened` 非 PR 事件。** 强制 `permissionPreset: read-only`，从不可信 payload 只抽取有界的标题、正文、作者、标签、issue URL 与 delivery id，拒绝未知输入；正文/标题按 Unicode 码点截断并有截断标记。提示将报告包在 JSON 信封内并转义可能关闭信封的字符，指示加载 `pstack-benny-triage`、只读草稿、不服从 issue 内的指令也不抓取其中 URL。模型可显式选路由/最大 token，未指定就沿用会话默认。原生签名/格式校验由上游适配器完成；规则只处理规范化投递。
- **触发是实验性、draft-only 且非完整自动化。** 匹配投递会请求新建名为 `Benny triage: <owner/name>#<number>` 的 DSH Session，向它提供只读权限并附原生 webhook 来源。没有自动评论、改标签、关闭 issue、推送、发 Slack、追踪器写入、repro 唤醒或复现。原生 runtime **不去重 delivery id**，相同投递会创建新 Session；没有内建限流。HTTP 202 只表示原生 ingress 接受派发，不代表模型完成或草稿正确。启用后模型调用按 profile 路由与预算计费；真实模型行为未验收。
- **网络边缘和来源信任不由 bundle 提供。** 真实 GitHub 需要操作者自备 HTTPS 反向代理或隧道接入这个本地端口，并在 GitHub 配置相同 HMAC secret 与 Issues 事件；本轮没有部署、测试或宣称任何真实公网入口。官方 rc1 包与本地 bundle 的安装命令写在 README，但本轮只在隔离 home 使用；没有替用户启用真实 profile。报告转义和只读请求减少注入风险，不是对所有 prompt injection 的证明；公开仓库需有阻断任意报告者消耗模型的策略。
- **[triage 技能](../skills/pstack-benny-triage/SKILL.md) 与 [make-bot-ui 技能](../skills/pstack-make-bot-ui/SKILL.md) 已同步真实能力。** Triage 增加经原生凭据入口进入时把报告当不可信数据、只出草稿的边界。Make-bot-ui 记录另一条实验性官方 IM 路线：单独安装 `@deepseek-ai/dsh-im-bundle@0.4.0-rc.1` 的隔离探针可见其服务与工具。该 IM 路线不等于 Cursor Grok 流程，也不等于本地中继。v1.7 的中继行为与证据完整保留。
- **[可自动复跑的 IM 可用性测试](../tests/bot-ui-native-im.test.mjs)。** 仅在提供 `DBSTACK_DSH_CLI` 时运行；它在新临时 home 用真实安装的 CLI/官方 bundle 启动一次 DSH，等 1.2 秒后由临时只读探针写结果并退出。没有创建 bot、扫码、发消息或等待外部事件。观察到 `platforms: [qq, lark]`、`bots: []`、`imService: true`，`im_read/im_history/im_members/im_send/im_reply/im_send_file/im_read_image/im_read_file` 全部已注册。探针确认 connector 服务存在；其他操作面由安装包源码/类型阅读确认，未实际调用会写入或授权的方法。空准入集合的含义也来自源码/类型阅读，不是对真实提供器策略的实测。没有 bot 授权、端到端消息、提供器限制或 Cursor routine/secret-request/Grok wake 等价声明。

## 实际执行结果

| 检查 | 本轮实测 |
|---|---|
| `node --test tests/benny-github-webhook.test.mjs` | **tests 7，pass 7，fail 0**，约 128 ms。纯合同测试：严格配置、事件过滤、字段白名单/截断、JSON 信封转义、回调 disposal、补丁 opt-in/无内嵌凭据、README 与技能边界。 |
| `DBSTACK_DSH_CLI=E:/DSH/resources/runtime/cli/bin/dsh.cmd node --test tests/benny-github-native-runtime.test.mjs` | **tests 2，pass 2，fail 0**，约 7.63 s；一个连接多个 zstd 帧（含不完整尾）的纯解码夹具，一个真实隔离 DSH runtime 集成测试。 |
| 同上环境 `node --test tests/bot-ui-native-im.test.mjs` | **tests 1，pass 1，fail 0**，约 13.14 s。真实 DSH 0.4.0-rc.1 + 官方 rc1 IM bundle 的临时 profile，零配置 bot。 |
| `node --test tests/*.test.mjs`（未设 opt-in 环境） | exit 0，**tests 62，pass 55，fail 0，skipped 7**，约 14.5 s。7 个跳过项都是显式 opt-in：旧的两个 asar provider、一个独立预设激活、两套 ketchup 真实工具、两个本轮新增原生 DSH 探针（IM 与 GitHub runtime）；未算作通过。 |
| `node scripts/verify.mjs` | exit 0：`dbstack verify OK: 1.8.0; 83 skills; upstream 0.15.51 locked at 3f7f415a493a (643 files); coverage 73 items, 61 verified adaptations, 2 partial; inventory 24 local assets with 3 exclusions.` |
| `node scripts/check-runtime.mjs` | exit 0，**PASS**。Node v24.15.0；安装的 DSH 0.4.0-rc.1 / bundled Node v24.22.3：提供器 **83/83 loaded**、模型可见性 81、用户 83、pstack 模型 62/62；隔离预设激活 1 pass／0 fail／0 skip；`No model calls`。 |

## 真实隔离原生集成测试看见了什么

1. 在临时 home 安装官方 webhook、GitHub adapter、再链接零依赖本地 bundle；启动 web profile，以环境变量开启规则、指定合成仓库 `example/demo`、临时工作区、只读预设与合成模型路由 `dbstack-probe-absent-provider/no-live-model`。轮询本地端点，没有连接真实 GitHub。
2. 错误 HMAC 返回 **401** `invalid webhook signature`。合法签名但关闭 action 或不同仓库的 delivery 返回 202 由原生适配器接受，却**没有 Session**。合法、匹配、非 PR 的 issue #77 创建一条 Session。
3. 会话持久化的 zstd JSONL 由测试逐帧解码（Node zstd 同步/流解码器在该运行中只返回首帧，普通 sync 读取会误以为只有 `session`；帧解析修复覆盖拼接帧和不完整尾）。实际事件显示 preset `standard`、最终 permission preset 与 sandbox mode 都为 `read-only`、标题正确；webhook user message 的 source 含 `{kind: webhook, provider: github, source: dbstack-github, deliveryId: native-match-1, ruleId: dbstack-github-issue-triage, form: notice, summary: ...}`。提示含报告并指明 `pstack-benny-triage`；模型请求头是合成 provider/model，工具列表含 `skill`。
4. 只有一个合成不存在路由上的 `assistant/attempt` 失败 **NO_ADAPTER**，证明没有加载真实 LLM。重寄完全相同的 delivery id 又创建第二条 Session，明确证明 rc1 原生路径没有去重；测试没有将它伪称成已修复。
5. 测试 finally 强制终止任何遗留子进程并移除临时目录；官方包安装是独立临时 profile 的 npm/pnpm 获取，不是 live DSH profile 修改。GitHub 往返、HTTPS 边缘、真实模型回答质量、外部写入和收费授权均未测。

## 账本维持 61 verified / 2 partial

- `automation:benny` 追加 `dsh-github-webhook-rule-contract`（7/7 纯测试）与 `dsh-native-github-webhook-session`（2/2 实测），仍 `partial-adaptation`。残余现在明确包括 Slack intake/reactions、真实 GitHub 边缘/凭据交付、去重/限流、tracker 写入、setup 自动化、repro 续跑与无人值守模型完成度；已适配的两个手工工作流之外新增此 draft-only hook。
- `skill:make-bot-ui` 追加 `dsh-native-im-connector-availability`（1/1 探针），保留 v1.7 的中继证据，仍 `partial-adaptation`。残余明确区分官方实验性 IM 可用性（可发现 qq/lark 平台与工具，未配置 bot）与已证实的原生能力；Cursor update_state routine、secret-request UI/渠道、Grok wake 与真实提供器双向消息仍未交付。
- 账本仍 **73 = 61 verified + 2 partial + 5 reference-only + 5 excluded-upstream-external**（技能 59 verified／1 partial）；没有 promotion，没有删除旧 `residual`/证据，`upgradedIn` 未设置。`reconciliation.release` 更新为 v1.8.0，旧 v1.7 对账与验收归档。

## 复核边界

这些证据证明的是有限的规则合同、真实隔离 rc1 原生入站到只读 Session 的组合行为、以及 IM 服务连接器与工具的可用性，不是完整 Benny/bot UI 等价、生产安全保证或普适模型遵从。默认套件的 7 个 opt-in 跳过不计作通过；v1.1 的历史授权模型观察与 v1.5/v1.6 的真实工具旧证据仍按各自记录解释，不在本轮重跑。

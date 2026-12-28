# v1.7.0 验收：有限的独立回环 bot UI 中继，仍保持 partial

日期：2026-12-28（Asia/Hong_Kong）。栈和 npm 包版本 **1.7.0**；可选 `dsh-dbstack` bundle 保持 **0.5.0**，83 项技能清单、不可变上游快照和许可证不变。本轮只添加用户自行启动的本地中继及实际行为证据；没有调用模型、真实 Slack/Grok/其他提供器、外部凭据或 GitHub 写操作，也没有安装或改动真实桌面 DSH profile。测试使用系统临时目录和回环 HTTP 替身。上一版见 [v1.6.0 验收存档](verification-v1.6.0.zh-CN.md)。

## 交付了什么

- **[bot-ui-relay.mjs](../skills/pstack-make-bot-ui/scripts/bot-ui-relay.mjs) 零依赖、默认只绑本机的固定动作中继。** Node 20+ 原生 HTTP；1–12 个显式 `{id,label,payload}` 动作，严格拒绝未知字段、明文凭据、保留/重复头、带用户信息的 URL 和超限 payload；自定义头只按环境变量名字读取，缺失或畸形值报告 `CREDENTIAL_UNAVAILABLE` 而不输出值。默认端口 8787，CLI `--config --queue --port`，支持 `--help`；本模块从技能调用配置，不自动创建 DSH 安装、routine 或凭据。
- **最小的浏览器和出站边界。** 无脚本、无外部资源、CSP 限制的页面为每个动作各渲染一个表单，每进程生成随机 CSRF token；精确 URL、Host 和可选 Origin、单个 `_csrf`、限定表单/Content-Type/大小。出站使用固定动作序列化 JSON 和预先解析的头，每次点击仅一次 POST，`redirect:'error'`，仅 HTTP 200 算接收方接受。拒绝、重定向、其他 2xx、网络/超时均算未确认；将不含凭据的序列化 JSON 单行追加并 fsync 到本地队列后 HTTP 502，队列也失败则 HTTP 500；不自动重试、不自动 drain。
- **[SKILL.md](../skills/pstack-make-bot-ui/SKILL.md) 与 [示例配置](../skills/pstack-make-bot-ui/examples/relay-config.example.json)。** 说明启动、动作/环境变量配置、页面点击、证据和失败排障，并把接收端契约与下游动作仍是提供器责任写清。示例 URL 是不可达的 `.invalid` 占位，默认凭据只给环境变量名。
- **[bot-ui-relay.test.mjs](../tests/bot-ui-relay.test.mjs)：6 个默认可执行测试。** 使用真实回环 HTTP、临时队列和实际启动的 CLI 子进程，不是只检查串或 mock 整个网络。配置/原型键拒绝、转义与安全头、固定 JSON/头、非 200/重定向/204、超时不自动重试、断连/只读队列、跨站点 CSRF/Host/Origin、重复/缺失 token、限额、CLI 退出码、实际点击及账本 partial 边界都有断言。

## 实际执行记录

| 检查 | 本轮实测 |
|---|---|
| `node --test tests/bot-ui-relay.test.mjs` | **tests 6，pass 6，fail 0，skipped 0**，约 4.18 s。真实本地 HTTP 设备与临时队列；超时/断连仅在本地确认，不依赖外网或真实凭据。 |
| `node --test tests/*.test.mjs` | 最终 exit 0，**tests 52，pass 47，fail 0，skipped 5**，约 23.89 s。5 个显式 opt-in 仍跳过：两例 ketchup 真实工具集成、两例 provider 特殊路径、一例独立 CLI 激活；不当作本轮通过。此前候选断言仍要求 1.6 的安装器输出已更新为 1.7 后重跑全套件。 |
| `node scripts/verify.mjs` | exit 0：`dbstack verify OK: 1.7.0; 83 skills; upstream 0.15.51 locked at 3f7f415a493a (643 files); coverage 73 items, 61 verified adaptations, 2 partial; inventory 24 local assets with 3 exclusions.` 上游锁定、证据指针、计数、历史与隐私检查通过。 |
| `node scripts/check-runtime.mjs` | exit 0，**PASS**；系统 Node v24.15.0 执行仓库，安装 DSH 0.4.0-rc.1 的自带 Node v24.22.3（Electron 44.11.5）提供器 **83/83 loaded**、模型 81、用户 83、pstack 模型 62/62；隔离预设组合 **1 pass／0 fail／0 skip**。`No model calls`，只临时 DSH_HOME，未改已安装 profile。 |

## 账本只追加证据，不升级 partial

- `skill:make-bot-ui` 追加 `kind: node-local-bot-ui-relay-behavior`、`release: v1.7.0`、[测试指针](../tests/bot-ui-relay.test.mjs)、实际 Node/Windows 回环夹具环境和 6/6 结果。其状态仍 `partial-adaptation`，旧发现和失败边界保留，未写 `upgradedIn` 或删除 `residual`：交付的是用户启动的中继，不是 DSH 原生 routine 创建、secret-request 收集 UI、通用 webhook、自动凭据录入或 wake。
- 全账本仍 **73 = 61 verified + 2 partial + 5 reference-only + 5 excluded-upstream-external**，技能 **59 verified／1 partial**；另一个 partial `automation:benny` 没有改变。bundle 仍 0.5.0，且没有因为可启动 CLI 就把 `make-bot-ui` 算成完整适配。
- 对账 release 指针更新到 v1.7.0；当前文档、README 和账本记录 v1.7，v1.6 验收/对账归档，旧验收导航指向各自存档。已有 v1.6/v1.5 证据保持。

## 已验与未验边界

已验证的是：合成严格配置、凭据不外泄、受 Host/Origin/CSRF 限制的本地页面、固定 JSON 的单次尝试、超时/断连/失败后的本地 fsync 队列与 CLI。失败尝试不代表接收方拒绝前没有执行；队列机制只保留待人工处理的请求，不是恢复后自动重发。没有任何测试证明真实提供器对 header/body 契约的解释、下游动作成功、提供器授权、Slack/Grok 往返、原生 wake、无人值守或生产级队列并发恢复。未实际配置或启动真实 Slack 应用，无真实外部凭据；没有改 DSH 主体/提供器。

此前的真实 Edge/FFmpeg 集成、真实只读 gh 查询与 Git Bash 审计不在本轮重跑；它们仍是存档中的旧环境证据。当前默认套件里的有限 opt-in 跳过不计入通过。

# v1.14.0 账本对账：GitHub ingress 可选全局滑动限额与固定元数据日志边界

日期：2026-12-28（Asia/Hong_Kong）。此前说明见 [v1.13 历史对账](reconciliation-v1.13.zh-CN.md)，本版是当前有效说明；验收细节见 [v1.14 验收](verification.zh-CN.md)。

## pstack（唯一修改的适配账本）

[`coverage.json`](../coverage.json) 仍是 **73 = 61 verified + 2 partial + 5 reference-only + 5 explicitly excluded**。本次只给 `automation:benny` 追加两条无模型证据；`skill:make-bot-ui` 无变化，两者均不升格 verified。

- `automation:benny` 仍保留 opt-in、实验性 DSH rc1 原生 GitHub issues ingress（只 opened/reopened，非 PR），新增的是基于同一持久去重 ledger 的可选**全局滑动准入限额**：两个整数界限与 dedupe 文件同时配置且默认禁用，window 不得大于 dedupe TTL，max 1..2048。仅匹配的新 ID 在已有 receipt 占满窗口时被 rule 返回 null；重复优先，拒绝不写账、不延长窗口、不建 Session，原生仍202；窗口过期后新 ID 可准入，旧 ID 仍按更长 dedupe TTL 防重。此机制不是 per-reporter 公平配额、令牌桶、排队/退避、后台监控、取消既有工作、exactly-once、或对外网 backpressure。
- 可选 `onSuppressed` 只暴露冻结 reason/repository/短 SHA-256 digest，apply 将 rate-limit 路由 info、duplicate 路由 debug；不含 raw ID/issue 正文。纯 logger stub 证实调用；真实 runtime 的默认 stdout 未显示 info/debug 提示，所以只声明有代码级固定元数据钩子，声明不保证可见/持久诊断，也没有新指标或 HTTP 响应字段。
- 两条新增证据：pure `tests/benny-github-webhook.test.mjs` **13/13**（配置/滑动边界/重建/拒绝不落账/隐私/文档边界），真实隔离 `tests/benny-github-native-runtime.test.mjs` **2/2**（max1/window5000ms：首ID一Session，同ID不新增，窗口内不同ID仍202且无Session无账本项，窗口到期后新ID第二Session，原ID仍duplicate）。真实隔离使用官方实验 rc1 包和本地零依赖插件、临时 home、dummy 不存在 provider 得到 `NO_ADAPTER`；没有真实模型调用、GitHub 公网投递或外部写入。v1.13 的授权 sensenova low 单次证据仅作历史保留，本版未新增模型实验。
- 仍无 Slack intake/reactions、真实 GitHub HTTPS edge/隧道/实际仓库 webhook provisioning、tracker 适配或回写、自动 setup、repro 派发/续跑/已修复证明、已授权模型的新成功率实验、原生 IM live provisioning 或生产无人值守保证。只有两个 permission-gated、需显式调用工作流和该 draft hook；不只是因为一段测试通过就把 Benny 或 bot-ui 的 partial 改成 verified。

## Matt Pocock（独立账本，不重审）

`audit/mattpocock-coverage.json` 保持 **39 = 14 adapted-verified + 8 existing-baseline-retained + 16 reference-only + 1 rejected**。仅当前发布指针 `releasedBy` 更新为 v1.14.0；逐项终局、历史 v1.12 证据、许可/来源门控不变。本版未新增/刷新 Matt 技能；清单仍97技能，可选 bundle 0.5.0。

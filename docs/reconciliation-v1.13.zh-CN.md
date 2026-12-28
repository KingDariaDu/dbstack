# v1.13.0 账本对账：GitHub ingress 的本地去重与一条授权模型证据

> 历史对账（v1.13.0），不再是当前有效说明；当前见 [v1.14](reconciliation-v1.14.zh-CN.md)。

日期：2026-12-28（Asia/Hong_Kong）。此前说明见 [v1.12 历史对账](reconciliation-v1.12.zh-CN.md)，本版是当前有效说明。

## pstack（唯一修改的适配账本）

[`coverage.json`](../coverage.json) 仍是 **73 = 61 verified + 2 partial + 5 reference-only + 5 explicitly excluded**。本次只给 `automation:benny` 追加三条证据；`skill:make-bot-ui` 无变化，两者均不升格 verified。

- `automation:benny` 在 v1.8 的 opt-in 原生 GitHub issues ingress 上增加**可选**的本地 delivery-ID 去重账本。规则在向 fire-and-forget runtime 返回请求前原子写入 ID 与 native receipt 时间；界内同 ID 返回 null，不建 Session；原生 HTTP 仍 202。2048 项、默认 24 小时且窗口可配至30天；持久化失败或账本损坏时抛具名错误并由宿主告警，不给该次投递建 Session。它是 at-most-once admission receipt，不是 exactly-once 处理、失败重试排空、限流或因果完成证明。
- 新增的授权模型实验仅用 `sensenova/sensenova-6.8-flash-lite`（low）在一个一次性 DSH 0.4.0-rc.1 home 中。真实签名 loopback POST 进入原生适配器和本规则，4 次请求均为该模型，模型先载入 `pstack-benny-triage`，以 5 个只读/查询工具读合成夹具，最终在 218073 ms 内完成低置信度 `[benny:other]` 草案，明确“不查重、无外写”，并指出夹具是合成内容、根因未确认。具体见 [实验报告](../experiments/benny-ingress-v1.13/REPORT.zh-CN.md) 与脱敏 [evidence.json](../experiments/benny-ingress-v1.13/evidence.json)。
- 这仍不提供 Slack 接入/反应、真实 GitHub 公网边缘或隧道部署、限流、tracker 适配/回写、自动 setup、repro 继续执行、长时生产可靠性，或 native IM 真实 provisioning。v1.8 的官方 IM bundle 可用性探针不是 make-bot-ui 的端到端适配。两个 partial 保持原计数，不能把本版写成完整 Benny 自动化。

## Matt Pocock（独立账本，不重审）

`audit/mattpocock-coverage.json` 保持 **39 = 14 adapted-verified + 8 existing-baseline-retained + 16 reference-only + 1 rejected**。仅当前发布指针更新为 v1.13.0；历史 v1.12 逐项证据与许可门控保持不变，本版没有新增或刷新 Matt 技能。清单仍97技能，可选 bundle0.5.0。

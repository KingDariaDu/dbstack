# dbstack v1.10.0：当前对账

这是 v1.10.0 的现行说明；[v1.9.0](reconciliation-v1.9.zh-CN.md)、[v1.8.0](reconciliation-v1.8.zh-CN.md) 及更早文档保留当时记录。pstack 上游仍锁定 0.15.51 / `3f7f415a493a0d5d42c8a178469f0146e8e7f6a1`；Matt Pocock 独立只读冻结仍为 `a4351dd7ce7ab86cc94a183efb05abaccbae2470`。

## 两本互不混淆的账

| 账本 | 当前状态 |
| --- | --- |
| pstack `coverage.json` | 73 = 61 verified + 2 partial（make-bot-ui、automation:benny） + 5 reference-only + 5 excluded；未对账0。没有将 Matt 新适配混入。 |
| Matt `audit/mattpocock-coverage.json` | 39 = **5 adapted-verified**（wait-what、writing-for-agents、research、retro、prototype） + 10 accepted-not-yet-adapted + 8 existing-baseline-retained + 15 reference-only + 1 rejected。 |

安装清单由84增至**88**：原24本地资产、60个pstack入口、5个Matt适配。可选 bundle 仍0.5.0。这轮是独立已验收的 M5 里程碑，不是整个 Matt 目标完成；没有模型行为或外部写入验证。

## v1.10 交付

- M5 七项审查：[工具耦合审查](mattpocock-tool-coupled-review.zh-CN.md)。四项适配：`prototype`、`research`、`retro`、`writing-for-agents`；`pr` 的 show-me 署名/许可源头独立可读前不打包；`wizard` 与 `improve-codebase-architecture` 保持 reference-only 并写明风险。
- 原四个适配保留同源 MIT、支持文件对照和文本边界审查。真实打包 provider 88 candidates / 88 loaded / 84 modelInvocable / 88 userInvocable，隐藏项为 `grill-with-docs`、`retro`、`setup-matt-pocock-skills`、`wait-what`。隔离四项与移除 retro guard 的 mutant 证明策略回归检查会失败。证据见 [v1.10 验收](verification.zh-CN.md)。
- 测试：Matt聚焦16/16；默认78 tests / 68 pass / 0 fail / 10 opt-in skip；真实 `check-runtime` 通过，模型调用0；pstack既有行为测试继续通过。

## 未完成与限制

Matt仍有10个 accepted-not-yet-adapted，M6 tracker/spec 流程组尚未验收，最终复核未做。`verified` 是来源与可调用策略的验证，不是模型触发、遵循、研究或原型质量结论。没有调用模型、上传 CDN 页面、开浏览器、写真实 profile 或执行外部服务写入；pstack两项partial的既有边界不变。

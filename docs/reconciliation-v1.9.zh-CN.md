# dbstack v1.9.0：当前对账

这是 v1.9.0 的现行说明；[v1.8.0](reconciliation-v1.8.zh-CN.md)、[v1.7.0](reconciliation-v1.7.zh-CN.md) 及更早文档保留当时记录。pstack 上游仍锁定 0.15.51 / `3f7f415a493a0d5d42c8a178469f0146e8e7f6a1`；Matt Pocock 新增独立只读冻结 `a4351dd7ce7ab86cc94a183efb05abaccbae2470`。

## 两本互不混淆的账

| 账本 | 当前状态 |
| --- | --- |
| pstack `coverage.json` | 73 = 61 verified + 2 partial（make-bot-ui、automation:benny） + 5 reference-only + 5 excluded；未对账0。 |
| Matt `audit/mattpocock-coverage.json` | 39 = 1 adapted-verified（wait-what） + 15 accepted-not-yet-adapted + 8 existing-baseline-retained + 14 reference-only + 1 rejected。 |

安装清单从83升为84：原24本地资产、60个pstack入口、另加1个Matt试点。新试点不改变pstack的61/2计数。整套目标和39项审计的完成不等于适配完所有候选；这轮只是一个独立已验收里程碑，不是最终目标完成。

## v1.9 交付

- 固定快照与 MIT、39项逐项审计、8个既有基线差异评审全部机器可查；既有八项保持原样不混入刷新。
- DSH 0.4.0-rc.1 打包 provider 实测39项调用策略：24 user-only、15 model-invocable；3个非法 frontmatter 对照整个技能被忽略，2个合法对照按预期加载（含 model-only/user-only 两轴独立）。
- `wait-what` 保留上游名称/描述/规范 user-only/MIT/openai 展示清单；正文仅说明缺失术语表时继续重述，不引入工具或外发。实际仓库载入84/84，其中 hidden 为3项；移除 guard 的隔离 mutant 被标为模型可见，说明回归检查能失败。证据见 [invocation probe](mattpocock-invocation-probe.zh-CN.md) 与 [verification](verification.zh-CN.md)。

## 未完成与限制

15个审计候选仍未适配；其余4个低风险试点的工具措辞/能力和M5/M6组尚未验收。没有真实模型触发/遵循实验，不能从provider flags推断模型行为。pstack两个partial保留既有 residual；Matt reference-only与rejected不安装。v1.9不调用真实模型或外部服务、不改真实profile。

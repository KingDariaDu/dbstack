# dbstack v1.11.0：当前对账

这是 v1.11.0 的现行说明；[v1.10.0](reconciliation-v1.10.zh-CN.md)、[v1.9.0](reconciliation-v1.9.zh-CN.md) 及更早文档保留当时记录。pstack 上游仍锁定 0.15.51 / `3f7f415a493a0d5d42c8a178469f0146e8e7f6a1`；Matt Pocock 独立只读冻结仍为 `a4351dd7ce7ab86cc94a183efb05abaccbae2470`（MIT）。

## 两本互不混淆的账

| 账本 | v1.11.0 状态 |
| --- | --- |
| pstack `coverage.json` | 73 = 61 verified + 2 partial（`pstack-make-bot-ui`、`automation:benny`） + 5 reference-only + 5 excluded；未对账0。本轮仅更新对账版本和边界说明，不升级任何 pstack 项。 |
| Matt `audit/mattpocock-coverage.json` | 39 = **10 adapted-verified**（wait-what、writing-for-agents、research、retro、prototype、to-spec、to-tickets、triage、implement、ask-matt） + 5 accepted-not-yet-adapted + 8 existing-baseline-retained + 15 reference-only + 1 rejected。 |

安装清单由88增至**93**：原24本地资产、60个pstack入口、9个旧有Matt来源条目（8既有基线 + wait-what），以及10个在 dbstack 新审计中适配的 Matt 技能（其中本版新增5）。可选 bundle 仍0.5.0。

## v1.11 交付

- M6 报告：[tracker/local 流程审查](mattpocock-tracker-flows-review.zh-CN.md)；机器证据：[`audit/mattpocock-tracker-flows-review.json`](../audit/mattpocock-tracker-flows-review.json)。
- 本版五个有界入口均为 user-only：`to-spec`（先草稿，本地 spec 默认）、`to-tickets`（纵向切片与本地逐票文件）、`triage`（只建议与草稿，显式确认才可记录）、`implement`（真实 helper 名字、提交须授权）、`ask-matt`（仅路由实际可用项，诚实列不支持项）。不支持或未验证的 `implement-spec`、`wayfinder` 以及既有 `setup-matt-pocock-skills` 基线不冒充新适配。
- pstack 仍是 61 verified + 2 partial；make-bot-ui 与 benny 的已知残余不变。Matt 尚未得到最终版逐项收口的5个候选不能算 verified，也不拿模型跑通或实际外写来充数。

## 目前的未完成与限制

- M7 最终收口与完成判定待执行：剩余五个 accepted-not-yet-adapted（`pr`、`grill-me`、`handoff`、`teach`、`to-questionnaire`）需要逐项给出最终可交付处置；不能把本轮里程碑当成整个目标完结。
- 十项 Matt 适配的证据是冻结来源一致性、静态边界、真实打包 provider 的加载/user-only policy 和 guard mutant；没有真实模型质量/触发/遵循或工作流端到端行为测试。M6 没有真实 tracker 写、提交/推送/PR 或外部服务调用。
- `ask-matt` 的旧 `PHASE-BOUNDARIES.md` 未随包；其不允许的 slash 命令不在适配文本声称支持。`pr` 的 show-me 上游署名/许可仍未核实，不打包。

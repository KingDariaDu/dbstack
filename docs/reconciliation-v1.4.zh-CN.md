> 归档：以下为 v1.4.0 发布时的账本。现行说明见 [v1.5.0 对账](reconciliation-v1.5.zh-CN.md)。

# dbstack v1.4.0：当前对账

这是 v1.4.0 发布时的账本说明；[v1.3.0 历史对账](reconciliation-v1.3.zh-CN.md)与 [v1.0.0 历史对账](reconciliation-v1.0.zh-CN.md)保留当时计数。锁定上游不变：cursor/plugins pstack v0.15.51，commit `3f7f415a493a0d5d42c8a178469f0146e8e7f6a1`，MIT；原始快照与许可证未改。当前安装清单仍为 **83 项技能**，可选 bundle 仍为 **0.5.0**。

## 现行数量

| 类别 | 数量 |
|---|---:|
| verified 适配项 | 58 |
| partial-adaptation 适配项 | 5 |
| reference-only 参考组 | 5 |
| excluded-upstream-external 上游明确排除 | 5 |
| 合计 | 73 |

**58 + 5 + 5 + 5 = 73，未对账 0。** 其中 verified 是 56 个技能加 2 个角色；partial 是 4 个技能（`poteto-mode`、`ketchup`、`ketchup-video`、`make-bot-ui`）加 `automation:benny`。60 个上游技能全部有 DSH 适配入口，`recall` 在 v1.3、`setup-pstack` 在 v1.4 追加证据并升级。融合适配项总数仍为 63：60 个技能、2 个角色、1 个自动化包；不是 63 个随附技能目录。

## v1.4 为什么升级 setup-pstack

v1.3 留下的缺口是只有建议路由，不能把选择持久写出并复核。v1.4 新增 `skills/pstack-setup-pstack/scripts/pstack-routes.mjs`，并用实际发现的目录契约校验九个既定角色。每条路由只含 `provider`、`model`、`reasoning_effort`；支持 `inherit-parent` 归一化、单路由与有序候选池，并拒绝缺失、不在目录、歧义、重复或跨角色整池继承而不明确的配置。预算标签仅作性格/角色建议的溯源，不机械换算成某模型数值 effort。

`apply` 必须显式批准并给出隔离或用户选定的 home；它只写该 home 的 `pstack-routes.json` 与 `AGENTS.md` 里的 `dbstack:pstack-routes` 受管块。该用户级 `AGENTS.md` 是 DSH 原生 always-applied 指令，能持久进入后续会话上下文，不是第三方外部调度器。工具支持 `validate`、`status`、修复受管块以及 `remove`；保留无关文本和换行，重复应用不产生差异。7 项隔离行为/恢复测试及 1 项账本一致性测试在 DSH 0.4.0-rc.1 的 Windows 环境实跑通过；实际 `check-runtime` 三项 PASS，主机零模型调用。

**限制不删除：** 指令级策略不等于运行时强制。dbstack 未钩住调度器或改写每次子 Agent 调用，实际参数优先；未实测所有模型遵守，也未对真实桌面 home 执行 apply。工具不自行发现/安装新提供器、不抓取凭据、不根据 Cursor 预算名推算真实 effort，也没有添加插件/工具/模型。DSH 接口升级后需重新验证目录格式与原生加载。

## 保留的历史与仍未补齐的能力

- **v1.3 recall** 升为 verified 的有限真实模型证据、脱敏轨迹与大小历史限制原样保留，见[原生召回报告](../experiments/native-recall-v1.3/REPORT.md)。它仍是可选实验性 session-query 组合，只在小规模新鲜历史验证，不说明任意大历史检索可靠。
- **四个部分技能**分别保留超过 80 字符的 `residual`：Poteto 全套 playbooks/worker 未移植；Ketchup 图形未验证、视频未实现；make-bot-ui 缺 DSH 的原生 routine/secret-request/wake 等价管线。具体缺口以 [coverage.json](../coverage.json) 为准。
- **benny 自动化**仍只交付两个显式、权限受限的手工工作流，没有无人值守 Slack watcher/状态回写/tracker/wake 路由。
- **参考与排除**：5 组参考只保留来源指针；5 个上游显式外部引用不随包。它们是已决状态，不是待办，也不计入 adapted verified。
- 历史 v0.2/v0.3 的发现与载入证据、v1.0 的 `finalDecision` 与初始计数、v1.1 的有限行为观察没有重写；v1.4 只在 setup-pstack 证据与当前账本聚合上追加升级。旧计数见各自存档。

## 复核

- `node scripts/verify.mjs`：锁定上游、覆盖分组、指针、隐私与计数一致。`tests/maintenance.test.mjs` 及各版本适配断言防止悄悄改变当前版本或统计。
- `node --test tests/pstack-routes.test.mjs`：8/8。`node --test tests/*.test.mjs`：30 项中 27 passed、0 failed、3 explicit opt-in skips；真实 DSH 层用 `node scripts/check-runtime.mjs` 单跑，三项 PASS（rc.1；零模型调用）。
- [v1.4.0 本轮验收记录存档](verification-v1.4.0.zh-CN.md)保存结果与未验证边界。无法归为已验证的缺口必须继续明示。

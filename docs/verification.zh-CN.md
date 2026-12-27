# v1.4.0 验收：受管 pstack 路由策略

日期：2026-12-27（Asia/Hong_Kong）。栈和包版本 **1.4.0**；可选 `dsh-dbstack` bundle 保持 **0.5.0**，83 项技能清单、不可变上游快照和许可证不变。本轮在 Windows、已安装 DSH **0.4.0-rc.1** 上核对现行运行时；Node v24.15.0 运行仓库脚本，DSH 自带 Node v24.22.3（Electron 44.11.5）做提供器与隔离预设探测。没有调用模型、没有改真实桌面 profile。上一版记录见 [v1.3.0 验收存档](verification-v1.3.0.zh-CN.md)。

## 交付及升级依据

- `skills/pstack-setup-pstack/SKILL.md` 与 `scripts/pstack-routes.mjs`：按 DSH 实际 `list_subagent_models` 返回的 provider、model、reasoning effort 生成九角色策略；显式支持单路由和有序候选池，未知、不可用、歧义、重复或未经确认的配置不能静默落盘。
- 需要批准的写入仅触及指定 home 的 `AGENTS.md` 中一对起止标记限定的 `dbstack:pstack-routes` 受管块和该 home 的 `pstack-routes.json`。`validate` 只读；`status` 识别漂移；`apply` 可只修复策略块；`remove` 移除自己的块并保留无关指令。目标 home 必须由调用者给出，测试只用临时目录。
- `coverage.json` 仅把 `skill:setup-pstack` 从部分适配升为 verified：追加 `kind: dsh-native-managed-routing`、`release: v1.4.0`、`test: tests/pstack-routes.test.mjs` 的证据，记录上述实测；保留早先发现/载入证据，删除旧 `residual`。全账本 **58 verified／5 partial／5 reference-only／5 excluded-upstream-external**，未对账 0；技能层 **56 verified／4 partial**，角色和 benny 自动化项不变。
- `tests/pstack-routes.test.mjs` 新增 7 个行为/恢复用例和 1 个账本/文档指针一致性用例；现有版本、账本和运行时证据断言更新到 v1.4。README、覆盖说明、维护与预设文档新版本已同步；CHANGELOG 只追加 v1.4，保留历次记录。

## 实际验收

| 检查 | 本次实际结果 |
|---|---|
| `node --test tests/pstack-routes.test.mjs` | **8 tests，8 pass，0 fail**：7 个隔离行为/恢复用例（显式继承和有序池、目录与形状拒绝、无批准无写、保留无关说明、重复 apply 零变更、漂移/修复/移除、CRLF 与损坏标记失败关闭）加 1 个账本/文档指针一致性回归 |
| `node scripts/verify.mjs` | exit 0：`dbstack verify OK: 1.4.0; 83 skills; upstream 0.15.51 locked at 3f7f415a493a (643 files); coverage 73 items, 58 verified adaptations, 5 partial; inventory 24 local assets with 3 exclusions.` |
| `node --test tests/*.test.mjs` | exit 0：**30 tests，27 pass，0 fail，3 explicit opt-in skips**。skips 是两个 asar 提供器测试和一个独立 CLI 激活测试；真实运行时检查由下一项执行 |
| `node scripts/check-runtime.mjs` | exit 0，**PASS**：仓库校验通过；DSH 0.4.0-rc.1 的已安装提供器 **83/83** 正文载入，模型可见 81、用户可见 83，pstack 模型可见 **62/62**，仅两个本地用户专用技能对模型隐藏；隔离原生预设回归 **1 个测试，1 通过，0 失败，0 跳过**；`modelCalls: 0`，没有改安装的 profile 或技能 |

## 结论与边界

v1.4 把“真实目录校验 → 显式批准 → 受管持久策略 → 幂等、漂移与回滚”做成可检查的契约，并让 DSH 原生 always-applied 的用户级 `AGENTS.md` 承接它。它是指令级建议，不是调度器拦截或强制隔离；实际每次子 Agent 的路由仍由当次实际参数决定，模型是否遵守没有在这组无模型测试中验证。没有实现 Cursor 的 `budget` 标签到实际 effort 的自动机械换算，也没有修改已有真实 home 来验证桌面 UI 流程。

Ketchup 的图形/视频、Poteto 的完整 playbooks/worker、make-bot-ui 与 benny 的无人值守/外部接收端等缺口仍保留在[当前对账](reconciliation-v1.4.zh-CN.md)。这次 verified 只说明 setup-pstack 的有限契约已经交付可测，不把其他部分项算完成，也不替代 v1.1/v1.3 的有限真实模型观察。

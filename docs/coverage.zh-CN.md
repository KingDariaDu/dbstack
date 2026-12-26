# pstack 覆盖账本：v0.1.0 时点

机器可读真源是 [coverage.json](../coverage.json)。它锁定的是 [upstream/UPSTREAM.json](../upstream/UPSTREAM.json) 所记的 `cursor/plugins` commit `3f7f415a493a`、pstack v0.15.51。这里的“完整”仅指：在这个锁定版本中，每一项都有归属、去向或明确缺口；不表示已经完成 DSH 适配。

## 数量核对

| 类别 | 数量 | v0.1.0 状态 |
|---|---:|---|
| pstack 技能（含 24 条 `principle-*` 原则） | 60 | 全部 `captured-not-adapted`；原始文件保留，DSH 验证记录为空 |
| 角色：`poteto-agent`、`comment-sicko` | 2 | 计划 DSH 原生角色适配，未验证 |
| 自动化包：`benny` | 1 | 上游是 Cursor 专用自动化；需 DSH 等价能力评估，不能算已运行 |
| 显式外部引用：`deslop`、`control-cli`、`control-ui`、`create-skill`、`autopilot` | 5 | `external-not-vendored`；上游已说明它们不属于随包技能，仍需评估 DSH 对应能力 |
| 参考材料分组：plugin manifest、guide、harness doc、upstream assets、cursor plugin pointer | 5 | 仅作溯源与设计参考，不计入可直接调用的技能 |
| **合计** | **73** | **0 项完成适配与实测验证** |

`adaptedAndVerified: 0` 不是遗漏，而是 v0.1.0 的诚实边界。v0.1 的 21 个本地技能是另一份经审计的可携带技能包，不伪装成这些上游适配成果。

## 后续版本的验收门槛

1. **来源与接口对齐**：每一项引用固定的上游文件，注明 DSH 原生对应能力；Cursor 特有工具、命令、触发器或代理调用不得照搬为承诺。
2. **可安装适配**：实际改写或映射放在 `upstream/` 之外；上游仍保持原始快照。
3. **行为证据**：一项只有在有可复现的 DSH 行为检查后，才能从 `captured-not-adapted` 变成验证态；仅有文件、规则文本或静态检查不算行为验收。
4. **缺口透明**：DSH 当前无等价能力时，写明缺口、影响与可选替代，不把未支持标为完成。相关上游外部引用一直保留在账本中。

## 计划版本

- **v0.2**：`poteto-mode`、原则与核心工作流。包括全部 24 条原则，以及面向方法、判断、架构、验证、写作和 TypeScript 的核心条目。
- **v0.3**：其余技能、角色协作与自动化；特别验证多代理并行、责任边界、证据交换和 `benny` 的 DSH 等价方案。
- **v1.0**：对锁定的上游做一次完整且可复查的适配验收；之后每次更新上游都重新审计。

具体逐项名称、路径、计划版本、状态和验证数组均以 `coverage.json` 为准。

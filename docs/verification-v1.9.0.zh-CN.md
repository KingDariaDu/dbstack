# v1.9.0 验收：Matt Pocock 固定源审计、rc1 调用面探针与 wait-what 最小试点

日期：2026-12-28（Asia/Hong_Kong）。栈版本 **1.9.0**；可选 `dsh-dbstack` bundle 仍为 **0.5.0**，技能清单由 83 增至 **84**。本轮没有调用真实模型、执行上游脚本、改真实 profile、安装全局包或连接外部 tracker。上一版见 [v1.8.0 验收存档](verification-v1.8.0.zh-CN.md)。

## 交付与证据

- **M1 冻结来源。** `upstream/mattpocock/` 是 `https://github.com/mattpocock/skills` 固定 commit `a4351dd7ce7ab86cc94a183efb05abaccbae2470` 的只读快照：244 个受版本控制文件、824,283 bytes、MIT Copyright (c) 2026 Matt Pocock。`upstream/MATTPOCOCK_UPSTREAM.json` 固定身份/树哈希；独立核对公网 Git tree，未运行上游安装器。
- **M2 逐项审计。** [`audit/mattpocock-skills.json`](../audit/mattpocock-skills.json) 与 [审计说明](mattpocock-audit.zh-CN.md) 对 39 项逐条给出 bucket、promoted、调用面、文件哈希、support files、静态风险信号与 disposition。总账：16 候选适配、8 已存在基线、14 reference-only、1 rejected；非 promoted 与拒绝项不进入安装清单，不按数量冒充成功。
- **M3 既有八项保鲜。** [`audit/mattpocock-baseline-review.json`](../audit/mattpocock-baseline-review.json) 与 [baseline review](mattpocock-baseline-review.zh-CN.md) 记录 8 项全部保留、28 共享文件中的 18 同文/10 漂移、8 份相同 MIT；5 项仅列为单独刷新候选，本轮不合并、不称行为更优。
- **M4-a 实测调用面。** [`docs/mattpocock-invocation-probe.zh-CN.md`](mattpocock-invocation-probe.zh-CN.md)、[`audit/mattpocock-invocation-probe.json`](../audit/mattpocock-invocation-probe.json) 与 `scripts/probe-matt-invocation.mjs`。由真实安装的 DSH 0.4.0-rc.1 / Electron Node v24.22.3 直接导入打包的 `FileSystemSkillProvider`，在临时副本解析全部 39 项：24 user-only（`modelInvocable:false,userInvocable:true`）、15 model-invocable，promoted 为 16/11，与审计矩阵逐项一致。5 个对照中 2 个合法加载，3 个被拒绝（旧键名、非布尔值、缺少 description），并产生预期 warning。只验证发现与策略，不验证模型触发率、遵循度或工程质量。
- **M4-b wait-what 最小试点。** [`skills/wait-what/SKILL.md`](../skills/wait-what/SKILL.md) 保留上游 name/description、规范 `disable-model-invocation: true`、MIT 原文及 `agents/openai.yaml` 展示清单。正文只澄清 `GLOSSARY.md` 为可选；有多个时用 `GLOSSARY-MAP.md` 选；两者都不存在就继续重述、不等待文件。没有新增工具、脚本、联网或外写。真实打包 provider 载入仓库 84 个候选：84 loaded、81 modelInvocable、84 userInvocable，`hiddenFromModel` 为 `grill-with-docs`、`setup-matt-pocock-skills`、`wait-what`。隔离副本移除 `disable-model-invocation` 后，provider 将 wait-what 开放为 `modelInvocable:true`；该对照证明测试能捕获安全策略丢失。
- **独立 Matt 账本。** [`audit/mattpocock-coverage.json`](../audit/mattpocock-coverage.json) 保留 39 项最终 disposition：1 为 adapted-verified（仅 wait-what）、15 accepted-not-yet-adapted、8 existing-baseline-retained、14 reference-only、1 rejected。现有 pstack `coverage.json` 不混入新来源计数，仍为 73 项 = 61 verified + 2 partial + 5 reference-only + 5 excluded；pstack 技能仍 60 个，另加本地24项与 wait-what，共84。`scripts/verify.mjs` 现同时校验 Matt 快照、独立账本、适配入口与同源 MIT。

## 实测结果

| 命令 | 结果 |
| --- | --- |
| `node scripts/verify.mjs` | 退出0：`dbstack verify OK: 1.9.0; 84 skills`；pstack coverage 61 verified/2 partial，本地24资产。 |
| `DBSTACK_DSH_CLI` 指向已安装启动器后 `node --test tests/mattpocock-*.test.mjs` | 13 tests，13 pass，0 fail，0 skipped；含真实打包 provider 的39项、负例及移除 guard 的 mutant。 |
| `node --test tests/*.test.mjs`（无 CLI opt-in 环境） | 75 tests，66 pass，0 fail，9 skipped；skip 是明确需宿主/外部工具的 opt-in 项。 |
| `DBSTACK_DSH_CLI` 指向已安装启动器后 `node scripts/check-runtime.mjs --json` | status pass；repository pass；skills-provider：candidate 84/loaded 84/model 81/user 84/pstack 62/62/hidden 三项；preset-activation 1/1。modelCalls 0。 |

## 边界与下一步

这次独立里程碑只完成冻结、审计、调用面实测和一项低副作用试点。wait-what 的 verified 证据是发现/加载、user-only 标记和策略回归 mutant；没有运行真实模型，不能声称它已提高理解、提高触发选择或对所有解释场景有效。其余15个候选尚未适配；`grill-me` 的 `Skill tool`、`handoff` 的临时文件与脱敏、`to-questionnaire` 的询问与写文件以及 M5 的工具耦合、M6 的 tracker/外写仍需逐项契约验证。没有把整个 Matt 安全矩阵或目标标为完成。

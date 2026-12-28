# v1.10.0 验收：M5 工具耦合组七项审查、四项 DSH 适配与真实 provider 策略回归

日期：2026-12-28（Asia/Hong_Kong）。栈版本 **1.10.0**；可选 `dsh-dbstack` bundle 仍 **0.5.0**，技能清单由 84 增至 **88**。本轮没有调用真实模型、执行上游安装器/脚本、写真实 profile、上传页面或连接外部 tracker。上一版见 [v1.9.0 验收存档](verification-v1.9.0.zh-CN.md)。

## 交付与证据

- **M5 逐项审查。** [M5 工具耦合组审查](mattpocock-tool-coupled-review.zh-CN.md) 与 [`audit/mattpocock-tool-coupled-review.json`](../audit/mattpocock-tool-coupled-review.json) 处理固定上游的 `pr`、`prototype`、`research`、`retro`、`wizard`、`writing-for-agents`、`improve-codebase-architecture` 七项。结论：四项 adapted-verified、一项 accepted 待许可核对且不打包、两项 reference-only。没有复制 `pr`、`wizard`、`improve-codebase-architecture`。
- **M5 四个适配。** 新目录 [`prototype`](../skills/prototype/SKILL.md)、[`research`](../skills/research/SKILL.md)、[`retro`](../skills/retro/SKILL.md)、[`writing-for-agents`](../skills/writing-for-agents/SKILL.md) 保留各自上游 MIT LICENSE 原文与 support files；writing 的 mechanics 文件有意补 DSH 机制说明，其余 support 原样。prototype 改为默认仅报告工件/结论，提交、建分支、issue、tracker 需用户明确授权；research 映射真实异步 `subagent` 与一手来源；retro 保留 user-only 并用 DSH `skill` 加载 writing-for-agents、只依赖实际可读的会话记录；writing-for-agents 将 Claude 命名映射到仓库/用户 `AGENTS.md` 与 DSH 技能机制。
- **独立 Matt 账本。** [`audit/mattpocock-coverage.json`](../audit/mattpocock-coverage.json)：**5 adapted-verified**（原 `wait-what` 加本轮四项）、10 accepted-not-yet-adapted、8 existing-baseline-retained、15 reference-only、1 rejected。原 `wait-what` 的 v1.9.0 证据不改写；四新项证据指向 `tests/mattpocock-tool-coupled.test.mjs` 与 v1.10.0。pstack 的原 `coverage.json` 不混入 Matt 计数，仍为 73 项 = 61 verified + 2 partial + 5 reference-only + 5 excluded；清单新增四项都是 Matt，原 pstack/本地资产计数不冒充增长。
- **真实 DSH 调用策略验收。** 打包 `FileSystemSkillProvider`（DSH 0.4.0-rc.1；Electron Node v24.22.3）实测仓库 88 candidates、88 loaded、84 modelInvocable、88 userInvocable；`hiddenFromModel` 为 `grill-with-docs`、`retro`、`setup-matt-pocock-skills`、`wait-what`。只复制新四项的隔离目录为 4 loaded / 3 modelInvocable / 4 userInvocable，仅隐藏 retro；删除临时 retro 副本的 `disable-model-invocation: true` 后 4 项均 modelInvocable 且 hidden 为空。该 mutant 证明 guard 回归检查能失败。新测试 `tests/mattpocock-tool-coupled.test.mjs` 还逐项核对本地/上游 LICENSE 字节、support 字节、DSH 修改点与账本。只验证来源、静态文本和打包加载/调用策略，不是行为质量验证。

## 实测结果

| 命令 | 结果 |
| --- | --- |
| `node scripts/verify.mjs` | 退出0：`dbstack verify OK: 1.10.0; 88 skills`；pstack coverage 61 verified/2 partial、73项；本地24资产。 |
| `DBSTACK_DSH_CLI=E:/DSH/resources/runtime/cli/bin/dsh.cmd node --test tests/mattpocock-*.test.mjs` | 16 tests，16 pass，0 fail，0 skipped（约1.6s）。含真实 provider、原 wait-what guard mutant、新四项与 retro guard mutant。 |
| `node --test tests/*.test.mjs`（不带 opt-in CLI 环境） | 78 tests，68 pass，0 fail，10 skipped，约17.0s。skip 为需显式宿主/运行环境变量的 opt-in 测试。 |
| 同上 `DBSTACK_DSH_CLI` 环境运行 `node scripts/check-runtime.mjs --json` | status pass；repository pass；skills-provider：candidates 88 / loaded 88 / modelInvocable 84 / userInvocable 88 / pstack 62 且62 modelInvocable / hidden 4；preset-activation tests 1 passed 1 failed 0；stackVersion 1.10.0，modelCalls **0**，writesToInstalledProfileOrSkills false。 |

## 边界与后续

verified 仅表示适配来源、文本边界和打包调用策略有独立、可复跑的检查；没有运行模型，不能声称模型触发更准、遵循更强、研究更可靠、原型可用或回顾改善了后续运行。`pr` 的 show-me 来源许可未核实，暂不打包；`retro` 不会凭空检索所有历史日志；`research` 的异步完成必须在后续结果中实际拿到；`prototype` 默认不提交/外写；`improve-codebase-architecture` 的 CDN 报告/交互未验收，`wizard` 的真实凭证/外部服务写入未验收。Matt 目标仍未完成：M6 的 tracker/spec 流程、最终复核与完整交付尚待继续；pstack 两项 partial 与 bundle 0.5.0 不变。

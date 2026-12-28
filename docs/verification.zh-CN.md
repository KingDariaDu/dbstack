# v1.12.0 验收：M7 最终逐项复核、四项 user-only DSH 适配与账本收口

日期：2026-12-28（Asia/Hong_Kong）。栈/包版本 **1.12.0**；可选 `dsh-dbstack` bundle 仍 **0.5.0**；技能清单由 93 增至 **97**（新增 Matt 来源四项，pstack 62 项不变）。上一版见 [v1.11.0 验收存档](verification-v1.11.0.zh-CN.md)。

## 交付与边界

- **最终逐项复核。** [M7 最终复核](mattpocock-final-review.zh-CN.md) 与 [`audit/mattpocock-final-review.json`](../audit/mattpocock-final-review.json) 对全部 39 项给出最终状态，并逐表核对各桶数量。不把未适配项漏掉，也不把参考项算入 97 项可安装技能。
- **四项低风险适配。** `grill-me` 是加载 `grilling` 的 user-only 别名；`handoff` 仅起草真实 OS 临时目录中的脱敏交接；`teach` 保持用户发起的本地多会话教学文件工作区及三份原样格式文档；`to-questionnaire` 先问收件人与所需决定，再写本地 Markdown 问卷草稿，不外发。全部保留同源 MIT/LICENSE、上游 agents/openai.yaml 和明确 DSH 边界。
- **许可门控 `engineering/pr`。** M5 注意到继承 show-me 模板的署名/通知尚待核实；M7 正式保留为 **reference-only**，不包装。M2 审计建议仍保存在矩阵，不回写成拒绝或假装已核实。
- **最终账本。** [`audit/mattpocock-coverage.json`](../audit/mattpocock-coverage.json)：**14 adapted-verified + 8 existing-baseline-retained + 16 reference-only + 1 rejected + 0 accepted-not-yet-adapted = 39**，modelCalls 0。前里程碑历史证据保留；四项新证据指向 `tests/mattpocock-final-review.test.mjs` 和 v1.12.0。
- **独立 pstack 账本。** [`coverage.json`](../coverage.json) 仍为 **73 = 61 verified + 2 partial + 5 reference-only + 5 excluded**，pstack 62 个适配入口仍 62 loaded/model-invocable；两个 partial 仍诚实保留，v1.12 不新增其 verified 或改变其残余。两账本不混加。
- **验证器加固。** `scripts/verify.mjs` 还核对终态四类 disposition 之和为 39、汇总一致、只有 adapted-verified 可声称打包链路，以及最终 review 与账本逐项一致。锁定树/许可检查继续通过。

## 实测结果

| 命令 | 结果 |
| --- | --- |
| `node scripts/verify.mjs` | exit 0：`dbstack verify OK: 1.12.0; 97 skills; upstream 0.15.51 locked at 3f7f415a493a (643 files); coverage 73 items, 61 verified adaptations, 2 partial; inventory 24 local assets with 3 exclusions.` |
| `node --test tests/*.test.mjs`（默认、不设 opt-in 环境） | **85 tests，73 pass，0 fail，12 skipped**，约 17.3 秒。含新 M7 合同在内默认自动运行仓库核验与实际 DSH self-check；需显式环境的用例照常跳过。 |
| `DBSTACK_DSH_CLI=E:/DSH/resources/runtime/cli/bin/dsh.cmd node --test tests/mattpocock-*.test.mjs` | **23 tests，23 pass，0 fail，0 skipped**；M1–M7 全组及真实 provider/guard 回归。新 `mattpocock-final-review.test.mjs` 4/4。 |
| `DBSTACK_DSH_CLI=... node scripts/check-runtime.mjs --json` | `status: pass`，stackVersion 1.12.0；实测 DSH 0.4.0-rc.1 / packaged Electron Node v24.22.3；repository pass；provider **97 candidates / 97 loaded / 84 modelInvocable / 97 userInvocable / pstackTotal 62 / pstackModelInvocable 62**；hidden 13；preset-activation 1/1；**modelCalls 0**，writesToInstalledProfileOrSkills false。 |

### 真实打包 provider 与隔离 mutant

- 仓库 hidden 13：`ask-matt`、`grill-me`、`grill-with-docs`、`handoff`、`implement`、`retro`、`setup-matt-pocock-skills`、`teach`、`to-questionnaire`、`to-spec`、`to-tickets`、`triage`、`wait-what`。新增四项均在其中，从而证明加载不覆盖 user-only guard。
- 只复制新四项至临时技能根：**4 candidates / 4 loaded / 0 modelInvocable / 4 userInvocable**。仅移除临时 `handoff` 的 canonical guard 后：**4 loaded / 1 modelInvocable / 4 userInvocable**，hidden 只剩 `grill-me`、`teach`、`to-questionnaire`。此对照证明策略断言能失败；测试结束清理临时目录，真实技能未改。
## 未验证与收口口径

本版及全部 v1.9–v1.12 Matt 证据主要是打包 provider 调用策略、结构/来源/许可、静态边界与本地安全合同。没有真实模型会话、模型遵循率、学习成果、网页运行、真实交接敏感内容、真实问卷或外部 tracker/社区/聊天写入。`adapted-verified` 不等于上游全量可用或行为高质量。最终完成的是固定 39 项审计与合理有界适配的交付；残余和可重开的许可条件明确保留，不以“数量增加”替代完整支持能力。

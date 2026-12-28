# v1.13.0 验收：GitHub ingress 可选持久去重与授权模型端到端草稿

日期：2026-12-28（Asia/Hong_Kong）。根版本 **1.13.0**，技能仍 **97**、可选 bundle **0.5.0**；pstack 保持 **61 verified + 2 partial**。上一版见 [v1.12.0 验收存档](verification-v1.12.0.zh-CN.md)，对账见 [v1.13](reconciliation-v1.13.zh-CN.md)。

## 交付与边界

- **可选持久去重。** [`rule.mjs`](../plugins/dsh-dbstack-github/rule.mjs) 可经 `DSH_DBSTACK_GITHUB_DEDUPE_FILE`（绝对路径、仓库外）与可选 `DSH_DBSTACK_GITHUB_DEDUPE_WINDOW_MS` 开启。仅匹配的 opened/reopened issue 消耗 ID；过期后可再次接受，不同 ID 独立。账本有版本、严格 schema、最多2048条并逐出最旧；仅存 delivery ID 和数字 receipt 时间，不含正文/凭据。临时文件+fsync+重命名，损坏、超限或不可写则 fail closed。原生 HTTP 仍202，不把规则 null 当成原生拒绝。默认不开启，仍无 rate limit。
- **真机去重。** 实际隔离 DSH rc1 中，坏签名仍401；closed/wrong repo不建Session；首个签名匹配建一个 read-only Session、来源为 native webhook 且 dummy 路由得到 `NO_ADAPTER`；同 ID 再投202后规则返回 null、账本仅一项、Session仍一个；不同 ID 建第二 Session 并追加第二条账本。插件仍零第三方依赖，官方实验包需单独安装，不写已安装 profile。
- **一条真实授权模型证据。** 全新临时 home 放官方 rc1 webhook 包、本地链接插件、`pstack-benny-triage` 及合成登录夹具；路由仅 `sensenova/sensenova-6.8-flash-lite` low。真实签名 POST 202 → 四轮该模型请求 → 最终 `turn/end completed`，用时218073ms。模型实际调用 `skill`、`pwsh`、`glob`、两次 `read`；无写入或外发调用；最终 preset read-only（原生创建期先暂设默认 workspace-write，随后切只读再进入模型轮次）。返回低置信度 `[benny:other]`，把根因当假设，明确重复未搜索、夹具为合成且非真实产品。仅作[脱敏结果投影](../experiments/benny-ingress-v1.13/evidence.json)与[报告](../experiments/benny-ingress-v1.13/REPORT.zh-CN.md)，不含隐藏推理、system prompt、凭据或临时本地路径。
- **没有完成的部分。** `automation:benny` 与 `skill:make-bot-ui` 均仍 partial。没有 Slack、真实 GitHub 公网 edge、rate limiter、tracker 写回、repro 自动续跑、原生 IM 真 provisioning，也没有多模型/多问题/成本或生产稳定性验证。不把一次成功当通用正确性，不重开或改写 Matt 审计。

## 实测记录

| 检查 | 结果 |
| --- | --- |
| `node scripts/verify.mjs` | exit0：`dbstack verify OK: 1.13.0; 97 skills; upstream 0.15.51 locked at 3f7f415a493a (643 files); coverage 73 items, 61 verified adaptations, 2 partial; inventory 24 local assets with 3 exclusions.` |
| bundled Node `--test tests/benny-github-webhook.test.mjs` | 10/10 pure tests：严格可选配置、跨实例持久化、TTL/过期/不同ID、2048逐出、仅存ID时间、损坏/超限/不可写 fail closed、文档边界。 |
| bundled Node `--test tests/benny-github-native-runtime.test.mjs`（`DBSTACK_DSH_CLI`） | 2/2，含真实隔离 rc1 去重与不同ID对照，约8秒；无真实模型。 |
| `node --test tests/benny-github-real-model-evidence.test.mjs` | 1/1，核对脱敏投影的模型、只读、工具序列、数量、完成标记和无私密路径/隐藏推理。 |
| `node --test tests/*.test.mjs` 默认无 opt-in 环境 | **89 tests，77 pass，0 fail，12 skipped**，约17.7秒，bundled Node 24.22.3。 |
| `node scripts/check-runtime.mjs --json` | exit0/status pass，modelCalls 0，writesToInstalledProfileOrSkills false；97/97 loaded，84 model-invocable，97 user-invocable，pstack 62/62，preset 1/1；DSH0.4.0-rc.1 / host Node24.22.3。 |

真实模型授权范围为已配置的 sensenova flash-lite；探索中的失败401、一次超时中断及临时运行文件不进入成功证据，临时 home 最终清理。发布后还须以公网新克隆和 Release 记录为准。

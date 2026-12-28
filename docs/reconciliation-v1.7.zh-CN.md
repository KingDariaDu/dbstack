> 归档：以下为 v1.7.0 发布时的对账。现行说明见 [v1.8.0 对账](reconciliation-v1.8.zh-CN.md)与 [v1.8.0 验收](verification.zh-CN.md)；[v1.7.0 验收存档](verification-v1.7.0.zh-CN.md)保留当时的运行结果。

# dbstack v1.7.0：历史对账

这是 v1.7.0 的现行说明；[v1.6.0](reconciliation-v1.6.zh-CN.md)、[v1.5.0](reconciliation-v1.5.zh-CN.md)、[v1.4.0](reconciliation-v1.4.zh-CN.md)、[v1.3.0](reconciliation-v1.3.zh-CN.md)与 [v1.0.0](reconciliation-v1.0.zh-CN.md)保留当时计数。锁定上游仍是 cursor/plugins pstack v0.15.51，commit `3f7f415a493a0d5d42c8a178469f0146e8e7f6a1`，MIT；原始快照与许可证未改。安装清单仍为 **83 项技能**，可选 bundle 仍为 **0.5.0**。v1.7 追加独立本地中继的行为证据，没有模型调用、真实 Slack/提供器请求或桌面 profile 改动。

## 现行数量

| 类别 | 数量 |
|---|---:|
| verified 适配项 | 61 |
| partial-adaptation 适配项 | 2 |
| reference-only 参考组 | 5 |
| excluded-upstream-external 上游明确排除 | 5 |
| 合计 | 73 |

**61 + 2 + 5 + 5 = 73，未对账 0。** verified 是 59 个技能加 2 个原生角色；partial 是 `pstack-make-bot-ui` 一个技能加 `automation:benny`。60 个上游技能全部有 DSH 适配入口。63 条适配项仍是 60 个技能、2 个角色、1 个自动化包，不是 63 个技能目录。

## v1.7 为什么只给 make-bot-ui 追加证据，不升级

[`pstack-make-bot-ui/scripts/bot-ui-relay.mjs`](../skills/pstack-make-bot-ui/scripts/bot-ui-relay.mjs) 是新的用户自行启动的零依赖回环中继：严格的动作/头配置、只从环境变量名取凭据、无脚本页面、随机 CSRF、精确 Host/Origin 门禁、仅 `127.0.0.1`、每次确认点击只发一次固定 JSON POST、不跟随重定向、仅 HTTP 200 接受；不确认的尝试把同一 JSON 追加并 fsync 到本地队列后返回失败，没有后台重试或队列自动 drain。它服务已有接收端，不提供 DSH 原生 routine 创建、secret-request 收集界面、通用 webhook 注入或 wake。

[tests/bot-ui-relay.test.mjs](../tests/bot-ui-relay.test.mjs) 的 **6/6** 测试覆盖严格拒绝无效配置、凭据不泄露、真实回环 HTTP 的成功/非 200/重定向/超时/断开队列、Host/Origin/CSRF/限额、子进程 CLI 点击及示例/账本边界。测试只访问本地受测服务替身，不调用模型或真实外部服务。它证明随包中继的有限本地行为，不证明 Grok/Slack 契约、下游动作已执行、提供器集成或任何原生 wake；所以 `skill:make-bot-ui` 保留 partial 并追加 `release: v1.7.0` 的证据，没有删除残余。`automation:benny` 仍未变。

## 不因升级而被抹掉的限制

- **make-bot-ui 与 benny：** 可用的是用户启动的本机中继和两个显式权限门控的手工工作流，不是 DSH 原生无人值守 bot 管线。没有真实提供器验证、自动凭据录入、Slack/tracker 往返或 wake；无凭据不冒称端到端完成。具体残余以 [coverage.json](../coverage.json) 为准。
- **历史已验范围：** Poteto 的 22 份可读材料、watcher/只读 git 证据不等于任意模型遵从 playbook；Ketchup 是事实关系图与限定输入的静音字幕视频，不是通用截图/语义正确性；v1.4 路由是用户 AGENTS 受管指令而非调度器强制；v1.3 recall 是可选原生工具且小样本不能外推大历史；5 组 reference-only 和 5 个 excluded-upstream-external 不是做到一半的 verified。旧证据和边界见 [v1.6 验收存档](verification-v1.6.0.zh-CN.md)及 [v1.5 验收存档](verification-v1.5.0.zh-CN.md)。

## 复核

- `node scripts/verify.mjs` 核对锁定上游、73 项分组与汇总、证据指针、历史记录和隐私；`node --test tests/*.test.mjs` 默认套件实测 **52 tests，47 pass，0 fail，5 opt-in skipped**；已安装 DSH 的无模型 `node scripts/check-runtime.mjs` PASS，提供器 **83/83 loaded**、模型可见性 81/83、pstack 模型 62/62，隔离预设激活 1/1。实际记录见 [v1.7.0 验收](verification.zh-CN.md)。
- 相关文件：[make-bot-ui 技能与部分边界](../skills/pstack-make-bot-ui/SKILL.md)、[中继示例配置](../skills/pstack-make-bot-ui/examples/relay-config.example.json)、[逐项覆盖说明](coverage.zh-CN.md)、[焦点测试](../tests/bot-ui-relay.test.mjs)、[v1.6 验收存档](verification-v1.6.0.zh-CN.md)。

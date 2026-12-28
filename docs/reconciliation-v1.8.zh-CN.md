# dbstack v1.8.0：当前对账

这是 v1.8.0 的现行说明；[v1.7.0](reconciliation-v1.7.zh-CN.md)、[v1.6.0](reconciliation-v1.6.zh-CN.md)、[v1.5.0](reconciliation-v1.5.zh-CN.md)、[v1.4.0](reconciliation-v1.4.zh-CN.md)、[v1.3.0](reconciliation-v1.3.zh-CN.md) 与 [v1.0.0](reconciliation-v1.0.zh-CN.md) 保留各自当时的说明。锁定上游仍是 cursor/plugins pstack v0.15.51，commit `3f7f415a493a0d5d42c8a178469f0146e8e7f6a1`，MIT；原始快照和许可证未改。安装清单仍为 **83 项技能**，可选 `dsh-dbstack` bundle 仍为 **0.5.0**。v1.8 没有调用真实模型、没有接入真实 GitHub webhook/HTTPS 边缘或真实 IM bot，也没有改桌面 profile。

## 现行数量

| 类别 | 数量 |
|---|---:|
| verified 适配项 | 61 |
| partial-adaptation 适配项 | 2 |
| reference-only 参考组 | 5 |
| excluded-upstream-external 上游明确排除 | 5 |
| 合计 | 73 |

**61 + 2 + 5 + 5 = 73，未对账 0。** verified 是 59 个技能加 2 个原生角色；partial 仍是 `pstack-make-bot-ui` 一个技能与 `automation:benny`。60 个上游技能全部有 DSH 适配入口。63 条适配项仍是 60 个技能、2 个角色、1 个自动化包；本轮不增加安装技能或角色，不把探针、插件文件或测试数算作新技能。

## v1.8：给两个 partial 追加真实但有限的证据，都不升级

[plugins/dsh-dbstack-github](../plugins/dsh-dbstack-github/README.md) 是独立可选的实验性本地 bundle（0.1.0，非栈安装器自动安装）：先单装官方 rc1 `dsh-webhook` 与 `dsh-webhook-github`，再链接它，只有显式环境变量开启才注册。默认只监听 `127.0.0.1`，限定一个仓库的已签名 `issues` `opened/reopened` 非 PR，抽取有界 allowlist 报告，并以 `permissionPreset: read-only` 请求创建加载 `pstack-benny-triage` 的新 Session。无模型 pin 时走用户 profile 默认路由；开启即可能产生模型费用。没有公网边缘、Slack 或 tracker、去重、限流、自动写回、repro 续跑，也没有证明模型完成。详见 [操作与安全说明](../plugins/dsh-dbstack-github/README.md)。

[tests/benny-github-webhook.test.mjs](../tests/benny-github-webhook.test.mjs) 的 **7/7** 纯合同检查覆盖严格配置/只读、投递过滤、allowlist/截断、恶意文本信封转义、回调与 disposal、补丁默认关闭及操作边界。[tests/benny-github-native-runtime.test.mjs](../tests/benny-github-native-runtime.test.mjs) 的 **2/2** 在临时 DSH 0.4.0-rc.1 home 实跑：拼接 zstd 帧解码附带夹具，以及坏签名 401、忽略投递零 Session、匹配投递生成只读 Session（原生 webhook 来源、正确标题/提示/工具）、故意不存在的模型路由 NO_ADAPTER、同 delivery 重寄生成第二条 Session。没有真实 LLM、真实 GitHub 投递或外网写。它只加强 `automation:benny` 的 draft triage 入口，仍是 partial。

`skill:make-bot-ui` 另追加 [tests/bot-ui-native-im.test.mjs](../tests/bot-ui-native-im.test.mjs) 的 **1/1** opt-in 隔离探针：官方 `@deepseek-ai/dsh-im-bundle@0.4.0-rc.1` 在空 bot 配置下可见平台 `qq`、`lark`，IM 服务与八个 `im_*` 工具均已注册（`bots:[]`）。这只是连接器服务/工具发现，不是实际 provisioning、扫码授权、收发、提供器契约或可用的端到端 bot。官方 IM 路线是独立原生路径，不替代 v1.7 的本地固定动作中继，也不等于 Cursor routine/secret-request/Grok wake。所以该技能仍 partial，新证据追加上限写明，不做 promotion。

## 不因证据追加而被抹掉的限制

- **make-bot-ui：** 保留了 v1.7 的本地中继证据（固定动作、环境变量凭据、Host/Origin/CSRF 限制、一次尝试、fsync 失败队列、6/6）。它不创建 routine、secret-request UI、不重试/自动 drain，也不证明真实提供器接受；v1.8 的官方 IM 探针没有 bot 凭据/配置，更不等于 Cursor 原流程完成。
- **benny：** 新 GitHub ingress 是实际原生只读 Session 创建路径的实验性入口，不是 Slack 无人值守自动化。真实 GitHub HTTPS 边缘、真实模型草稿质量、标签/状态/评论写回、去重限流、setup/repro/publish 自动链仍需明确设计、授权与端到端证据。公开仓库启用会有任意报告者触发模型成本的风险。
- **历史已验范围：** Poteto 的 22 份可读材料、watcher/只读 git 证据不等于模型遵从全部 playbook；Ketchup 是事实小图与限定输入的静音字幕视频，不是通用截图或语义正确性；v1.4 路由是用户 AGENTS 受管指令而非调度器强制；v1.3 recall 是可选原生工具且小样本不能外推大历史；5 组 reference-only 和 5 个 excluded-upstream-external 不是做到一半的 verified。旧证据与边界见 [v1.7.0 验收存档](verification-v1.7.0.zh-CN.md)与 [v1.6.0 验收存档](verification-v1.6.0.zh-CN.md)。

## 复核

- 默认套件：**62 tests，55 pass，0 fail，7 opt-in skipped**；两个新增原生探针单独加 `DBSTACK_DSH_CLI` 执行分别 pass（见 [v1.8 验收](verification.zh-CN.md)）。`node scripts/verify.mjs` 对账通过，`node scripts/check-runtime.mjs` 的已安装 DSH 0.4.0-rc.1 无模型自检 PASS：83/83 loaded、模型可见性 81、用户 83、pstack 模型 62/62，隔离预设 1 pass。实际输出与时间在验收记录。
- 相关文件：[当前逐项覆盖说明](coverage.zh-CN.md)、[Benny triage 技能](../skills/pstack-benny-triage/SKILL.md)、[make-bot-ui 技能](../skills/pstack-make-bot-ui/SKILL.md)、[GitHub ingress 规则](../plugins/dsh-dbstack-github/rule.mjs)、[操作 README](../plugins/dsh-dbstack-github/README.md)、[v1.7.0 验收存档](verification-v1.7.0.zh-CN.md)。

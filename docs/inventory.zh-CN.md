# 本地资产去向（v0.1.0 审计基线）

> v0.2.0 没有改变这 21 个本地精选成品或 3 个排除决定；新增的 42 个 pstack 适配是独立的 `pstack-*` 层，来源是锁定上游而非本机资产，逐项见 [stack.json](../stack.json) 与 [coverage.json](../coverage.json)。以下保留 v0.1.0 的审计说明。

审计对象是制作版本时本机的 `~/.dsh/skills`，共 24 个单层目录。逐项溯源、许可证、哈希与处理理由在 [local-assets.json](../inventory/local-assets.json)；可安装白名单在 [stack.json](../stack.json)。

## 随包携带：21 个

- **dbstack 自写 MIT（4）**：`engineering-loop`、`sharpen`、`dsh-client-plugin-bundle-verification`、`dsh-run-code-script-authoring`。后三项是 DSH 场景的工程技能。公开前将两个包含作者机器路径示例的自写技能改成占位符与中性示例；树哈希取清理后的版本。
- **Nagi Studio MIT（5）**：`architect`、`checkup`、`de-slop`、`prove-it`、`tidy`。
- **Matt Pocock MIT（8）**：`code-review`、`codebase-design`、`diagnosing-bugs`、`domain-modeling`、`grill-with-docs`、`grilling`、`setup-matt-pocock-skills`、`tdd`。
- **Anthropic Apache-2.0（1）**：`skill-creator`。
- **Microsoft Apache-2.0（1）**：`playwright`，保留上游 NOTICE 与适配来源说明。
- **Apache-2.0、所附许可未写明版权人（2）**：`frontend-design`、`security-best-practices`，保留随附许可文本。

第三方技能与随附许可材料逐字节保留；没有把私人规则、账号约束或机器例外混入技能正文。

## 不随包携带：3 个

| 本机资产 | 决定 | 原因 |
|---|---|---|
| `find-skills` | 保留私人／不分发 | 未确认清晰的再分发许可依据，且不是 v0.1 工程闭环必需 |
| `read-pc-config-env` | 保留私人／不分发 | 内容明确针对作者机器环境，含伪造硬件身份等私人例外，不应成为他人默认 |
| `reverse-engineer-anything` | 保持外部／不分发 | 未确认许可证依据；不将整个本地技能目录当成可公开资产 |

排除不代表对其原作者权利作法律判断，也不代表已从用户本机删除。只是不放进公开仓库与安装包。

## 不迁移的个人环境层

`~/.dsh` 的凭据、cookies、密钥、账号与模型配置、会话、日志、缓存、附件和含机器规则的私有 AGENTS 覆写均不进入仓库。克隆方应在新设备自行完成 DSH 登录与授权；仓库不承诺复制身份或付费权限。

> 归档：以下为 v1.6.0 发布时的对账。后续见 [v1.7.0 对账存档](reconciliation-v1.7.zh-CN.md)与 [v1.7.0 验收存档](verification-v1.7.0.zh-CN.md)；现行见 [v1.8.0 对账](reconciliation-v1.8.zh-CN.md)。

# dbstack v1.6.0：历史对账

这是 v1.6.0 发布时的说明；[v1.5.0](reconciliation-v1.5.zh-CN.md)、[v1.4.0](reconciliation-v1.4.zh-CN.md)、[v1.3.0](reconciliation-v1.3.zh-CN.md)与 [v1.0.0](reconciliation-v1.0.zh-CN.md)保留当时计数，不随本次升级重写。锁定上游仍是 cursor/plugins pstack v0.15.51，commit `3f7f415a493a0d5d42c8a178469f0146e8e7f6a1`，MIT；原始快照与许可证未改。安装清单仍为 **83 项技能**，可选 bundle 仍为 **0.5.0**。v1.6 没有模型行为评测调用，也没有新增付费模型或云服务凭据。

## 现行数量

| 类别 | 数量 |
|---|---:|
| verified 适配项 | 61 |
| partial-adaptation 适配项 | 2 |
| reference-only 参考组 | 5 |
| excluded-upstream-external 上游明确排除 | 5 |
| 合计 | 73 |

**61 + 2 + 5 + 5 = 73，未对账 0。** verified 是 59 个技能加 2 个原生角色；partial 是 `pstack-make-bot-ui` 一个技能加 `automation:benny`。60 个上游技能全部有 DSH 适配入口。63 条适配项仍是 60 个技能、2 个角色、1 个自动化包，不是 63 个技能目录。

## v1.6 为什么升级 Poteto

`pstack-poteto-mode` 以前只交瘦身模式，缺完整 playbooks、worker 和可执行 watcher。现在随包的是与上游同名清单一致的 **22 份 DSH 改编 playbook**，以及 worker/委派/审计参考和 [DSH 适配映射](../skills/pstack-poteto-mode/references/dsh-adaptation.md)。脚本改成 Node 原生 TypeScript，保留 GitHub PR watcher 与只用 git/worktree 的只读审计；不附带执行 Bun 安装的 bootstrap。

[tests/poteto.test.mjs](../tests/poteto.test.mjs) 核验文档/来源/依赖并实际跑 **54/54 watcher 行为断言**，检查真实 CLI 输出，在临时真实 Git Bash worker 上验证 safe/review/hold-wip 分类且不改文件；另用已认证 gh 做公开 cli/cli#1 的只读查询。两项 ketchup 与路由/recall 的旧证据保持，Poteto 条目只追加 `release: v1.6.0` 的材料/工具测试证据及边界，然后从 partial 升为 verified。详见 [v1.6 验收](verification-v1.6.0.zh-CN.md)。

## 不因升级而被抹掉的限制

- **Poteto：** 22 份适配是随包可读材料，不能证明任意模型在任意任务服从所有 playbook；当前只验了有限的 watcher/CLI/只读 git 行为。GitHub 写操作、付费/云持久 worker、Cursor team-kit 或隐藏 principle 叶子安装未冒称 DSH 原生功能，也未在本轮验证。Windows 那次 Git Bash 缺 jq，PR 附加列富显示未验；零依赖不运行 tsc。
- **仍 partial：** `pstack-make-bot-ui` 没有 DSH 的 Cursor 式 routine、webhook、secret-request 或 wake 等价管线；`automation:benny` 仅两个显式权限门控的手工工作流，没有无人值守 Slack/tracker 或 wake。具体残余以 [coverage.json](../coverage.json) 为准，不能把账本已对账说成全 73 项都已验证。
- **v1.5 Ketchup：** 实际工具是事实关系图和限定输入的静音字幕视频，不是任意图表、截图生成或语义正确性验证；仅 Windows Edge/FFmpeg 工具链、显式标签、单行字幕、fade/cut 等范围已验。细节与未声明截图文字不计词等边界保留于 [SKILL](../skills/pstack-ketchup-video/SKILL.md)。
- **v1.4 路由与 v1.3 recall：** 路由是 always-applied 用户 AGENTS 受管块及结构化配置，不是调度器强制拦截或 Cursor budget 换算；recall 是可选实验性原生会话工具，小新鲜历史实测不等于大历史可靠检索，不绕过工作区授权。
- **5 组 reference-only、5 个 excluded-upstream-external：** 只是来源指针或不收录的上游显式外部引用，不是待办也不是 adapted verified。

## 复核

- `node scripts/verify.mjs` 核对锁定上游、73 项分组与汇总、证据指针、历史存档和隐私；`node --test tests/*.test.mjs` 防止候选状态被误写成已验证，显式工具 opt-in 不计作普通套件通过。当前实际测试与运行时记录见 [v1.6.0 验收](verification-v1.6.0.zh-CN.md)。
- 相关文件：[Poteto 技能与边界](../skills/pstack-poteto-mode/SKILL.md)、[DSH 适配映射](../skills/pstack-poteto-mode/references/dsh-adaptation.md)、[逐项覆盖说明](coverage.zh-CN.md)、[焦点测试](../tests/poteto.test.mjs)、[v1.5 验收存档](verification-v1.5.0.zh-CN.md)。

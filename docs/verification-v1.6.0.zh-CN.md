> 归档：以下为 v1.6.0 发布时的验收报告。[v1.6.0 验收](verification-v1.6.0.zh-CN.md)保留当时结果；后续见 [v1.7.0 验收存档](verification-v1.7.0.zh-CN.md)与 [v1.8.0 验收](verification.zh-CN.md)。

# v1.6.0 验收：Poteto 完整工作材料与可执行 watcher

日期：2026-12-28（Asia/Hong_Kong）。栈和 npm 包版本 **1.6.0**；可选 `dsh-dbstack` bundle 保持 **0.5.0**，83 项技能清单、不可变上游快照和许可证不变。本轮没有调用模型、没有授权或执行 GitHub 写操作，也没有安装或改动真实桌面 DSH profile；行为夹具只在系统临时目录。上一版见 [v1.5.0 验收存档](verification-v1.5.0.zh-CN.md)。

## 交付了什么

- **`pstack-poteto-mode` 的完整适配工作材料。** 包体现含与锁定上游同名清单一致的 **22 份 DSH 改编 playbook**，含 autopilot-full、bug-hunt、comment-sicko、merge-steward、shipping 等；还带 worker/角色、委派与注释审计参考、保留的 MIT 分诊指南和 [DSH 适配映射](../skills/pstack-poteto-mode/references/dsh-adaptation.md)。原文保留出处；适配将依赖 Bun 的启动步骤改为明确的 Node/DSH 路径，将 Cursor 模型默认值写成建议路由而非硬编码已验证能力。移除会执行 Bun 安装的 bootstrap、锁文件和 TypeScript 运行依赖。
- **可执行的 GitHub PR watcher。** [watch-pr](../skills/pstack-poteto-mode/scripts/watch-pr/watch-pr) 改为 Node 22.18+ 原生 TypeScript；手写 CLI 参数解析替代 Commander，`node:test` 严格适配替代 `bun:test`，生产查询仍调用已认证 `gh`。保留了策略、GitHub reader、参数解析及真实测试文件，包本身不需要安装 npm 依赖。`scripts/worktree-audit.sh` 保留只读 git/worktree 审计。
- **有限而可复查的证据。** [tests/poteto.test.mjs](../tests/poteto.test.mjs) 校验来源/许可证、22 份文档同名且已重写、材料清单与路径、无硬编码厂商模型、无 Bun/Commander 残留和零依赖；实际运行 watcher 的三个测试文件并核对 **54/54** 通过。另运行真实 CLI 与真实 Git Bash 的只读审计夹具。

## 实际执行记录

| 检查 | 本轮实测 |
|---|---|
| `node --test --test-reporter=spec tests/poteto.test.mjs` | exit 0，**5 tests，5 pass，0 fail，0 skipped**（约 11.93 s）。其中一个测试通过当前 Node 启动嵌套 runner 跑三个 watcher 测试文件，其余覆盖文档/来源/依赖与真实 CLI、Git Bash。 |
| watcher 的 `cli.test.ts`、`github.test.ts`、`policy.test.ts` | 嵌套 runner 报告 **tests 54／pass 54／fail 0**；覆盖参数/策略与查询适配等本地行为，无模型调用、无真实 PR 写入。 |
| CLI 可执行性 | `node scripts/watch-pr/watch-pr --help` exit 0；错误参数 `--interval 0 --queued-stack` 以 exit 64 输出明确用法，均有真实输出断言。 |
| 已认证的只读查询 | 在工具提供的 Git Bash/PowerShell 环境中实际执行 `node scripts/watch-pr/watch-pr --owner cli --repo cli --pr 1 --status-only --pretty`，exit 0，返回 `[#1](https://github.com/cli/cli/pull/1)` 的 Markdown 行并识别 merged。只读公开查询，不写仓库或评论。 |
| 真实 Git Bash 审计夹具 | 临时 git 仓库中创建并合并一个快进 worktree、另一个含未合并提交的干净 worktree、一个含已跟踪修改的 worktree。审计输出分别 `safe`、`review`、`wip:1`/`hold-wip`；四个 worktree 均在列，分类正确且未删改任何文件。临时目录清理，`bash -n scripts/worktree-audit.sh` exit 0。 |
| `node --test tests/*.test.mjs` | exit 0，**46 tests，41 pass，0 fail，5 skipped**（约 24.29 s）。Poteto 新增 5 个默认测试全过；5 个显式 opt-in 跳过仍是两例真实 ketchup 工具集成、两例 provider 特殊路径和独立 CLI 激活用例，不计为通过。 |
| `node scripts/check-runtime.mjs` | exit 0，**PASS**：DSH 0.4.0-rc.1 自带 Node v24.22.3（Electron 44.11.5）提供器 **83/83 loaded**，模型 81、用户 83、pstack 模型 62/62；隔离预设组合 **1 pass／0 fail／0 skip**；`No model calls`，临时 DSH_HOME，未改已安装 profile。 |

真实 Git Bash 的那次环境中 `du` 可用而 `jq` 缺失；审计脚本对此回退空的附加 PR 列，仍完成 ancestry 分类，但不能把未运行的 PR 附加列展示写成已验证。没有安装 `typescript` 或额外 npm 包，因此未做 `tsc` 类型检查；运行的是 Node 原生 TypeScript 加载、行为测试和 CLI 实跑。未执行任何 watcher 写操作。

## 账本只提升 Poteto

- `skill:poteto-mode` 追加 `kind: dsh-native-poteto-port-and-watcher-tests`、`release: v1.6.0`、工具/文档/测试与实际运行环境；状态从 `partial-adaptation` 升为 `verified`，删除过时 `residual`，保留此前发现、载入和早期有限观察。
- 全账本 **61 verified／2 partial／5 reference-only／5 excluded-upstream-external**，未对账 0；技能层 **59 verified／1 partial**。仍 partial 的是 `pstack-make-bot-ui` 和 `automation:benny`。两个原生角色仍 verified，bundle 未变。
- 这次升级是对实际交付材料与工具边界的判断，不是对 Cursor 云端能力、所有模型遵从 playbook 或隐藏原则全部安装的宣称。未在实例中新增调度器、远程持久 worker 或替上游执行安装。

## 复核与边界

`node scripts/verify.mjs` exit 0：`dbstack verify OK: 1.6.0; 83 skills; upstream 0.15.51 locked at 3f7f415a493a (643 files); coverage 73 items, 61 verified adaptations, 2 partial; inventory 24 local assets with 3 exclusions.` 隐私、当前证据指针、账本汇总与历史存档扫描通过。本轮同时重跑默认套件和已安装运行时无模型自检，实际结果如上。此前 v1.5 的真实 Edge/FFmpeg 验收证据保留在存档，不等于本轮重新运行了它的 opt-in 集成测试。

已验证的是 22 份随包适配文本、54 项 watcher 本地行为断言、CLI 的实际帮助/错误、只读 gh 查询与只读 git worktree 审计。文本结构测试不能证明任意模型在任意任务会遵循全部 playbook；GitHub 写入未授权未验证；真实 GitHub 只需凭据的读路径不等于离线测试需要真实网络。`jq` 缺失的富显示、typescript 静态检查及非 Windows 工具链仍属未验证边界。Cursor 的云端持久性、team-kit 命令或隐藏 principle 叶子安装不伪装成 DSH 已具备能力。

# v1.2.0 验收：可迁移的无模型运行时自检

日期：2026-12-27（Asia/Hong_Kong）。栈版本 **1.2.0**；可选 `dsh-dbstack` bundle 仍为 **0.4.0**。本次只在 Windows + DSH `0.4.0-alpha.1` 实测。上一版记录保留在 [v1.1.0 验收存档](verification-v1.1.0.zh-CN.md)。

## 这一版交付什么

- `scripts/check-runtime.mjs`：一条命令依次执行仓库校验、真实已安装 DSH 技能提供器探测和隔离原生预设激活。支持人读输出、`--json`、`--dsh-cli`／`--dsh-node`／`--app-asar` 的显式路径以及有界超时。退出 `0` 是全通过，`2` 是检查失败或运行时不可用，`1` 是用法错误。
- `scripts/probe-skills.mjs`：由安装自身能读 asar 的 Electron-as-Node 执行；导入真正打包的文件系统技能提供器，列出仓库 `skills/` 并逐项取出正文，核对数量、名字与调用可见性。不是用自造的假清单凑数。
- `tests/runtime-check.test.mjs`：覆盖参数、缺失运行时、提供器输出篡改、TAP 计数、实机通过和错误 asar 的失败关闭。`package.json` 增加 `check-runtime` 脚本别名。
- 技能正文、上游快照、可选 bundle 配置、账本终态均未改变。安装清单仍为 83；账本仍为 56 `verified`、7 `partial`、5 `reference-only`、5 `excluded-upstream-external`。这次没有新的模型行为结论。

## 1. 实际执行自检

清除 `DBSTACK_DSH_CLI` 与 `DBSTACK_DSH_PROVIDER` 后，以系统 Node v24.15.0 运行 `node scripts/check-runtime.mjs`，退出 **0**、stderr 为空。报告为 **PASS**，栈 `1.2.0` · `win32` · `x64` · Node v24.15.0。

| 检查 | 实测证据 | 耗时 |
|---|---|---:|
| repository | `dbstack verify OK: 1.2.0; 83 skills; upstream 0.15.51 locked at 3f7f415a493a (643 files); coverage 73 items, 56 verified adaptations, 7 partial; inventory 24 local assets with 3 exclusions.` | 787 ms |
| skills-provider | 安装的 DSH `0.4.0-alpha.1`，自带 Node v24.22.3（Electron 44.11.5）：候选 83、载入正文 **83/83**、允许模型调用 **81**、允许用户调用 **83**、pstack 允许模型 **62/62**；对模型隐藏的恰是 `grill-with-docs`、`setup-matt-pocock-skills` | 515 ms |
| preset-activation | 在临时 `DSH_HOME` 运行真实隔离 CLI 组合回归：测试 1、通过 1、失败 0、跳过 0 | 4713 ms |

整次 `check-runtime` JSON 实测总耗时 6424 ms；`"modelCalls":0`、`"writesToInstalledProfileOrSkills":false`。人读输出也明确提示预设激活使用隔离临时 home，且该自检只覆盖完整性、载入与组合，不是 LLM 行为评测。

紧接着实跑 `node scripts/check-runtime.mjs --json` 也退出 0。JSON 的 schemaVersion 为一，name 为 `dbstack-runtime-self-check`，三个检查都为 `pass`，`exitCode:0`；运行时版本 `0.4.0-alpha.1` 是从安装 CLI 的 `--version` 取得。这里只报告本次主机，不宣称其他安装布局无需传路径或可跨平台。

## 2. 默认回归与校验

清除可选环境后，`node scripts/verify.mjs` 退出 0，输出与上表 repository 相同。随后 `node --test tests/*.test.mjs` 退出 0：

- **20 tests：17 passed，0 failed，3 skipped**，duration_ms 16949.5603（最终候选复跑窗口 2026-12-27T08:02:52Z–08:03:10Z）；
- 三个跳过正是原有显式 opt-in：两个普通 Node 无法直接载入 asar 的提供器用例，以及需要 `DBSTACK_DSH_CLI` 的预设激活用例。跳过不算通过，自检用安装自身运行时实跑了真实提供器与隔离预设回归；
- 新的三个运行时自检测试本次均实际运行通过。其中实机用例调用安装 DSH，检查真实版本、83/83 载入、可见性与隐藏项、预设 1/1 以及零模型字段；另有故意传错 asar 路径的负例，报告失败退出 2、提供器无伪证据、预设检查仍独立完成。
- 未清除环境直接运行会启用更多 opt-in 用例；这里记录的是清掉可选环境后的默认套件数字，不把别的运行方式混算。

## 3. 实现中修复的验收问题

- 预设回归作为 `node:test` 的子进程运行时会继承 `NODE_TEST_CONTEXT` 并被内层框架识别为递归调用而跳过，最初出现“子进程退出 0但实际 0 通过”的危险假象。现在启动子进程时显式删除该环境变量，并强制解析结果必须恰好 1 个测试通过、0 失败、0 跳过才算 PASS。
- 提供器可见性断言不能只比总数：同时检查候选、正文载入和名字列表与 manifest 的缺失／多余／重复，用户与模型可调用计数、62 个 pstack 对模型可见数，以及隐藏项必须是已载入条目且与模型不可调用数相加等于载入数。
- 启动器、运行时 exe 或 asar 缺失都失败退出 2 并给可操作提示；提供器输出损坏或退出非零不能留下空证据报 PASS。

## 4. 证明范围与未验证

- **不调用模型。** 本次没有用日日新或任何其他模型跑新实验，没有新增费用、token 或角色合规证据；v1.1 的有限小样本和偏差仍以[实验报告](../experiments/flashlite-v1/REPORT.md)为准。
- **不替代行为或能力验证。** 83 个技能可被发现和载入，不等于模型会触发、遵循或达到上游效果；三个预设激活不等于 Comment Sicko 每次都遵守注释契约，也不等于 Poteto 完整 parity。七个 partial 的缺口全部保留，TLC/Lean、视频渲染、Slack/tracker、跨会话挖掘等仍在账本中标明。
- **无模型自检不改用户环境。** 仓库检查只读；提供器探测针对 clone 的 `skills/`；预设回归在隔离临时 `DSH_HOME` 运行并清理。没有把 bundle 安装到真实 desktop profile，也没有验收插件管理器的桌面安装 UI 或运行中桌面会话已经重载新技能。自检实现与测试没有模型凭据读取步骤，但这不是对宿主任意其他行为的系统级审计。
- **平台边界。** 只验证本机 Windows、DSH `0.4.0-alpha.1` 及其打包 Electron-as-Node/asar 布局；macOS、Linux、其他 DSH 版本未验证。普通系统 Node 不能直接 import 安装目录的 asar 模块，所以自检需找到已安装的 DSH 运行时；其他布局应显式传参并按实际错误处理。

## 5. 复跑入口

`powershell`
`node scripts/verify.mjs`
`node --test tests/*.test.mjs`
`node scripts/check-runtime.mjs`
`node scripts/check-runtime.mjs --json`

要自行重建候选可先看[维护清单](maintenance.zh-CN.md)；发布前须完成独立 commit、tag、推送和公开 Release，并从公开标签复验。旧版本证据不因本次工具新增而重写。

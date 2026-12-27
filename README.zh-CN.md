# dbstack

**一套可迁移、对 DSH 原生友好的工程栈。** 方法论来自 [cursor/plugins 中的 pstack](https://github.com/cursor/plugins/tree/main/pstack)。dbstack 保留不可变上游快照和逐项来源，把经过整理的本地技能与 DSH 适配合分层、分版本发布。

> **当前 v1.2.0「可迁移的无模型运行时自检」**：`node scripts/check-runtime.mjs` 现在可一键验证仓库、通过同一安装内能读取 asar 的 DSH 运行时探测技能提供器，并运行原生预设激活回归。它在本次实测的 Windows 主机全部通过：**83/83 个技能正文载入，81 个允许模型调用，83 个允许用户调用，62/62 个 pstack 条目允许模型调用**，三个预设均激活。自检 **不调用模型**、不使用凭据、不改已安装 profile，也不写用户技能或设置。技能清单仍是 **83 个**，并保留 [v1.0 最终账本](docs/reconciliation-v1.0.zh-CN.md)：73 项＝56 verified＋7 partial＋5 仅参考＋5 上游显式排除。v1.1 用日日新 flash-lite low 得到的有限观察与角色修复仍作为[已发表证据](experiments/flashlite-v1/REPORT.md)保留，没有升级账本计数。详见 [v1.2.0 验收](docs/verification.zh-CN.md)。

[English](README.md) · [v1.0 最终对账](docs/reconciliation-v1.0.zh-CN.md) · [逐项覆盖账本](docs/coverage.zh-CN.md) · [v1.2.0 验收](docs/verification.zh-CN.md) · [v1.1.0 验收存档](docs/verification-v1.1.0.zh-CN.md) · [v1.0.0 验收存档](docs/verification-v1.0.0.zh-CN.md) · [原生角色预设](docs/presets.zh-CN.md) · [v0.3.0 验收存档](docs/verification-v0.3.0.zh-CN.md) · [v0.2.0 验收存档](docs/verification-v0.2.0.zh-CN.md) · [v0.1.0 验收存档](docs/verification-v0.1.0.zh-CN.md)

## 新设备：先在隔离 home 试用

需要 Node.js 20 或更新版本。当前只在 Windows 与 DSH `0.4.0-alpha.1` 实测，无需 npm install。

```powershell
git clone --branch v1.2.0 --depth 1 https://github.com/KingDariaDu/dbstack.git
cd dbstack
node scripts/verify.mjs
node scripts/install.mjs --home D:\temp\dsh-dbstack --dry-run
node scripts/install.mjs --home D:\temp\dsh-dbstack
node scripts/doctor.mjs --home D:\temp\dsh-dbstack --json
```

要检查真实安装而无需调用模型，运行 `node scripts/check-runtime.mjs`（或 `npm run check-runtime`）；加 `--json` 可获得机器可读结果。它从 `PATH` 或 `DBSTACK_DSH_CLI` 查找 `dsh.cmd`，再从该安装推导运行时可执行文件和 `resources/app.asar`。非默认布局可传 `--dsh-cli`、`--dsh-node` 或 `--app-asar`，详细参数与时限见 `--help`。退出 `0` 表示三项检查全通过，`2` 表示检查失败或无法验证运行时，`1` 是用法错误。它检查仓库完整性、已安装技能载入和预设组成，不是 LLM 行为评测。

省略 `--home` 时目标是 `$env:DSH_HOME` 或 `~/.dsh`。技能安装器只写选定 home 下的 `skills/<名称>/`、`dbstack/state.json` 以及备份和事务目录；不会改 DSH profile、不会自动安装插件，也不写账号、凭据、会话或缓存。写盘后运行中的 DSH 是否重新加载技能发现由宿主决定，请重启后在真实会话里确认。

同名同内容且未受管的技能原样保留；未受管冲突默认拒绝，`--force` 先备份再替换，`--uninstall` 可恢复备份；受管技能的本地修改默认保留。详见 `node scripts/install.mjs --help`。

## 交付内容与验证层级（v1.0 基础账本；v1.1 行为修复；v1.2 运行时工具）

| 组件 | 实际交付与边界 |
|---|---|
| 本地精选 | 21 个，沿用 v0.1 审计结果。原 `architect`、`sharpen`、`tdd` 与同名 `pstack-*` 仍相互独立。 |
| pstack 全部 60 个上游技能 | 24 条原则、v0.2 的 18 个核心、v0.3 新增 18 个，统一用 `pstack-<上游名>`。**54 个技能 verified，6 个技能 partial；60 个入口都已适配并可被发现、载入。** 逐项以 `coverage.json` 为准。 |
| v0.3 新增 18 个技能 | `arena`、`automate-me`、`bro`、`create-formal-verification-skill`、`create-verification-skill`、`in-your-own-words`、`interrogate`、`ketchup`、`ketchup-video`、`maintain-formal-verification-skill`、`maintain-verification-skill`、`make-bot-ui`、`recall`、`reframe`、`setup-pstack`、`statechart`、`swarm`、`teach`。其中 7 个由上游文本派生、11 个手工改成 DSH 版。 |
| 明确的技能部分适配（6） | `pstack-poteto-mode`：精简工作方式，原版完整包未移植；`pstack-ketchup`：只读文本追进度，未验证图形路线；`pstack-ketchup-video`：没有随包且验证过的视频渲染器；`pstack-make-bot-ui`：没有 Cursor webhook、secret-request、Grok wake 等价物；`pstack-recall`：只读有限证据，无跨会话挖掘；`pstack-setup-pstack`：只做每次调用的建议路由，不自动配置模型。每项 `residual` 明说缺口。 |
| benny 两个按需工作流 | `pstack-benny-triage`、`pstack-benny-reproduce` 由 pstack 自动化 MIT 材料手工改写；只在用户选定报告或授权复现时调用，没有后台监听，没有 Slack 状态回写、tracker 适配或自动发布。自动化包整体仍是 `partial-adaptation`。 |
| 可选原生预设 `dsh-dbstack` v0.4.0 | 配置型独立 bundle，在 `plugins/dsh-dbstack/`；贡献 **DBStack Engineering**、**Poteto Agent (dbstack)**、**Comment Sicko (dbstack)** 三个预设。技能安装器不会安装它。0.4.0 补齐 Comment Sicko 的真实角色契约，并从 Poteto 委派移除会阻塞的宿主专用 Cordis introspection 工具；Engineering 标准工具保持。 |
| 运行时载入与激活证据（v1.0 基础） | 安装的 DSH `0.4.0-alpha.1` 文件系统提供器发现 83、载入正文 83；60 个 `pstack-*` 全部 `modelInvocable:true`、`userInvocable:true`。隔离 web profile 启动可选 bundle 后，三个预设全部列出且模块组合正确，无 broken、无 leakedServices。该层证据本身没有调用模型或子 Agent。 |
| 小样本真实模型行为证据（v1.1 新增） | 独立临时 profile、仅授权 flash-lite low。TDD 每臂 3 次：全部正确、treatment 加载技能 3/3、先测红绿 1/3 对 3/3、严格完整 TDD 1/3 对 2/3；无正确率优势结论。[报告](experiments/flashlite-v1/REPORT.md)逐项列出偏差。原生 Poteto 首次实际委派因 `tool-cordis` 等待而失败，已丢弃为行为证据；修复后的新会话成功。Comment Sicko 的编辑结果 3/3，但首次签名与报告边界各有偏离，完整契约 1/3。 |
| 可执行的无模型运行时自检（v1.2 新增） | `node scripts/check-runtime.mjs` 做三项只读检查：仓库校验；安装的 DSH 文件系统提供器报告 **83/83** 正文载入、**81** 个允许模型调用、**83** 个允许用户调用、**62/62** 个 pstack 条目允许模型调用，只有两个本地精选用户专用技能对模型隐藏；隔离原生预设回归 **1 个测试，1 通过，0 失败，0 跳过**。JSON 记录 `modelCalls: 0` 与 `writesToInstalledProfileOrSkills: false`。 |
| 安装、诊断、测试 | 自动测试在隔离 home 安装全部 83 个，doctor 全通过，第二次安装 `changed:0` 且状态文件逐字节相同；还覆盖冲突备份恢复、受管升级、本地修改保护。普通 Node 默认套件仍把两个 asar 提供器用例和一个 CLI 激活用例显式 opt-in；新增自检通过安装自身的 asar 运行时跑真实提供器与隔离预设回归，不改变这些默认跳过项。 |
| v1.0 最终对账 | 73 项都有终态、证据或明确的排除理由。5 组参考材料只作参考，5 个上游明确引用的外部项目不收录；7 个部分适配继续明说缺口。详见 [最终对账](docs/reconciliation-v1.0.zh-CN.md)。 |
| 维护入口 | `node scripts/check-upstream.mjs` 只读比较锁定 commit 与上游 `main`；发现漂移退出 3，不修改任何文件。`node scripts/check-runtime.mjs` 是已安装运行时的回归入口；校验器和测试强制最终账本闭合并保留缺口，隐私扫描覆盖 `experiments/`。可选角色 bundle 保持独立版本 `0.4.0`，随栈版本 `1.2.0` 发布。 |
| 伴侣插件 | [dsh-persistent-mode v0.7.0](https://github.com/KingDariaDu/dsh-persistent-mode) 在独立仓库和 Release；dbstack 只引用，不自动安装。 |

### 可选原生角色预设：需要你明确安装

技能安装器 **不安装** npm/插件 bundle。在信任的本地 clone 中，可通过 DSH 插件管理器的 `install_bundle`，把 `target` 指向该 clone 下的 `plugins\dsh-dbstack` 绝对路径；也可以在会话里明确说“从 `<我的仓库绝对路径>\plugins\dsh-dbstack` 安装本地插件包，装完重启”。安装后要重启 Host（只刷新浏览器不够），新开会话再选 dbstack 预设。细节见 [原生角色预设](docs/presets.zh-CN.md)。

- **DBStack Engineering**：完整工程工具集，加两个需要显式委派的工具 `poteto_agent`、`comment_sicko`。现有 standard 会话不会被改掉。
- **Poteto Agent (dbstack)**：角色先通过 DSH `skill` 工具读 `pstack-poteto-mode` 并按需加载适用原则，再在授权范围内工作。v0.4.0 去掉了委派中不必要的宿主 introspection，保留普通 coding 工具。底层模式仍是精简改编，不等同于完整上游 Poteto bundle；一个成功冒烟只证明该 slim 委派真实可跑。
- **Comment Sicko (dbstack)**：只挂载读取／搜索、技能读取和文件编辑，写新文件、apply patch、读图关闭。角色指令是审计当前范围、删除越界注释及报告需要重构的代码位置，不许改应用代码。最小工具集降低了误写风险，但不是技术上无法改代码的安全沙箱；真实 heldout 编辑 3/3 达标，不能推出低 effort 下每次完整服从。

## 来源、含义和边界

- **不可变上游：** cursor/plugins commit `3f7f415a493a0d5d42c8a178469f0146e8e7f6a1` 的 pstack v0.15.51 原样保留，643 文件、MIT。`upstream/pstack/` 仅供溯源，安装器不会把它当技能装进去。
- **命名空间：** 所有上游技能适配为 `pstack-<上游名>`，不覆盖本地精选。适配移除了上游的 `disable-model-invocation: true`；名字、描述、方法、许可和证据在 [stack.json](stack.json) 与 [coverage.json](coverage.json)。
- **状态阈值：** 技能 `verified` 仅指 DSH 接受、发现、载入且开放模型调用；角色 `verified` 仅指隔离 profile 中预设激活、模块组合符合预期、没有报告 broken 或泄漏服务。`partial-adaptation` 必须保留 `residual`。v1.1 另向 `coverage.json` 的对应条目追加真实模型观察及局限，但不改变 56 verified／7 partial 等既有计数；这些都不等于 LLM 总会遵守方法或完整行为等价。
- **不复制私人环境：** 凭据、cookie、会话、私人 AGENTS 规则、账号、缓存、机器例外都不入库。第三方许可原样保留。`statechart` 随包带 MIT 许可的上游脚本和参考（不带其测试）；Node 24 下仅验证启动脚本能打印 usage／报未知 `--help`，没有执行 TLC/Lean 证明，也没验证外部 Java、mise、TLC、Lean 工具链。
- **其余账本项：** 73 项全部定性：56 verified、7 partial、5 仅参考、5 上游显式外部排除，无待审项。五个外部引用是上游说明属于 Cursor 内置或 cursor-team-kit、并不在 pstack 源码的能力；本地精选 `de-slop`、`skill-creator` 有独立来源，不冒充其等价移植。

## 路线与发布

- **v0.1.0 基础（已发布）**：本地精选包、来源账本、校验器、安装器和 doctor。
- **v0.2.0 pstack 核心（已发布）**：42 个带命名空间的适配；41 个发现／载入验证，1 个部分。
- **v0.3.0 剩余技能与原生协作、可选预设、benny 工作流（已发布）**：新增 18 个技能入口；全部 60 个上游技能有适配和明确状态；三个原生预设激活、两个部分自动化工作流。
- **v1.0.0 锁定上游上的最终对账（已发布）**：每项账本条目有终态和依据；加入只读上游漂移检查与回归。七个部分适配和五组明确排除继续如实保留，不冒充已交付；上游若变化，另做锁、审计与独立验证发布。
- **v1.1.0 真实模型观察与角色修复（已发布）**：用授权的日日新 flash-lite low 做预注册小样本 TDD 对照、Comment Sicko 未调参确认和 Poteto Agent 真实委派。修复 Comment Sicko 过简 persona 与 Poteto 委派中的宿主工具阻塞，bundle 升为 0.4.0，并公开脱敏证据与失败记录。没有升级账本状态、没有宣称质量提升或全角色稳定合规。
- **v1.2.0 可迁移的无模型运行时自检（本次发布）**：新增 `scripts/check-runtime.mjs`、asar 感知探测和可执行回归。命令依次运行仓库校验、真实已安装提供器检查、在临时 `DSH_HOME` 激活可选预设，并给出机器可读证据；全程零模型调用。技能、上游源码、bundle 配置和账本终态均未改，也不取代 v1.1 的有限行为证据。

## 许可

dbstack 自写部分 MIT；第三方精选技能保留各自 MIT 或 Apache-2.0 声明；改编的 pstack 材料为 MIT，Copyright (c) 2026 Lauren Tan，每个适配目录附许可。默认参考 DSH standard 预设的模板只用于组合可选 bundle，归属与范围见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

[问题与反馈](https://github.com/KingDariaDu/dbstack/issues)

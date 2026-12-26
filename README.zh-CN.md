# dbstack

**一套可迁移、对 DSH 原生友好的工程栈。** 方法论来自 [cursor/plugins 中的 pstack](https://github.com/cursor/plugins/tree/main/pstack)。dbstack 保留不可变上游快照和逐项来源，把经过整理的本地技能与 DSH 适配合分层、分版本发布。

> **当前 v1.0.0「锁定上游的最终对账与可维护发布」**：安装清单为 **83 个技能**：21 个本地精选、**60 个 pstack 适配技能**、2 个部分适配的 benny 工作流。本机 DSH 文件系统提供器实际发现并载入全部 83 个；54 个技能入口验证发现／载入，6 个技能明确部分适配，可选 `dsh-dbstack` bundle 的两个原生角色预设也实测激活。**最终账本：73 项 = 56 verified + 7 partial + 5 仅参考 + 5 上游显式外部排除，0 项未对账。** v1.0 完成逐项定性和维护证据，不把部分适配说成已补齐，也不声称完整行为等价；verified 是运行时载入／激活证据，不是模型质量或合规评测。

[English](README.md) · [v1.0 最终对账](docs/reconciliation-v1.0.zh-CN.md) · [逐项覆盖账本](docs/coverage.zh-CN.md) · [v1.0.0 验收](docs/verification.zh-CN.md) · [原生角色预设](docs/presets.zh-CN.md) · [v0.3.0 验收存档](docs/verification-v0.3.0.zh-CN.md) · [v0.2.0 验收存档](docs/verification-v0.2.0.zh-CN.md) · [v0.1.0 验收存档](docs/verification-v0.1.0.zh-CN.md)

## 新设备：先在隔离 home 试用

需要 Node.js 20 或更新版本。当前只在 Windows 与 DSH `0.4.0-alpha.1` 实测，无需 npm install。

```powershell
git clone --branch v1.0.0 --depth 1 https://github.com/KingDariaDu/dbstack.git
cd dbstack
node scripts/verify.mjs
node scripts/install.mjs --home D:\temp\dsh-dbstack --dry-run
node scripts/install.mjs --home D:\temp\dsh-dbstack
node scripts/doctor.mjs --home D:\temp\dsh-dbstack --json
```

省略 `--home` 时目标是 `$env:DSH_HOME` 或 `~/.dsh`。技能安装器只写选定 home 下的 `skills/<名称>/`、`dbstack/state.json` 以及备份和事务目录；不会改 DSH profile、不会自动安装插件，也不写账号、凭据、会话或缓存。写盘后运行中的 DSH 是否重新加载技能发现由宿主决定，请重启后在真实会话里确认。

同名同内容且未受管的技能原样保留；未受管冲突默认拒绝，`--force` 先备份再替换，`--uninstall` 可恢复备份；受管技能的本地修改默认保留。详见 `node scripts/install.mjs --help`。

## v1.0.0 交付内容

| 组件 | 实际交付与边界 |
|---|---|
| 本地精选 | 21 个，沿用 v0.1 审计结果。原 `architect`、`sharpen`、`tdd` 与同名 `pstack-*` 仍相互独立。 |
| pstack 全部 60 个上游技能 | 24 条原则、v0.2 的 18 个核心、v0.3 新增 18 个，统一用 `pstack-<上游名>`。**54 个技能 verified，6 个技能 partial；60 个入口都已适配并可被发现、载入。** 逐项以 `coverage.json` 为准。 |
| v0.3 新增 18 个技能 | `arena`、`automate-me`、`bro`、`create-formal-verification-skill`、`create-verification-skill`、`in-your-own-words`、`interrogate`、`ketchup`、`ketchup-video`、`maintain-formal-verification-skill`、`maintain-verification-skill`、`make-bot-ui`、`recall`、`reframe`、`setup-pstack`、`statechart`、`swarm`、`teach`。其中 7 个由上游文本派生、11 个手工改成 DSH 版。 |
| 明确的技能部分适配（6） | `pstack-poteto-mode`：精简工作方式，原版完整包未移植；`pstack-ketchup`：只读文本追进度，未验证图形路线；`pstack-ketchup-video`：没有随包且验证过的视频渲染器；`pstack-make-bot-ui`：没有 Cursor webhook、secret-request、Grok wake 等价物；`pstack-recall`：只读有限证据，无跨会话挖掘；`pstack-setup-pstack`：只做每次调用的建议路由，不自动配置模型。每项 `residual` 明说缺口。 |
| benny 两个按需工作流 | `pstack-benny-triage`、`pstack-benny-reproduce` 由 pstack 自动化 MIT 材料手工改写；只在用户选定报告或授权复现时调用，没有后台监听，没有 Slack 状态回写、tracker 适配或自动发布。自动化包整体仍是 `partial-adaptation`。 |
| 可选原生预设 `dsh-dbstack` v0.3.0 | 配置型独立 bundle，在 `plugins/dsh-dbstack/`；贡献 **DBStack Engineering**、**Poteto Agent (dbstack)**、**Comment Sicko (dbstack)** 三个预设。技能安装器不会安装它。 |
| 真实运行证据 | 安装的 DSH `0.4.0-alpha.1` 文件系统提供器发现 83、载入正文 83；60 个 `pstack-*` 全部 `modelInvocable:true`、`userInvocable:true`。隔离 web profile 启动可选 bundle 后，三个预设全部列出且模块组合正确，无 broken、无 leakedServices。没有调用付费模型或真实子 Agent。 |
| 安装、诊断、测试 | 自动测试在隔离 home 安装全部 83 个，doctor 全通过，第二次安装 `changed:0` 且状态文件逐字节相同；还覆盖冲突备份恢复、受管升级、本地修改保护。真实运行时用例因系统 Node 可能不能直接载入 asar 模块而显式 opt-in。 |
| v1.0 最终对账 | 73 项都有终态、证据或明确的排除理由。5 组参考材料只作参考，5 个上游明确引用的外部项目不收录；7 个部分适配继续明说缺口。详见 [最终对账](docs/reconciliation-v1.0.zh-CN.md)。 |
| 维护入口 | `node scripts/check-upstream.mjs` 只读比较锁定 commit 与上游 `main`；发现漂移退出 3，不修改任何文件。校验器和回归检查强制最终账本闭合并保留缺口。可选角色 bundle 保持独立版本 `0.3.0`，随栈版本 `1.0.0` 发布。 |
| 伴侣插件 | [dsh-persistent-mode v0.7.0](https://github.com/KingDariaDu/dsh-persistent-mode) 在独立仓库和 Release；dbstack 只引用，不自动安装。 |

### 可选原生角色预设：需要你明确安装

技能安装器 **不安装** npm/插件 bundle。在信任的本地 clone 中，可通过 DSH 插件管理器的 `install_bundle`，把 `target` 指向该 clone 下的 `plugins\dsh-dbstack` 绝对路径；也可以在会话里明确说“从 `<我的仓库绝对路径>\plugins\dsh-dbstack` 安装本地插件包，装完重启”。安装后要重启 Host（只刷新浏览器不够），新开会话再选 dbstack 预设。细节见 [原生角色预设](docs/presets.zh-CN.md)。

- **DBStack Engineering**：完整工程工具集，加两个需要显式委派的工具 `poteto_agent`、`comment_sicko`。现有 standard 会话不会被改掉。
- **Poteto Agent (dbstack)**：角色先通过 DSH `skill` 工具读 `pstack-poteto-mode` 和原则索引，再在授权范围内工作。底层模式仍是精简改编，不等同于完整上游 Poteto bundle。
- **Comment Sicko (dbstack)**：只挂载读取／搜索、技能读取和文件编辑，写新文件、apply patch、读图关闭。角色指令是审计当前范围、删除越界注释及报告需要重构的代码位置，不许改应用代码。最小工具集降低了误写风险，但不是技术上无法改代码的安全沙箱。

## 来源、含义和边界

- **不可变上游：** cursor/plugins commit `3f7f415a493a0d5d42c8a178469f0146e8e7f6a1` 的 pstack v0.15.51 原样保留，643 文件、MIT。`upstream/pstack/` 仅供溯源，安装器不会把它当技能装进去。
- **命名空间：** 所有上游技能适配为 `pstack-<上游名>`，不覆盖本地精选。适配移除了上游的 `disable-model-invocation: true`；名字、描述、方法、许可和证据在 [stack.json](stack.json) 与 [coverage.json](coverage.json)。
- **状态阈值：** 技能 `verified` 仅指 DSH 接受、发现、载入且开放模型调用；角色 `verified` 仅指隔离 profile 中预设激活、模块组合符合预期、没有报告 broken 或泄漏服务；未调用真实子模型。`partial-adaptation` 必须保留 `residual`。这些都不等于 LLM 会遵守方法或完整行为等价。
- **不复制私人环境：** 凭据、cookie、会话、私人 AGENTS 规则、账号、缓存、机器例外都不入库。第三方许可原样保留。`statechart` 随包带 MIT 许可的上游脚本和参考（不带其测试）；Node 24 下仅验证启动脚本能打印 usage／报未知 `--help`，没有执行 TLC/Lean 证明，也没验证外部 Java、mise、TLC、Lean 工具链。
- **其余账本项：** 73 项全部定性：56 verified、7 partial、5 仅参考、5 上游显式外部排除，无待审项。五个外部引用是上游说明属于 Cursor 内置或 cursor-team-kit、并不在 pstack 源码的能力；本地精选 `de-slop`、`skill-creator` 有独立来源，不冒充其等价移植。

## 路线与发布

- **v0.1.0 基础（已发布）**：本地精选包、来源账本、校验器、安装器和 doctor。
- **v0.2.0 pstack 核心（已发布）**：42 个带命名空间的适配；41 个发现／载入验证，1 个部分。
- **v0.3.0 剩余技能与原生协作、可选预设、benny 工作流（已发布）**：新增 18 个技能入口；全部 60 个上游技能有适配和明确状态；三个原生预设激活、两个部分自动化工作流。
- **v1.0.0 锁定上游上的最终对账（本次发布）**：每项账本条目有终态和依据；加入只读上游漂移检查与回归。七个部分适配和五组明确排除继续如实保留，不冒充已交付；上游若变化，另做锁、审计与独立验证发布。

## 许可

dbstack 自写部分 MIT；第三方精选技能保留各自 MIT 或 Apache-2.0 声明；改编的 pstack 材料为 MIT，Copyright (c) 2026 Lauren Tan，每个适配目录附许可。默认参考 DSH standard 预设的模板只用于组合可选 bundle，归属与范围见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

[问题与反馈](https://github.com/KingDariaDu/dbstack/issues)

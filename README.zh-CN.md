# dbstack

**一套可迁移、对 DSH 原生友好的工程栈。** 工程方法论上游是 [cursor/plugins 中的 pstack](https://github.com/cursor/plugins/tree/main/pstack)。dbstack 保留不可变的上游快照和逐项来源，把经过整理的本地技能与 DSH 适配分层、分版本发布。

> **当前 v0.2.0「pstack 的 DSH 原生内核」**：安装清单为 **63 个技能**，即 21 个本地精选技能加 **42 个 `pstack-` 前缀的 pstack 适配**。本机 DSH 的文件系统技能提供器实际发现并载入了全部 63 个；42 个 pstack 适配均可被模型调用。**其中 41 个在“发现与载入”这个边界上验证通过，`pstack-poteto-mode` 明确是部分适配。** 这不是模型行为合规评测，也不表示原版 Poteto 的完整工具包已经运行。

[English](README.md) · [逐项覆盖账本](docs/coverage.zh-CN.md) · [v0.2.0 验收](docs/verification.zh-CN.md) · [v0.1.0 验收存档](docs/verification-v0.1.0.zh-CN.md)

## 新设备快速开始

需要 Node.js 20 或更新版本。当前只在 Windows 与 DSH `0.4.0-alpha.1` 实测，无需 npm install。

```powershell
git clone --branch v0.2.0 --depth 1 https://github.com/KingDariaDu/dbstack.git
cd dbstack
node scripts/verify.mjs
node scripts/install.mjs --home D:\temp\dsh-dbstack --dry-run
node scripts/install.mjs --home D:\temp\dsh-dbstack
node scripts/doctor.mjs --home D:\temp\dsh-dbstack --json
```

省略 `--home` 时目标是 `$env:DSH_HOME` 或 `~/.dsh`。安装器只写选定 home 下的 `skills/<名称>/`、`dbstack/state.json` 以及备份和事务目录；不改 DSH profile、插件清单、账号、凭据、会话、缓存或 `upstream/` 原始快照。安装到磁盘不等于已运行的 DSH 进程已经重新加载技能发现结果，按你的 DSH 环境刷新或重启后在真实会话里确认。

已有同名同内容且未受管的技能会原样保留。同名不同内容默认拒绝且不写目标；`--force` 先备份再替换，`--uninstall` 可恢复原备份。受管技能的本地修改默认保留。详见 `node scripts/install.mjs --help`。

## v0.2.0 交付内容

| 组件 | 当前事实 |
|---|---|
| 本地精选包 | 仍是 v0.1 审计后的 21 个，不替换原 `architect`、`sharpen`、`tdd` |
| pstack 适配 | 24 条原则 + 18 个核心入口，全部用 `pstack-<上游名>` 命名；12 个依赖 Cursor 工具的技能手工改写为 DSH 版本，30 个由上游正文改造并重写引用 |
| 模型可见 | 42 个适配的 `disable-model-invocation` 已移除；真实提供器载入结果为 `modelInvocable: true`、`userInvocable: true`。本地 21 个中仍有 2 个是原设计的仅用户调用 |
| DSH 实测 | 安装的 `dsh-skill-filesystem` 在仓库根发现 63 个候选，取得全部 63 个正文；没有把静态校验冒充运行测试 |
| 明确部分 | `pstack-poteto-mode` 是精简的 DSH 工作方式，不是原版 45 文件完整包；19 个 playbook、worker／complaint 助手和 Bun／GitHub watch-pr 自动化尚未移植 |
| 缺口透明 | `pstack-no-comments` 不再假装有 Comment Sicko；`pstack-show-me-your-work` 用有测试的跨平台 Node 日志助手替代 Bash 脚本，审计只读当前授权会话，不自动强求跨厂商模型 |
| 上游 | commit `3f7f415a493a` 的 pstack v0.15.51，643 文件，MIT，逐字节不变；只作溯源，不作为可调用技能安装 |
| 剩余路线 | 其余 18 个上游技能、2 个角色和 benny 自动化等价物仍在后续版本；账本还没有把它们记成已适配 |
| 安装与诊断 | 在独立临时 home 实跑：全新安装 63、doctor 63 项正常、二次安装 `changed:0` 且状态文件逐字节相同、卸载移除受管项；升级与修改保护另有自动测试 |
| 伴侣插件 | [dsh-persistent-mode v0.7.0](https://github.com/KingDariaDu/dsh-persistent-mode) 独立仓库、独立发布；dbstack 仅引用，不自动安装 |

“验证”在本版特指适配文件通过来源、许可证与结构校验，并被实际 DSH 提供器发现、载入且开放模型调用；不表示我们用 LLM 评测证明每条方法都会提升结果。逐项状态、证据与缺口以 `coverage.json` 为准，详见 [覆盖说明](docs/coverage.zh-CN.md) 和 [验收记录](docs/verification.zh-CN.md)。

## 为什么不搬整个 `.dsh`

个人目录里有账号、凭据、cookies、会话、缓存、私人规则和机器例外。公开仓库只收可审阅的工程能力；新设备自行登录和授权，不复制身份或付费权限。第三方技能保留原许可，见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。dbstack 自写部分为 MIT。

每个版本单独提交、标签、Release 和推送。v0.3 及以后仍是计划，不在本版本冒充已交付。[CHANGELOG.md](CHANGELOG.md) 记录实际变化；[Issues](https://github.com/KingDariaDu/dbstack/issues) 欢迎反馈。

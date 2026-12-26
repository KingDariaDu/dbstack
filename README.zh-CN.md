# dbstack

**一套可迁移的 DSH 原生工程栈。** 它以 [cursor/plugins 的 pstack](https://github.com/cursor/plugins/tree/main/pstack) 为工程方法论上游，保留完整来源，再把可携带的工程能力和 DSH 扩展逐版本落地。

> 当前版本 **v0.1.0「可携带基座」**：有合规整理的 21 个本地工程技能、可回滚的安装与诊断工具，以及原封不动的 pstack 来源与覆盖账本。**v0.1.0 还没有把 pstack 技能改写成 DSH 行为，也不声称已完成融合。**

## v0.1.0 实际交付

| 组件 | 当前状态 |
|---|---|
| 本地技能包 | 24 个用户技能审计后，携带 21 个；3 个未满足再分发或隐私边界而保留外部／私人 |
| pstack 上游 | `cursor/plugins` commit `3f7f415a493a` 的 `pstack` v0.15.51，MIT，643 个文件完整快照 |
| 覆盖账本 | 60 个 upstream 技能（24 条原则）、2 个 agent、1 个自动化包、5 个显式外部引用、5 组参考资料，共 73 项；已验证适配 **0** |
| 安装器 | 仅 Node：dry-run、冲突拒绝、`--force` 先备份、幂等、受管升级、失败回滚、只卸载受管副本 |
| 诊断 | 检查 21 个技能是否缺失、过期、被本地修改或内容一致 |
| 校验 | 许可证、上游哈希、覆盖完整性、私人信息扫描与临时 DSH_HOME 集成测试 |
| 伴侣插件 | [dsh-persistent-mode v0.7.0](https://github.com/KingDariaDu/dsh-persistent-mode)，独立仓库发布；v0.1 安装器不自动装插件 |

## 新设备快速开始

要求：已安装 DSH，当前实测版本 `0.4.0-alpha.1`；Node.js `>=20`；无需安装 npm 依赖。

```powershell
git clone https://github.com/KingDariaDu/dbstack.git
cd dbstack
node scripts/verify.mjs
node scripts/install.mjs --dry-run
node scripts/install.mjs
node scripts/doctor.mjs
```

默认目标 `$env:DSH_HOME`（未设置时为 `~/.dsh`）。也可显式指定隔离目录：

```powershell
node scripts/install.mjs --home D:\temp\dsh-test
node scripts/doctor.mjs --home D:\temp\dsh-test --json
```

安装器只在目标下写：

- `skills/<名称>/`：仅复制清单中的技能，保持 DSH 单层技能目录约定。
- `dbstack/state.json`：受管技能哈希与已记录备份。
- `dbstack/backups/`、`dbstack/transactions/`：冲突备份与当前事务暂存。

它**不会**改 `package.json`、`cordis.patch.yml`、模型账号、凭据、会话或缓存。

### 冲突与本地修改

目标中已有同名但内容不同的技能时，默认拒绝覆盖，不改任何文件。检查后若确实要用 dbstack 版本，可先备份再替换：

```powershell
node scripts/install.mjs --dry-run
node scripts/install.mjs --force
node scripts/install.mjs --uninstall --dry-run
```

`--force` 会把冲突项备份到 `$DSH_HOME/dbstack/backups/`；`--uninstall` 只删 dbstack 安装且未被本地改动的副本，并恢复记录的原始备份。被本地修改的技能默认保留，除非卸载时同样明确使用 `--force`。

## 为什么不直接复制整个 `.dsh`

个人配置里有凭据引用、会话、缓存、账号规则和机器例外。它们不能作为公开默认，也不能安全地跨设备搬运。dbstack 只发布可审阅的工程能力；登录、API 凭据、个人偏好和机器特例各自在新设备配置。

完整审计见 [本地资产清单](inventory/local-assets.json) 与 [许可证说明](THIRD_PARTY_NOTICES.md)。

## pstack 融合路线

`upstream/pstack/` 是只读来源快照，不参与技能发现。后续 DSH 适配会放在其外，逐项映射命令、工具、子代理、模型分工和自动化为 DSH 的真实能力；不会把 Cursor 专用说明复制后冒充可用。

- **v0.1 可携带基座**：本版本。上游锁定、覆盖账本、合规技能包、安装／诊断、持续模式插件独立发布。
- **v0.2 工程方法核心**：`poteto-mode`、24 条原则与核心工作流改写成 DSH 原生技能并验证。
- **v0.3 协作与自动化**：角色、并行工作、验证工作流及 benny 的 DSH 等价实现。
- **v1.0 完整融合**：对锁定上游版本所有项目有去向、已适配项有实测、缺口有证据。上游继续更新时重新审计，不把一次复制说成永久完成。

每项当前状态、计划版本、验证证据在 [coverage.json](coverage.json)；人类阅读见 [覆盖说明](docs/coverage.zh-CN.md)。

## 版本与许可证

每个版本单独提交、打标签、发布 Release 并推送；变更见 [CHANGELOG.md](CHANGELOG.md)。

dbstack 自写部分为 MIT。第三方技能保留各自许可证与署名：MIT 的作品保留其 LICENSE；Apache-2.0 的作品保留 LICENSE/NOTICE。上游 pstack 为 MIT，Copyright (c) 2026 Lauren Tan。详见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

反馈与问题：[GitHub Issues](https://github.com/KingDariaDu/dbstack/issues)。

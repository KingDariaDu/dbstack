# v0.1.0 验收记录

日期：2026-12-26。代码与文档处于待提交状态，本记录是发布前实际运行结果；发布后应另行核对远端提交、标签与 Release。

## 环境

- Windows；在本地克隆的仓库根目录运行。
- Node.js `v24.15.0`，无第三方 npm 依赖。
- 目标兼容记录：DSH `0.4.0-alpha.1`（未在真实新设备或该 DSH 界面内加载验收，见边界）。

## 自动检查

```powershell
node scripts/verify.mjs
node --test --test-reporter=spec tests/*.test.mjs
```

结果：

```text
dbstack verify OK: 0.1.0; 21 skills; upstream 0.15.51 locked at 3f7f415a493a (643 files); coverage 73 items, 0 verified adaptations; inventory 24 local assets with 3 exclusions.
✔ repository verification passes
✔ fresh dry-run is read-only, fresh install is complete, second install is idempotent
✔ conflicts refuse without writes; --force backs up; uninstall restores the original
✔ a managed skill updated by dbstack upgrades without backup, while local edits are protected
ℹ tests 4
ℹ pass 4
ℹ fail 0
EXIT=0
```

复核校验器：版本、技能白名单与许可证、第三方归属、锁定上游的 643 个文件／字节数与摘要、73 项覆盖、24 项资产审计、私人路径/令牌模式扫描。

## 独立临时 DSH_HOME 实际运行

在本地克隆之外新建临时目录 `_tmp_dbstack_accept_v010`，只向它调用 CLI（未写入用户真实 `%USERPROFILE%\.dsh`）：

| 操作 | 实际结果 |
|---|---|
| `install --dry-run --json` | 退出 0，`ok:true`、`dryRun:true`、计划 `install:21`。另一个测试断言 dry-run 不创建 `skills` 或 `dbstack` |
| `install --json` | 退出 0，`ok:true`、`changed:21`、`install:21`，21 个技能目录已复制 |
| `doctor --json` | 退出 0，`ok:true`、`checked:21`、`issues:[]` |
| 再次 `install --json` | 退出 0，`ok:true`、`changed:0`、`noop:21`；`state.json` 前后字节完全相同（4806 bytes） |
| `uninstall --json` | 退出 0，`ok:true`，受管技能移除，`state.json` 不存在，`skills` 为空 |

卸载后保留空的 `dbstack/transactions` 目录；确认只剩这些空目录后，删除了本次创建的临时验收目录。测试自身的临时目录由测试用 `os.tmpdir` 创建并在 finally 清理。

## 自动测试覆盖的负向路径

- 未受管冲突同名文件：默认拒绝且不写目标；`--force` 备份并替换；卸载恢复原来的文件和受管记录。
- 已有受管旧版可用新版升级，不需备份；本地改动在 doctor 中被识别为 modified，默认卸载拒绝并保留改动，`--force` 才移除。

## 尚未验证的边界

- 没有打开一个新的 DSH 会话验证这些技能被 DSH 实际发现或触发；当前证据是文件/安装契约与 Node 隔离测试。
- 没有在 Linux、macOS 或其他 DSH 版本上实测；没有在工作进程中重装用户真实技能环境。
- 没有验证 pstack 任意技能的 DSH 行为：账本明确为 0 项适配验证。
- 没有把 `dsh-persistent-mode` 在本版本自动安装；伴侣插件在自己的仓库独立验收和发布。
# v1.0.0 验收记录

日期：2026-12-26。以下是 v1.0.0 发布候选树上的实际结果。[v0.3.0 验收存档](verification-v0.3.0.zh-CN.md)、[v0.2.0 验收存档](verification-v0.2.0.zh-CN.md)、[v0.1.0 验收存档](verification-v0.1.0.zh-CN.md)保持历史，不覆盖。发布后另行核对远端 main、标签、Release 与公开标签新克隆复验。

## 环境与结论边界

- Windows；Node.js `v24.15.0` 跑仓库脚本、无依赖测试和隔离安装；DSH `0.4.0-alpha.1`。
- 运行时探测用已安装 DSH 的 asar 感知运行时载入真正的 `dsh-skill-filesystem` 提供器；预设激活用真实 DSH CLI 在临时 `DSH_HOME` 启隔离 web profile。普通系统 Node 仍不直接导入 asar 模块，所以三个目标运行时用例是显式 opt-in。
- 不调用外部付费模型或真实子模型，不读用户私人聊天，不修改运行中桌面 profile。这里证明来源、账本规则、技能发现／载入、预设配置激活与安装器行为，不证明 LLM 行为合规、质量提升或上游逐行为等价。

## 默认校验与测试

在清掉 `DBSTACK_DSH_CLI` 与 `DBSTACK_DSH_PROVIDER` 的默认环境中运行：

```powershell
node scripts/verify.mjs
node scripts/check-upstream.mjs --json
node --test tests/*.test.mjs
```

实际全部退出 `0`。校验器输出：

```text
dbstack verify OK: 1.0.0; 83 skills; upstream 0.15.51 locked at 3f7f415a493a (643 files); coverage 73 items, 56 verified adaptations, 7 partial; inventory 24 local assets with 3 exclusions.
```

默认 Node 测试候选版运行于 2026-12-26T04:59:50.943Z–05:00:05.911Z；入口路径处理加固后，又以相同默认环境于 05:03:46.469Z–05:04:01.268Z 最终复跑，两次均退出 0、结果相同：**15 tests，12 passed，0 failed，3 skipped**。通过项包括仓库校验、隔离 dry-run／全新安装／幂等、冲突备份恢复、受管升级与本地修改保护、三个新增维护回归，以及原有 v0.2/v0.3 结构、决策日志、statechart 启动和预设配置检查。三个跳过的目标运行时用例分别由下面两节实际重跑，不能用默认输出的 skip 当作通过。

`tests/maintenance.test.mjs` 的三项回归都通过：当前／漂移分类与退出码、检查前后锁及快照不变、非法参数拒绝与查询失败归类、73 项均有允许终态和依据、计数等于实际分组。上述查询失败用例访问本机关闭端口，1 秒超时后明确归为错误（退出 2），未冒充漂移。

## 真实 DSH 技能发现与载入

2026-12-26T05:01:04.327Z，在可读安装 asar 的运行时直接 `import` 已安装 `dsh-skill-filesystem/lib/index.js`，以本仓库根为 cwd、本仓库 `skills/` 为 custom root，禁用默认根、watch 与测试 home，对 `provider.list` 的每个候选实际调用 `provider.get(candidate, {})`。结果：

| 观察项 | 实际结果 |
|---|---:|
| 候选数 | 83 |
| 正文成功载入 | 83 |
| 全体 model-invocable | 81 |
| 全体 user-invocable | 83 |
| `pstack-*` 总数／model-invocable | 62／62（60 个上游适配技能 + 2 个 benny 工作流） |
| 对模型隐藏 | 仅本地精选 `grill-with-docs`、`setup-matt-pocock-skills`，有意 user-only |
| 错误／缺失 | 0 |

这对应 `tests/pstack-v02.test.mjs` 与 `tests/pstack-v03.test.mjs` 的 opt-in 真实提供器断言。只证明宿主能够解析、发现、载入并开放调用，没有调用任何模型。v1.0 改的是账本与维护工具，没有修改技能正文；原有覆盖条目的证据时间保持历史实测值。

## 真实 DSH 原生预设激活

```powershell
$env:DBSTACK_DSH_CLI='<你的 DSH 启动器绝对路径>'
node --test tests/dsh-presets.test.mjs
```

2026-12-26T05:01:30.201Z 开始、05:01:34.790Z 结束；实际 **1 test，1 passed，0 failed，0 skipped**（耗时 3813.7902 ms）。真实 CLI 用临时 `DSH_HOME`、`--profile web`、显式挂入 `plugins/dsh-dbstack/cordis.patch.yml` 与只读探针，检查三个预设均被列出、名称与模块组合正确、无 broken、`leakedServices` 为空。原有的 `poteto_agent`、`comment_sicko` 委派工具仍在；Comment Sicko 模块顺序和最小工具面不变。临时目录已清理。没有调用模型或真实子 Agent；这只验证配置激活，不是编码行为评测。

## v1.0.0 隔离安装生命周期

在随机全新临时 DSH home 上实际运行安装器、doctor 与卸载器，读 JSON 与状态文件，结束后确认目录在系统临时根内、删除整个验收 home：

| 步骤 | 实际结果 |
|---|---|
| dry-run | `ok:true`，计划 install 83；未写入目标 |
| 全新 install | `ok:true`，changed 83，install 83 |
| doctor | `ok:true`，checked 83，issues 0 |
| 第二次 install | `ok:true`，changed 0，noop 83 |
| 状态文件 | 两次都是 19764 字节，SHA-256 相同 |
| uninstall | `ok:true`，state 删除，剩余技能目录 0 |

同时默认自动测试在独立临时 home 复核同样生命周期以及冲突／备份／恢复／受管升级／本地修改保护。未修改用户运行中 profile，也不把隔离验收说成桌面会话已重载插件。

## 上游漂移检查

2026-12-26 本轮直接查询上游观察到：

```text
git ls-remote https://github.com/cursor/plugins.git refs/heads/main
3f7f415a493a0d5d42c8a178469f0146e8e7f6a1	refs/heads/main
```

实际默认 `node scripts/check-upstream.mjs --json` 退出 0，状态 `current`，pinned／observed commit 相同，pinned version `0.15.51`，`source:'git-ls-remote'`，`audited:true`、`requiresReaudit:false`、`automaticChanges:false`。`--remote-head` 输入零值在回归中退出 3 并给出 `drifted`／`requiresReaudit:true`，但没有改锁或快照；坏参数退出 1，查询失败退出 2。

这只描述本次观察时上游 main 指向同一 commit。未来漂移不否定这个锁定的历史发行，也不能自动升级；按 [维护说明](maintenance.zh-CN.md)另做复审与独立发布。

## 未证明与明确保留的限制

- 七个 partial 保持 partial：精简 `pstack-poteto-mode`，视觉路线未验证的 `pstack-ketchup`，无经验证渲染器的 `pstack-ketchup-video`，无 Cursor 唤醒／secret 通道等价的 `pstack-make-bot-ui`，无跨会话挖掘器的 `pstack-recall`，只按次建议不自动配置模型的 `pstack-setup-pstack`，以及只改了两个按需工作流的 benny 自动化包。
- 五个上游显式外部项目不收录；没有把本地 `de-slop`、`skill-creator` 或 DSH GUI 冒充其等价能力。详见 [最终对账](reconciliation-v1.0.zh-CN.md)。
- 未运行真实模型遵守度/质量评测、付费跨厂商 judge、真正的子 Agent 编码任务、Comment Sicko 真实代码修复、无人值守 Slack／tracker 写入、TLC/Lean 证明或外部 Java／mise 工具链、第三方视频渲染。
- 仅在 Windows + DSH `0.4.0-alpha.1` 实测；其他系统、其他 DSH 版本和全新设备的桌面插件安装流程未有本次证据。安装到指定 home 后是否立即被运行中 DSH 发现仍由宿主重载决定。
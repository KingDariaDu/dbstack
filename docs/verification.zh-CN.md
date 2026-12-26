# v0.3.0 验收记录

日期：2026-12-26。以下是发布候选树上的实际结果。[v0.2.0 验收存档](verification-v0.2.0.zh-CN.md)与 [v0.1.0 验收存档](verification-v0.1.0.zh-CN.md)保持历史，不覆盖。发布后另行核对远端 main、标签与 Release。

## 环境与结论边界

- Windows；Node.js `v24.15.0` 跑仓库脚本、无依赖测试和隔离安装；DSH `0.4.0-alpha.1`。
- 运行时探测使用已安装 DSH 的 asar 感知运行时导入真正的文件系统技能提供器；预设激活用真实 DSH CLI 在临时 `DSH_HOME` 起隔离 web profile。
- 不调用外部付费模型或真实子模型，不读用户私人聊天；不修改运行中桌面 profile。这里证明来源、结构、技能发现／载入、预设配置激活与安装器行为，不证明 LLM 行为合规或上游逐行为等价。

## 默认校验与测试

```powershell
node scripts/verify.mjs
node --test tests/*.test.mjs
```

实际结果：

```text
dbstack verify OK: 0.3.0; 83 skills; upstream 0.15.51 locked at 3f7f415a493a (643 files); coverage 73 items, 56 verified adaptations, 7 partial; inventory 24 local assets with 3 exclusions.

tests 12 / pass 9 / fail 0 / skipped 3 / duration ~10.7s
```

9 个通过的用例：仓库校验；隔离 dry-run／fresh install／幂等／doctor；未受管冲突拒绝／强制备份替换／卸载恢复；受管升级与本地编辑保护；v0.2 42 个适配的来源和覆盖回归；决策日志助手真实脚本行为；v0.3 的 18 个技能与两个 benny 工作流；原生角色配置的最小工具集检查；statechart 启动 usage。

3 个显式跳过：两个文件系统提供器 opt-in 用例需要 DSH asar 能力环境；一个角色激活用例需要 `DBSTACK_DSH_CLI`。**跳过不算通过**，下面分别实际执行了对应运行时探测。

校验器在 v0.3 增补：版本和可选 bundle `dsh-dbstack` 0.3.0、三预设／两个角色工具名存在；83 个目录与清单一致；pstack 技能与 benny 的 provenance 分支；每个适配目录的许可证与相对链接；v0.3 21 个计划项（18 技能+2 角色+自动化）不再滞留 captured；角色指向真实配置和激活证据；自动化指向两个真实工作流；验证汇总计数、私人路径／令牌扫描纳入 `plugins/`。

## 真实 DSH 文件系统提供器探测

在 DSH 的 asar 感知运行时 `import` 已安装的 `dsh-skill-filesystem/lib/index.js`，实例化导出的 `FileSystemSkillProvider`，配置 `includeDefaultRoots:false`、`customSkillDirs:[repo/skills]`、`watch:false`、不存在的临时 home 路径；以 `{cwd:repo}` 调 `list`，每个候选调 `get`，最后 `dispose`。实际结果：

```json
{
  "timestamp": "2026-12-26T04:48:43.696Z",
  "candidates": 83,
  "loaded": 83,
  "missing": [],
  "unexpected": [],
  "allModelInvocable": 81,
  "modelHiddenCuratedUserOnly": ["grill-with-docs", "setup-matt-pocock-skills"],
  "pstackHidden": [],
  "userNotInvocable": [],
  "entriesShorterThan80Chars": ["grill-with-docs"]
}
```

60 个上游 `pstack-*` 技能及两个 benny `pstack-*` 工作流均 `modelInvocable:true`、`userInvocable:true`，即 62 个 `pstack-*` 全部对模型可见；83 个候选均可被用户调用，81 个对模型可调用，两个原设计的本地 user-only 精选仍不是模型入口。全部 18 个新增上游入口与两个 benny 工作流取得非空描述和正文。这里是仓库 custom root 的真实提供器载入，不是实际新 GUI 会话已被触发。`tests/pstack-v03.test.mjs` 保存同样的 83 项断言，普通系统 Node 默认跳过，因为该 Node 不直接 import asar 内 ESM；实际探测由可读取 asar 的 DSH 运行时执行。

## 可选预设的真实隔离激活

运行：

```powershell
$env:DBSTACK_DSH_CLI='<DSH安装目录>\resources\runtime\cli\bin\dsh.cmd'
node --test tests/dsh-presets.test.mjs
```

测试自己在系统临时目录建 `DSH_HOME` 和探针 patch（不提交，结束后删除），以 `--profile web --patch <repo>/plugins/dsh-dbstack/cordis.patch.yml --patch <临时probe> --no-open --port 0` 启动真实 DSH。探针只读 `agentPresets.list()` 与 `inspectCompositions()` 后退出，不调用模型。实际退出 0，1 个用例通过（约 3.9 秒），观察到：

| 预设 id | 显示名 | order | 实际模块关键点 |
|---|---|---:|---|
| `dbstack` | DBStack Engineering | 40 | 有 standard 工程工具；`@deepseek-ai/dsh-tool-subagent` 共 4 个（自带两个加两个角色工具） |
| `dbstack-poteto-agent` | Poteto Agent (dbstack) | 41 | standard 工具集，含文件工具和自带两个 subagent 工具；指令先加载精简 pstack-poteto-mode |
| `dbstack-comment-sicko` | Comment Sicko (dbstack) | 42 | 精确 5 个模块：persona、tool-fs、tool-fs-search、skill-filesystem、tool-skill；配置文件工具 `write:false,edit:true,applyPatch:false,readImage:false` |

三项均 `leakedServices: []`，列出的对象没有报告 broken。这个结果是原生配置激活与模块组合证据；没有实际选中预设后向子 Agent 下发任务，也没有验证模型遵守角色指令。未把此可选 bundle 装进用户真实 profile；安装步骤与角色限制见 [原生角色预设](presets.zh-CN.md)。

## 隔离 DSH_HOME 的 CLI 验收

在系统临时目录建全新 home，实际调用 `scripts/install.mjs`、`scripts/doctor.mjs`，最后卸载并删除临时根目录。输出摘要：

| 操作 | 实际结果 |
|---|---|
| dry-run `--json` | 退出 0；`ok:true`、`dryRun:true`、`counts.install:83`；之后 home 不存在，仍只读 |
| 首次 install `--json` | 退出 0；`ok:true`、`changed:83`、`counts.install:83` |
| doctor `--json` | 退出 0；`ok:true`、`checked:83`、`issues` 数量 0 |
| 再次 install `--json` | 退出 0；`changed:0`、`counts.noop:83`；`state.json` 19764 字节，SHA-256 与逐字节内容前后相同 |
| uninstall `--json` | 退出 0；`ok:true`、剩余技能目录 0、state 文件已移除；临时 home 删除 |

自动测试还逐一比对首次安装的 83 个目录与源树哈希，并覆盖冲突默认拒绝且不写入、`--force` 备份替换、卸载恢复原备份、受管旧版更新不误备份、本地修改受保护。安装副本占用的新增体积主要来自 statechart 的上游运行时代码；安装器是纯 fs 复制，不执行技能脚本。

## 其他实跑

- `pstack-statechart/scripts/statechart.ts --help` 在系统 Node 24 退出码 2，stderr 为 `Unknown option '--help'` 并打印完整 Usage（支持 TLA+/Lean 两种入口）。于是测试只证明 launcher 可启动到打印 usage；**没有运行 TLC 或 Lean 证明**，没有验证 Java、mise、TLC、Lean 安装或成功执行。
- 新 Node 脚本均以 `node --check`、实际运行验证；生成脚本可重复运行且不留下不期望 diff，提交前再检查。
- 可选 bundle 是配置与 MIT 许可的 DSH 默认模板派生，无独立网络服务、凭据、后台任务或模型调用。

## 本版本没有验证的部分

- 没有 LLM 合规／质量评测或完整 pstack 行为核对；没有付费跨厂商 judge；没有真实子 Agent 被 spawn。
- 没有真实 GUI 会话选中新预设执行任务，没有安装或修改运行中桌面 profile，也没有实测插件管理器 GUI 对这个新 bundle 的安装流程。实际验证的是隔离 DSH 激活。
- 没有验证跨平台、其他 DSH 版本或非 asar 发行。
- 6 个部分技能与 benny 自动化的缺口没有偷偷算完成：完整 Poteto bundle、可视化、视频制作、Cursor 式 webhook／secret／唤醒、跨会话回忆挖掘、自动模型路由、无人值守 Slack／tracker 自动化均未迁移。它们的存在是明确边界，不是本次交付全行为等价的证据。

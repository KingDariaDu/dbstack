# v0.2.0 验收记录

日期：2026-12-26。以下是发布候选树上的实际运行结果；[v0.1.0 验收存档](verification-v0.1.0.zh-CN.md)保留原记录，不覆盖历史。发布后另行核对远端 main、标签和 Release。

## 环境与边界

- Windows；Node.js `v24.15.0` 跑仓库脚本和无依赖测试；DSH `0.4.0-alpha.1`。
- 运行时探测在 DSH 的 asar 感知 Node 宿主中直接实例化已安装的 `dsh-skill-filesystem` 提供器。它不是新的 GUI 会话，也不是对用户真实 `DSH_HOME` 的写入。
- 本版不调用外部付费模型或子代理。验证目标是来源、结构、真实发现／载入、日志助手和安装器，不是 LLM 行为评分。

## 静态校验与默认自动测试

```powershell
node scripts/verify.mjs
node --test tests/*.test.mjs
```

实际结果：

```text
dbstack verify OK: 0.2.0; 63 skills; upstream 0.15.51 locked at 3f7f415a493a (643 files); coverage 73 items, 41 verified adaptations, 1 partial; inventory 24 local assets with 3 exclusions.
✔ repository verification passes
✔ fresh dry-run is read-only, fresh install is complete, second install is idempotent
✔ conflicts refuse without writes; --force backs up; uninstall restores the original
✔ a managed skill updated by dbstack upgrades without backup, while local edits are protected
✔ v0.2 registers 42 pstack adaptations with provenance, licenses, and honest coverage
✔ portable decision-log helper stamps, sanitizes, and appends TSV rows safely
﹣ installed DSH provider discovers all 63 entries and exposes every pstack adaptation to the model  # opt-in target-runtime check
ℹ tests 7
ℹ pass 6
ℹ fail 0
ℹ skipped 1
EXIT=0
```

校验器核对包与清单版本 `0.2.0`、`skills/` 与 63 项清单完全一致、每个 SKILL frontmatter、第三方许可证、每个适配来源与覆盖状态、验证证据字段与时间、分类计数、只读上游 643 文件哈希与大小、24 个本地资产审计、私人路径／令牌模式。新测试确保每个适配名字、描述、正文、模型可见标志、链接与许可证都存在；未适配条目不能自称 verified。另一个测试检查日志助手从真实脚本路径写入时的表头、时间戳、逐字段去换行／制表符、公式前导防护、二次追加与对坏文件的拒绝。

### 为什么默认显示 1 skipped

普通系统 Node 不能直接 import 打包在 `app.asar` 内的 ESM 提供器；测试通过 `DBSTACK_DSH_PROVIDER` 选择目标环境。提供器在能读取 asar 的 DSH 宿主中可用时，可运行该 opt-in 用例。跳过不是通过，因此另做了下面的实际探测。

## 真实 DSH 文件系统提供器探测

在实际安装的 asar 感知 DSH 运行时导入 `@deepseek-ai/dsh-skill-filesystem/lib/index.js`。用最小 ctx 与以下选项实例化导出的 `FileSystemSkillProvider`：

```js
new FileSystemSkillProvider(ctx,
  { invalidate() {}, signal: new AbortController().signal },
  { includeDefaultRoots: false, customSkillDirs: [repo + '/skills'],
    watch: false, dshHome: nonexistent, agentsHome: nonexistent })
```

再以 `{ cwd: repo }` 调 `list`，对返回的每个候选调 `get`，最后 `dispose`。实际结果：

```json
{
  "discovered": 63,
  "loaded": 63,
  "pstackModelInvocable": 42,
  "curatedModelInvocable": 19,
  "curatedUserOnly": ["grill-with-docs", "setup-matt-pocock-skills"],
  "errors": []
}
```

逐项断言：每个候选名字都在清单内；全部可取得非空正文、description 和正确名字；全部 pstack 适配在候选与载入正文中的 invocation 都为 `modelInvocable: true`、`userInvocable: true`；每个适配正文超过最短合理长度 80 字符。两个本地精选保持仅用户调用，没有被强行算作模型适配。这个证据支持的结论只是：DSH 0.4.0-alpha.1 能发现、解析并载入它们。模型是否会触发或遵循每个技能，没有作行为评测。

## 隔离 DSH_HOME 的实际 CLI 验收

在仓库外的临时目录运行真实 `scripts/install.mjs` 与 `scripts/doctor.mjs`，显式传 `--home`、`--json`，未写入用户真实 `.dsh`。临时目录随后删除。

| 操作 | 实际结果 |
|---|---|
| install `--dry-run --json` | 退出 0，`ok:true`、`dryRun:true`、`counts.install: 63` |
| 首次 install `--json` | 退出 0，`ok:true`、`changed:63`、`counts.install:63` |
| doctor `--json` | 退出 0，`ok:true`、`checked:63`、`issues:[]` |
| 再次 install `--json` | 退出 0，`changed:0`、`counts.noop:63`；`state.json` 15208 字节，前后逐字节完全相同 |
| uninstall `--json` | 退出 0，`ok:true`，仅余空目录结构；临时 home 随后移除 |

自动测试对首次安装的 63 个目录逐一比较源树哈希，断言受管状态 63 项；另覆盖未受管冲突默认拒绝且不写任何目标、`--force` 备份后替换、卸载恢复原文件、受管旧版升级不需备份、本地修改在 doctor 标为 modified、默认卸载保留修改、`--force` 卸载才移除。

## 本版本没有验证的部分

- 没有打开新的真实 DSH 会话或界面确认这些技能被展示／触发；探测直接用了提供器和仓库技能根。安装到隔离目录或传入 custom root 都没有改用户的运行配置。
- 没有在 Linux、macOS、其他 DSH 版本或非 asar 发行形式实测。
- 没有模型合规评测、质量提升对照或全上游行为等价测试。`pstack-poteto-mode` 是部分适配，缺少的 19 个 playbook、助手与自动化不在此次验证范围。
- 没有运行外部付费模型、跨厂商 judge 或用户会话的全量阅读；`show-me-your-work` 的日志助手只验证程序和临时文件，没有声称生成过真实项目决策评价。

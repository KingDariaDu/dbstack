# 维护、溯源与再发布

## 锁定上游

- 上游：https://github.com/cursor/plugins/tree/main/pstack 。`backnotprop/pstack` 是独立镜像，不作为这里的真源。
- 锁：`upstream/UPSTREAM.json`。哈希是对 `upstream/pstack/` 下全部常规文件的相对 POSIX 路径排序后，逐项更新 `路径 + NUL + 字节 + NUL` 取得；不跟随符号链接。文件数与字节数一并核对。
- `upstream/pstack/` 保持原样。不要在里面直接修 DSH 内容或升级依赖；在适配层修改，再把映射与验证结果记进 `coverage.json`。
- 仓库用 `.gitattributes` 禁止文本行尾转换，以免不同平台取出的上游快照字节不同。

## 更新检查单

1. 先确认新的上游 commit 和 pstack 版本，保留旧锁与旧账本以便比较。
2. 在新 commit 下审阅增删和许可证变化，重新生成快照锁与覆盖账本。新增项不得静默丢失，移除项要更新理由。
3. 将“上游已变化”“已有 DSH 适配”“适配已在该 DSH 版本验证”分开记录；验证数组只能由可复现实测支撑。
4. 重新运行 `node scripts/verify.mjs` 和 `node --test tests/*.test.mjs`，并在隔离 `--home` 做安装、幂等、修改保护、回滚与卸载。
5. 只有需要让用户获得的版本才单独提交、标签、发布并推送；不为凑版本号发布空壳。

## v0.2 适配维护

- `coverage.json` 的 `plannedRelease: "v0.2"` 是当前适配边界；`stack.json` 中每个 `third-party:pstack` 条目有 `upstreamName`、`upstreamPath`、`coverageId` 与 `adaptation`。不要直接把 `upstream/pstack/skills` 复制到 `skills/`，那样会带入隐藏模型调用的 frontmatter、Cursor 工具和不存在的引用。
- 30 个自动派生条目可用 `node scripts/build-pstack-v02.mjs` 重建；脚本读不可变上游和覆盖账本，只覆盖它的目标，不改 21 个本地成品或 12 个手工适配。动手改派生规则后要重新跑校验、运行时探测和安装验收，并复核 `stack.json` 与 `coverage.json` 的证据没有被误留为旧版本。
- 手工适配集合：`architect`、`benchmark-checklist`、`blast-radius`、`correct`、`figure-it-out`、`how`、`no-comments`、`no-prose`、`poteto-help`、`poteto-mode`、`reflect`、`show-me-your-work`。它们不是 gemini/OpenAI 等外部模型评测产物；修改时必须沿用 DSH 会话真实存在的工具，缺失时说明回退或未执行，不引入付费调用。
- `pstack-show-me-your-work/scripts/log.mjs` 是正式随包程序，修改后运行 `tests/pstack-v02.test.mjs` 的日志行为测试。不要拿旧 Bash 脚本冒充 Windows DSH 可用。
- `tests/pstack-v02.test.mjs` 的第三个用例由 `DBSTACK_DSH_PROVIDER` 启用，普通 Node 缺这个环境变量时明确 skipped，不算通过。可达安装模块的环境里设置该模块入口 URL 或路径运行；本机 asar 场景用 DSH 的 asar 感知运行时实例化提供器，结果写进验收记录。`verified` 只表示发现／载入等对应证据；改变措辞使实际证据不再支持它时，应降级而不是保留绿灯。
- `pstack-poteto-mode` 的 `partial-adaptation` 和 `residual` 是诚实的版本边界，不应为了凑 `adaptedAndVerified` 数目改成 verified；移植后续 playbook 或自动化需单独验证并记录。

## DSH 兼容

v0.2 在 Windows、DSH `0.4.0-alpha.1` 下实测了真实文件系统提供器对 63 个候选的发现和载入，以及临时 DSH_HOME 的安装契约；v0.1 当时只有文件级证据。直接调用提供器仍不等于实际新 GUI 会话已加载或模型遵循技能，也不等于其他平台／DSH 版本兼容。DSH 升级后先审阅变更，再在隔离环境复验；不要修改 DSH 安装目录来固化个人规则。

## 发布 dbstack 本身

- 每个版本独立 commit、annotated tag、GitHub Release、push，发布后核对远端标签与提交一致。
- 根 LICENSE 只覆盖 dbstack 自写部分；第三方许可不可被它覆盖。校验程序检查随附第三方许可、来源、覆盖账本与私人数据标记。
- `dsh-persistent-mode` 是单独仓库：版本、标签、Release、安装与验证在它自己的历史里，不把该插件拷贝进 dbstack 冒充独立发布。
- 不发布 `node_modules`、临时克隆、测试 home、凭据、缓存或本机日志。

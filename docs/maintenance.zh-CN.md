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

## DSH 兼容

v0.1 只在 Windows、DSH `0.4.0-alpha.1` 的记录环境下实测技能安装路径与文件契约。安装在临时 DSH_HOME 验证不等于在真实用户 DSH 进程加载了技能，也不等于其他平台或 DSH 版本已兼容。DSH 升级后先审阅变更，再在隔离环境复验；不要修改 DSH 安装目录来固化个人规则。

## 发布 dbstack 本身

- 每个版本独立 commit、annotated tag、GitHub Release、push，发布后核对远端标签与提交一致。
- 根 LICENSE 只覆盖 dbstack 自写部分；第三方许可不可被它覆盖。校验程序检查随附第三方许可、来源、覆盖账本与私人数据标记。
- `dsh-persistent-mode` 是单独仓库：版本、标签、Release、安装与验证在它自己的历史里，不把该插件拷贝进 dbstack 冒充独立发布。
- 不发布 `node_modules`、临时克隆、测试 home、凭据、缓存或本机日志。

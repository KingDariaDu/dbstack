# dbstack v1.0.0：在锁定上游上的最终对账

v1.0.0 的完成标准是**账本闭合、证据与不可用边界都写清楚、维护入口可实际运行**，不是宣称 pstack 的全部能力已在 DSH 逐行为等价。锁定的仍是 cursor/plugins 的 pstack `0.15.51`：commit `3f7f415a493a0d5d42c8a178469f0146e8e7f6a1`，MIT，Copyright (c) 2026 Lauren Tan。原样快照在 `upstream/pstack/`，643 个文件；它的摘要和上游、许可、版本仍由 `node scripts/verify.mjs` 校验。

## 最终账面

`coverage.json` 的 73 项现在只有四种终态，不再保留“待审”或“排期”状态。

| 最终状态 | 数量 | 实际含义 |
|---|---:|---|
| `verified` | 56 | 54 个技能入口被真实 DSH 文件系统提供器发现、载入，模型和用户均可调用；2 个原生角色预设经隔离 profile 激活，模块组合符合预期。未调用模型，不证明模型遵守建议或产出一致。 |
| `partial-adaptation` | 7 | 6 个技能入口有可载入的 DSH 版本；benny 自动化包有 2 个可载入的按需工作流。每项的 `residual` 明确写出没做到的部分。载入通过不等于缺口已补齐。 |
| `reference-only` | 5 | 上游参考材料原样保留，只作说明、来源或宿主实现参考，不是可执行适配，也没有能力实测。 |
| `excluded-upstream-external` | 5 | 上游 README 自己说明不随 pstack 提供的外部引用，未复制入包，也未冒充 DSH 原生实现。每项在 `finalDecision` 记录理由。 |

**合计 73 = 56 + 7 + 5 + 5，未对账 0 项。** 安装清单仍为 83 个技能：21 个本地精选、60 个 `pstack-*` 适配技能、2 个 benny 工作流。60 个上游技能名单全部在清单中；另外 13 项是参考或外部引用，本来就不该被计作 83 个安装项。

## 必须保留的七个部分适配

| 条目 | 已有 DSH 入口 | 明确没有交付／验证的部分 |
|---|---|---|
| `pstack-poteto-mode` | 精简工作方式和原则引用 | 上游完整包、独立 worker、全部 playbook 和宿主特定路由未完整移植。 |
| `pstack-ketchup` | 只读纯文本追进度 | 上游视觉、图形呈现路线未移植或验证；宿主不能真实渲染时只给文本。 |
| `pstack-ketchup-video` | 文字型降级入口 | 不随包、也没有验证过的字幕幻灯片视频渲染器；不声称已生成视频。 |
| `pstack-make-bot-ui` | 框架中立的谨慎设计指导 | 没有 Cursor Grok Bot、secret-request、Tailscale/webhook 专用通道的等价接线，不声称 DSH 有后台唤醒或自动操作。 |
| `pstack-recall` | 当前对话、授权材料和授权工具内的证据梳理 | 无跨会话／跨聊天记录挖掘器；不读无关会话，不把猜测写成外部事实。 |
| `pstack-setup-pstack` | 按次给路由建议并说明实际可用工具 | 无自动常驻模型路由，不编造 DSH 配置项，不默认调用付费或其他厂商模型。 |
| `automation:benny` | `pstack-benny-triage` 与 `pstack-benny-reproduce` 两个明确调用、受权限约束的工作流 | 未接自动 Slack 触发、状态回写、tracker 适配、唤醒路由或原 setup 流程；没有后台自动写入。 |

这些是产品边界，不是隐藏 TODO，也不是已通过验收的能力。完整原文以 `coverage.json` 各条的 `residual` 为准。

## 上游明确引用 pstack 之外的五个项目

| 账本 ID | 上游怎么说 | v1.0 决定 |
|---|---|---|
| `external:deslop` | `/deslop` 和 `deslop` 技能属于 cursor-team-kit，不属于 pstack。 | 不收录。dbstack 另有本地精选 `de-slop`；它保持独立来源，不冒充同一上游技能的等价移植。 |
| `external:control-cli` | 面向 CLI/TUI 的控制工具属于 cursor-team-kit。 | 不收录，也不宣称 DSH 已有经核验的等价能力。 |
| `external:control-ui` | 面向浏览器、Electron、Web 的控制工具属于 cursor-team-kit。 | 不收录；存在 DSH GUI 不等于已复现该外部工具。 |
| `external:create-skill` | Cursor 内置 `/create-skill`，不在 pstack 源码。 | 不收录；本地精选的 `skill-creator` 有独立来源，不计作此项适配或已证明等价。 |
| `external:autopilot` | Cursor 内置 `/autopilot` PR 监听，不在 pstack 源码。 | 不收录；没有提供或验证 DSH 原生后台 PR 自动巡视器，伴侣持续模式插件也不是该项的适配。 |

这些排除不表示缺少一份许可证文件；它们在这份 pstack 事实源中没有可改编的随附实现。若以后要补，必须另找有明确来源与许可的上游、单独适配和验收、计入新版本，而不是在 v1.0 里偷偷改状态。

## 仅作参考的五组材料

`reference:plugin-manifest`、`reference:guide`、`reference:harness-doc`、`reference:upstream-assets`、`reference:cursor-plugin-pointer` 继续原样保存在 `upstream/pstack/`。它们有参考价值，但不是可安装技能，不赋予 `verified`，也没有用占位技能冒充适配。尤其 `docs/harness/claude-code.md` 的宿主说明不能被当作 DSH 接线说明。

## 可运行的维护入口

`scripts/check-upstream.mjs` 只读比较锁定 commit 与上游 `refs/heads/main`，只依赖 Git 和 Node，不更新快照、清单或技能，不存在自动升级。

```powershell
node scripts/check-upstream.mjs
node scripts/check-upstream.mjs --json
node scripts/check-upstream.mjs --remote-head 3f7f415a493a0d5d42c8a178469f0146e8e7f6a1
node scripts/verify.mjs
```

退出码：当前 HEAD 等于锁定时 `0`；观察到上游移动时 `3`，此时 `requiresReaudit:true`、`automaticChanges:false`；查询或网络失败 `2`；参数错误 `1`。没有网络的诊断可用 `--remote-head` 注入完整 40 位 commit；它只是比较输入，不证明观察者真的从远端取得该值。`--help` 列出全部选项。

2026-12-26 本次发布前实际运行 `git ls-remote https://github.com/cursor/plugins.git refs/heads/main`，观察到 `3f7f415a493a0d5d42c8a178469f0146e8e7f6a1`，与锁定相同；随后默认 CLI 返回 `current`、退出 `0`。这只描述该次观察。上游以后改变时，既有锁和已发布技能保持不变；复审、改编、真实 DSH 回归与单独发布之后才可移动锁定。具体流程见 [维护说明](maintenance.zh-CN.md)。

`tests/maintenance.test.mjs` 回归：当前／漂移分类、JSON 与人类输出退出码一致、非法参数拒绝、查询失败不伪装成漂移、漂移检查前后锁文件与快照摘要不变、账本每项都有允许的终态、每项证据或最终排除理由与计数一致。

## 与上一版的关系

v1.0.0 没有宣称新增适配技能，也没有把 partial 静默升级。83 个技能、可复用的非技能来源和可选 `dsh-dbstack` bundle（自身仍为 `0.3.0`）沿用 v0.3.0；v1.0 更新的是最终账本、独立校验、维护检查、回归与公开发布证据。v0.3.0 的原始验收记录保存在 [verification-v0.3.0.zh-CN.md](verification-v0.3.0.zh-CN.md)。
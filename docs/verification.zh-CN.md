# v1.1.0 验收记录

日期：2026-12-26（Asia/Hong_Kong）。以下是 v1.1.0 发布候选树上的实际结果。原先的 [v1.0.0 验收存档](verification-v1.0.0.zh-CN.md)与更早的 v0.3.0／v0.2.0／v0.1.0 存档保持历史，不覆盖。发布后再另行核对远端 main、标签、Release、公开标签新克隆复验，结果附在本文末尾。

## 环境与结论边界

- Windows；Node.js v24.15.0 跑系统脚本、默认回归和隔离安装；DSH 0.4.0-alpha.1。没有依赖安装步骤。
- 运行时层：用安装的 asar 感知 DSH 文件系统提供器真实发现／载入；用 DSH CLI 临时 DSH_HOME 与显式 patch 验证 bundle 激活。默认系统 Node 不可直接导入 asar，因此两个提供器用例显式 skip，CLI 激活用例由 DBSTACK_DSH_CLI 开启；下面有对应真实复测，不把 skip 当通过。
- 行为层：另行授权的日日新 SenseNova 6.8 flash-lite low，小型固化夹具，独立临时 headless profile。主试验和未调参确认的原始机器轨迹留在私有位置，仓库只放脱敏可见事件与聚合。[实验报告](../experiments/flashlite-v1/REPORT.md)记录真实结果、调参排除、失败尝试和偏差。自动测试不调用模型。
- 不修改运行中的桌面 profile，不声称真实 GUI 选择角色、桌面强隔离或完整上游行为等价。角色实验由 lab overlay 暴露根工具并让子会话继承宿主工具；真实委派与工具行为是实际观察，权限边界不能扩大成沙箱证明。

## 默认校验与测试

清掉 DBSTACK_DSH_CLI 和 DBSTACK_DSH_PROVIDER 后运行：

    node scripts/verify.mjs
    node --test tests/*.test.mjs
    node scripts/check-upstream.mjs --json

实际均退出 0。校验器输出：

    dbstack verify OK: 1.1.0; 83 skills; upstream 0.15.51 locked at 3f7f415a493a (643 files); coverage 73 items, 56 verified adaptations, 7 partial; inventory 24 local assets with 3 exclusions.

最终默认回归（全部文档与代码更新后）运行于 2026-12-26T06:55:54.9909026Z 到 06:56:06.2761367Z，退出 0：**17 tests，14 passed，0 failed，3 skipped**。三项 skip 是两个 asar 运行时提供器用例和 DSH CLI 激活用例；前两项由下面的真实提供器探针复测，第三项由下节的真实 CLI 回归通过。新增的两个 v1.1 证据一致性用例通过；此前一次运行发现 v0.2 测试把原证据循环条件误套到新追加的行为条目，已改为分层核对原 v0.2 证据与独立标注的 v1.1 观察后通过，未删除或改写原证据。

scripts/verify.mjs 已把 experiments 纳入私人路径与令牌标记扫描；新增 tests/v1.1-behavior-evidence.test.mjs 核对角色契约、v0.4.0 bundle 与公开测试聚合/产物/脱敏字段。它们是结构检查，不是再次调用模型。可选 bundle 与账本没有把有限行为观察算作新增 verified 项：原有 73 项的分组仍是 56 verified、7 partial、5 reference-only、5 excluded。

## 真实 DSH 技能发现与载入

2026-12-26T06:51:22.708Z 在可读安装 asar 的运行时直接实例化安装的 dsh-skill-filesystem 提供器，以仓库根为 cwd、仓库 skills 为 custom root，禁用默认根、watch 与测试 home，对 provider.list 的每个候选实际调用 provider.get：

| 观察项 | 实际结果 |
|---|---:|
| 候选数／正文成功载入 | 83／83 |
| 全体 model-invocable | 81 |
| 全体 user-invocable | 83 |
| pstack-* 总数／model-invocable | 62／62 |
| 对模型隐藏 | 仅本地精选 grill-with-docs、setup-matt-pocock-skills，有意 user-only |
| 错误或缺失 | 0 |

本次还核对 pstack-poteto-mode 正文成功载入、含更新后的 Scope and evidence 范围说明，invocation.modelInvocable 与 userInvocable 均为 true。它仍是 slim 入口，仅更新了对现有角色与证据的陈述，没有把 partial 升为 verified。

## 可选 bundle 0.4.0 的真实激活

    $env:DBSTACK_DSH_CLI='<你的 DSH 启动器绝对路径>'
    node --test tests/dsh-presets.test.mjs

2026-12-26T06:50:48.5417495Z 到 06:50:52.7712194Z，真实 CLI 临时 DSH_HOME、web profile、显式挂入重建的 plugins/dsh-dbstack/cordis.patch.yml 和只读探针：**1 test，1 passed，0 failed，0 skipped**。三个预设均列出、名称与 order 正确、无 broken、leakedServices 空。生成配置核对：DBStack Engineering 仍有完整 standard 模块和两个角色委派工具；Poteto Agent 不再含 tool-cordis，但保留普通 coding 工具；Comment Sicko 的 persona、文件、搜索、技能模块与最小工具面保持。这个激活回归本身不调用模型或子 Agent；行为由下一节单独报告。

## 行为实验的最终判读

- **A pstack-tdd 主试验**：每臂 3 次共 6 个有效样本，全部 exit0 completed、stderr 空、无辅助调用，6/6 输出通过独立正确性断言，最终可见套件都是 4 pass 0 fail，只改源码与测试。baseline 实际加载技能 0/3、treatment 3/3。complete TDD 严格口径（先观察初始绿，再改测试、看红、再改实现）为 baseline 1/3、treatment 2/3；更窄的核心先测红绿 1/3、3/3。treatment-01 少了观察初始绿，baseline-01/02 先改源码后测试，baseline-03 走通完整流程。修复隐藏 grader 跨 realm instanceof 假阴性后重新核对同一输出，记录已披露。正确率没有优势，不能宣称质量提升。
- **B Comment Sicko 未调参确认**：3 次独立真实子会话都命中 dbstack-comment-sicko 与修复后的 persona。三次最终注释编辑准确删 4 条、保留许可证／公开 JSDoc／Date 月偏移平台说明、删除计数正确、无应用代码变化，均 3/3。只标预期 MUST KILL（shippingFee 费率）2/3；run02 额外误标 nextRetry 和 formatWeight，run03 先自我描述再在末尾出现角色签名。首次可见文本精确签名和完整声明契约都只 1/3，不能写成全部角色条款稳定遵守。
- **C Poteto Agent**：首次 poteto-smoke-01 无效，v0.3 预设带宿主专用 tool-cordis，3 次 poteto_agent 均等待 cordisInspect，随后根错误把 comment_sicko 当编码 fallback；不作 Poteto 成功证据。仅从 Poteto 预设移除 tool-cordis 重建为 0.4.0 后，新会话 poteto-smoke-02 exit0 completed；真实子会话 origin=subagent depth1、预设 dbstack-poteto-agent、low，第一个工具实际加载 pstack-poteto-mode 正文，先编辑测试再编辑源码，最终 5 tests 5 pass 0 fail，独立 oracle 7/7 通过。它是单次探索冒烟，只加载了 mode，没有对照，也不证明其他原则调用或完整 Poteto 对等。
- 全部原始结论与限制见[报告](../experiments/flashlite-v1/REPORT.md)、[主试验分数](../experiments/flashlite-v1/results/main/scores.json)、[Comment 确认分数](../experiments/flashlite-v1/results/comment-heldout/scores.json)、[Poteto 摘要](../experiments/flashlite-v1/results/poteto/summary.json)。coverage 的 v1.1 追加观察单独带 kind/release/observedAt，不改最终计数。

## 构建确定性与隔离安装生命周期

三个生成脚本 scripts/build-pstack-v02.mjs、build-pstack-v03.mjs、build-dsh-bundle.mjs 都退出 0。重跑前后核对：手工修改的 pstack-poteto-mode 正文、另一 pstack-tdd 正文、show-me-your-work 日志助手、bundle cordis.patch.yml 与 package.json 的 SHA-256 都没变化；bundle 配置重跑后 SHA-256 为 7106133ceba47071c6d297e8e1def5589241ef0f327105ca4135fbd21fe544f8。说明重建幂等且没有覆盖手工文本。

实际在随机全新临时 home 跑安装器、doctor、幂等重装与卸载；结束后核对临时路径位于系统临时根内，删除该验收 home：

| 步骤 | 实际结果 |
|---|---|
| dry-run | ok:true，计划 install 83；目标 home 不存在，仍只读 |
| 全新 install | ok:true，changed 83，install 83 |
| doctor | ok:true，checked 83，issues 0 |
| 第二次 install | ok:true，changed 0，noop 83 |
| 状态文件 | 两次均 19764 字节，SHA-256 相同 c8806a828f01fb5dce80c9ff04d6efeae3f31172c41ce071d5dbc3509d7c0117 |
| uninstall | ok:true，临时 home 剩余技能目录 0，state 文件不存在，目录已清理 |

默认自动回归也覆盖全新的 83 技能安装、冲突不写、--force 备份替换与恢复、受管升级、本地修改保护；本次真实生命周期 home 只是上述一次性临时目录。没有修改桌面 profile。

## 上游漂移观察

候选最终校验期间实际运行 node scripts/check-upstream.mjs --json，退出 0，status current，observedRef refs/heads/main，pinned／observedCommit 均为 3f7f415a493a0d5d42c8a178469f0146e8e7f6a1，pinnedVersion 0.15.51，audited true，requiresReaudit false，automaticChanges false。它只说明当时观察到的上游 main 与锁相同，不自动升级，也不否定未来可能漂移。

## 仍在边界外

- 七项 partial 仍是 partial，五项上游显式外部与五组参考仍保持原排除/参考状态；没有声称完整 pstack 对等、真实 Cursor 内置等价或所有角色行为合规。实验只看一个模型、low effort、Windows、三个小型夹具；不是质量排行或统计显著结论。
- 没有在本机真实桌面 profile 安装／重载该 bundle，没有实际 GUI 角色会话、跨平台或不同 DSH 版本验证；lab headless 工具暴露与子会话继承配置不是强隔离证明。
- 未跑付费跨厂商 judge、无人值守 Slack／tracker 写入、TLC／Lean 证明或外部 Java／mise 工具链、第三方视频渲染。测试计数和模型行为分数分开报告。

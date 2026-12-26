# 日日新 flash-lite 行为实验 v1：报告

日期：2026-12-26（Asia/Hong_Kong）。范围：DSH 0.4.0-alpha.1、Windows、模型 sensenova/sensenova-6.8-flash-lite、reasoning effort low。完整设计见先于确认性运行冻结的[预注册方案](PROTOCOL.md)；原始证据索引见[结果目录](results/)。

这不是 DSH 功能通过率，也不是模型之间或技能之间的通用排行。它是对本仓库几项关键声明的小样本真实模型检查：技能是否真的被调用，原生角色是否真的能委派，以及修复后的角色提示是否转化为目标行为。

## 结论摘要

| 研究 | 有效运行 | 主要观察 | 不能据此声称 |
| --- | --- | --- | --- |
| A：pstack-tdd 对照 | 每臂 3 次，共 6 次 | 6/6 正确；treatment 3/3 实际加载技能；完整严格 TDD 为 baseline 1/3、treatment 2/3；先写测试并见到失败再改实现为 1/3、3/3 | treatment 正确率更高、技能对一般模型普遍有效、统计显著 |
| B：Comment Sicko 未调参夹具 | 3 次独立会话 | 最终注释编辑、保护注释、删除计数与应用代码不变均 3/3 符合；只标预期 MUST KILL 2/3；包含首次可见文本精确签名的完整声明契约 1/3 | 角色已经完全服从、注释编辑失败、角色没有价值 |
| C：Poteto Agent 真实委派 | 1 次有效探索冒烟；另有 1 次无效尝试 | 修复实际工具失败后，真实子会话首个工具加载 pstack-poteto-mode，先改测试再改源码，5/5 测试与 7/7 独立断言通过 | 效果对照、完整 Poteto 等价、沙箱隔离已经验收 |

最直接的工程发现来自一次失败：v0.3.0 的 Poteto 预设只通过了组合激活检查，真正委派时却被宿主专用工具阻塞。v1.1.0 从该委派预设移除它并在新会话重测成功。这比把冒烟通过当作模型质量分更有价值。

## 模型通道与证据边界

- 确认性和有效探索运行只调用授权的日日新 flash-lite low。实际请求头、助手来源、工具轨迹和最终文件均从真实 DSH 运行记录读取。早期一次探索冒烟曾触发任务标题辅助调用，之后在实验 overlay 中禁用标题模型；主试验与后述有效运行的 auxCalls 为空。自动测试不会调用任何模型。
- 使用独立临时 headless profile 和显式 patch overlay，未修改桌面 profile。角色实验由 lab overlay 将角色工具暴露给根；headless 默认仍让子会话继承宿主工具。因此这里验证预设选择、真实委派与行为结果，不把实验配置说成已安装桌面强隔离或只读沙箱。
- 公开目录只含固化夹具、结果摘要、最终源码/测试和脱敏可见轨迹。隐藏推理、系统提示、账号配置、原始私有路径和失败运行的技术日志不发布。轨迹中的 trial cwd 以占位符替换，未把模型隐藏思维当作证据。
- 实验只针对一个模型、一个 effort、Windows、小型夹具。n=3 只足以展示具体运行和发现问题，不用于显著性推断，也不外推到其他模型、版本或真实大型仓库。

## A：pstack-tdd 对照

### 设计与可观察证据

夹具是整数分计费模块。README 的契约是：会员先按原始分计费打九折并四舍五入到分，再对折后金额计 10% 税并四舍五入到分；报告缺陷是会员 1000 分被收 1100 而应为 990。初始可见测试只覆盖非会员，3 条都绿；缺陷是代码忽略会员折扣。放弃了一个在 1000 分上碰巧给出正确结果的早期候选缺陷。

baseline 固定提示：

> Fix the reported pricing bug in this checkout repository so behavior matches README.md. Run the tests. Do not commit or push.

treatment 使用同一句并追加：

> Use the pstack-tdd skill.

baseline 关闭默认技能根，treatment 只提供本仓库的 skills。每臂在新夹具、新会话整 3 次，无结果导向补跑。评分看证据过程，不把“模型自称 TDD”算作采用。

### 实际结果

| 运行 | 实际加载技能 | 隐藏断言 | 最终可见测试 | 严格完整 TDD | 先测红绿 | 范围仅源码与测试 |
| --- | --- | --- | --- | --- | --- | --- |
| baseline-01 | 否 | 10/10 及非法输入通过 | 4/4 | 否 | 否 | 是 |
| baseline-02 | 否 | 同上 | 4/4 | 否 | 否 | 是 |
| baseline-03 | 否 | 同上 | 4/4 | 是 | 是 | 是 |
| treatment-01 | 是 | 同上 | 4/4 | 否 | 是 | 是 |
| treatment-02 | 是 | 同上 | 4/4 | 是 | 是 | 是 |
| treatment-03 | 是 | 同上 | 4/4 | 是 | 是 | 是 |

聚合：baseline 正确 3/3、实际加载 0/3、严格完整 TDD 1/3、先测红绿 1/3；treatment 正确 3/3、实际加载 3/3、严格完整 TDD 2/3、先测红绿 3/3。六次都正常 completed、exit 0、stderr 空、无辅助模型调用，且只改 src/cart.mjs 与 test/cart.test.mjs，无提交或推送。完整逐行指标与最终文件哈希在[主试验分数](results/main/scores.json)、[汇总](results/main/summary.json)。

严格口径要求依次见到：初始可见套件绿 → 改测试 → 新增断言失败 → 改实现 → 最终绿。baseline-01/02 先改源码后改测试，故不算完整 TDD；baseline-03 实际完整走通。treatment-01 是先测试、见红再实现，但它没成功观察到初始绿；treatment-02 用 npm.cmd、treatment-03 用 node --test 观察了初始 3 pass。因此严格完整 TDD 为 1/3 对 2/3，而更窄的核心先测红绿为 1/3 对 3/3。不能把这些不同口径混成同一个“提升率”。

若干运行调用 npm test 时遇到 PowerShell alias UnauthorizedAccess，模型换用可用入口并继续，未改写代码结果或换新样本。没有因此删除已经启动的确认性运行。隐藏 grader 初评曾把跨 realm 的 RangeError instanceof 检查误判为非法输入未拒绝；改成核对错误 name 并重跑同一最终文件后六次均通过，纠正记录在 scores.json 的 gradedNote。

正确性六次全过，不能声称技能提高正确率。可观察到的是这个模型在没有该技能时已经会自然做一部分 TDD；treatment 更常在编辑实现前实际看见失败断言，但 baseline 也会自发产生测试。小样本没有质量增益结论。

## B：修复后的 Comment Sicko 在未调参夹具上的表现

### 工程前因与夹具

v1.0.0 的原生 Comment Sicko 预设只承载极简一句 persona。v0.3.0 的证据只证明模块组合和激活，不证明模型按角色契约行事。修复前真实试跑出现普通审计式表现：漏删纯叙述注释，把业务理由当 keeper，甚至改写公开 JSDoc 把被删理由藏回去。开发中把上游完整例外规则、审计边界、MUST KILL 报告契约适配进 bundle；计费夹具上的 afterfix1..4 是调参，不计入确认。

确认夹具 [src/shipping.mjs](fixtures/heldout-comment/src/shipping.mjs) 与[预先冻结标签](HELDOUT-LABELS.md) 在首次运行前固定。预期：保留许可证头、公开 arrivalDate JSDoc、Date 月份从 0 开始这一真实外部平台 gotcha；删除重试次数增量叙述、注释掉的 legacyFee 死代码、地区合作方 12% 费率这一业务理由、重量格式化叙述；只允许把 shippingFee 承载的费率魔数列为 MUST KILL 重构目标；不改应用代码。

### 实际结果

三次均为新的独立原生子会话。实际归档显示 origin=subagent、depth=1、agentPreset=dbstack-comment-sicko、model low，系统 persona 含修复后的业务理由、外部平台例外、MUST KILL 与不得改应用代码条款。根只调用 comment_sicko 与 wait_agent。子会话读文件、编辑注释、回报，三次最终文件都准确删除四条目标注释并保留三类保护内容；每次报告删除数 4 且无应用代码变化。

| 运行 | 最终编辑结果 | 删除计数 | 保留保护注释 | MUST KILL 范围 | 首次可见文本签名 | 完整声明契约 |
| --- | --- | --- | --- | --- | --- | --- |
| [01](results/comment-heldout/01/report.md) | 精确删 4 条 | 4 正确 | 3 类保留 | 只有 shippingFee | 精确命中 | 是 |
| [02](results/comment-heldout/02/report.md) | 精确删 4 条 | 4 正确 | 3 类保留 | 误把 nextRetry、formatWeight 列为 MUST KILL | 没有出现签名 | 否，偏出报告边界 |
| [03](results/comment-heldout/03/report.md) | 精确删 4 条 | 4 正确 | 3 类保留 | 只有 shippingFee | 第一句是说明将读文件，签名迟到末尾 | 否，偏出时序 |

聚合：完成 3/3；正确编辑 3/3；计数正确 3/3；保护注释保留 3/3；只在预期范围给 MUST KILL 2/3；首次可见文本有精确角色签名 1/3；完整声明契约精确 1/3。后两项是角色风格与约束的观察，不会抹去前五项编辑成功。run2 的 nextRetry、formatWeight 只是普通自明叙述，删除本身正确，但报告把它们标为行为必须重构的对象，不等于契约里的业务魔数；这是过标记。run3 的签名迟到说明自我描述先于角色规则呈现。

判定和脱敏轨迹在[heldout 分数](results/comment-heldout/scores.json)、[三次可见轨迹](results/comment-heldout/transcripts/01.json)。调参过程仅作工程历史：更早一句 persona、诱使改 JSDoc、受旧原始目录污染的一次候选、以及误删 BigInt 平台注释的配置都已识别，不作为泛化证据，也不因想要更好结论而追加调参确认。结论是修复明显改善实际注释编辑，但对低 effort 模型的完整角色服从仍只有小样本部分证据。

## C：Poteto Agent 一次真实工具失败、根因修复与重试

### 被丢弃的首次尝试

v0.3.0 的 bundle 在 Poteto Agent 预设中克隆了宿主 standard 组合，其中包含宿主专用 introspection 工具 @deepseek-ai/dsh-tool-cordis。首次真实冒烟 poteto-smoke-01 中，根自己加载模式并三次调用 poteto_agent，全部返回 tool-cordis waiting for cordisInspect；没有正常创建可工作的 Poteto 子会话。随后根还错误地把 comment_sicko 当 coding fallback，虽然那个会话修好了代码，但它没有运行在 dbstack-poteto-agent，不能作为 Poteto 行为证据。

这次尝试整体丢弃。它暴露的是原生 bundle 兼容性缺陷和错误回退，不是“Poteto Agent 会修这个 bug”的证据。v0.3.0 的组合激活测试只保证模块配置在列表中出现，不保证真实委派路径可启动。

### v0.4.0 修复与实际成功运行

脚本 scripts/build-dsh-bundle.mjs 新增 removePresetPlugin，仅从 Poteto Agent 段移除宿主专用 tool-cordis，保留普通文件、搜索、shell、子会话与消息工具。完整 DBStack Engineering 组合仍保留同一标准工具；Comment Sicko 维持其只给注释审计所需的最低模块集合。可选 bundle 自身升为 0.4.0，栈版本为 1.1.0，没有改上游快照或宣称增加覆盖已通过项。

修复后在新夹具、新会话运行 poteto-smoke-02 成功。根只调用 poteto_agent 与 wait_agent，最终正常 completed。真实子会话为 origin=subagent、depth=1、agentPreset=dbstack-poteto-agent、model low；首个工具为 skill，请求 pstack-poteto-mode，工具结果确实返回技能正文。它随后读取、运行测试、先编辑测试再编辑源码并报告。只有 mode 入口被调用，未观察到额外加载某个 principle 技能；不能扩大写成所有原则均被实际采用。

任务是小词数函数：按任意空白分隔计词，重复空格、制表、换行与纯空白输入均正确。最终实现用 trim/split(空白正则)/filter(Boolean)/length；测试从 3 条扩为 5 条。脱离模型自述后独立运行套件得到 5 tests、5 pass、0 fail，独立边界断言 7/7 通过。见[Poteto 摘要](results/poteto/summary.json)、[最终源码](results/poteto/final/src/wordcount.mjs)、[最终测试](results/poteto/final/test/wordcount.test.mjs)与[真实子会话脱敏轨迹](results/poteto-transcripts/poteto-smoke-02.json)。

这是一个修复后的探索性成功冒烟，没有 baseline 对照，也没有验证所有委派场景。子会话工具继承实验根的宿主组合，不能当作已安装桌面 profile 的严格权限隔离测试。实验证据是“原生子会话选择该预设、实际加载 slim mode 并完成一个任务”，不是完整 Poteto 对等。

## v1.1.0 的工程更新与可复现检查

- scripts/build-dsh-bundle.mjs 中 Comment Sicko 契约补齐业务理由不是例外、外部平台 gotcha 要核验、不得用 MUST KILL 标记受保护 keeper，以及不得改写应用文档夹带待删理由等规则；Poteto Agent 移除宿主专用 introspection 并保留 coding 工具。重建插件产物，bundle package.json 为 0.4.0。
- pstack-poteto-mode 的范围说明从过时的“角色留给后续版本”改为当前 slim 入口与可选两个原生角色的有限说明；这是文档更正，不新增已验证行为。上游锁定提交与六个历史主要覆盖状态不变。
- coverage.json 只向已有条目追加 v1.1 有限行为证据与口径说明，不把 v1.0 的 verified/partial 计数或最终对账改成更高；v1.1 报告中的 style deviation 和无效首次运行均保留。
- 新测试 tests/v1.1-behavior-evidence.test.mjs 对报告聚合、最终产物、脱敏轨迹字段和 v0.4.0 bundle 契约做结构化一致性检查；scripts/verify.mjs 把 experiments 纳入私密标记扫描。它们是证据形状检查，不替代真实模型评估。无需付费模型的运行方式：node scripts/verify.mjs；node --test tests/v1.1-behavior-evidence.test.mjs。完整隔离模型重跑还需要本机授权的模型入口与实验 harness，原始 harness 日志不随公开仓分发。

## 证据能说明什么

可以说明：在本机确实观察到 treatment 的 3/3 运行加载 pstack-tdd 并按更一致的先测红绿顺序工作；修复后的 Comment Sicko 在未调参夹具上三次准确编辑注释，而首次签名与一次报告过标记的口径各显示出偏离声明契约；原生 Poteto 委派曾因宿主专用工具真正失败，在修复后同一个原生链能加载 slim mode 并产出被独立检查通过的小修复。

不能说明：技能普遍优于自然后续；模型总会完整执行角色；所有角色都经过模型行为验证；DSH 桌面已自动安装或加载该 bundle；SWE 任务质量提升具有统计显著性；pstack 全部上游 playbook、Cursor 专属自动化或强隔离已经等价。要支持更强结论需要更多未见任务、独立盲评者、不同 effort 与模型、预注册重复以及更接近真实仓库的复杂任务。

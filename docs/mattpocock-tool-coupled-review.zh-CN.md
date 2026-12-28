# M5 工具耦合组审查（v1.10.0）

日期：2026-12-28（Asia/Hong_Kong）。冻结上游 `mattpocock/skills` commit `a4351dd7ce7ab86cc94a183efb05abaccbae2470` 中，M5 处理七个候选：`pr`、`prototype`、`research`、`retro`、`wizard`、`writing-for-agents`、`improve-codebase-architecture`。本轮交付四个有界 DSH 适配，记录一项许可待核与两项仅参考；没有调用模型、运行上游脚本或执行外部写入。逐项机器可读结论在 [`audit/mattpocock-tool-coupled-review.json`](../audit/mattpocock-tool-coupled-review.json)。

## 结论

| 上游技能 | 调用面 | M5 结论 | 理由与边界 |
| --- | --- | --- | --- |
| `pr` | model | accepted，待许可核对，不打包 | 纯 PR 正文模板，技术上可直接朗读；但 `CREDITS.md` 声明 Summary 视觉菜单几乎逐字来自 Dex Horthy 的 `show-me`，该来源的许可/署名义务未能从冻结仓独立确认，暂不复制。 |
| `prototype` | model | adapted-verified | 逻辑/UI 原型仍为一次性、可运行、内存状态优先；捕获步骤改为报告问题和结论，只有用户明确授权才提交、切分支或记录外部位置。 |
| `research` | model | adapted-verified | 映射 DSH 真实 `subagent`：独立上下文、异步结果、父上下文继续做不冲突工作；仍只认一手来源，写单一带引用的 Markdown。 |
| `retro` | user-only | adapted-verified | 用 DSH `skill` 加载 `writing-for-agents`；默认读当前可见对话，其他会话只接受实际可读/用户提供的记录，不可读就请求转录；不声称能检索所有历史。 |
| `wizard` | model | reference-only | 上游生成 Bash 表单，隐藏输入密钥、写 `.env`、`gh secret`/variable、开浏览器与基础设施操作。没有在受控的专门环境实测，不把交互凭证流程直接纳入默认安装。 |
| `writing-for-agents` | model | adapted-verified | 纯写作参考。只把上游 Claude 专用说明落到 DSH 的 `AGENTS.md` 与技能机制；保留方法、support 引用和 MIT。 |
| `improve-codebase-architecture` | user-only | reference-only | 依赖新上下文子代理探索、交互质询、写 glossary/ADR 以及默认打开一台加载 Tailwind/Mermaid CDN 的 HTML 报告；未为该网络/交互链做隔离验收，不宣称可用。 |

## 四个适配做了什么

- [`prototype`](../skills/prototype/SKILL.md)：保留逻辑/UI 分支、一次性原型规则与支持文件 `LOGIC.md`、`UI.md`。核心改动在 SKILL 第 6 条：先报告问题、结论、文件；融入真实代码、提交、建分支、开 issue 或更新 tracker 都要用户明确授权；否则仅保留清晰命名的本地工件。支持文件中指向 SKILL 的捕获说明以该条为准。未实测生成页面、浏览器交互、任务运行器或模型遵循度。
- [`research`](../skills/research/SKILL.md)：把“后台新上下文代理”具体化为 DSH `subagent` 工具调用；一次给清问题、workspace 和输出约束。它是异步的，提示等待结果不等于已完成；失败不能被当成无答案。保留上游 description。未以真实模型做研究质量评测。
- [`retro`](../skills/retro/SKILL.md)：保留 `disable-model-invocation: true`；显式用小写 `skill` 工具加载同包的 `writing-for-agents`。当前会话来源是可见对话和真实工具结果；历史会话必须有可读原始记录或用户提供转录，不存在的日志不得编造。保留原有候选类别与严重度顺序，不改 setting 或启动配置。
- [`writing-for-agents`](../skills/writing-for-agents/SKILL.md)：把 Claude 文件命名改为 `AGENTS.md`（仓库与 DSH 用户级作用域）；`SKILL-MECHANICS.md` 增加已验证的 DSH provider 说明（单层目录、`disable-model-invocation`、`skill` 按名加载与两个可调用标志）。其余方法照源保留。没有称模型写作质量因此提高。

四个目录都保留上游根 MIT `LICENSE` 原文；上游自身的 support files 逐字节对照，唯一有意改动的是 `writing-for-agents/SKILL-MECHANICS.md`（增加 DSH 说明）。`agents/openai.yaml` 是原样保留的来源支持清单，不表示测试过 Codex 或 OpenAI 运行时。`pr`、`wizard`、`improve-codebase-architecture` 没有本地目录、没有进入 manifest。

## 验证及能说明什么

安装中的 DSH 0.4.0-rc.1（Electron Node v24.22.3）的打包文件系统 provider 实测清单 88 个候选：88 loaded、84 modelInvocable、88 userInvocable、62 pstack 均可模型调用。`hiddenFromModel` 为 `grill-with-docs`、`retro`、`setup-matt-pocock-skills`、`wait-what`，与四个新增适配的声明一致。隔离只放四个新技能的临时目录返回 4 loaded / 3 modelInvocable，只隐藏 `retro`；删除临时副本的 `disable-model-invocation: true` 后 retro 变为 modelInvocable，说明策略回归检查可以失败，不是空断言。

`tests/mattpocock-tool-coupled.test.mjs` 同时核对许可、未改 support 字节、adapted SKILL 的 DSH 术语和防误写约束，以及独立账本。验证范围是**来源/文本适配 + 打包发现/调用策略**；不包含真实模型触发率、遵循度、子代理研究质量、原型浏览器交互、历史会话读取完整性或 HTML 工程质量。没有调用任何真实模型，没有上传页面、调用 CDN、打开浏览器、写真实 profile、运行上游模板/安装器或连接 tracker。

## 后续

M5 后独立 Matt 账本：5 adapted-verified（`wait-what` 加本轮四项）、10 accepted-not-yet-adapted、8 existing-baseline-retained、15 reference-only、1 rejected。`pr` 在查清署名/许可前维持 accepted-not-yet-adapted；M6 的 tracker/spec 组及最终复核仍未完成。pstack 账簿不混入 Matt 来源；它仍是 73 项 = 61 verified + 2 partial + 5 reference-only + 5 excluded。

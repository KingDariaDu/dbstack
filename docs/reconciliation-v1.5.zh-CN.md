> 归档：以下为 v1.5.0 发布时的账本。后续见 [v1.7.0 对账存档](reconciliation-v1.7.zh-CN.md)与 [v1.6.0 对账存档](reconciliation-v1.6.zh-CN.md)；现行见 [v1.8.0 对账](reconciliation-v1.8.zh-CN.md)。

# dbstack v1.5.0：当前对账

这是 v1.5.0 的现行说明；[v1.4.0 历史对账](reconciliation-v1.4.zh-CN.md)、[v1.3.0](reconciliation-v1.3.zh-CN.md)与 [v1.0.0](reconciliation-v1.0.zh-CN.md)保留当时计数，不随本次升级重写。锁定上游仍是 cursor/plugins pstack v0.15.51，commit `3f7f415a493a0d5d42c8a178469f0146e8e7f6a1`，MIT；原始快照与许可证未改。安装清单仍为 **83 项技能**，可选 bundle 仍为 **0.5.0**。v1.5 是无模型版本，不新增任何行为评测结论。

## 现行数量

| 类别 | 数量 |
|---|---:|
| verified 适配项 | 60 |
| partial-adaptation 适配项 | 3 |
| reference-only 参考组 | 5 |
| excluded-upstream-external 上游明确排除 | 5 |
| 合计 | 73 |

**60 + 3 + 5 + 5 = 73，未对账 0。** verified 是 58 个技能加 2 个原生角色；partial 是 `pstack-poteto-mode`、`pstack-make-bot-ui` 两个技能加 `automation:benny`。60 个上游技能全部有 DSH 适配入口。63 条适配项仍是 60 个技能、2 个角色、1 个自动化包，不是 63 个技能目录。

## v1.5 为什么升级两个 ketchup 项

`pstack-ketchup` 以前只交文字追进度，明确说图形路线未补齐。现在随包 [确定性小图渲染器](../skills/pstack-ketchup/scripts/ketchup-visual.mjs) 从声明的事实图渲染至多六框、每标签八词以内的有向无环关系图，产出 SVG/PNG；不需要模型或凭据，真实 Edge 生成的三框发现→批准→写入路线已嵌入 [SKILL](../skills/pstack-ketchup/SKILL.md) 并人工查看。它不是屏幕截图生成器，也不支持任意图形或虚构数据。

`pstack-ketchup-video` 以前没有随包验证的渲染器。现在随包 [视频工作流](../skills/pstack-ketchup-video/scripts/ketchup-video.mjs) 从作者提供的位图与一页一个变化的图生成 1–10 页、30 fps、H.264/yuv420p 静音 MP4，底部独立条烧录单行字幕；用显式 `labels` 计新增字幕与标签词，按 `ceil(newWords / 3)` 秒要求纯停留，fade 不计停留，FFprobe 与逐帧缩略模板匹配验证时长、顺序与字幕区域。真实样例 15.600 s、468 帧，三页要求 8/3/4 s，实测纯停留 8.100/3.166667/4.066667 s，三张实际帧已看。详见 [v1.5 验收](verification-v1.5.0.zh-CN.md)。

两项只追加 `release: v1.5.0` 的焦点测试、实际工具结果、证据指针和限制，保留此前发现/载入观察，删除过时 `residual`。其它任何适配项都不升级。

## 不因升级而被抹掉的限制

- **Ketchup 图：** 是由明确事实确定性地排版的关系图，不是从应用界面截取；拒绝环/断连/未知字段/过密输入，需安装可用 Chromium 系 browser 才出 PNG；没有 browser 时按 SKILL 说明回退文字或省略图，不编造。格式限制及语义真实性仍由作者负责。
- **Ketchup 视频：** Windows 上以 Edge 159、FFmpeg/FFprobe 9.0.2 实测，依赖本机工具；缺工具、缺图像或验证失败不发布半成品。只接受 PNG/JPEG 位图、单行作者字幕、fade/cut 和静音，没有语音/配乐、OCR、任意动画或视频编辑。`labels` 必须由作者完整声明；截图内文字不由模板识别或计词，声明漏词是输入违约。报告中的像素/模板匹配是有限结构检查，不等于语义正确或所有终端可读；样例做了实际人工视觉检查。
- **v1.4 路由：** DSH always-applied 指令与受管文件，不是调度器拦截、强制合规或 Cursor budget 到 effort 的自动换算。七个隔离行为/恢复用例与一个证据一致性用例保留；真实每次模型合规没测。
- **v1.3 recall：** 仍是可选实验性原生会话工具，小新鲜历史真实调用成功不等同于大历史可靠检索；不绕过工作区授权。
- **仍 partial：** `pstack-poteto-mode` 只交精简模式，完整 playbooks/worker 未移植；`pstack-make-bot-ui` 没有 Cursor webhook、secret-request 或 Grok wake 等价管线；`automation:benny` 仅两个显式权限门控的手工工作流，没有无人值守 Slack/tracker 或 wake。具体残余以 [coverage.json](../coverage.json) 为准，不能把账本已对账说成全 73 项都已验证。
- **5 组 reference-only、5 个 excluded-upstream-external：** 只是来源指针或不收录的上游显式外部引用，不是待办也不是 adapted verified。

## 复核

- `node scripts/verify.mjs` 核对锁定上游、73 项分组和汇总、证据/指针、旧历史完整及隐私。`node --test tests/*.test.mjs` 的版本和账本断言防止候选状态被误写成已验证；显式工具 opt-in 不计作普通套件通过。
- 相关文件：[v1.5.0 验收](verification-v1.5.0.zh-CN.md)、[v1.4.0 验收存档](verification-v1.4.0.zh-CN.md)、[逐项覆盖说明](coverage.zh-CN.md)、[两个 ketchup SKILL](../skills/pstack-ketchup-video/SKILL.md)、[焦点测试](../tests/ketchup.test.mjs)。

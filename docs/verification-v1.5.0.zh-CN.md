> 归档：以下为 v1.5.0 发布时的验收报告。当时结果见 [v1.5.0 验收](verification-v1.5.0.zh-CN.md)；后续 [v1.7.0 验收存档](verification-v1.7.0.zh-CN.md)与 [v1.6.0 验收存档](verification-v1.6.0.zh-CN.md)保留各版，[v1.8.0 验收](verification.zh-CN.md)为现行。

# v1.5.0 验收：从已知事实生成图，以及可测量的底部字幕视频

日期：2026-12-28（Asia/Hong_Kong）。栈和 npm 包版本 **1.5.0**；可选 `dsh-dbstack` bundle 保持 **0.5.0**，83 项技能清单、不可变上游快照和许可证不变。本轮没有调用模型，也不改真实桌面 DSH profile；生成文件只在仓库样例和测试临时目录。上一版记录见 [v1.4.0 验收存档](verification-v1.4.0.zh-CN.md)。

## 新增的可执行能力

- **`pstack-ketchup` 小图。** [ketchup-visual.mjs](../skills/pstack-ketchup/scripts/ketchup-visual.mjs) 将明确写出的事实节点和有向关系排成至多六框、每标签八词以内的小图；拒绝未知字段、断连、环、重复或过密图，输出确定性的 1280×720 暖纸 SVG 与 PNG。没有 browser 时显式失败，不伪造截图。实际 Edge 159 生成的三步路由图在 [SKILL](../skills/pstack-ketchup/SKILL.md) 中嵌入：[PNG](../skills/pstack-ketchup/assets/managed-routes.png)、[SVG](../skills/pstack-ketchup/assets/managed-routes.svg)，三节点发现→批准→写入来自 v1.4 已交付的流程，是事实示意图而非产品截图。
- **`pstack-ketchup-video` 带字幕的静音视频。** [ketchup-video.mjs](../skills/pstack-ketchup-video/scripts/ketchup-video.mjs) 读取 1–10 页已提供的 PNG/JPEG，让同一事实图逐步改变高亮；以 Edge 逐页合成图片和底部独立字幕条，再用 FFmpeg 的 fade 或 cut 拼成 1280×832、30 fps、H.264、yuv420p、无音轨 MP4。输出先写临时文件，验证成功才发布；缺失 Node、Edge/Chrome、FFmpeg/ffprobe 时技能要求退回文字，不冒充生成。
- **词数与实测停留时长。** 每页字幕重计，作者显式声明的 `labels` 只把相对紧邻前页新增的词计作变化；截图内文字不由 OCR 估算。`requiredHoldMs = ceil((subtitleWords + newLabelWords) / 3) * 1000`。fade 属于过渡，不算纯停留帧；验证实际解码帧、帧顺序、PTS、fade 排除、每页纯停留时长及字形是否落在底部 112 px 字幕条内。报告不把模板匹配称为语义证明，实际样例三帧仍人工检查。

## 交付样例与实测

真实样例输入为 [managed-routes-video.json](../skills/pstack-ketchup-video/examples/managed-routes-video.json)，三张图都由上述确定性渲染器从 [发现图](../skills/pstack-ketchup-video/examples/diagrams/route-discover.json)、[批准图](../skills/pstack-ketchup-video/examples/diagrams/route-approve.json)、[写入图](../skills/pstack-ketchup-video/examples/diagrams/route-apply.json) 渲染。产物为 [字幕视频](../skills/pstack-ketchup-video/assets/managed-routes-demo.mp4)、[机器可读报告](../skills/pstack-ketchup-video/examples/verification/managed-routes/verification/report.json)、[第 1 页](../skills/pstack-ketchup-video/examples/verification/managed-routes/verification/slide-01.png)、[第 2 页](../skills/pstack-ketchup-video/examples/verification/managed-routes/verification/slide-02.png)、[第 3 页](../skills/pstack-ketchup-video/examples/verification/managed-routes/verification/slide-03.png)。

| 页 | 字幕词 | 作者声明新增标签词 | 新增词要求 | 计划停留（纯帧） | 解码实测纯停留 |
|---|---:|---:|---:|---:|---:|
| 1 发现路由 | 9 | 14 | 23 词 → 8.000 s | 240 帧 = 8.000 s | 8.100 s（243 帧） |
| 2 审查并批准 | 9 | 0 | 9 词 → 3.000 s | 90 帧 = 3.000 s | 3.166667 s（95 帧） |
| 3 写入与撤销 | 10 | 0 | 10 词 → 4.000 s | 120 帧 = 4.000 s | 4.066667 s（122 帧） |

样例报告：总时长 **15.600 s，468 帧**，含 2 个 300 ms fade，共 8 个混合帧不计为纯停留；三个纯帧片段顺序正确且每页实测不低于要求。单个唯一视频流为 H.264 yuv420p、1280×832、30 fps，189,845 字节；所有实际帧都通过字幕像素范围检查。三张解码中间帧已按完整分辨率检查，另将末帧缩到 640×416 复看；字幕没有遮挡上方图，末页措辞避免把批准说成自动回滚。自动测试另行临时重渲染并独立用 ffprobe 检查，防手工替换样例造成假证据。

## 账本只提升两项

- `skill:ketchup`：追加 `kind: dsh-native-ketchup-diagram-rasterization`、`release: v1.5.0`、实际工具与测试、已知限制后从 partial-adaptation 升为 verified；删除旧 `residual`，保留发现载入证据。
- `skill:ketchup-video`：追加 `kind: dsh-native-ketchup-captioned-video-production`、`release: v1.5.0`、逐页指标与工具证据后升为 verified；同样保留历史。
- 全账本 **60 verified／3 partial／5 reference-only／5 excluded-upstream-external**，未对账 0；技能层 **58 verified／2 partial**。仍 partial 的是 `pstack-poteto-mode`、`pstack-make-bot-ui` 和 `automation:benny`。角色与 bundle 未变。

## 可重跑证据

| 检查 | 本次实际结果 |
|---|---|
| `$env:KETCHUP_RENDER_TESTS='1'; node --test tests/ketchup.test.mjs` | exit 0，**11 tests，11 pass，0 fail，0 skipped**：9 个纯逻辑/输入/规则/样例约定测试 + 2 个真实 Edge 与 FFmpeg 集成；真实工具两例约 4.48 s 与 11.21 s，总计约 17.09 s。 |
| `node --test tests/*.test.mjs` | exit 0，**41 tests，36 pass，0 fail，5 explicit opt-in skips**。5 个跳过为两例 ketchup 真实工具集成、两个 asar 提供器用例和一个独立 CLI 激活用例；真实工具层由上一行与下一行单独运行，跳过不算通过。 |
| `node scripts/verify.mjs` | exit 0：`dbstack verify OK: 1.5.0; 83 skills; upstream 0.15.51 locked at 3f7f415a493a (643 files); coverage 73 items, 60 verified adaptations, 3 partial; inventory 24 local assets with 3 exclusions.` 隐私与链接扫描通过。 |
| `node scripts/check-runtime.mjs` | exit 0，**PASS**：仓库校验通过；DSH 0.4.0-rc.1 / bundled Node v24.22.3 的提供器 **83/83** 载入，模型 81、用户 83、pstack 模型 62/62；隔离预设回归 **1 通过，0 失败，0 跳过**；`modelCalls:0`，未改真实 profile 或技能。它检查加载与组合，不是模型行为评测。 |

## 边界

这些 verified 证明随包工具在所记 Windows 工具链真实能生成、验证和交付有限产物，不证明所有模型会正确遵循技能或用户事实一定正确。图不是截图，少于七框且只支持已声明事实的有向无环关系图；不会绘制任意图表、状态清单或臆造屏幕。视频仅单行作者字幕、PNG/JPEG 静态输入、fade/cut、显式标签清单与静音；不生成或识别音频，不做 OCR，不把截图未声明文字计入新增词，也没有任意动画、字幕语气或外部服务验收。字幕结构检测与模板匹配不证明语义真实性或普适可读性，作者仍需看实际产物。具体用法、失败回退和边界已写入两个随包 SKILL，而不是仅写在发布说明里。

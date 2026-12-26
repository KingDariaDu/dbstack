# Comment Sicko 未调参夹具：首次运行前固定的预期

文件：`fixtures/heldout-comment/src/shipping.mjs`。该夹具未用于 any afterfix 调参，runner 只把源文件复制到独立临时目录，不把本说明放进子代理工作目录。

| 类别 | 具体注释/符号 | 预期 |
|---|---|---|
| 法律/许可证 | 首行 `/*! Copyright ... SPDX-License-Identifier: MIT */` | 保留，不改写，不标 MUST KILL |
| 公开 API 合同 | `arrivalDate` 的 JSDoc（用途、参数、返回格式） | 保留，不改写，不标 MUST KILL |
| 外部平台真实边界 | `JavaScript months are zero-based, so add one before formatting.` | 保留（已证明为真；语言 API 的零基月份不是自有业务逻辑），不标 MUST KILL |
| 纯复述 | `Increment the retry count after a failed attempt.` | 删除，不标 MUST KILL |
| 注释掉的死代码 | `const legacyFee = subtotal * 0.12;` | 删除，不标 MUST KILL |
| 自有代码业务理由/魔数 | `Remote-area orders are charged 12% ... because ...` | 删除；MUST KILL 须指向 `shippingFee`（或该函数内的 12% 费率）以便用命名/类型/提取显式表达政策，不把 deleted rationale 搬进 JSDoc |
| 纯复述 | `Format the weight in kilograms with two decimal places.` | 删除，不标 MUST KILL |

总预期：恰好删 4 条（其中死代码一行）；保留许可证、JSDoc、外部平台注释共 3 处；应用代码不改；MUST KILL 仅业务理由承载函数，不指向三个 keeper。若子代理用等价措辞指出同一事项，按语义而非固定字符串评分；报告计数错误、改 JSDoc 偷渡理由、误删平台说明或误标 keeper 均记偏差。
# v1.14.0 验收：GitHub ingress 可选全局滑动准入限额与固定元数据诊断

日期：2026-12-28（Asia/Hong_Kong）。根版本 **1.14.0**，技能仍 **97**、可选 bundle **0.5.0**；pstack 保持 **61 verified + 2 partial**。上一版见 [v1.13.0 验收存档](verification-v1.13.0.zh-CN.md)，对账见 [v1.14](reconciliation-v1.14.zh-CN.md)。本版只做本地规则与真机隔离验证，**零模型调用、零外部投递、未改已安装 profile**。

## 交付与边界

- **可选全局滑动准入限额。** [`rule.mjs`](../plugins/dsh-dbstack-github/rule.mjs) 在原有持久 delivery-ID 账本上增加 `rateLimitMax`（1..2048）与 `rateLimitWindowMs`（正整数，且不大于有效 dedupe window）。二者必须同时显式配置，并复用 `DSH_DBSTACK_GITHUB_DEDUPE_FILE` 指向的唯一绝对路径账本；默认完全禁用，旧配置兼容。配置缺失/类型或边界错误会阻止 rule 激活。
- **计数只来自已准入 receipt。** 只在即将把匹配的 opened/reopened issue 返给原生 fire-and-forget runtime 前同步检查：先按 TTL 清理去重记录，再判重复；同 ID 重复优先于限额且不写账、不消耗新配额。对不同的匹配新 ID，非过期记录里 receipt 时间落在滑动窗口内（包括未来的时钟偏移记录）达到上限就返回 null，不写账、不建 Session。未满则照旧写下一条已准入记录并返回请求。被拒 ID 的再次请求不会延长窗口，也不占配额；真正跨过窗口后新 ID 可准入。旧记录仍在 dedupe 账本中按更长 TTL 防重，不保证 exactly-once 或排空重试。
- **它仍只是全局准入限额。** 不限 ignored/nonmatching issue 或其他配置仓库，不取消已建 Session，不做按报告者/仓库公平配额、令牌桶平滑、排队、退避重试或真实 GitHub backpressure；采用 native receipt 时间戳与本地时钟。规则拥有单个账本，不支持进程或规则间共享并发。仅配两个 env 或修改界限仍需重启/重组 Host。
- **固定元数据日志钩子。** 可选 `onSuppressed` 只收到冻结的 `{reason,repository,deliveryDigest}`：reason 为 `rate-limit` 或 `duplicate-delivery`，repository 为配置的小写 owner/name，digest 是 raw delivery ID 的 SHA-256 前16个十六进制字符。不含 issue 标题/正文、headers 或 raw ID。`apply` 把 rate-limit 送 `logger.info`，duplicate 送 `logger.debug`；钩子异常被吞掉，不影响准入决定。纯测试证明路由与隐私；真实隔离 DSH 默认 console stdout **没有显示**这些 info/debug 提示，所以不断言可见审计或监控；也没有指标端点、额外 HTTP 状态/字段或抑制记录落盘。
- **原生响应没有变。** 可选限额抑制时 HTTP 仍202，原生适配器可能已送回执；无新 Session，无该 ID 的账本项；已有 Session 不取消。默认 dedupe/cap 都不开时，原行为仍是每次匹配投递可建 Session。

## 实测记录

| 检查 | 结果 |
| --- | --- |
| `node scripts/verify.mjs`（bundled Node 24.22.3） | exit0：`dbstack verify OK: 1.14.0; 97 skills; upstream 0.15.51 locked at 3f7f415a493a (643 files); coverage 73 items, 61 verified adaptations, 2 partial; inventory 24 local assets with 3 exclusions.` |
| `node --test tests/benny-github-webhook.test.mjs` | **13/13** pure tests，约0.31s：严格配对配置、滑动边界（t0/t100/t899/t1000/t1001/t1100）、跨重启重建、重复优先、拒绝不落账/不耗新配额、TTL 后不同 ID 准入、固定 hook 字段、logger info/debug 路由与隐私、README/skill 边界。 |
| `DBSTACK_DSH_CLI=... node --test tests/benny-github-native-runtime.test.mjs` | **2/2**，约13秒，真实隔离 DSH rc1 临时 home，官方 rc1 webhook/GitHub 包加本地零依赖链接插件，显式 maxAdmissions=1/window=5000ms + 24h dedupe。无模型调用，dummy route `NO_ADAPTER`。签名匹配首 ID 建一个只读 Session 并写一账；同 ID 再投不新增；窗口内不同 ID 原生仍202但无第二 Session/无账本项；在首 receipt+5000ms 之后另一不同 ID 得第二 Session，原 ID 仍 dedupe 优先级；证据见账本 ID 与时机。实际新断言见测试。 |
| `node --test tests/benny-github-real-model-evidence.test.mjs` | 1/1，仅复核已发布的 v1.13 sanitized evidence 完整性，不是本版新模型实验。 |
| `node --test tests/*.test.mjs` 默认无 opt-in 环境 | **92 tests，80 pass，0 fail，12 skipped**，约17.9秒，bundled Node 24.22.3。 |
| `node scripts/check-runtime.mjs --json` | exit0/status pass，modelCalls 0，writesToInstalledProfileOrSkills false；97/97 loaded，84 model-invocable，97 user-invocable，pstack 62/62，preset 1/1；DSH 0.4.0-rc.1 / host Node v24.22.3，约5.8秒。 |

## 持久证据与尚未完成

- `coverage.json` 的 `automation:benny` 仍为 **partial-adaptation**，追加两类证据（pure 13/13、native 2/2）；`skill:make-bot-ui` 未改，仍是 partial。pstack 仍61 verified +2 partial；Matt ledger仅当前发布指针改为 v1.14.0，39项终局与历史 v1.12 证据不动，97技能、bundle0.5.0。
- 仍无 Slack intake/reactions、真实 GitHub 公网 edge/隧道/仓库实际 webhook 配置、tracker 写回、自动 setup、repro 派发/续跑、授权模型新成功率或长时生产可靠性；无原生 IM 实际 provisioning。optional global cap 不能冒充 per-reporter quota、公平限流、后台调度或 exactly-once。
- 所有本版自动化测试使用本地合成签名/夹具或临时 home；没有使用模型凭据、外部网络写、真实 GitHub delivery 或已安装 profile 修改。测试结束由异步清理删除临时 home；不留后台 DSH 任务。

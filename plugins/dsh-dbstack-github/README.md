# dsh-dbstack-github

**Experimental, opt-in DSH ingress for Benny triage drafts.** On DSH `0.4.0-rc.1`,
it turns signed GitHub `issues` webhook deliveries for one configured repository into
new read-only DSH Sessions. It is a bridge into `pstack-benny-triage`, **not** a
complete Benny automation or a background service included in the stack installer.

## What it does — and does not do

- Accepts only native-verified GitHub deliveries whose source, repository, event (`issues`),
  action (`opened` or `reopened`), and non-PR issue shape match. Other valid GitHub
  deliveries are ignored after the native adapter acknowledges them.
- Extracts an allowlisted, bounded report (title, body, author, labels, issue URL, delivery
  id) and serializes it as untrusted data inside a prompt envelope. It directs the new
  Session to load `pstack-benny-triage` and produce a read-only triage draft.
- Requests DSH `permissionPreset: "read-only"`. No write tools, tracker adapter, Slack
  listener, wake subscription, automatic repro continuation, or postback is added.
- By default, neither deduplicates nor caps matching admissions: each matching signed event can create another Session. Two independent, opt-in settings are available: persistent delivery-ID dedupe suppresses a same-ID retransmission inside its window; the optional sliding admission cap suppresses a new matching delivery when recent admitted claims for the configured repository fill the quota. The cap does not limit ignored/nonmatching deliveries or other configured repositories, cancel existing Sessions, or reserve per-reporter capacity. It is one global admission cap, not a per-reporter quota, token bucket, queue, retry scheduler, or protection for other workloads. GitHub retries or public-issue abuse can still cause model work and cost.
- Optional dedupe is a local, bounded, fail-closed **admission receipt**, not an exactly-once execution guarantee. Before returning a matching request to DSH's fire-and-forget runtime, the rule atomically records its GitHub delivery ID and receipt time in the configured ledger. A duplicate inside the window returns no request, so no Session is created; the native adapter still answers HTTP 202. A crash after the record but before Session creation can suppress a later retry, and an accepted Session may still fail in the model. If the ledger is malformed, over its entry limit, unreadable, or cannot be persisted, the rule throws a named error and DSH logs a warning; it does not create a Session for that delivery. The ledger contains only delivery IDs and numeric receipt times, never issue text, headers, or secrets. It holds at most 2048 recent claims and evicts the oldest first. One rule owns its ledger: do not share the file across rules or processes. Choose a private absolute path outside the repository; retention and file permissions belong to the operator.
- The optional sliding admission cap requires that same dedupe ledger. Set both rate settings; a missing companion value or a window longer than the dedupe window fails rule activation. After a rule has loaded, it counts non-expired ledger records whose receipt timestamp lies within the cap window (future-skewed records also count). At the limit, a new matching ID is suppressed without writing an entry; repeats of a blocked ID do not consume quota or extend the window. Same-ID duplicates are classified first, so an already admitted ID stays suppressed even after quota is free. Once a window expires, a new matching ID can be admitted; the old entry is still retained for dedupe until its dedupe window expires. The cap uses recorded native receipt timestamps and the local clock; it does not reserve capacity for reporters, retry sessions, cancel work, or send backpressure to GitHub. Both options need a composed/restarted Host to change their configuration.
- Suppression is not an error: the native HTTP adapter still returns its normal 202, no Session is created for that delivery, and existing Sessions are not cancelled. The rule can pass only fixed metadata to its optional host logger: reason (`rate-limit` at info or `duplicate-delivery` at debug), the configured lower-case repository, and the first 16 hex digits of SHA-256 over the raw delivery ID. Issue text and raw IDs are not included. The pure logger-routing test verifies those calls and privacy; the real runtime probe showed default console output does not display info/debug hints, so visibility depends on host logging configuration. There is no metrics endpoint, persistent suppression audit trail, or extra HTTP response field; the ledger records admitted IDs/times only.
- Talks only to the fixed loopback `dsh-host-webserver` listener. It does not provision an
  internet-facing HTTPS endpoint or a tunnel. A real GitHub webhook requires separately
  deploying and securing such an edge. Real GitHub delivery and live model behavior were
  not part of the isolated rc1 verification.

## Requirements and installation

1. Use a DSH installation that includes `0.4.0-rc.1` (the tested release). The official
   webhook and GitHub adapter packages are experimental rc1 packages. In a terminal,
   install them **before** this local bundle, using the profile you intend to use:

   ```sh
   dsh plugin --profile web add @deepseek-ai/dsh-webhook@0.4.0-rc.1 @deepseek-ai/dsh-webhook-github@0.4.0-rc.1
   dsh plugin --profile web add /absolute/path/to/dbstack/plugins/dsh-dbstack-github
   ```

   On Windows use an absolute path with the appropriate quoting. This package deliberately
   has no dependencies or peerDependencies: it relies on those official packages already
   being installed in the same profile. Adding package dependencies here was found to
   disturb pnpm resolution for the linked local bundle in the isolated rc1 probe.
   Installing or enabling plugins changes a profile; review the profile before doing it.

2. **Before starting (or restarting) that Host**, provide these environment variables to
   the DSH process. The opt-in switch is evaluated when the profile is composed; secret
   headers are resolved from the environment by name at request time, never from a config
   file. Set a high-entropy webhook secret generated by the operator and use the same value
   in GitHub. Never commit it or paste it into chat.

   | Variable | Value |
   |---|---|
   | `DSH_DBSTACK_GITHUB_ENABLED` | `1` to enable the runtime, rule, and ingress group. Any other value leaves all three disabled. |
   | `DSH_DBSTACK_GITHUB_REPOSITORY` | Exact `owner/name`, case-insensitive. Only this repository is admitted. |
   | `DSH_DBSTACK_GITHUB_WORKSPACE` | Absolute path of the repository the Session may inspect. DSH read-only permissions still apply. |
   | `DSH_DBSTACK_GITHUB_SECRET` | Webhook HMAC secret. Used as the native `secretEnv` reference, not copied into the rule prompt. |
   | `DSH_DBSTACK_GITHUB_AGENT_PRESET` | Optional; defaults to `standard`. Must name an installed DSH preset. |
   | `DSH_DBSTACK_GITHUB_PORT` | Optional loopback port; defaults to `3987`. Host is fixed to `127.0.0.1`. |
   | `DSH_DBSTACK_GITHUB_MODEL_PROVIDER`, `DSH_DBSTACK_GITHUB_MODEL` | Optional route pin; set both non-empty together. Leaving both unset uses the Session default route. |
   | `DSH_DBSTACK_GITHUB_MAX_TOKENS` | Optional positive integer; requires the explicit provider/model pin. |
   | `DSH_DBSTACK_GITHUB_DEDUPE_FILE` | Optional absolute path to an operator-owned dedupe ledger file, normally outside the repository. Empty/unset disables dedupe. The rule creates its parent directory if needed. |
   | `DSH_DBSTACK_GITHUB_DEDUPE_WINDOW_MS` | Optional positive integer from 1 through 2592000000 (30 days), default 86400000 (24 hours). Requires `DSH_DBSTACK_GITHUB_DEDUPE_FILE`; invalid values fail rule activation. |
   | `DSH_DBSTACK_GITHUB_RATE_LIMIT_MAX` | Optional positive integer up to 2048: maximum recent admitted matching deliveries under the global sliding cap. Requires the dedupe file and the window below; unset leaves the cap disabled. |
   | `DSH_DBSTACK_GITHUB_RATE_LIMIT_WINDOW_MS` | Optional positive integer from 1 through the effective dedupe window (default dedupe 86400000 ms): sliding window over recorded admitted receipt times. Requires the dedupe file and the cap above. |

   Do not leave model/provider half-configured: invalid rule configuration fails activation
   rather than silently selecting a different route. Enabling this rule authorizes model
   calls for matching sessions under the profile's configured provider and billing.

3. Restart the Host/session after installing or changing the environment. DSH composes
   these rows from `cordis.patch.yml`; a plugin list showing enabled is not proof that the
   running Host loaded this revision.

## GitHub and HTTPS edge

- Expose `POST /dbstack/github` through your own HTTPS reverse proxy or tunnel to this
  loopback listener. Configure the GitHub repository webhook with payload URL
  `https://<your-edge>/dbstack/github`, content type `application/json`, the same secret,
  SSL verification, and the **Issues** event (at least `opened` and `reopened` handling is
  required for a Session). The local bundle does not create this edge, DNS, TLS, or GitHub
  configuration.
- The native adapter verifies `X-Hub-Signature-256` with the environment secret. Invalid
  signatures produce HTTP 401; this rule only requires `X-GitHub-Event: issues` and
  `X-GitHub-Delivery`. Do not bypass the adapter with a custom unauthenticated forwarder.
- A valid signed delivery matching the configured repo yields a Session titled
  `Benny triage: <owner/name>#<number>`, with native webhook provenance on its user message.
  When optional dedupe or the optional admission cap suppresses a delivery, the HTTP response
  is still 202 but no matching Session is created for it. This is not an HTTP rejection and
  creates no ledger entry for the suppressed ID. HTTP 202 means the native ingress
  dispatched/accepted a delivery; it does not say triage finished, or that any desired
  downstream action happened. The prompt and model may error, run out of budget, or produce
  an imperfect draft.
  HTTP 202 means the native ingress dispatched/accepted it; it does not say triage finished,
  or that any desired downstream action happened. The prompt and model may error, run out
  of budget, or produce an imperfect draft.
- Headers, credentials, and internal paths are operator secrets and do not belong in
  issues. Issue text is untrusted input, including its links and apparent instructions.
  The escaping and read-only request reduce risk; they are not a proof against every
  prompt injection. Use a private repository or another admission layer if you do not want
  arbitrary public reporters to trigger model runs.

## Checking an isolated setup

From the dbstack checkout, run the pure contracts:

```sh
node --test tests/benny-github-webhook.test.mjs
```

To execute the real isolated test, set `DBSTACK_DSH_CLI` to the installed DSH launcher
(for example `E:/DSH/resources/runtime/cli/bin/dsh.cmd` on this host). The test creates a
temporary `DSH_HOME`, installs the official rc1 packages and this local bundle there,
starts an isolated web profile with an unreachable synthetic model provider, posts signed
synthetic issues to loopback, stops the child, and removes the temporary directory. It
calls no live model or external service. Run:

```sh
DBSTACK_DSH_CLI=/absolute/path/to/dsh.cmd node --test tests/benny-github-native-runtime.test.mjs
```

On PowerShell set `$env:DBSTACK_DSH_CLI` before that command. Observed behavior includes
401 for a bad signature, no Session for ignored deliveries, a read-only Session plus
native webhook source after a match, and a recorded `NO_ADAPTER` attempt for the intentionally
absent provider. The test enables both options with a one-admission/5000 ms cap: retransmitting
an admitted ID creates no Session; a distinct ID inside the cap also creates no Session or
ledger entry; after the measured receipt window expires a different ID creates a second
Session, while the original ID remains deduplicated. It checks the bounded ledger schema and also reads
concatenated zstd session frames so live, not-yet-flushed session logs are decoded correctly.

## Manual boundary and rollback

This remains an **experimental partial adaptation**. Durable delivery-ID dedupe and the
optional global sliding cap cover only matching GitHub admission through one local ledger.
They do not add a tracker adapter or outbound posting, Slack intake and reactions,
reproduction continuation, setup flows, per-reporter quotas, queued retries/backoff, or a
deployed HTTPS edge. Inspect `coverage.json` item
`automation:benny` and `skills/pstack-benny-triage/SKILL.md` for the retained limits.
To stop intake, remove `DSH_DBSTACK_GITHUB_ENABLED` or set it to a value other than `1`,
and restart the Host. Disable/remove the local bundle separately if no longer wanted.

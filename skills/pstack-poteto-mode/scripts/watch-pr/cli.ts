import { setTimeout as delay } from "node:timers/promises";
import { GhGitHubReader, WatcherQueryError, discoverStack, resolveContext } from "./github.ts";
import { runQueued, runSimple, statusQueryVerdict, verdictFactory, type WatchClock } from "./policy.ts";
import { renderJson, renderPretty } from "./render.ts";
import type * as T from "./types.ts";
import { nonEmpty, parsePrNumber } from "./types.ts";


export interface CliOptions {
  readonly owner: string | null;
  readonly repo: string | null;
  readonly pr: T.PrNumber | null;
  readonly mode: T.WatchMode;
  readonly stackPrs: readonly T.PrNumber[];
  readonly statusOnly: boolean;
  readonly pretty: boolean;
  readonly polling: T.PollingOptions;
}
function positiveNumber(value: string): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0)
    throw usageError("must be greater than zero");
  return parsed;
}
function nonNegativeNumber(value: string): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0)
    throw usageError("must be zero or greater");
  return parsed;
}
function positiveInteger(value: string): number {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0)
    throw usageError("must be a positive integer");
  return parsed;
}
function prNumber(value: string): T.PrNumber {
  try {
    return parsePrNumber(Number(value.replace(/^#/, "")));
  } catch {
    throw usageError("must be a positive integer");
  }
}
function stackPrList(value: string): T.NonEmpty<T.PrNumber> {
  const numbers = value.split(",").map((part) => prNumber(part.trim()));
  if (new Set(numbers).size !== numbers.length)
    throw usageError("contains a duplicate PR");
  const parsed = nonEmpty(numbers);
  if (parsed === null) throw usageError("cannot be empty");
  return parsed;
}


interface RawOptions {
  readonly owner?: string;
  readonly repo?: string;
  readonly pr?: T.PrNumber;
  readonly stack: boolean;
  readonly queuedStack: boolean;
  readonly stackPrs?: T.NonEmpty<T.PrNumber>;
  readonly interval: number;
  readonly sweepInterval: number;
  readonly timeout: number;
  readonly maxQueryErrors: number;
  readonly statusOnly: boolean;
  readonly allowDraft: boolean;
  readonly pretty: boolean;
}
class CliUsageError extends Error {
  readonly exitCode: number;
  constructor(message: string, exitCode = 64) { super(message); this.exitCode = exitCode; }
}
function usageError(message: string): never { throw new CliUsageError(message); }
const HELP = `Usage: watch-pr [options]

Watch one pull request, a connected stack, or an immutable queued stack.
JSON (NDJSON while polling) is the default; --pretty renders human text.

Options:
  --owner <owner>                 GitHub repository owner
  --repo <repo>                   GitHub repository name
  --pr <number>                   pull request number
  --stack                         watch the connected open stack
  --queued-stack                  watch the captured stack until all PRs merge
  --stack-prs <n,...>             frozen bottom-to-top queue (queued mode only)
  --interval <seconds>            poll interval (default: 60)
  --sweep-interval <seconds>      whole-stack sweep interval (default: 300)
  --timeout <seconds>             deadline; 0 disables it (default: 0)
  --max-query-errors <count>      consecutive query-error budget (default: 5)
  --status-only                   print one status table and exit 0
  --allow-draft                   do not treat a draft as a merge gate
  --pretty                        render human text instead of JSON
  -h, --help                      display help for command
`;
/** Node-only parser. No package installation or shell interpolation. */
export function parseArgs(argv: readonly string[], io: Pick<CliRuntime, "stdout" | "stderr">): CliOptions {
  const values: Record<string, string> = {};
  const booleans = new Set<string>();
  const valueFlags = new Map<string, [string, (value: string) => unknown]>([
    ["owner", ["--owner <owner>", (v) => v]],
    ["repo", ["--repo <repo>", (v) => v]],
    ["pr", ["--pr <number>", prNumber]],
    ["stack-prs", ["--stack-prs <n,...>", stackPrList]],
    ["interval", ["--interval <seconds>", positiveNumber]],
    ["sweep-interval", ["--sweep-interval <seconds>", positiveNumber]],
    ["timeout", ["--timeout <seconds>", nonNegativeNumber]],
    ["max-query-errors", ["--max-query-errors <count>", positiveInteger]],
  ]);
  const booleanFlags = new Set(["stack", "queued-stack", "status-only", "allow-draft", "pretty"]);
  const fail = (message: string): never => {
    io.stderr(`error: ${message}\n`);
    throw new CliUsageError(message);
  };
  try {
    for (let i = 0; i < argv.length; i++) {
      const token = argv[i];
      if (token === "--help" || token === "-h") {
        io.stdout(HELP);
        throw new CliUsageError("help", 0);
      }
      if (!token.startsWith("--") || token === "--") fail(`unknown option '${token}'`);
      const eq = token.indexOf("=");
      const name = token.slice(2, eq < 0 ? undefined : eq);
      const spec = valueFlags.get(name);
      if (spec) {
        let value: string;
        if (eq >= 0) value = token.slice(eq + 1);
        else if (i + 1 < argv.length) value = argv[++i];
        else return fail(`option '${spec[0]}' argument missing`);
        if (value === "") return fail(`option '${spec[0]}' argument missing`);
        try { spec[1](value); } catch (error) {
          const reason = error instanceof Error ? error.message : String(error);
          return fail(`option '${spec[0]}' argument '${value}' is invalid. ${reason}`);
        }
        values[name] = value;
      } else if (booleanFlags.has(name) && eq < 0) {
        booleans.add(name);
      } else fail(`unknown option '${token}'`);
    }
    if (booleans.has("stack") && booleans.has("queued-stack")) fail("option '--stack' cannot be used with option '--queued-stack'");
    if (values["stack-prs"] !== undefined && !booleans.has("queued-stack")) fail("--stack-prs requires --queued-stack");
    return {
      owner: values.owner ?? null,
      repo: values.repo ?? null,
      pr: values.pr === undefined ? null : (valueFlags.get("pr")![1](values.pr) as T.PrNumber),
      mode: booleans.has("queued-stack") ? "queued-stack" : booleans.has("stack") ? "stack" : "single",
      stackPrs: values["stack-prs"] === undefined ? [] : (valueFlags.get("stack-prs")![1](values["stack-prs"]) as T.NonEmpty<T.PrNumber>),
      statusOnly: booleans.has("status-only"),
      pretty: booleans.has("pretty"),
      polling: {
        interval: values.interval === undefined ? 60 : (valueFlags.get("interval")![1](values.interval) as number),
        sweepInterval: values["sweep-interval"] === undefined ? 300 : (valueFlags.get("sweep-interval")![1](values["sweep-interval"]) as number),
        timeout: values.timeout === undefined ? 0 : (valueFlags.get("timeout")![1](values.timeout) as number),
        maxQueryErrors: values["max-query-errors"] === undefined ? 5 : (valueFlags.get("max-query-errors")![1](values["max-query-errors"]) as number),
        allowDraft: booleans.has("allow-draft"),
      },
    };
  } catch (error) {
    if (error instanceof CliUsageError) throw error;
    throw error;
  }
}

export interface CliRuntime {
  readonly reader: T.GitHubReader;
  readonly clock: WatchClock;
  readonly stdout: (value: string) => void;
  readonly stderr: (value: string) => void;
}
function realRuntime(): CliRuntime {
  return {
    reader: new GhGitHubReader(),
    clock: {
      now: () => performance.now() / 1_000,
      observedAt: () => new Date().toISOString(),
      sleep: async (seconds) => {
        await delay(seconds * 1_000);
      },
    },
    stdout: (value) => process.stdout.write(value),
    stderr: (value) => process.stderr.write(value),
  };
}
export async function main(
  argv: readonly string[],
  runtime: CliRuntime = realRuntime()
): Promise<number> {
  let options: CliOptions;
  try {
    options = parseArgs(argv, runtime);
  } catch (error) {
    if (!(error instanceof CliUsageError)) throw error;
    return error.exitCode === 0 ? 0 : 64;
  }
  const render = options.pretty ? renderPretty : renderJson;
  const emit = (verdict: T.ProgressVerdict): void =>
    runtime.stdout(render(verdict));
  let contexts: T.NonEmpty<T.PrContext>;
  try {
    const seed = await resolveContext({
      reader: runtime.reader,
      owner: options.owner,
      repo: options.repo,
      pr: options.pr ?? options.stackPrs[0] ?? null,
    });
    contexts =
      nonEmpty(options.stackPrs.map((number) => ({ ...seed, number }))) ??
      (options.mode === "single"
        ? [seed]
        : await discoverStack(runtime.reader, seed));
  } catch (error) {
    if (!(error instanceof WatcherQueryError)) throw error;
    const verdict = statusQueryVerdict(
      verdictFactory(runtime.clock, options.mode),
      1,
      error.failure
    );
    runtime.stdout(render(verdict));
    return verdict.exitCode;
  }
  const dependencies = { reader: runtime.reader, clock: runtime.clock, emit };
  const verdict =
    options.mode === "queued-stack" && !options.statusOnly
      ? await runQueued({ dependencies, contexts, options: options.polling })
      : await runSimple({
          dependencies,
          contexts,
          mode: options.mode,
          statusOnly: options.statusOnly,
          options: options.polling,
        });
  runtime.stdout(render(verdict));
  return verdict.exitCode;
}

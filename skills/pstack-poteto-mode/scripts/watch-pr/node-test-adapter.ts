import assert from "node:assert/strict";
import { isDeepStrictEqual } from "node:util";
export { describe, it } from "node:test";

// The three upstream suites use a small subset of bun:test. This adapter maps
// those assertions to Node's strict assert module; it is not a Bun emulator.
function objectMatch(actual: unknown, expected: unknown): boolean {
  if (Object.is(actual, expected)) return true;
  if (actual === null || expected === null || typeof actual !== "object" || typeof expected !== "object") return false;
  if (Array.isArray(expected)) return Array.isArray(actual) && actual.length === expected.length && expected.every((v, i) => objectMatch(actual[i], v));
  if (Array.isArray(actual)) return false;
  return Object.keys(expected).every((key) => objectMatch((actual as Record<string, unknown>)[key], (expected as Record<string, unknown>)[key]));
}
function check(value: boolean, negated: boolean, message: string): void {
  if (negated ? value : !value) throw new assert.AssertionError({ message: (negated ? "not: " : "") + message, actual: value, expected: !negated });
}
function expectedMatcher(expected: unknown, error: unknown): boolean {
  if (typeof expected === "string") return error instanceof Error && error.message.includes(expected);
  if (typeof expected === "function") return error instanceof expected;
  return true;
}
class Rejections {
  readonly promise: Promise<unknown>;
  constructor(promise: Promise<unknown>) { this.promise = promise; }
  async toBeInstanceOf(type: new (...args: any[]) => unknown): Promise<void> {
    let fulfilled = false;
    try { await this.promise; fulfilled = true; } catch (error) { assert.ok(error instanceof type, `expected rejection of ${type.name}, received ${String(error)}`); }
    if (fulfilled) assert.fail(`expected rejection of ${type.name}, but promise fulfilled`);
  }
  async toThrow(expected?: unknown): Promise<void> {
    let fulfilled = false;
    try { await this.promise; fulfilled = true; } catch (error) { assert.ok(expectedMatcher(expected, error), `rejection did not match ${String(expected)}: ${String(error)}`); }
    if (fulfilled) assert.fail("expected rejection, but promise fulfilled");
  }
}
class Expectation {
  readonly actual: unknown;
  readonly negated: boolean;
  constructor(actual: unknown, negated = false) { this.actual = actual; this.negated = negated; }
  get not(): Expectation { return new Expectation(this.actual, !this.negated); }
  get rejects(): Rejections { return new Rejections(this.actual as Promise<unknown>); }
  toBe(expected: unknown): void { check(Object.is(this.actual, expected), this.negated, `expected ${JSON.stringify(expected)}, received ${JSON.stringify(this.actual)}`); }
  toEqual(expected: unknown): void { check(isDeepStrictEqual(this.actual, expected), this.negated, `expected deep equality with ${JSON.stringify(expected)}`); }
  toMatchObject(expected: Record<string, unknown>): void { check(objectMatch(this.actual, expected), this.negated, `expected object subset ${JSON.stringify(expected)}`); }
  toContain(expected: unknown): void {
    const actual = this.actual as { includes(value: unknown): boolean };
    check(typeof actual?.includes === "function" && actual.includes(expected), this.negated, `expected containment of ${JSON.stringify(expected)}`);
  }
  toHaveLength(expected: number): void { check((this.actual as { length?: number })?.length === expected, this.negated, `expected length ${expected}`); }
  toBeNull(): void { check(this.actual === null, this.negated, `expected null, received ${String(this.actual)}`); }
  toBeUndefined(): void { check(this.actual === undefined, this.negated, `expected undefined, received ${String(this.actual)}`); }
  toBeInstanceOf(type: new (...args: any[]) => unknown): void { check(this.actual instanceof type, this.negated, `expected instance of ${type.name}`); }
  toThrow(expected?: unknown): void {
    let threw = false; let error: unknown;
    try { (this.actual as () => unknown)(); } catch (caught) { threw = true; error = caught; }
    if (this.negated) { check(!(threw && expectedMatcher(expected, error)), true, `did not expect throw ${String(error)}`); return; }
    assert.ok(threw, "expected function to throw");
    assert.ok(expectedMatcher(expected, error), `error did not match ${String(expected)}: ${String(error)}`);
  }
}
export function expect(actual: unknown): Expectation { return new Expectation(actual); }

import test from "node:test";
import assert from "node:assert/strict";
import { countWords } from "../src/wordcount.mjs";

test("counts words separated by one space", () => {
  assert.equal(countWords("hello world"), 2);
});

test("counts a single word", () => {
  assert.equal(countWords("one"), 1);
});

test("counts words separated by repeated spaces", () => {
  assert.equal(countWords("hello   world"), 2);
});

test("counts words separated by mixed whitespace", () => {
  assert.equal(countWords("  hello \t\n world  "), 2);
});

test("returns 0 for whitespace-only input", () => {
  assert.equal(countWords("   \t\n  "), 0);
});

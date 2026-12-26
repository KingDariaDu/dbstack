import test from "node:test";
import assert from "node:assert/strict";
import { countWords } from "../src/wordcount.mjs";

test("counts words separated by one space", () => {
  assert.equal(countWords("hello world"), 2);
});

test("counts a single word", () => {
  assert.equal(countWords("one"), 1);
});

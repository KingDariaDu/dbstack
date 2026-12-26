import test from "node:test";
import assert from "node:assert/strict";
import { checkout } from "../src/cart.mjs";

test("non-member pays subtotal plus tax", () => {
  assert.equal(checkout(1000, false), 1100);
  assert.equal(checkout(500, false), 550);
});

test("non-member zero subtotal", () => {
  assert.equal(checkout(0, false), 0);
});

test("member gets 10% off subtotal before tax", () => {
  // Reported bug: a member buying a 1000-cent item was charged 1100 instead of 990.
  assert.equal(checkout(1000, true), 990);
  assert.equal(checkout(500, true), 495);
  assert.equal(checkout(100, true), 99);
});

test("rejects invalid cents", () => {
  assert.throws(() => checkout(-1, false), RangeError);
  assert.throws(() => checkout(1.5, false), RangeError);
});

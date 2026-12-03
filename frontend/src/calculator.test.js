import assert from "node:assert/strict";
import test from "node:test";
import { calculateResult } from "./calculator.js";

test("calculates the four basic arithmetic operations", () => {
  assert.equal(calculateResult(8, 3, "add"), 11);
  assert.equal(calculateResult(8, 3, "subtract"), 5);
  assert.equal(calculateResult(8, 3, "multiply"), 24);
  assert.equal(calculateResult(8, 2, "divide"), 4);
});

test("rejects division by zero", () => {
  assert.throws(() => calculateResult(8, 0, "divide"), {
    name: "RangeError",
    message: "Cannot divide by zero.",
  });
});

test("rejects invalid numbers, unsupported operations, and overflow", () => {
  assert.throws(() => calculateResult(Number.NaN, 1, "add"), TypeError);
  assert.throws(() => calculateResult(1, 1, "modulo"), /supported calculator operation/);
  assert.throws(() => calculateResult(Number.MAX_VALUE, 2, "multiply"), RangeError);
});

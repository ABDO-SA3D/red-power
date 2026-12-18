const { test } = require("node:test");
const assert = require("node:assert/strict");
const { calculateTotalCents, usdToEgpCents } = require("../money.js");

test("adds configured payment fees using integer piastres", () => {
  assert.equal(calculateTotalCents(47.99, 5), 5299);
  assert.equal(calculateTotalCents(23.99, 0), 2399);
});

test("converts USD to EGP cents with a supplied rate", () => {
  assert.equal(usdToEgpCents(5, 50.25), 25125);
});

test("rejects invalid price and conversion values", () => {
  assert.throws(() => calculateTotalCents(-1, 0));
  assert.throws(() => usdToEgpCents(5, 0));
});

import assert from "node:assert/strict";
import test from "node:test";
import { updateProductStock } from "./api.js";

test("sends a stock update and returns the updated product", async (t) => {
  const originalFetch = globalThis.fetch;
  const updatedProduct = { id: 102, stock_quantity: 0 };
  let requestUrl;
  let requestOptions;

  globalThis.fetch = async (url, options) => {
    requestUrl = url;
    requestOptions = options;
    return { ok: true, json: async () => updatedProduct };
  };
  t.after(() => {
    globalThis.fetch = originalFetch;
  });

  const result = await updateProductStock(102, 0);

  assert.equal(requestUrl, "http://127.0.0.1:8001/api/products/102/stock");
  assert.equal(requestOptions.method, "PUT");
  assert.deepEqual(JSON.parse(requestOptions.body), { stock_quantity: 0 });
  assert.equal(result.stock_quantity, 0);
});

test("reports missing products and invalid stock quantities clearly", async (t) => {
  const originalFetch = globalThis.fetch;
  t.after(() => {
    globalThis.fetch = originalFetch;
  });

  globalThis.fetch = async () => ({ ok: false, status: 404 });
  await assert.rejects(updateProductStock(999, 4), /product could not be found/i);

  globalThis.fetch = async () => ({ ok: false, status: 422 });
  await assert.rejects(updateProductStock(102, -1), /whole-number stock quantity/i);
});

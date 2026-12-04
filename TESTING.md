# Automated testing record

This matrix tracks the latest completed test run. Update the execution date and statuses from actual test output after each relevant change.

## Run the checks

From the repository root on Windows:

```powershell
Set-Location backend
.\.venv\Scripts\python.exe -m pytest -v
Set-Location ..\frontend
npm test
npm run build
```

## Product and inventory scenario matrix

| Area | Scenario | Automated test | Latest status |
|---|---|---|---|
| Health | Health endpoint returns the expected status payload. | `test_health_check` | PASS |
| Listing | Default product list returns the seeded products. | `test_list_products` | PASS |
| Listing | Inactive products are excluded from listing. | `test_list_products_filters_inactive_products` | PASS |
| CORS | Configured local frontend origin is allowed. | `test_frontend_port_5180_is_allowed_by_cors` | PASS |
| Search | Product-name search returns a matching product. | `test_search_products` | PASS |
| Search | Search is case-insensitive and trims whitespace (2 input cases). | `test_search_products_is_case_insensitive_and_trims_whitespace` | PASS |
| Search | Search with no match returns an empty list. | `test_search_products_returns_empty_list_when_no_product_matches` | PASS |
| Details | Existing product details return the complete product fields. | `test_product_details_returns_existing_product` | PASS |
| Details | Unknown product details return 404. | `test_product_not_found` | PASS |
| Low stock | Explicit threshold returns active products at or below it. | `test_low_stock_products` | PASS |
| Low stock | Default threshold includes the boundary and excludes inactive products. | `test_low_stock_default_threshold_includes_boundary_and_active_products` | PASS |
| Low stock | Zero threshold returns zero-stock products. | `test_low_stock_products_at_zero_threshold` | PASS |
| Low stock | Negative threshold is rejected with 422. | `test_low_stock_products_rejects_negative_threshold` | PASS |
| Stock update | Updated quantity is returned and reflected in detail, listing, and low-stock views. | `test_update_product_stock_returns_updated_product_and_updates_views` | PASS |
| Stock update | Negative, fractional, float, string, boolean, and null quantities are rejected (6 input cases). | `test_update_product_stock_rejects_invalid_quantities` | PASS |
| Stock update | Updating an unknown product returns 404. | `test_update_product_stock_returns_404_for_missing_product` | PASS |

## RAG vector-store scenarios

| Area | Scenario | Automated test | Latest status |
|---|---|---|---|
| Ingestion and retrieval | Ingest documents and retrieve the relevant vector record with metadata. | `test_ingest_and_query_returns_relevant_persisted_document` | PASS |
| Ingestion access | Ingestion is disabled without a configured key and rejects an incorrect key. | `test_ingestion_requires_configured_key`, `test_ingestion_rejects_incorrect_key` | PASS |
| Ingestion validation | Duplicate document IDs in one request are rejected. | `test_ingestion_rejects_duplicate_document_ids` | PASS |
| Metadata | Documents without metadata can be ingested and return an empty metadata object. | `test_ingestion_without_metadata_uses_empty_metadata_response` | PASS |
| Empty index | Search on an empty collection returns an empty list. | `test_query_returns_empty_results_when_collection_is_empty` | PASS |
| Query validation | Empty query and out-of-range `top_k` values are rejected (3 input cases). | `test_query_rejects_invalid_input` | PASS |
| Persistence | Indexed content remains searchable from a fresh backend process using the same Chroma directory. | Two-process local smoke check | PASS |

## Playwright MCP end-to-end scenarios

Run these browser scenarios against a local frontend and backend using Playwright MCP. Use a fresh local backend process for stock-mutation scenarios; stock updates modify only the in-memory catalogue for that process. Do not run mutation scenarios against production or shared data.

| ID | Scenario | Steps and expected result | Latest status |
|---|---|---|---|
| UI-01 | Initial product catalogue | Open the store page; loading state clears and the active seeded products appear in the table. | PASS — 2026-12-04 |
| UI-02 | Product search | Search with mixed case and surrounding whitespace for a known product; matching product remains visible. | PASS — 2026-12-04 |
| UI-03 | No search results | Search for a name with no match; the no-products empty state appears without an error. | PASS — 2026-12-04 |
| UI-04 | Low-stock view and threshold boundary | Select Low stock; products at or below the threshold appear. Set threshold to zero; only zero-stock products appear. | PASS — 2026-12-04 |
| UI-05 | Update stock from the table | Set a product's stock to zero and save; the updated quantity is visible, and the product is included in the zero-threshold low-stock view. | PASS — 2026-12-04 |
| UI-06 | Reject invalid stock input | Enter a negative or fractional stock quantity and save; a validation message appears and no successful update is shown. | PASS — 2026-12-04 |
| UI-07 | Reject invalid low-stock threshold | Enter a negative, fractional, or empty threshold; the validation alert appears instead of successful low-stock results. | PASS — 2026-12-04 |
| UI-08 | Backend unavailable | With the local frontend open and the backend unavailable, verify that the product-load error is visibly announced. Do not stop a backend process not started for the test. | PASS — 2026-12-04 |
| UI-09 | Calculator arithmetic | Open Calculator, enter 8 + 3 =, and verify the display shows 11. | PASS — 2026-12-04 |
| UI-10 | Calculator division by zero | Enter 8 ÷ 0 =; verify the error display and explanatory alert appear. | PASS — 2026-12-04 |
| UI-11 | Calculator navigation | Open Calculator from the store page and use its back link; verify the store page returns. | PASS — 2026-12-04 |

## Latest execution

Date: 2026-12-04

| Check | Command | Result |
|---|---|---|
| Backend API suite | ` .\.venv\Scripts\python.exe -m pytest -v` (from `backend`) | PASS — 31 passed, 0 failed; 4 dependency/test-fixture deprecation warnings |
| Frontend unit tests | `npm test` (from `frontend`) | PASS — 5 passed, 0 failed, 0 skipped |
| Frontend production build | `npm run build` (from `frontend`) | PASS |
| Playwright MCP E2E | MCP browser navigate/snapshot/fill/click/console workflows against `http://127.0.0.1:5180`; UI-01 through UI-11 | PASS — 11 passed, 0 failed, 0 skipped |
| Chroma persistence smoke test | Two Python processes ingest and then query the same temporary `CHROMA_PERSIST_DIRECTORY` | PASS — document retrieved after process restart |

Failed scenarios: none remaining. Initial focused RAG runs exposed test-fixture compatibility issues with Chroma 1.x; the fixture was updated to implement Chroma's embedding-function query interface, then the full backend suite passed. Pending scenarios: none. Blocked scenarios: none. Skipped scenarios: none.

Pytest emitted the existing Starlette `anyio.abc.BlockingPortal` deprecation and three Chroma warnings from the test-only custom embedding function's legacy configuration path. Installing the initially selected Chroma 0.6.3 required unavailable Microsoft C++ build tools on the active Python 3.13 environment; the dependency was changed to Chroma 1.5.9, which installed successfully with available wheels. A first standalone smoke-test cleanup hit a Windows file lock because the Chroma client was still open; the persistence check was rerun in separate processes and passed, and the temporary test directory was cleaned up.

Playwright MCP execution was performed on 2026-12-04 against the local frontend at `http://127.0.0.1:5180` and local backend at `http://127.0.0.1:8001`. The browser navigated, captured accessibility snapshots, filled inputs, clicked controls, and verified visible outcomes for UI-01 through UI-11. UI-05 mutated the seeded in-memory stock for Wireless Headphones to `0`; the backend process was subsequently stopped, so the mutation was not persisted. UI-08 stopped the backend process started for this run, reloaded the frontend, and observed the visible `Failed to fetch` product-load alert. Material console warnings included a missing `/favicon.ico` 404 and expected `ERR_CONNECTION_REFUSED` messages after the backend was stopped. Neither indicates a product-calculation or navigation defect.

## Failure handling

When a case fails, record the failing test and observed result, make a focused correction, rerun the affected test, and then rerun the complete relevant suite before marking the case PASS. Keep failed or not-yet-run cases explicitly marked rather than treating them as passed.

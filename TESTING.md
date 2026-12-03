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

## Latest execution

Date: 2026-12-03

| Check | Command | Result |
|---|---|---|
| Backend API suite | `\.venv\Scripts\python.exe -m pytest -v` (from `backend`) | PASS — 22 passed, 0 failed |
| Frontend unit tests | `npm test` (from `frontend`) | PASS — 5 passed, 0 failed |
| Frontend production build | `npm run build` (from `frontend`) | PASS |

Failed scenarios: none. Pending scenarios: none. Skipped scenarios: none.

Pytest emitted one dependency deprecation warning from Starlette about `anyio.abc.BlockingPortal`; it did not fail a test.

## Failure handling

When a case fails, record the failing test and observed result, investigate the cause, make a focused correction, rerun the affected test, and then rerun the complete relevant suite before marking the case PASS. Keep failed or not-yet-run cases explicitly marked rather than treating them as passed.

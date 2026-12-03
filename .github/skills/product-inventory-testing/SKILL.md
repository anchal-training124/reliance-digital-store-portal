---
name: product-inventory-testing
description: Plan, execute, troubleshoot, and track product/inventory tests, including regression coverage and status reporting. Use when validating product APIs, inventory changes, or a release.
---

# Product and Inventory Testing

Use this skill to make test coverage and execution status explicit for the Reliance Digital Store Operations project. Follow the project guidance in [Copilot instructions](../../copilot-instructions.md) and keep the persistent scenario matrix and latest run in [TESTING.md](../../../TESTING.md).

## Workflow

1. **Establish scope and baseline**
   - Restate the requested behavior and acceptance criteria.
   - Inspect the relevant implementation, existing tests, and `TESTING.md` before adding or repeating tests.
   - Trace the behavior from the frontend request through the FastAPI route and service to the response and visible result.
   - Identify applicable positive, negative, boundary, and regression cases. Do not treat documented-only behavior as implemented.

2. **Prepare focused tests**
   - Extend the existing test files and fixtures before adding new test infrastructure.
   - Use deterministic product data. Isolate changes to the in-memory catalogue with fixtures or monkeypatching so tests are independent and do not leak state.
   - Cover relevant product and inventory behavior:
     - Listing returns the expected response shape and excludes inactive products.
     - Search finds matching product names case-insensitively, handles surrounding whitespace, and returns an empty list for no match.
     - Product details return the requested existing product and a clear 404 for an unknown ID.
     - Low-stock results use the default and explicit thresholds, include the `stock_quantity <= threshold` boundary, exclude inactive products, handle zero, and reject negative thresholds.
     - Stock updates accept valid non-negative integers, expose the updated quantity through affected views, reject invalid values, and return 404 for unknown products.
   - Include health and configured CORS regression checks when changes could affect application startup or request access.
   - Do not add a database, test framework, or dependency unless the requested behavior requires it.

3. **Run checks and investigate failures**
   - Run the narrowest relevant tests first, then the full affected suite and build.
   - From `backend`, run:

     ```powershell
     .\.venv\Scripts\python.exe -m pytest -v
     ```

   - From `frontend`, run:

     ```powershell
     npm test
     npm run build
     ```

   - For each failure, capture the failing test and observed result, trace the root cause, and make the smallest in-scope correction. Do not skip tests, weaken assertions, or mark unexecuted tests as passed to make the suite green.
   - After a correction, rerun the failing test and then the full relevant suite. If a failure cannot be resolved safely, leave it marked failed or blocked and explain the evidence and next action.

4. **Record progress and results**
   - Keep work tasks marked pending, in progress, blocked, or done while testing is underway. Use a session task tracker when available; otherwise include progress in the final report.
   - Update `TESTING.md` from actual command output with the execution date, exact commands, scenario/test names, passed/failed/pending/skipped statuses, totals, and material warnings.
   - Distinguish test results from build results. A successful build does not prove a test passed.
   - Report files changed, checks run, failures investigated, corrections and reruns, and any remaining work.

## Project-specific constraints

- The catalogue is in memory. Do not claim stock updates persist across backend process restarts.
- Preserve existing endpoint contracts, active-product filtering, search behavior, threshold semantics, and frontend loading/error/empty states.
- Keep CORS limited to the configured local frontend origins.
- Use local deterministic data only; do not use production services, credentials, or personal data in tests.
- Current primary tests are [backend product tests](../../../backend/tests/test_products.py), [frontend API tests](../../../frontend/src/api.test.js), and [calculator tests](../../../frontend/src/calculator.test.js).

## Completion criteria

Testing is complete only when every critical in-scope scenario has an actual recorded result, no unexplained failures remain, relevant regression checks have passed, and `TESTING.md` clearly identifies any pending or skipped coverage.

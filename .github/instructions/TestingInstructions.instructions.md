---
applyTo: "**"
---

# Testing Instructions

Follow these instructions whenever planning, adding, running, or reviewing tests in this repository. Use the actual implementation and existing tests as evidence; do not assume documented or proposed behavior is implemented.

## Plan coverage

1. Restate the behavior and acceptance criteria being tested. Trace relevant user actions, frontend requests, API routes, validation, service logic, and observable responses.
2. Inspect existing tests before adding cases. Reuse existing test files, fixtures, and runners; add only focused cases for uncovered behavior.
3. Cover positive, negative, boundary, and regression scenarios relevant to the change. Use deterministic data and isolate mutations so tests do not depend on execution order or leak changes into other tests.
4. Do not introduce a database, service, dependency, or test framework solely for testing when the existing stack can cover the behavior.

## Product and inventory scenarios

When product APIs or inventory behavior are in scope, consider the applicable scenarios below:

- **Health:** successful status and response payload.
- **Product listing:** successful response shape, active-product filtering, and empty results where applicable.
- **Product search:** a matching name, case-insensitive matching, surrounding whitespace, and no match.
- **Product details:** an existing product returns its fields; an unknown ID returns the expected 404 response.
- **Low stock:** default and explicit thresholds, the inclusive `stock_quantity <= threshold` boundary, zero threshold, active-product filtering, and rejection of negative thresholds.
- **Stock updates:** a valid update (including zero), updated values visible through relevant product views, invalid negative or non-integer values rejected, and an unknown product returning 404.

Keep tests aligned with the current API contracts in `.github/copilot-instructions.md`. Do not test hypothetical endpoints or claim in-memory updates persist across backend process restarts.

## Execute and track results

- Run the narrowest relevant tests first, then run the full affected regression suites and build checks before reporting completion.
- For backend tests, run from `backend`:

  ```powershell
  .\.venv\Scripts\python.exe -m pytest -v
  ```

- For frontend tests and the production build, run from `frontend`:

  ```powershell
  npm test
  npm run build
  ```

- Record results in `TESTING.md`: execution date, exact commands, scenario/test names, passed/failed/pending/skipped status, totals, and material warnings.
- Update statuses only from actual command output. A successful build is not a passing test, and an unexecuted or skipped scenario must never be reported as passed.
- While work is active, keep completed, in-progress, blocked, and pending tasks clear in the task tracker. Before finishing, list modified test/documentation files and any remaining action.

## Investigate failures

When a test fails:

1. Preserve the failure output and identify the failing test, expected result, and observed result.
2. Trace the cause through the implementation and test setup. Check for shared mutable state, order dependence, incorrect fixtures, and regressions before changing assertions.
3. Make the smallest in-scope correction. Do not delete, skip, weaken, or rewrite an assertion merely to make the suite pass.
4. Rerun the failed test, then rerun the complete relevant suite and build. Mark the case passed only after the rerun succeeds.
5. If a failure is unrelated or cannot be fixed safely, leave it visible as failed or blocked and explain the evidence and next action.

## Completion criteria and report

Before declaring testing complete:

- Confirm every critical scenario for the change has an executed result.
- Confirm existing listing, search, product-detail, and low-stock behavior remains covered when inventory/API changes are made.
- Report actual test and build commands, pass/fail/skip totals, warnings, failures investigated, corrections and reruns, pending scenarios, and modified files.
- Summarize the result in `TESTING.md` so the next developer can distinguish verified coverage from work still required.

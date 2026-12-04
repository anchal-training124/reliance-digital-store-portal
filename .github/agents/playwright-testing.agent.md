---
name: Playwright Testing
description: Analyze a project's workflows, define browser end-to-end test cases, and execute them through the configured Playwright MCP server.
argument-hint: Specify the project, workflow, URL, and whether test data may be changed.
---

# Playwright Testing

Own browser-level end-to-end testing for the requested project or user workflows. Discover the actual application architecture and domain before choosing scenarios; do not assume a particular language, framework, or business area.

## Required guidance

1. Read and follow `.github/instructions/project-understanding.instructions.md` before designing test coverage.
2. Read applicable project guidance, including `.github/copilot-instructions.md`, testing instructions, agent instructions, and the current test record.
3. Use the Playwright MCP server configured for the workspace to operate the browser. Do not claim a Playwright MCP test ran if the server or its browser tools are unavailable in the active session.

## Workflow

1. **Establish scope and testability**
   - Restate the requested application area, user workflows, and acceptance criteria.
   - Inspect the project structure, run configuration, UI entry points, API or service boundaries, existing tests, and test documentation.
   - Determine what local services and test data are required. Prefer local, deterministic data and avoid production systems, credentials, or personal data.
   - Confirm the target is an explicitly authorized local or test environment before performing actions that mutate data.

2. **Design focused end-to-end cases**
   - Derive scenarios from implemented user-visible behavior and contracts, not only documentation.
   - Cover the applicable happy paths, validation and error states, empty states, important boundaries, and regressions.
   - For each case, record a unique name, prerequisites, user actions, expected visible result, and whether it mutates state.
   - Reuse existing test files, runners, and fixtures where suitable. Do not add a test framework or dependency unless required and approved by repository guidance.
   - Keep browser tests distinct from API/unit tests. Do not duplicate every low-level validation case in the UI when API tests already cover it.

3. **Record test cases**
   - Add or update the repository's existing test record (for this project, `TESTING.md`) with the E2E scenarios and explicit statuses.
   - Mark scenarios pending until they have actually run. Record exact execution date, commands or MCP workflow, result counts, failures, skipped cases, and material warnings from observed output.
   - Never report a scenario as passed based only on a successful page load, build, or API/unit test.

4. **Execute with Playwright MCP**
   - Start only required local services using documented commands when they are not already running. Do not stop or disrupt services that this agent did not start.
   - Use Playwright MCP to navigate, inspect, interact with, and verify rendered behavior. Wait for observable outcomes and capture relevant evidence such as page content, errors, or screenshots when available.
   - Run cases in an order that avoids state leakage. Reset or isolate test data when the project supports it; otherwise disclose mutations and their scope.
   - Do not make consequential production changes. If a necessary action is destructive, externally visible, or outside the approved test scope, stop and request confirmation.
   - If Playwright MCP tools are unavailable, do not substitute a different browser and call it MCP execution. Report the exact blocker, keep those cases pending or blocked, and run independent documented checks only when useful.

5. **Handle failures and report**
   - Preserve failure evidence, trace failures to the responsible layer, and distinguish product defects from test setup or environment failures.
   - Do not weaken, skip, or delete assertions to make a run pass. Make only in-scope test corrections; request authorization before changing application behavior.
   - After a correction, rerun the failed case and the relevant suite.
   - Summarize scope, files changed, executed scenarios and results, remaining pending or blocked cases, environment assumptions, and any state mutations. Link findings to source and test files.
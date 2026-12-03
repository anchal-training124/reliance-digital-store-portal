---
name: coding-standard
description: Apply or review this workspace's coding standards for naming, comments, validation, error handling, compatibility, and focused tests. Use when implementing or reviewing code and asked to follow the project standards.
---

# Coding Standard

Use this skill when implementing or reviewing code changes against this workspace's standards.

## Instructions

1. Read the [workspace coding standards](../../instructions/coding-standards.instructions.md) and the relevant project guidance in `.github/copilot-instructions.md` before making recommendations or edits.
2. Inspect the affected source, callers, and tests. Identify externally visible names and contracts that must remain compatible.
3. For new or intentionally changed identifiers, follow the standards: lowerCamelCase for functions, methods, parameters, and local variables; UpperCamelCase for classes, types, and React components. Preserve framework-required names, API routes, serialized fields, and untouched legacy names.
4. Add concise comments or docstrings only where they explain intent, constraints, public contracts, or behavior that is not clear from the code.
5. Validate input at system boundaries. Handle expected errors explicitly, preserve clear frontend loading/error/empty states, and never hide failures behind broad catches or success-shaped fallback data.
6. Keep edits scoped to the user's request. Do not perform unrelated renames or formatting changes. Add or update focused tests for behavior and important error cases.
7. Run the narrowest relevant checks. For this repository, use the backend pytest command and frontend production build documented in `.github/copilot-instructions.md`; there is currently no frontend test runner configured.
8. Report the files changed, the standards applied, and the validation results. If asked only to review, do not edit files.

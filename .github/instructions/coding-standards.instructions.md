---
applyTo: "**"
---

# Coding standards

Follow these standards for code changes in this repository. Preserve existing behavior and use the repository's project guidance in `.github/copilot-instructions.md` for architecture, APIs, dependencies, and validation commands.

## Naming

- Use `lowerCamelCase` for new method/function names, parameters, and local variables in Python and JavaScript.
- Use `UpperCamelCase` (PascalCase) for class, type, and React component names.
- Use the naming style required by external contracts, framework hooks, and serialized data fields. Do not rename existing API routes, JSON fields, or other public identifiers just to change their casing.
- Do not perform style-only renames of untouched legacy identifiers. When changing an existing identifier, preserve compatibility and update its callers and tests.
- Keep constants in the established constant style, such as `API_BASE_URL`.

## Comments and documentation

- Write comments that explain intent, constraints, or non-obvious behavior, not comments that merely repeat the code.
- Keep comments concise and accurate; update or remove comments when the code they describe changes.
- Add docstrings or API documentation for public contracts and non-obvious behavior. Do not add redundant comments to straightforward code.

## Error handling and validation

- Validate untrusted input at the boundary where it enters the system. Use the existing Pydantic/FastAPI validation for backend inputs and explicit HTTP status codes for API failures.
- Handle expected failures explicitly and provide clear, actionable error messages. Preserve frontend loading, error, and empty states when changing data flows.
- Do not silently swallow exceptions, use broad catches that hide failures, or substitute success-shaped fallback data.
- Ensure errors are logged or surfaced through the existing API/UI conventions, and that cleanup such as clearing loading state still occurs on failure.
- Add or update focused tests for new behavior, invalid inputs, and important failure cases.

## Scope and compatibility

- Keep changes focused on the requested behavior and follow existing helpers and patterns.
- Do not reformat or rename unrelated code. Preserve API and data compatibility unless a breaking change is explicitly requested.
- Run the relevant backend tests and frontend build as documented in the repository Copilot instructions.
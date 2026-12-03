---
applyTo: "**"
---

# Project Understanding

Use this workflow when asked to understand, analyze, onboard to, or scope this application. Before planning a feature or changing code, build an evidence-based picture of the relevant project areas. Do not assume the documented design is identical to the implementation.

## Required discovery

1. Read `README.md`, `.github/copilot-instructions.md`, applicable files in `.github/instructions/`, and the selected agent's instructions.
2. Inspect the repository structure and relevant manifests, configuration, source files, and tests. For this application, include the backend routes, models and services; frontend entry point, components and API helpers; and backend tests when the task touches those areas.
3. Trace relevant behavior end to end: user interaction, frontend state and request, API route and validation, service/business logic, response, and UI handling.
4. Verify claims against implementation and tests. Treat documentation as context, not proof. Note contradictions, unverified behavior, and missing information explicitly; do not fill gaps with guesses.

## Analysis checklist

- **Architecture:** Identify application boundaries, entry points, major modules, responsibilities, and how requests and data move between them.
- **Technology stack:** Record languages, frameworks, runtime requirements, dependency managers, important pinned dependencies, and documented local run commands from the repository.
- **API surface:** For relevant endpoints, record HTTP method and path, inputs and defaults, validation, response shape, and important error status codes. Distinguish implemented endpoints from documented or proposed ones.
- **Frontend:** Identify the relevant components and their responsibilities, user actions, API calls, and loading, error, and empty states.
- **Business functionality:** Describe user-visible workflows and the domain rules that govern them, including data ownership, filtering, thresholds, and persistence behavior where applicable.
- **Quality and constraints:** Find relevant tests and build checks, architectural constraints, known configuration mismatches, and limitations that affect the requested work.

For this repository, verify details such as product field validation, active-product filtering, low-stock threshold behavior, the in-memory catalogue, frontend API base URL, backend launch port, and CORS origins from their current source files. Do not treat this list as exhaustive or as a substitute for inspection.

## SDLC3 project-understanding gate

Use project understanding as the analysis baseline before solution design or implementation:

1. Restate the requested outcome and identify scope, affected users or workflows, and constraints.
2. Establish the current behavior and architecture from source and tests.
3. Identify relevant interfaces, dependencies, risks, assumptions, and acceptance criteria that need to remain compatible.
4. Only then proceed to design or implementation, keeping changes within the confirmed scope.

If asked only for Project Understanding, remain read-only: do not modify application code, configuration, tests, or documentation. Report findings and uncertainties instead. If asked to implement as well, use this analysis to guide the change and continue with the applicable project validation instructions.

## Project-understanding report

When the user requests a Project Understanding deliverable, provide a concise report with:

1. **Overview** — purpose and confirmed user-facing capabilities.
2. **Architecture and data flow** — major layers and a representative end-to-end flow.
3. **Technology and local setup** — verified stack, dependencies, and run commands.
4. **API surface** — relevant implemented routes, inputs, behavior, and errors.
5. **Frontend and business rules** — component responsibilities, interactions, and domain behavior.
6. **Testing and constraints** — relevant checks, known gaps or mismatches, and material risks or open questions.

Support project-specific claims with repository file paths or symbols. Label assumptions and unknowns clearly; never present planned, inferred, or documented-only behavior as implemented fact.

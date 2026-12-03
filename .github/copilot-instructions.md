# Copilot instructions

## Project structure and conventions

- The backend is a Python 3.11+ FastAPI application in `backend/app`.
- Define API routes and middleware in `backend/app/main.py`, Pydantic request/response models in `backend/app/models.py`, and product behavior in `backend/app/services/`.
- Keep API responses consistent with the existing models. Use FastAPI and Pydantic validation for invalid inputs and explicit HTTP errors for missing resources.
- The frontend is a React 18 and Vite application in `frontend/src`.
- Keep HTTP requests in `frontend/src/api.js` and UI behavior in React components. Follow the existing hooks and JSX conventions.
- The catalogue is currently in-memory. Do not introduce a database or new infrastructure unless the requested feature requires it.
- Keep dependencies aligned with the pinned versions in `backend/requirements.txt` and `frontend/package.json`; avoid adding dependencies for functionality that can use the existing stack.

## Product and inventory ownership

- Product schema and field validation live in `backend/app/models.py`. `Product` has `id`, `name`, `category`, `price`, `stock_quantity`, and `active`; price must be greater than zero and stock cannot be negative.
- The in-memory catalogue and product behavior live in `backend/app/services/product_service.py`. It supports active-product listing, case-insensitive name search, lookup by ID, active-product low-stock filtering (`stock_quantity <= threshold`), and in-memory stock updates.
- FastAPI routes and CORS configuration live in `backend/app/main.py`. `PUT /api/products/{product_id}/stock` updates an existing product's stock quantity; there are no create, general update, or delete APIs. Catalogue changes are not persisted across backend process restarts.
- The product table, search, and low-stock view live in `frontend/src/App.jsx`. The frontend request helpers live in `frontend/src/api.js`.
- Backend behavior and CORS are covered by `backend/tests/test_products.py`.

## Frontend-backend communication and API surface

- The frontend uses the Fetch API in `frontend/src/api.js`; it expects JSON and throws an error when a response is not successful. Preserve explicit UI loading, error, and empty states when changing this flow.
- Existing backend endpoints:
  - `GET /health` returns the service health status.
  - `GET /api/products?search=...` lists active products; `search` is optional and filters by name.
  - `GET /api/products/low-stock?threshold=...` lists active products at or below the threshold; the default is 5 and values below 0 are rejected.
  - `GET /api/products/{product_id}` retrieves a product or returns 404 when it does not exist.
  - `PUT /api/products/{product_id}/stock` accepts `{"stock_quantity": integer}` and returns the updated product; negative or non-integer quantities are rejected, and unknown products return 404.
- The frontend currently calls the list/search and low-stock endpoints; it does not call the health or product-detail endpoint.
- `frontend/src/api.js` currently uses `http://127.0.0.1:8001`, while the README's documented Uvicorn command defaults to port 8000. Check and keep the frontend API URL, backend launch port, and CORS origins consistent when changing local setup; do not silently broaden CORS.

## Dependencies and quality checks

- Backend dependencies are pinned in `backend/requirements.txt`: FastAPI 0.115.6, Uvicorn 0.34.0, pytest 8.3.4, and httpx 0.28.1. The tests use FastAPI's `TestClient` with pytest.
- Frontend dependencies are pinned in `frontend/package.json`: React and React DOM 18.3.1, Vite 6.0.7, and `@vitejs/plugin-react` 4.3.4.
- Frontend tests use Node's built-in test runner through `npm test` in `frontend/package.json`; use `npm run build` as the production build check. Avoid adding test dependencies unless the change requires them.

## Change and safety expectations

- Inspect relevant code and tests before editing. Make the smallest coherent change that addresses the request, preserve existing behavior, and avoid unrelated refactors.
- Validate inputs at API boundaries and surface loading, error, and empty states explicitly in the UI. Do not silently hide failures or return success-shaped fallbacks.
- Keep CORS limited to the local frontend origins the application needs. Do not broaden network access or add external services without a clear requirement.
- Never add credentials, tokens, personal data, or production endpoints to source code or tests. Use local, deterministic data in tests.
- Avoid destructive commands and broad file or data removal. Preserve unrelated user changes.
- Update directly related documentation when behavior or setup changes. Add focused tests for new behavior and edge cases.

## Validation

Run the backend tests from `backend`:

```powershell
.\.venv\Scripts\python.exe -m pytest
```

Build the frontend from `frontend`:

```powershell
npm run build
```

Run the narrowest relevant checks first, then expand validation when the change affects additional behavior.

---
name: api-model-integration
description: Add a typed frontend API integration with explicit DTO mapping, request lifecycle, cancellation, and errors.
---

# API and model integration

Use only when the feature has an agreed backend/API contract. This frontend
does not yet contain an API service layer.

1. Confirm endpoint, methods, query/body shape, response/error shape,
   authentication expectations, pagination, and cancellation needs.
2. Add request/response DTOs under `src/models/dto/<kebab-case-name>/` only
   when they clarify the wire contract. Keep form and UI types separate.
3. Create a typed domain service under `src/services/api/<domain>/`. Keep
   transport code out of components and avoid untyped generic request
   callbacks.
4. Reuse one configured HTTP client for base URL, auth, and common interceptors.
   Do not duplicate auth/refresh logic between clients.
5. Map DTOs into front-end models only when there is meaningful normalization,
   localization, or derivation. Prefer explicit typed mappers over a generic
   constructor held as `any`.
6. Consume the service from a focused hook or feature controller when it helps
   manage loading, error, empty, and success states. Keep request cleanup in
   `finally`, prevent stale updates, and cancel superseded work.
7. Do not hide failures in fallback values or return success-shaped results.
   Preserve typed error information for the UI and avoid logging sensitive
   payloads.
8. Validate request construction, mapping, loading/error transitions, and
   cancellation with focused tests when a test runner is available. Run
   `npm run lint` and `npm run build`.

Client-side permissions only control UI visibility/navigation. They do not
replace authorization enforced by the backend.

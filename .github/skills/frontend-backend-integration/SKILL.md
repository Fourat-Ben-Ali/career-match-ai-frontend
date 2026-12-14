---
name: frontend-backend-integration
description: Connect an existing React feature to its verified REST contract while preserving the frontend's conventions.
---

# Frontend-backend integration

Use this workflow when a backend endpoint becomes available for an existing
frontend feature. Read `frontend/docs/architecture-guidelines.md`, the
frontend Copilot instructions, the matching frontend feature code, and
`backend-backlog.md` before editing. Reuse the established React Hook Form,
shared controls, Redux auth state, CSS Modules, and barrel conventions.

1. **Verify the API contract.** Confirm method, URL, auth, request/response
   fields, validation errors, pagination, and empty/error behavior against the
   backend DTO/controller and tests. Do not guess payload shapes.
2. **Add data access through the service layer.** Use one configured HTTP
   client and endpoint-specific functions under `src/services/api/<domain>/`.
   Keep fetch logic out of components. Type every request, response, and
   query; map DTOs to frontend models only when data normalization is needed.
3. **Keep types aligned.** Reuse the existing form/model types where they
   match. Put API DTOs under `src/models/dto` and domain/front-end models under
   `src/models/front` only when a meaningful distinction exists. Preserve
   camelCase and represent nullable fields accurately; avoid `any` and unsafe
   casts.
4. **Handle authentication centrally.** Attach the current bearer token using
   the established auth mechanism. On 401, clear the session and route to
   sign-in. Do not store credentials in localStorage or treat protected routes
   as server authorization.
5. **Represent async states explicitly.** Provide loading, success, empty, and
   error UI. Surface API errors instead of replacing them with empty data or
   success messages. Cancel obsolete requests where applicable and avoid stale
   state updates.
6. **Integrate forms safely.** Keep Yup schemas outside component files,
   validate on the client for usability, disable duplicate submissions, map
   field/server errors clearly, and refresh displayed data after a successful
   mutation.
7. **Retire mocks deliberately.** Remove localStorage, in-memory, or sample
   data only for behavior now served by a validated endpoint. Retain explicit
   labels for demo listings, simulated outcomes, and workflows still not
   backed by real external services. Do not imply AI, scraping, or submission.
8. **Validate end to end.** Run focused API/backend tests, frontend lint/build,
   and the feature in a running app. Check authenticated and unauthenticated
   behavior, empty/error states, keyboard use, and responsive presentation
   where the UI changes.
9. **Synchronize status.** Update both `backend-backlog.md` and
   `frontend/docs/frontend-backlog.md` with backend implementation status,
   frontend integration status, validation evidence, and remaining
   limitations.

Do not introduce a second HTTP client, state-management system, form library,
or component architecture when an established project pattern already covers
the feature.

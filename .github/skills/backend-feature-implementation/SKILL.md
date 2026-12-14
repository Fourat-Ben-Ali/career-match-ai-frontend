---
name: backend-feature-implementation
description: Implement and validate a backend feature in this NestJS/PostgreSQL application using its established patterns.
---

# Backend feature implementation

Use this workflow for backend feature work in this repository. First inspect
`backend/src`, the relevant backlog contract, package scripts, existing tests,
and database configuration. Do not copy patterns from another application or
add abstractions until the existing architecture shows they are needed.

1. **Confirm the contract and dependencies.** Identify the frontend surface,
   DTO shape, authentication/ownership requirements, lifecycle states, and
   dependencies in `backend-backlog.md`. Keep demo, simulated, and external
   integration behavior accurately disclosed.
2. **Model persisted data.** Add a TypeORM entity in the owning feature module.
   Define relations, indexes, uniqueness, nullable fields, and deletion
   behavior explicitly. Use a migration for every schema change; keep
   `synchronize` disabled.
3. **Define validated DTOs.** Keep request DTOs with their feature. Apply
   `class-validator` constraints for required fields, bounds, enums, nested
   structures, and cross-field business rules. Never trust frontend
   validation.
4. **Organize the feature.** Use a Nest module with a controller for HTTP
   mapping, service for business rules and transactions, and TypeORM
   repository injection for persistence. Add a custom repository only when a
   query or persistence operation genuinely benefits from one. Avoid generic
   CRUD frameworks and needless layers.
5. **Authorize ownership.** Use the established JWT guard and authenticated
   principal. Scope every user-owned query by the principal's ID; return
   standard 401/403/404 responses without leaking another user's records.
   Client-side route checks are never authorization.
6. **Handle errors consistently.** Use Nest HTTP exceptions for expected
   client/domain errors. Do not swallow failures, return fabricated success,
   or expose stack traces, passwords, reset tokens, or secrets. Preserve
   explicit simulated/sample labels.
7. **Keep API contracts stable.** Use `/api/v1`, camelCase DTOs, ISO
   timestamps, paginated collection envelopes where appropriate, and
   predictable Nest error bodies. Document any justified contract deviation
   in both backlogs.
8. **Test behavior.** Unit-test business rules and boundary validation;
   e2e-test status codes, DTO validation, persistence, auth, ownership, and
   relevant migrations. Tests must not require production secrets or send
   real mail.
9. **Complete and validate.** Run backend build/lint and targeted unit/e2e
   tests, apply migrations to a PostgreSQL test database, and update
   `backend-backlog.md` and `frontend/docs/frontend-backlog.md` with status,
   limitations, and acceptance evidence. A feature is not complete until its
   API and any requested frontend integration both pass validation.

## Repository defaults

- NestJS modules, controllers, injectable services, DTOs, and TypeORM entities
  are the default. Keep feature code cohesive.
- PostgreSQL connection configuration, JWT secrets, and SMTP credentials come
  from environment variables. Never check secrets into source.
- Migrations are checked in and schema synchronization is disabled.
- API authentication uses bearer tokens; hash credentials and store only
  hashed password-reset tokens.
- Use the installed test/build tools. Add dependencies only when required by
  an approved feature and keep the lockfile in sync.

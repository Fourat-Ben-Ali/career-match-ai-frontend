---
name: feature-implementation
description: Implement a frontend feature from clarified requirements through typed UI, data flow, and validation using this project's architecture.
---

# Feature implementation

1. Read `.github/copilot-instructions.md` and the architecture guidelines.
   Inspect the target folders, barrels, package manifest, and existing feature
   patterns before editing.
2. Clarify the behavior, user roles, data contract, responsive states, and
   success/error/empty/loading expectations. Reuse existing shared components.
3. Keep the architecture proportional:
   - Add typed DTOs and a service only if the feature talks to a backend.
   - Add a front-end model only when it maps, normalizes, or derives data.
   - Add a hook only for reusable/stateful behavior, not as a wrapper around
     one expression.
   - Add a router or global store only if the application has that requirement.
4. Put new components in kebab-case folders with `.component.tsx` files.
   Declare React components as typed arrow functions. Keep props in a dedicated
   type file and add exports to the appropriate aggregate barrel, alphabetically.
5. Separate data access, mapping, business rules, and presentation. Never send
   HTTP requests directly from a component. Surface errors explicitly and
   clean up/cancel superseded async work.
6. Use CSS Modules, semantic markup, accessible names, keyboard support, and
   responsive layouts. Avoid adding Sass until the target installs it.
7. Add focused tests only if a runner is configured. Validate the actual
   requirement with `npm run lint` and `npm run build`; test visible responsive
   and accessibility behavior where possible.
8. Report changed areas, validation results, and any dependencies or API
   assumptions that still require confirmation.

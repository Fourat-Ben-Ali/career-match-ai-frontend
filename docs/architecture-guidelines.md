# Frontend Architecture and Development Guidelines

## Scope and reference

These guidelines apply to `frontend`. They use the local reference project at
`C:\Users\Fourat\Desktop\reference\windeco-admin` as architectural evidence, not
as code or dependency instructions to copy verbatim. See the evidence table at
the end.

The reference is a mature Create React App application using React 18,
TypeScript 4.9, React Hook Form, Redux Toolkit, React Router, Axios, Yup,
PrimeReact 9, and SCSS. This frontend is a Vite application using React 19,
TypeScript 6, React Hook Form, React Router, Yup, `@hookform/resolvers`, and
PrimeReact 10. It currently has no API service layer, i18n setup, or test
runner. The app router and a small Redux Toolkit auth store are in place;
registration and login are frontend-only demos. Add other layers only when a
feature needs them, and do not make the reference project's stack a
prerequisite.

## Reference architecture findings

### Structure and feature composition

The reference separates `assets`, domain-oriented `components`, `pages`,
`routers`, `services`, `redux`, `models`, `types`, and `enums` under `src`.
Reusable presentation controls live in `components/gui`; cross-feature
compositions live in `components/shared`; business features are grouped by
domain, for example `components/orders/orders-slope`. `pages` compose feature
components, and feature routers own route composition and route-level
permissions.

The usual data flow is:

1. A page or route composes a domain feature.
2. The feature component uses a service hook and/or store state.
3. A service calls a configured API client.
4. The service converts response DTOs into front-end models where a meaningful
   conversion is needed.
5. The feature renders typed models with shared UI components.

The reference demonstrates the flow, but not every boundary is consistently
enforced. Follow the separation; improve weak typing and error handling rather
than reproducing them.

### Components and shared controls

- Group related components into feature folders and keep reusable controls in
  shared component folders.
- Use a component file plus a colocated style module and focused test where
  appropriate. The reference uses `.component.tsx`, `.component.test.tsx`, and
  `.component.module.scss`.
- Export public components from an aggregate folder barrel. In this frontend,
  add `index.ts` at meaningful grouping levels (for example `components`,
  `shared`, `Form`, and `inputs`), not in every leaf folder. Sort barrel exports
  alphabetically.
- All new React components must be typed arrow functions with a single clear
  responsibility. Put component props in dedicated type files under
  `src/types/props/<kebab-case-name>/`.
- Use existing shared controls for feature forms. Keep field validation,
  labels, disabled/loading states, and accessible error output in the shared
  control where appropriate.

The reference form wrapper at
`src/components/gui/form/Form.component.tsx` accepts `any` and reconstructs
children based on a `name` prop. Its input prop types also use `Function` and
`any`. Do not repeat that implicit child-injection contract. Prefer explicit
typed props and React Hook Form's typed setters/register APIs.

### Forms and validation

The reference uses React Hook Form with Yup resolvers and shared form controls.
For example, `OrderSlopeDetailsForm.component.tsx` creates a typed
`useForm<OrderSlopeFormFields>`, wires a Yup resolver, and passes `errors` and
`setValue` to shared controls. It also defines its Yup schema inside the
component; this project explicitly requires schemas to live outside component
implementation files. Keep form values in `src/types/form/<feature>/` and
schemas in a feature validation/schema module. Reuse an existing schema or
shared form control before creating another one.

Yup and `@hookform/resolvers` are installed for registration validation. Keep
their versions and the lockfile synchronized when changing dependencies.
Preserve strong `FieldValues`, `FieldPath`, and `UseFormSetValue` typing. Avoid
broad `Function`, `any`, and casts; isolate any unavoidable library-boundary
conversion in a small typed helper.

Use one source of truth for each field. Avoid effects that mirror derived
props into duplicate state. Define reset, external value synchronization,
dirty/validation behavior, error display, and disabled/loading states
explicitly. Ensure labels point to the rendered input and errors are announced
or associated with it when practical.

### Types, enums, models, and DTOs

- Keep reusable types in `src/types`, organized into one named folder/file per
  type where the surrounding structure supports it. Export public types from
  the appropriate aggregate barrel.
- Use `import type` for type-only imports. Prefer `type` aliases for object
  shapes and use generics where they preserve real relationships.
- Put enums in `src/enums/<kebab-case-name>/` and export them from
  `src/enums/index.ts`. Use descriptive enum member names and avoid magic
  strings where a domain enum is warranted.
- Put API DTOs under `src/models/dto` and front-end/domain models under
  `src/models/front` if a transformation or normalization is needed. Keep form
  values in `src/types/form`, separate from API contracts.
- Do not add a model class solely to wrap a DTO. When mapping is necessary,
  make the mapping explicit and typed; do not use a constructor stored in
  `any` as a dynamic mapper.

The reference's `OrderDTO` and `Order` show the DTO-to-model distinction and
defaulting/localization behavior. Its generic `Page` model accepts a
`target?: any`; avoid this unsafe dynamic construction. Use a typed mapper or
explicit constructors instead.

### Services, async state, and errors

When a feature has a backend:

- Keep HTTP calls out of components. Put endpoint-specific operations in a
  service module under `src/services/api/<domain>/`.
- Use a configured HTTP client for base URL, headers, authentication, and
  interceptors. Type request and response data, query parameters, and service
  results.
- Keep API communication, DTO mapping, business rules, state, and rendering
  separate. Use a custom hook only when it provides meaningful feature-level
  async state or reusable behavior.
- Represent loading, success, empty, and error states explicitly. Do not turn
  errors into success-shaped defaults or silently swallow them.
- Use `finally` for cleanup, cancel obsolete requests when the operation can
  be superseded, and avoid stale updates after a component unmounts.
- Treat client-side route/element permissions as UI gating only; authorization
  must also be enforced by the server.

The reference has useful centralized Axios clients and domain services, but
`ApiConfigurator` duplicates the primary client's interceptors. Its `useHttp`
hook accepts `Function` and `unknown[]`, catches `any`, and returns errors as
data. Its order service uses a shared cancellation token and clears it on the
success path. Preserve the centralization and cancellation intent, but improve
typing, cleanup, and error semantics.

The app router is implemented under `src/routers`. This frontend does not yet
have an API `services` implementation; create one only when a real backend
integration requires it, and do not add placeholder layers.

### State, routing, authentication, and permissions

The reference combines Redux Toolkit slices in `redux/store.ts`, and its
application router switches between authenticated and unauthenticated route
trees. Feature routers gate routes and UI sections with permission enums and a
roles hook. These are patterns to adapt if this application gains those
requirements. Redux Toolkit is used only for the agreed app-wide mock-auth
state; keep local UI state local. The current client-side route gate is demo
UX, not server authorization. Keep mock-session persistence behind typed
state/storage helpers and surface browser-storage failures.

The reference's permission checks run in the client. They improve navigation
and UX, but are not a security boundary. Do not claim that a hidden route or
button protects an API operation.

### Hooks, performance, and data derivation

- Keep hooks at component top level and provide complete dependency arrays.
- Use `useCallback` for nontrivial callbacks when stable identity matters, such
  as callbacks passed to memoized children or subscriptions. Do not wrap every
  function by default.
- Use `useMemo` for expensive derived data or when stable identity prevents
  unnecessary work. Do not memoize trivial values.
- Calculate render-only derived values during render rather than synchronizing
  them through an effect.
- Avoid duplicate state and stale closures. Effects should synchronize with
  external systems, not serve as a general dataflow mechanism.

Some reference components have incomplete dependencies (for example, callback
and effect dependency arrays in `B2BCustomers.page.tsx` and the slope form).
Use them as evidence of feature composition, not as a reason to suppress
exhaustive-deps warnings.

### Styling, accessibility, and responsive design

Use the existing CSS Modules and PrimeReact theme in this frontend. The
reference uses SCSS Modules, global SCSS variables, and PrimeReact `:global`
selectors; this frontend does not currently have Sass in its dependencies.
Prefer `.module.css` and existing CSS tokens here. Add a styling dependency
only when the implementation requires it and the manifest/lockfile are updated.

Use shared design tokens when present, avoid duplicated rules and arbitrary
fixed dimensions, and make layouts mobile-first or otherwise responsive.
Maintain keyboard access, visible focus, semantic labels, adequate contrast,
and no unintended horizontal overflow. Validate at representative phone,
tablet, and desktop sizes for visible feature changes.

### Imports, aliases, and barrels

- Keep import groups consistent: external packages, configured project aliases,
  then local relative imports. Use aliases only when configured in both
  TypeScript and Vite.
- Keep public exports in aggregate `index.ts` files and sort each barrel
  alphabetically. Do not add an `index.ts` to every leaf component folder.
- Avoid circular exports and importing internals through an unrelated public
  barrel.
- Helpers belong under `src/helpers`; export reusable helpers from the
  `src/helpers/index.ts` barrel.

### Testing and validation

The reference uses Jest and React Testing Library, colocates component tests,
has shared render helpers under `src/__tests__/helpers`, and configures
coverage thresholds in its package manifest. This frontend currently has no
test script or test dependencies. Do not assume Jest is available; add a
runner only when the project chooses one.

For changes in this frontend, run the smallest applicable existing checks:

- `npm run lint`
- `npm run build` (includes the TypeScript project build)

Add focused tests when a test runner is configured. Cover introduced behavior
and important edge cases rather than implementation details. For UI changes,
also check keyboard access, responsive layout, and browser console/runtime
errors when a browser validation path is available.

## Feature development lifecycle

1. **Analyze requirements.** Clarify user-visible behavior, entities,
   permissions, reusable controls, API contracts, and loading/error/empty/
   success states. Inspect current code before creating files.
2. **Define contracts.** Add only required DTOs, domain models, enums,
   constants, form-value types, and component props in their dedicated folders.
3. **Implement data access.** If the feature uses a backend, define typed API
   operations in the service layer and map DTOs only where needed.
4. **Implement business behavior.** Add a focused hook or state layer only if
   reusable or stateful behavior warrants it. Keep errors and request cleanup
   explicit.
5. **Implement forms.** Define typed values and an external validation schema
   when validation is required. Use React Hook Form and the shared form
   components.
6. **Implement UI.** Build small arrow-function components in the appropriate
   feature folder, put props in dedicated type files, and add responsive
   module styles.
7. **Assemble and expose.** Compose the feature in its page/router as required
   and update only the relevant aggregate barrels.
8. **Validate.** Run lint/build and focused tests if configured. Check
   accessibility, responsive behavior, form validation, and all async states.

## Reference evidence

Paths below are relative to
`C:\Users\Fourat\Desktop\reference\windeco-admin`.

| Area | Evidence |
| --- | --- |
| Project layers | `src/components`, `src/pages`, `src/routers`, `src/services`, `src/redux`, `src/models`, `src/types`, `src/enums` |
| React Hook Form wrapper | `src/components/gui/form/Form.component.tsx:1-26` |
| Form component barrel | `src/components/gui/form/index.ts:1-26` |
| Reusable input | `src/components/gui/form/inputs/form-input-text/FormInputText.component.tsx:9-69` |
| Input props | `src/types/props/form-input-props/FormInputProps.type.ts:1-26` |
| Form feature integration | `src/components/orders/orders-slope/order-slope-details-form/OrderSlopeDetailsForm.component.tsx:27-85, 206-290` |
| Feature test | `src/components/orders/orders-slope/order-slope-details-form/OrderSlopeDetailsForm.component.test.tsx:1-90` |
| Axios client | `src/services/api/Api.ts:10-28, 37-85, 88-125` |
| Domain service | `src/services/api/orders/Orders.service.ts:23-32, 56-80` |
| Async hook | `src/services/hooks/use-http/useHttp.hook.ts:5-39` |
| DTO | `src/models/dto/orders-dto/orderDTO.model.ts:4-35` |
| Front-end model mapping | `src/models/front/order/Order.model.ts:60-80, 99-117` |
| Page model | `src/models/front/page/Page.model.ts:1-14` |
| Store composition | `src/redux/store.ts:7-18` |
| Auth routing | `src/routers/app-router/AppRouter.router.tsx:9-23` |
| Permission routes | `src/routers/orders-router/OrdersRouter.router.tsx:18-60` |
| Role checks | `src/services/hooks/use-roles/useRoles.hook.ts:13-37` |
| Design variables | `src/assets/layout/_variables.scss:2-18` |
| Test tooling | `package.json:7-20, 122-143` |

# Frontend development instructions

Read [the architecture guidelines](../docs/architecture-guidelines.md) and
follow the relevant skill in `.github/skills` before making substantial
feature, form, or API changes.

## Project conventions

- Work within the existing Vite/React 19/TypeScript 6 frontend. The Windeco
  Admin project is a reference for architecture, not a source of dependencies
  or code to copy.
- Put reusable code under the existing `src` domains: `components`, `types`,
  `enums`, `models`, `helpers`. Add a new root domain such as `services` only
  when a real feature requires it.
- Components are typed arrow functions in kebab-case component folders, with
  `.component.tsx` filenames. Keep each component focused.
- Put props and reusable types in dedicated files under
  `src/types/props/<kebab-case-type>/`; use `import type`.
- Reuse controls exported from `components/shared/Form`. Do not use raw
  third-party inputs in feature forms when an appropriate shared control exists.
- Keep shared helpers under `src/helpers` and export them through
  `src/helpers/index.ts`.
- Public exports belong in aggregate barrels (`components`, `shared`, `Form`,
  `inputs`, `types`, `helpers`). Do not create an `index.ts` in every leaf
  folder. Sort barrel exports alphabetically.
- Keep TypeScript and Vite aliases synchronized. Use CSS Modules and responsive
  layouts; Sass is not currently installed. Use `app-state/*` for imports from
  `src/redux` so the alias does not shadow the Redux package name.
- Avoid `any`, `Function`, broad catches, silent fallbacks, and unnecessary
  assertions. Surface failures and represent loading/error/empty/success states
  explicitly.
- Keep hook dependencies complete. Use `useCallback`/`useMemo` when they
  prevent meaningful work or unstable identity, not mechanically.
- Validation schemas must be outside component implementation files. Yup and
  its React Hook Form resolver are installed for registration; keep dependency
  versions and the lockfile synchronized.
- The app router and a small Redux Toolkit auth store exist; do not assume an
  API service layer, i18n, or test runner exists. Add only the layer required
  by an agreed feature and keep client-side checks separate from server
  authorization.

## Verification

Run `npm run lint` and `npm run build` for frontend changes. The build performs
the TypeScript check. Add and run focused tests if/when a test runner is
configured. For UI changes, verify keyboard access, responsive layout, and
runtime behavior where possible.

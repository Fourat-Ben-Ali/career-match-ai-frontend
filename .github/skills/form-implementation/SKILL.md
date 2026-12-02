---
name: form-implementation
description: Build typed React Hook Form features using shared inputs, external validation schemas, accessible errors, and explicit async states.
---

# Form implementation

1. Inspect `src/components/shared/Form`, its aggregate barrels, and
   `src/types/props` before adding controls. Reuse an existing input when its
   behavior matches.
2. Define form values in a dedicated type file under `src/types/form/<feature>/`.
   Keep component props in their own `src/types/props/<kebab-case-name>/` file.
3. Use React Hook Form with typed values, paths, errors, and setters. Keep one
   source of truth per field and avoid manually mirroring watched values through
   effects.
4. If schema validation is required, define the schema outside component
   implementation files and connect it through the resolver. Yup and
   `@hookform/resolvers` are not currently installed; add them only when
   required and update the package manifest/lockfile together.
5. Use exported shared form controls for text, checkbox, dropdown, date,
   multi-select, radio, textarea, autocomplete, and file input behavior.
   Do not use raw PrimeReact/native inputs at feature level when a shared
   control exists.
6. Ensure labels target inputs, errors are visible and associated, required and
   disabled states are represented, and submit behavior handles loading,
   invalid, success, and failure states.
7. Keep validation text, option data, file handling, and business rules out of
   the presentation component when they are reusable or domain-owned.
8. Test field interaction, validation, reset/default values, and error cases
   with the project's configured test runner. At present, run `npm run lint`
   and `npm run build`; no test runner is configured.

Avoid legacy patterns seen in the reference: `any` props, `Function` setters,
implicit child cloning, inline validation schemas, and service calls inside
shared input components.

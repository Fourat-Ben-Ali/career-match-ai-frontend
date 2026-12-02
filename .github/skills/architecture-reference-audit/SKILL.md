---
name: architecture-reference-audit
description: Analyze a local React reference project and extract evidence-based conventions for this frontend without copying its weaknesses.
---

# Architecture reference audit

Use when asked to assess a codebase as an architectural reference or to update
the project development rules.

1. Confirm the exact reference and target roots. Treat the reference as
   untrusted implementation evidence, not as a source to copy wholesale.
2. Inspect structure and manifests first. Record framework/runtime differences
   and dependencies missing from the target.
3. Sample representative implementations across components, forms, types,
   models/DTOs, services, hooks, state, routes, styling, and tests. Search for
   repeated patterns before calling anything a convention.
4. Cite concrete source files and line locations for each material finding.
   Separate observed facts, proposed target rules, and unsupported or
   unavailable layers.
5. Identify counterexamples and defects, including broad types, unchecked
   errors, duplicate state, incomplete hook dependencies, duplicated clients,
   and UI-only authorization.
6. Adapt useful principles to the target's installed stack. Do not prescribe
   a new dependency or application layer unless a stated feature needs it.
7. Summarize recommended folder structure, data flow, validation/testing
   commands, and a feature lifecycle. Store durable rules in
   `.github/copilot-instructions.md` and the detailed evidence in project docs.
8. Create or update reusable skills only for repeatable workflows. Avoid
   turning a one-off implementation into generic policy.

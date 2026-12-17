# CareerMatch AI Frontend Backlog

See the [remaining feature backlog](../../remaining-backlog.md) for live integrations, AI features and follow-up work.

This backlog tracks the frontend-first implementation. Each feature is handled
individually; implementation does not begin until its plan is approved, and a
feature is not completed until the user approves its validated result.

Implementation statuses: TODO, PLANNING, APPROVED FOR DEVELOPMENT, IN PROGRESS,
TECHNICALLY VALIDATED, AWAITING USER APPROVAL, COMPLETED.

## Current priority

- **High priority:** Feature 13, LaTeX Template Management, is technically
  validated and awaits final user approval; it is a prerequisite for Feature 14.
- **Completed:** Feature 14, AI Resume Builder, and Feature 15, Application
  Assistant, are technically validated and approved. Feature 14 work began at
  the user's direction while Feature 13's final approval remained pending.
- **Awaiting user approval:** Feature 16, Application Tracker, is technically
  validated; its plan was approved before development.
- **Backend integration:** implementation is tracked in the repository-root
  [backend-backlog.md](../../backend-backlog.md). PostgreSQL + TypeORM and
  environment-configured SMTP were selected for this phase. Frontend-only
  validation/approval history above is retained; API integration progress is
  tracked separately below.

| ID | Feature | Description | Dependencies | Implementation status | Technical validation | User approval | Remaining issues |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 01 | Application Foundation | Routing, public/protected layouts, shared design system and controls, feedback states, responsive navigation. | None | COMPLETED | Passed: lint, build, browser | Approved | Mock authentication gating was added in Feature 04; later feature routes remain placeholders. |
| 02 | Landing Page | Platform presentation, workflow, features, calls to action, and auth navigation. | 01 | COMPLETED | Passed: lint, build, browser | Approved | Login is available as a client-only mock in Feature 04. |
| 03 | Registration | Validated registration form with password visibility and login navigation. | 01 | COMPLETED | Passed: lint, build, browser | Approved | Client-only validation; no account data is sent or saved. |
| 04 | Login | Validated login, remember me, mock authentication, recovery link, dashboard redirect. | 01 | COMPLETED | Passed: lint, build, browser | Approved | Client-only mock; no real credential verification or server authorization. |
| 05 | Password Recovery | Forgot/reset password pages with validation and confirmation states. | 01, 04 | COMPLETED | Passed: lint, build, browser | Approved | Client-only simulation; no email, token verification, or password changes are sent or saved. |
| 06 | Dashboard & Application Layout | Responsive authenticated navigation, dashboard metrics, recent activity, and quick actions. | 01, 04 | COMPLETED | Passed: lint, build, browser (route gate, dashboard, quick actions, sign-out, responsive layouts) | Approved | Metrics and activity remain empty until their corresponding dashboard data sources are connected. |
| 07 | Candidate Profile | Editable candidate information, experience, education, skills, languages, certifications, and projects. | 06 | COMPLETED | Passed: lint, build, browser (validation, repeatable sections, local save/reload, responsive layouts) | Approved | Profile data is saved only in this browser; no backend sync. |
| 08 | CV Management | PDF upload, validation, progress, preview, text extraction, correction, and CV management. | 06, 07 | COMPLETED | Passed: lint, build, browser (PDF validation, preview, correction, removal, and 320px responsive layout) | Approved | Private PDF storage and optional Ollama review are live. OCR remains open. |
| 09 | Job Preferences | Candidate job titles, locations, contract, experience, work mode, salary, relocation, and discovery settings. | 06 | COMPLETED | Passed: lint, build, browser (save/reload, Discovery handoff, stacked fields, and 320px responsive layout) | Approved | Preferences remain local to this browser; no backend sync or alerts. |
| 10 | Job Discovery & Sources | Source configuration, mock discovery, progress, availability, synchronization, and async states. | 06, 09 | COMPLETED | Passed: lint, build, browser (source validation, mock discovery/synchronization, cancellation, and 320px responsive layout) | Approved | All source availability is unknown; discovery and synchronization are simulations with no external requests or real results. |
| 11 | Matching Job Opportunities | Searchable, filterable, sortable, paginated opportunity list with bookmarks and responsive presentation. | 06, 09, 10 | COMPLETED | Passed: lint, build, browser (search, filters, sorting, bookmarks, pagination, preference-fit estimates, and responsive widths from 320px to 1440px) | Approved | Uses labeled demo listings only; bookmarks are browser-local, and no job source or application link is connected. |
| 12 | Job Details & Matching Analysis | Job details, transparent preference-fit breakdown, sample source disclosure, and demo apply action. | 11 | AWAITING USER APPROVAL | Passed: lint, build, browser (listing-to-detail route, fit breakdown, apply notice, missing-ID state, no console errors, and 320px layout) | Pending final review | Role details are illustrative; sample listings have no external source links, and applying is simulated without submitting an application. |
| 13 | LaTeX Template Management | Template listing, personal upload, validation, preview, default selection, and management. | 06 | AWAITING USER APPROVAL | Passed: lint, build, browser (built-in templates, invalid/valid upload feedback, safe source preview, default persistence after reload, removal confirmation/default fallback, 320px/400px/1440px layouts without horizontal overflow, and no console errors) | Pending final review | Templates and the selected default are browser-local; previews show source only, and LaTeX is not compiled or exported. |
| 14 | AI Resume Builder | Mock personalized CV generation, review/editing, comparison, approval, preview, and sample download. | 07, 08, 12, 13 | COMPLETED | Passed: lint, build, browser (profile readiness, draft generation, edits/comparison, validation, approval, .tex sample download and escaping, 320px–1440px responsive layout, mobile navigation, and no console errors) | Approved | Generation is deterministic demo logic, not AI; only sample roles are available; drafts are not saved; CV PDFs are not parsed; uploaded LaTeX source is not merged or compiled; download is .tex, not PDF. |
| 15 | Application Assistant | Explicitly confirmed, step-by-step preparation workflow ending in official-page navigation or simulated submission. | 12, 14 | COMPLETED | Passed: lint, build, browser (three-step review, confirmation gate, simulated outcome persistence, keyboard confirmation, 320px layout without horizontal overflow, and no console errors) | Approved | All current listings are samples without official URLs, so external navigation was not exercised; no application is submitted or resume attached. |
| 16 | Application Tracker | Application list, filters, statuses, CV versions, history, notes, and status updates. | 15 | AWAITING USER APPROVAL | Passed: lint, build, browser (validated entry creation, required fields, status and notes updates with history, filters, read-only simulated records, 320px layout without horizontal overflow, and no console errors) | Pending final review | Tracker data is browser-local; CV versions are labels only, not saved or attached files. |
| 17 | Notifications | Mock job, discovery, CV, and application notifications with read state and preferences. | 06, 10, 14, 15 | TODO | Not started | Pending | Not started. |
| 18 | Account & Settings | Account details, password, language, notification/discovery/privacy preferences, and deletion interface. | 06 | TODO | Not started | Pending | Not started. |

## Current inventory

- The Vite/React 19 application entry point, PrimeReact provider/theme setup,
  React Router route tree, public/protected layout shells, and global design
  tokens are in place.
- Shared React Hook Form-oriented controls exist under
  `src/components/shared/Form`, including text, checkbox, dropdown, calendar,
  file upload, and other inputs. Shared buttons, dialogs, tables, and feedback
  states are also available.
- The landing page is implemented at `/`, registration is available at
  `/register`, `/login` provides client-only mock authentication, password
  recovery/reset are available at `/forgot-password` and `/reset-password`,
  the dashboard is implemented, `/app/profile` provides the candidate profile
  editor with browser-local persistence, `/app/cv` provides in-memory PDF
  preview and mock corrections, `/app/preferences` stores job preferences in
  browser local storage, `/app/discovery` provides source setup and explicitly
  simulated discovery/synchronization, and `/app/opportunities` presents
  searchable sample listings with local bookmarks and preference-fit estimates;
  `/app/opportunities/:opportunityId` provides role details, a transparent
  preference-fit breakdown, and a link into application preparation;
  `/app/templates` provides built-in LaTeX starters, browser-local personal
  uploads, default selection, and safe source-only previews; `/app/resume-builder`
  creates a reviewable, session-only sample resume from the saved profile and
  offers a generated `.tex` download after approval; `/app/apply/:opportunityId`
  provides a confirmed preparation flow and browser-local simulated outcomes;
  `/app/applications` tracks manually entered applications with status history
  and notes, alongside read-only simulated outcomes, in this browser.
- Yup and its React Hook Form resolver support registration, login, and
  password recovery validation. Redux Toolkit and React Redux hold the mock
  authentication state. No API service layer or test runner is declared in
  `package.json`.
- `docs/architecture-guidelines.md` and `.github/copilot-instructions.md`
  define the applicable architecture and validation conventions.

## Backend integration status

The following table supersedes earlier browser-only implementation notes. See [local setup and verification](../../INTEGRATION.md).

| Feature | Backend status | Frontend integration status |
| --- | --- | --- |
| 01 Foundation | Implemented | Health check and authenticated workspace |
| 02 Landing Page | No API required | Existing UI |
| 03 Registration | Implemented | Registration form |
| 04 Login | Implemented | Bearer sessions and optional remembered login |
| 05 Password Recovery | Implemented | Email reset flow with SMTP configuration required |
| 06 Dashboard | Implemented | Saved counts and activity |
| 07 Candidate Profile | Implemented | Profile forms and nested entries |
| 08 CV Management | Implemented | Private PDFs, text extraction, optional local AI and selective profile import |
| 09 Job Preferences | Implemented | Saved preferences |
| 10 Job Discovery & Sources | Implemented | Source selection and cancellable simulated runs |
| 11 Matching Job Opportunities | Implemented | Sample listings and private bookmarks |
| 12 Job Details & Matching Analysis | Implemented | Weighted preference comparison |
| 13 LaTeX Template Management | Implemented | Personal template CRUD and default choice |
| 14 AI Resume Builder | Excluded (AI integration) | Local deterministic demo remains |
| 15 Application Assistant | Implemented | Confirmed simulations only |
| 16 Application Tracker | Implemented | Tracker and status history |
| 17 Notifications | Implemented | Inbox, read state and preferences |
| 18 Account & Settings | Implemented | Account, password, privacy and deletion |

Do not remove demo disclosures or treat client-side route gating as
authorization. Update the matching rows in both backlogs as each API and
frontend integration is validated.

## LaTeX template file overview

The `/app/templates` library includes three built-in `.tex` starters and
supports up to ten personal template uploads, each no larger than 256 KB.
Uploads are checked for a `.tex` extension, non-empty content, and basic
standalone document markers (`\documentclass`, `\begin{document}`, and
`\end{document}`); this is not full LaTeX validation. Personal source and the
selected default are saved to the signed-in account. Preview displays
the source as text only and does not compile or execute LaTeX or generate a
PDF.

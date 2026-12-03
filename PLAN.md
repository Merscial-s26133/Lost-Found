# P04 Implementation Plan

## Approval needed

Implementation must not start until the project owner approves this plan.

## Core features

1. Supabase Auth sign-in/sign-out and invitation-code-based membership
   authorization.
2. Campus workspace creation/configuration and campus-scoped data.
3. Public report browsing, search, filters, sorting, and detail pages.
4. Lost/found report creation, edit/close, photo upload, and ownership rules.
5. Private conversations and message exchange for report participants.
6. Found-item claim submission, private proof, publisher decisions, and
   resolved status.
7. In-app notifications and selected email notifications.
8. User flagging, administrator moderation, basic user management, and audit
   records.
9. Responsive English UI with language structures for Japanese, French, and
   Spanish.

## Optional AI features

- Server-only OpenAI translation and summary endpoints.
- Disable controls unless the API is configured.
- Send only message text; never send IDs or coordinates.
- Apply input/output limits, throttling, timeout, and clear errors.

## Proposed structure

- `package.json`, `package-lock.json`, `.gitignore`, `.env.example`
- `server.js` or `src/server.js`
- `src/app.js`
- `src/config/supabase.js`
- `src/middleware/auth.js`
- `src/routes/auth.js`, `campuses.js`, `reports.js`, `conversations.js`,
  `claims.js`, `notifications.js`, `flags.js`, `admin.js`
- `public/` for HTML, CSS, and browser JavaScript
- `supabase/migrations/001_initial_schema.sql`
- `tests/unit/` and `tests/integration/`
- `README.md`, `USER_GUIDE.md`, `DEPLOYMENT.md`, `TEST_REPORT.md`

## Database migration

Create a migration for campuses, profiles/member roles, invitation codes,
reports, categories, report images, conversations, participants, messages,
claims, notifications, report flags, moderation actions, and audit records.

Enable RLS for every user-owned or private table. Add least-privilege policies
and do not create an anonymous access policy for private data. Public
browsing will use only safe public-report queries or public views.

Database operations will use the verified Supabase access token and an
authorization-enforcing backend context.

## Manual setup

1. Create a Supabase project and configure Auth.
2. Disable public signup and configure approved test users manually.
3. Add one or more invitation codes for authorized members.
4. Apply the SQL migration in the Supabase SQL Editor.
5. Configure public/private Storage buckets and signed upload URLs.
6. Configure the Resend/SendGrid/SMTP provider if email notifications are
   enabled.
7. Configure Render with build/start commands and required environment names.

No password, secret key, token, or email credential will be requested or
recorded in documentation.

## Validation plan

- Unit test validation, role checks, claim transitions, and invitation use.
- Integration test Supabase-authenticated API requests and RLS.
- Browser tests for guest browsing, approved-user access, report CRUD,
  conversations, claims, notifications, moderation, and responsive layout.
- Verify invalid input, HTML-like text, image limits, private-data isolation,
  and ownership denial.
- Verify optional AI only when configured.
- Capture deployed URL and sanitized evidence.

## Initial phase sequence

1. Create local project, migration, and core API skeleton.
2. Implement authentication and campus authorization.
3. Implement public reports and storage.
4. Implement messaging and claims.
5. Implement notifications and moderation.
6. Add tests and responsive UI.
7. Perform P10/P13 review.
8. Add optional AI only after core verification.
9. Deploy and document.

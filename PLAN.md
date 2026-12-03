# P04 Implementation Plan

## Approval needed

Implementation must not start until the project owner approves this plan.

### Authentication and campus-onboarding revision

This focused revision replaces invitation-code/manual-profile approval in the
current prototype. Approve this amended section before implementation.

#### Proposed user experience

- The sign-in page offers **Student sign in / sign up** and **Campus admin**.
- Both use Google OAuth through Supabase. Google OAuth provides a verified
  email and may provide a profile photo; if Google supplies no photo, show
  initials. Users cannot edit the generated name or photo, and no profile
  settings page is added.
- A student's account is created automatically at first Google sign-in.
  Membership is automatically approved only when the verified email's
  complete domain exactly matches a configured campus domain (case-insensitive).
  Authentication and email verification remain required; suffix-only or
  unverified access is not allowed.
- The campus-admin path uses Google sign-in, then a request form for university
  domain and campus setup. It does not grant administrator privileges by
  itself.
- A one-use, expiring setup link is sent to the configured owner email
  `s26133@st.kic.ac.jp`. The owner forwards it to the requesting campus
  administrator. The link is bound to the requester's verified email, so a
  different user cannot redeem it. Redeeming creates the campus and grants
  campus-admin role.
- Campus setup collects university/workplace name, campus name, map
  coordinates, and optional buildings/areas. The exact email domain is saved
  for later automatic student approval.

#### Security and email requirements

- Add a migration (do not rewrite already-applied `001_initial_schema.sql`)
  for campus email domain/workplace/buildings/admin ownership, immutable
  profile display name/avatar/campus role, and one-use setup requests.
- Use a cryptographically random token; persist only a hash; expire after
  48 hours; enforce one-time redemption server-side.
- Verify Supabase user tokens and verified Google email server-side.
- Use the user's bearer token for normal user-scoped database operations.
  A Supabase service-role key may be used only server-side for setup-token
  fulfillment and trusted campus/profile provisioning; never expose it to
  browser code.
- Send owner email through Resend. Required Render variables:
  `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`,
  `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, and
  `CAMPUS_APPROVAL_EMAIL=s26133@st.kic.ac.jp`.
- Supabase must enable Google OAuth and configure the production OAuth callback
  URL. Resend must have an approved sender domain.

#### Files and test plan

- Update `public/index.html`, `public/app.js`, `public/styles.css`, and
  `server.js` for role-specific auth, campus setup request/redeem, membership
  resolution, immutable identity display, and clear errors.
- Add `supabase/migrations/002_campus_auth.sql`; retain `001_initial_schema.sql`.
- Update `.env.example`, `README.md`, `USER_GUIDE.md`, `DEPLOYMENT.md`,
  `TEST_REPORT.md`, and `VERIFICATION.md`.
- Add focused tests for invalid/expired/reused setup tokens, wrong-email
  redemption, exact domain matching, immutable profile fields, and protected
  campus-admin operations.
- Manual setup/test: enable Google OAuth, apply migration 002, configure
  Resend and Render variables, submit a campus setup request, forward the
  owner email link, redeem it as the matching verified Google user, then
  sign in as a second user at the exact domain and verify automatic approval.
- Never ask the project owner to paste credentials into chat. Enter secrets
  directly in Supabase/Render dashboards.

## Core features

1. Supabase Google OAuth sign-in/sign-out, exact-domain auto-membership, and
   owner-forwarded campus setup links (replaces invitation-code approval).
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

1. Enable Google OAuth in Supabase; allow Google OAuth account creation.
2. Apply migrations 001 and 002 in the Supabase SQL Editor, in order (if 001
   is already applied, apply only 002).
3. Configure the Google OAuth callback and production redirect URLs.
4. Configure Resend with a verified sender.
5. Add the server-only service-role key, Resend variables, owner recipient,
   Supabase URL/anon key, and app base URL directly in Render.
6. Submit a campus setup request, forward the owner email's one-use link, and
   complete setup with the requesting Google account.

No password, secret key, token, or email credential will be requested or
recorded in documentation.

## Validation plan

- Unit test exact-domain matching, verified Google identity, role checks, and
  setup-link request boundaries.
- Integration test Supabase-authenticated API requests and RLS.
- Browser tests for student/admin auth paths, approved-user access, report CRUD,
  conversations, claims, notifications, moderation, and responsive layout.
- Verify invalid input, HTML-like text, private-data isolation, cross-campus
  access denial, and ownership denial.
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

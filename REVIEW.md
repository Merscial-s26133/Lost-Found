# P03 Review and Simplification

## Assessment

The specification is broad enough to support a real lost-and-found
platform, but some scope and acceptance details need to be treated as
MVP boundaries rather than implementation requirements.

## Missing or unclear items

- Exact invitation-code lifecycle, expiration, and invalid-code behavior.
- Campus-workspace onboarding and administrator provisioning.
- First-administrator setup and role assignment.
- Coordinator for Japanese, French, and Spanish translation.
- Notification delivery provider and exact event preferences.
- Per-file/combined image validation behavior and malware scanning.
- Claim evidence retention and deletion rules.
- Duplicate-conversation prevention and abuse-investigation access.
- Measurable performance targets and supported browser versions.
- Exact public/private report visibility rules.

## Security and privacy risks

- Public browsing must not expose emails, private claim explanations,
  conversation messages, or private proof attachments.
- Supabase RLS must complement backend authorization; neither alone should
  be considered sufficient.
- Uploaded image content must be validated and stored in private storage
  unless public display is explicitly intended.
- Invitation codes must be single-use or scoped, and stored as hashes.
- Password, session, token, cookie, and secret handling must follow Supabase
  defaults and never appear in source control or browser assets.
- Message, claim, report, and moderation operations must have server-side
  ownership/role checks.
- Email notifications must avoid sensitive message and claim details.

## Complexity to defer

The MVP should defer real-time messaging, push notifications, AI image
matching, campus maps, analytics export, SSO, advanced moderation, and
cross-campus migration. A shared-campus model remains in scope, but the
initial implementation should prioritize core report and recovery workflows.

OpenAI translation and summarization should be isolated behind server
endpoints and disabled when configuration is absent.

## Testability

Acceptance criteria are usable, but should be measured by explicit browser
journeys and API requests. Automated tests should cover authorization,
ownership, claim state transitions, invitation-code use, RLS, upload limits,
and invalid input. Manual evidence should include screenshots or sanitized
logs for deployed-browser checks.

## Recommended implementation boundary

Prioritize the following core MVP: approved-user authentication, campus
scoping, reports, photos, search/filtering, own-report management, private
messaging, claims, notifications, and moderation. Separate optional AI
translation/summarization and do not let it block core delivery.

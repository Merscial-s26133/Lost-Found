# P13 Specification Verification

## Acceptance criteria

| ID | Criterion | Status | Evidence |
|---|---|---|---|
| AC01 | Signed-out access is denied to protected functions | Passed | Automated test verifies report read and post require authentication |
| AC02 | Approved users can sign in | Not Tested | Supabase credentials and approved test account unavailable |
| AC03 | Approved users can post | Not Tested | Requires live Supabase RLS and approved profile |
| AC04 | Approved users read shared posts | Not Tested | Requires live Supabase RLS |
| AC05 | Users delete only their own posts | Not Tested | Ownership RLS and delete endpoint implemented; live test unavailable |
| AC06 | Smartphone location attachment | Not Tested | Requires HTTPS, browser, and location permission |
| AC07 | Invalid input is rejected | Not Tested | Server validation implemented; live case unavailable |
| AC08 | HTML-like text is plain text | Not Tested | Browser implementation uses `textContent`; live browser evidence unavailable |

## Implemented core

- Supabase token verification on protected API routes.
- Supabase user token used for database operations.
- Approved-profile enforcement.
- Authenticated report read, insert, and owner delete.
- RLS migration.
- Optional geolocation payload.
- Input limits and plain-text rendering.
- Responsive HTML/CSS/JavaScript UI.
- Local health and page verification.

## Missing or deferred

- Live Supabase configuration and test users.
- Live authenticated browser and smartphone evidence.
- Optional AI translation and summary.
- External deployment URL.
- Full lost/found reporting, claims, and administration features from the
  broader legacy specification remain outside the approved message-board
  core plan.

No acceptance result is fabricated. Specification changes require approval.

# Test Report

## Automated evidence

Run `npm test` and `npm run check` before deployment.

Status values:

- Passed: verified by actual output
- Failed: verified failure
- Not Tested: no usable Supabase/browser/deployment environment was provided

## Core checklist

| ID | Case | Status | Evidence |
|---|---|---|---|
| AC01 | Signed-out access and shared read | Not Tested | Requires running deployment and Supabase |
| AC02 | Approved sign in/sign out | Not Tested | Requires approved Supabase test users |
| AC03 | Approved user can post | Not Tested | Requires Supabase and RLS |
| AC04 | Messages shared to users | Not Tested | Requires live database |
| AC05 | Ownership-based deletion | Not Tested | Requires two live users |
| AC06 | Optional location | Not Tested | Requires HTTPS/browser permission |
| AC07 | Invalid input | Not Tested | Requires live HTTP and browser |
| AC08 | HTML-like text | Not Tested | Requires live browser |

Optional AI has intentionally not been implemented or tested.

Actual local evidence:

- `npm test`: 3 passed, 0 failed.
- `npm run check`: server and browser JavaScript syntax checks passed.
- `GET http://localhost:3000/api/health`: HTTP 200, `{"ok":true}`.
- `GET http://localhost:3000/`: HTTP 200 and the main HTML page was returned.
- Lost/found report type, item title, details, optional location, and ownership-delete UI are present in source; live browser validation remains pending.
- Deployed health: `https://campus-lost-found-7df9.onrender.com/api/health` returned HTTP 200 and `{"ok":true}`.
- Deployed main page: `https://campus-lost-found-7df9.onrender.com/` returned the Lost & Found sign-in/report UI.
- Deployed signed-out report API: `/api/reports` returned HTTP 401, `Sign in required`.
- Redeploy verified: `/api/config` returned the Supabase project API URL format `https://hpcwnacovuebyvhkyetb.supabase.co`.

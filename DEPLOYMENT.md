# Deployment

## Render web service

The repository also includes `render.yaml` for Blueprint deployment.

- Runtime: Node
- Build command: `npm install`
- Start command: `npm start`
- Health check: `/api/health`
- Bind address: `0.0.0.0`
- Port: Render supplies `PORT`

## Environment variables

Configure these names in Render, with values from Supabase:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `PORT` (optional; Render commonly injects this)
- `OPENAI_API_KEY` (optional; omit to disable AI)

`SUPABASE_URL` must use the project API format
`https://<project-reference>.supabase.co`, not the Supabase Dashboard URL.

Do not add service-role credentials to frontend or Render environment values
intended for browser use.

## Supabase

Apply the migration, disable public signup, configure approved users, and verify
RLS. Confirm HTTPS for the deployed application.

### Supabase SQL setup

1. Open Supabase SQL Editor.
2. Run `supabase/migrations/001_initial_schema.sql`.
3. Confirm no errors and verify the new `campuses`, `profiles`,
   `invitation_codes`, and `reports` tables.
4. In Authentication, disable public sign-up.
5. Create two test users in Authentication > Users.
6. In Table Editor, open `profiles` and set `approved = true` for both test users.
7. Configure any custom SMTP provider only if email delivery is required.

Do not send passwords or secret keys in chat or commit them to Git.

## Verification

Open the deployed health URL and main page. Sign in with two approved test
users and verify posting, reading, and owner-only deletion. Record only
sanitized evidence and the deployed URL.

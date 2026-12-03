# Deployment

## Render web service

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

Do not add service-role credentials to frontend or Render environment values
intended for browser use.

## Supabase

Apply the migration, disable public signup, configure approved users, and verify
RLS. Confirm HTTPS for the deployed application.

## Verification

Open the deployed health URL and main page. Sign in with two approved test
users and verify posting, reading, and owner-only deletion. Record only
sanitized evidence and the deployed URL.

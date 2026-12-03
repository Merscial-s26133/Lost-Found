# Deployment

## Render web service

The repository includes `render.yaml` for Blueprint deployment.

- Runtime: Node
- Build command: `npm ci`
- Start command: `npm start`
- Health check: `/api/health`
- Bind address: `0.0.0.0`
- Port: Render supplies `PORT`

## Supabase setup

1. In Supabase SQL Editor, apply
   `supabase/migrations/001_initial_schema.sql` if it is not already applied.
2. Apply `supabase/migrations/002_campus_auth.sql`.
3. In Authentication > Providers, enable Google.
4. Configure Google OAuth client ID/secret in Supabase; the OAuth callback
   shown by Supabase must also be authorized in Google Cloud.
5. In Authentication URL Configuration, set the Site URL to the Render URL and
   add the Render URL to allowed redirect URLs.
6. Allow new Google OAuth users to be created. Accounts without a matching
   configured campus domain remain unable to access campus data.

## Resend setup

1. Verify a sender domain in Resend.
2. Create an API key with permission to send from that verified sender.
3. Do not send API keys or service-role credentials in chat.

## Render environment variables

Enter values directly in Render's Environment settings:

- `SUPABASE_URL`: `https://<project-reference>.supabase.co` (not the dashboard URL)
- `SUPABASE_ANON_KEY`: Supabase publishable/anon key
- `SUPABASE_SERVICE_ROLE_KEY`: server-only service role key; never put in browser code
- `RESEND_API_KEY`: Resend secret API key
- `RESEND_FROM_EMAIL`: sender identity on the verified Resend domain
- `CAMPUS_APPROVAL_EMAIL`: platform-owner inbox for campus setup requests
- `APP_BASE_URL`: public Render app URL, e.g. `https://your-service.onrender.com`
- `PORT`: optional; Render normally supplies it
- `OPENAI_API_KEY`: optional; omit to keep AI disabled

Do not add real values to `.env.example`, source files, commits, or chat.
Changes to Render environment variables require a redeploy.

## OAuth callback behavior

The application returns users to the site root after Google OAuth. Configure
the Render root URL as an allowed redirect URL in Supabase. Google OAuth must
return a verified email and profile scope; the application only accepts the
verified Google provider.

## Smoke test

1. Open the Render URL and check `/api/health`.
2. Test the student flow with a Google account whose exact domain is registered.
3. Test the campus admin request, forwarded one-use link, and setup form.
4. Test a second Google user at the same domain and confirm auto-approval.
5. Test another domain and confirm it is not approved.
6. Test report read/post/delete and ensure reports are isolated by campus.

Record sanitized errors and do not include tokens or credentials in logs or
test reports.

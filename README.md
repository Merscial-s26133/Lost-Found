# Campus Lost & Found

A responsive, location-aware Lost & Found board for approved campus
members. It uses Supabase Auth/PostgreSQL, Node.js/Express, HTML/CSS/JavaScript,
Render, and optional server-only OpenAI integration.

## Core features

- Student sign-in/sign-up with a verified university Google account
- Exact-domain automatic campus membership after Google sign-in
- Campus administrator sign-in and one-use campus setup request
- Generated read-only username and Google profile photo (initial fallback)
- Create and delete the signed-in user's own Lost & Found reports
- Optional browser geolocation attachment
- HTML-like text rendered as text, not executable markup
- Responsive PC and smartphone layout
- Supabase Row Level Security

## Campus onboarding

The campus admin uses a verified Google account at the university's exact
email domain, then requests a setup link. The one-use link is sent to the
configured platform-owner email for forwarding to that admin. It expires
after 48 hours and can only be redeemed by the requesting Google account.
The admin then enters workplace name, campus name, coordinates, and optional
buildings. Google accounts at that exact domain are auto-approved as members
after sign-in. Authentication is still required.

Usernames are generated from the email prefix. Names and Google profile
photos are read-only; a generated initial is shown if no Google photo exists.

## Quick start

```powers
npm install
Copy-Item .env.example .env
npm start
```

Open `http://localhost:3000`.

## Environment variables

Set only placeholder names in `.env.example`; never commit real values:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server only; never expose in browser)
- `CAMPUS_APPROVAL_EMAIL`
- `RESEND_API_KEY`
- `RESEND_FROM_EMAIL`
- `APP_BASE_URL`
- `PORT`
- `OPENAI_API_KEY` optional

## Supabase setup

1. Create a Supabase project.
2. Enable Google OAuth and configure the production callback URL.
3. Allow Google OAuth sign-up; backend domain membership gates all protected data.
4. Apply migrations `001_initial_schema.sql` and `002_campus_auth.sql` in order.
5. Add the Supabase service-role key only to the server's environment.
6. Configure a verified Resend sender and the campus-approval recipient.

Never expose service-role or Resend keys to the browser or commit secrets.

## Testing

```powers
npm test
npm run check
```

Live Supabase behavior and deployed rendering require manual verification.
Until that evidence exists, browser cases remain Not Tested.

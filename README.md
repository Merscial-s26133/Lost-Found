# Campus Lost & Found

A responsive, location-aware classroom message board for approved campus
members. It uses Supabase Auth/PostgreSQL, Node.js/Express, HTML/CSS/JavaScript,
Render, and optional server-only OpenAI integration.

## Core features

- Sign-in for approved users
- Shared message board
- Create and delete the signed-in user's own posts
- Optional browser geolocation attachment
- HTML-like text rendered as text, not executable markup
- Responsive PC and smartphone layout
- Supabase Row Level Security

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
- `PORT`
- `OPENAI_API_KEY` optional

## Supabase setup

1. Create a Supabase project.
2. Disable public signup in Authentication settings.
3. Create approved test users manually in Supabase.
4. Set approved profiles with `approved = true` after migration.
5. Apply `supabase/migrations/001_initial_schema.sql` in SQL Editor.
6. Verify RLS for authenticated read, insert, and owner deletion.

Do not expose service-role keys to the browser or commit secrets.

## Testing

```powers
npm test
npm run check
```

Live Supabase behavior and deployed rendering require manual verification.
Until that evidence exists, browser cases remain Not Tested.

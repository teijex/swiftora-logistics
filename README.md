# Swiftora Logistics: phase 1
Built: homepage, public tracking, core database with row level security.
Not built yet: accounts, dashboards, booking, photos, payments, CMS editor, documents, notifications, maps.

## Run
1. Create a Supabase project and run `supabase/migrations/0001_core.sql` in its SQL editor.
2. Copy `.env.example` to `.env.local` and fill it in.
3. `npm install && npm run dev`

## Deploy
Push to a new GitHub repo `swiftora-logistics`, import it in Vercel, add the two variables.

# One More Coffee, pretty please? ☕
React (Vite) + Supabase. Routes: `/` (5-step flow), `/admin` (private dashboard).

## 1. Supabase setup (you must do these)
1. Create a project at supabase.com.
2. SQL Editor → run `supabase/schema.sql` (table + RLS).
3. Authentication → Users → Add user: email `varnipatel0001@gmail.com`, a strong password (auto-confirm). Authentication → Providers → Email: **disable "Allow new users to sign up"** so nobody else can create accounts.
4. Project Settings → API: copy URL and **anon** key.
5. `cp .env.example .env` and fill in. Never use the service_role key in this app.

## 2. Run locally
`npm install && npm run dev`

## 3. Deploy (Vercel)
Push to GitHub → Import in Vercel → add env vars `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` → Deploy. `vercel.json` handles the `/admin` rewrite. In Supabase → Auth → URL Configuration, set Site URL to your Vercel domain.

## Security notes
- Anonymous visitors can only INSERT; they cannot read any row.
- SELECT is allowed only for the authenticated JWT whose email is the admin's. No password exists in source.
- Only the chosen answers are stored; no IP, device or tracking data is collected by the app.

## Testing checklist
- [ ] Page 1: YES advances; NO dodges mouse + touch, stays in viewport, avoids YES; after 6 tries tease + "maybe another time" appears
- [ ] "Maybe another time" saves a MAYBE_ANOTHER_TIME row, shows final note
- [ ] Page 2: single selection only; option 4 reveals input; empty custom blocked
- [ ] Page 3: past dates disabled, can't go before current month; time/custom time/date validated
- [ ] Page 4: shows correct values; Back keeps state; confirm disabled while saving; error shows with retry (test offline)
- [ ] Row appears in Supabase with correct values only after Confirm
- [ ] Logged-out `select` via anon key returns nothing; `/admin` login works, lists/expands rows, sign-out works
- [ ] iPhone Safari: no input zoom, safe-area spacing, keyboard tab order and focus rings

# Supabase setup

Project: **mavix-ai-studio** (org MAVIX Studio, plan Free, no card).
Ref: `flqudxpgleoqhzoocznl` · URL: `https://flqudxpgleoqhzoocznl.supabase.co`

The publishable (anon) key lives in `src/lib/supabase.ts`. It is a public client
identifier by design; every table is protected by RLS in `supabase/schema.sql`.
**A service_role key must never be placed in the frontend.**

## What must be true before `supabaseReady` is flipped to `true`

1. `supabase/schema.sql` applied to the project (tables, indexes, RLS policies,
   `handle_new_user` trigger).
2. Auth → URL Configuration:
   - Site URL: `https://athar-nour27.github.io/mavix-ai-studio/`
   - Redirect URLs: the same, plus `http://localhost:4173/` for local testing.
3. Auth → Providers → Email: enabled. **Email confirmation stays OFF** until a
   reliable SMTP exists (built-in sender is rate limited).
4. Auth → Email templates: password reset wording (only used once SMTP exists).

## Why confirmation is off

Supabase's built-in email sender is quota limited and not production grade. A new
account that has to confirm an email would be blocked whenever the quota is hit,
so sign-up stays open and the login screen says password reset needs SMTP.

## Upgrading email later

- Brevo / Resend / SendGrid free tiers all give SMTP or an API with a card-free
  quota; add them under Auth → SMTP Settings.
- Then turn on "Confirm email" and switch the reset link on.

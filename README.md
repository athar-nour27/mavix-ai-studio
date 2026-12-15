# MAVIX AI Studio — MVP

**Create Beyond Limits.** An Arabic-first (RTL) / English (LTR) content studio:
writing workspace, design templates, local image tools, content planner and
project library — built as a working MVP, not a mockup.

- Stack: React 18 + Vite 5 + TypeScript + Tailwind CSS 3
- Hosting: static, any free static host (GitHub Pages / Cloudflare Pages / Vercel)
- Runtime cost: **zero**. No paid APIs, no billing, no subscriptions, no keys in the frontend.

## What actually works

| Area | State |
| --- | --- |
| Landing page (AR RTL default / EN LTR) | Works |
| Register / login / logout, per-user session | Works (PBKDF2-SHA256, 150k iterations, per-account salt) |
| Dashboard with live counts + activity log | Works |
| Writing studio: autosave, live stats, save to library, export .txt/.md | Works |
| Design templates: 6 templates, live editor, PNG export via Canvas | Works |
| Image tools: compress, resize, convert (JPEG/PNG/WebP), background cut-out | Works, 100% in-browser |
| Content planner: monthly calendar, CRUD, statuses | Works |
| Project library: projects + saved content, search, edit, delete | Works |
| Admin dashboard: users, roles, deletion, global counts | Works (first account = admin) |
| Per-user data isolation | Works locally (single guarded data layer) |
| Arabic/English switch with direction flip | Works |

### Phase 2 additions (accounts, dashboard, projects, security)

| Area | State |
| --- | --- |
| Registration with confirm password + terms, login with "remember me", logout, session persistence | Works |
| Protected routes (unauthenticated → login, authenticated → dashboard) | Works |
| Profile: name, avatar upload (160px crop), language, preferences, password change with current-password check, account deletion | Works |
| Dashboard: welcome by first name, member-since, plan, project/content/plan/activity counts, recent projects, favorite tools, recent activity, empty states | Works |
| My Projects: create/edit/delete with category (images, videos, designs, writing, audio, other), thumbnail upload, search, category filter, sort, favorites | Works |
| My Favorites: tools + projects | Works |
| Usage history: tool, action, project, status, credits, timestamp, filter by type | Works |
| Notifications center: welcome / project / profile notices, unread badge, mark one or all read | Works |
| Help center (AR/EN) | Works |
| Row-level isolation for every collection | Enforced in one guarded data layer; Firestore rules ready in `firestore.rules` |
| Email verification, password reset email | **Not available** — needs Firebase Auth + an email sender; the login screen says so |
| Cross-device sync | Wired for Supabase (project created, schema pending apply); local provider stays active until then |

## What is deliberately **not** available

| Feature | Why | What it needs |
| --- | --- | --- |
| AI text/image generation | No AI provider is free without a card or a paid account, and the build never fakes output | A key held behind a server proxy, registered in `src/lib/ai.ts` |
| Cloud sync between devices | Supabase/Firebase project not created (no account, no billing) | `supabase/schema.sql` applied to a project + an adapter |
| AI background removal (subject segmentation) | Needs a local model (tens of MB) or a paid API | A WASM model bundle |
| Payments / subscriptions | Explicitly out of scope for v1 | — |

Paid plans are shown on the landing page **for preview only** and their buttons
are disabled. No checkout, no card form, no billing code exists in this build.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build to dist/
npm run preview  # serve the production build
```

WebCrypto (`crypto.subtle`) requires a secure context: `localhost` and HTTPS are
fine; a plain-HTTP LAN IP is not.

## Deploy (free)

Any static host works because the build is fully static and uses hash routing
(`/#/app/dashboard`), so no rewrite rules are needed.

**GitHub Pages**
1. Push this repo to GitHub.
2. Settings → Pages → Source: *Deploy from a branch* → branch `main`, folder `/root`.
3. The site is served from `https://<user>.github.io/<repo>/`.

`vite.config.ts` sets `base: './'`, so it works from a sub-path unchanged.

**Cloudflare Pages / Vercel**: build command `npm run build`, output directory `dist`.

## Testing checklist

1. Register the first account → it becomes admin automatically.
2. Create a project in *Library*, then write and save a draft in *Writing studio*.
3. Add a post in *Content planner* and confirm it shows on the calendar day.
4. In *Image tools*, drop a photo → compress/resize/convert → download the result.
5. In *Design templates*, edit the headline and export a PNG.
6. Switch to English and back; direction flips to LTR and back to RTL.
7. Log out, register a second account → it sees none of the first account's data
   and no Admin item in the sidebar.

## Data model

`supabase/schema.sql` contains the portable model (profiles, projects,
saved_content, plan_items, usage_records) with row level security policies.
`docs/SUPABASE_SETUP.md` + `src/lib/supabase.ts` carry the Supabase wiring
(project ref, publishable key, table names); `src/lib/supabase/impl.ts` holds the
client, and `src/lib/data.ts` switches between Supabase and the local provider
with an offline fallback. It activates only after the schema is applied and the
Auth URL configuration exists.
The shipped build implements the same model locally in `src/lib/idb.ts`
(IndexedDB) behind one guarded access layer in `src/lib/repo.ts` — every read
filters by the session user and every write verifies ownership first.

## Free-tier facts checked before use

- **Supabase free**: 2 projects, 500 MB DB, 50k MAU; no card required — but a
  project has to exist, which means creating an account. Not done here.
- **GitHub Pages**: free for public repos, 1 GB site / 100 GB bandwidth per
  month, no card.
- **Cloudflare Pages**: free tier, unlimited requests, 500 builds/month, no card.
- **Vercel Hobby**: free for personal projects, no card, but commercial use
  requires a paid plan — check the current terms before a commercial launch.
- **AI APIs**: OpenAI, Anthropic, Google Gemini, fal.ai all require a card or a
  paid plan for API access. None is enabled here.

## Brand

Official palette: navy `#090D1A`, purple `#8057FF`, electric blue `#398BFF`,
off-white text `#F2F4FA`. Defined once as Tailwind tokens in `tailwind.config.js`.

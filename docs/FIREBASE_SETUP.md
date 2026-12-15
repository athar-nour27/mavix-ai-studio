# Firebase setup (not enabled yet)

The app currently runs on the local provider (`src/lib/repo.ts`, IndexedDB) which
implements the same model as the Firebase schema below. Nothing is faked: cloud
accounts, email verification and password reset are reported as unavailable
until this setup is done.

## What is missing

Exactly five values from a Firebase Web App:

```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

The Firebase web config is public by design; the security boundary is
`firestore.rules`, never the key. Do **not** put a service-account key or admin
SDK credential in the frontend.

## Steps

1. Firebase console → project → Add app → Web.
2. Copy the config into `.env.local` (already git-ignored).
3. `npm i firebase`
4. In `src/lib/firebase.ts` implement `FirestoreDataProvider` and return it from
   `dataProviderKind()` when `isFirebaseConfigured()`.
5. Auth: enable Email/Password provider.
6. Deploy rules: `firebase deploy --only firestore:rules` (file at repo root).
7. Create the composite indexes Firestore asks for on first query:
   `projects: user_id ASC, updated_at DESC`,
   `saved_content: user_id ASC, updated_at DESC`,
   `activity_logs: user_id ASC, created_at DESC`.

## Collections (same names as the local stores)

| Collection | Fields |
| --- | --- |
| `profiles` | id = auth uid, full_name, avatar_url, preferred_language, created_at, updated_at |
| `projects` | id, user_id, title, description, category, project_data, thumbnail_url, created_at, updated_at |
| `saved_content` | id, user_id, project_id, kind, title, body, created_at, updated_at |
| `plan_items` | id, user_id, project_id, title, platform, date, status, notes, created_at |
| `favorites` | id, user_id, item_type, item_id, created_at |
| `activity_logs` | id, user_id, activity_type, tool_name, status, credits_used, project_id, created_at |
| `notifications` | id, user_id, title, message, is_read, created_at |

## Email verification and password reset

Both need an email delivery path:

- **Firebase Auth built-in email**: free, but the default sender is limited
  (quota and deliverability); custom SMTP (SendGrid/Brevo free tier) can be added
  later. Requires the Auth domain to be authorized.
- **No provider configured** = the app must not pretend it sent a reset email.
  The login screen says so instead.

## Hosting

Firebase Hosting free tier (Spark) is an option for this static build:
`firebase init hosting` → public dir `dist`, then `firebase deploy --only hosting`.
No billing account is required for Spark.

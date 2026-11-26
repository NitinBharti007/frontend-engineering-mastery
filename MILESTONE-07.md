# Milestone 07 — Optional Supabase authentication

## Setup

Create a Supabase project, enable email/password authentication and email confirmation. Copy the project URL and **publishable** key from the project Connect panel into a local .env.local file using .env.example. Never use a secret or service-role key. Restart the development server.

In Supabase Auth email templates, set Confirm signup and Reset password to include the six-digit code using the template variable `{{ .Token }}`. This implementation intentionally uses typed codes, not confirmation links. Set the site URL to your actual local/deployed application origin. Configure production SMTP and rate limits before public rollout. Keep email confirmation enabled. Configure the Supabase password minimum to at least 12 characters as well; application validation alone cannot enforce policies for direct API clients.

## Design

Server-only request-scoped Supabase clients; HTTP-only cookies, same-site lax and secure in production. Proxy refreshes sessions only on auth and account routes. Private account content reads cookies inside Suspense, verifies identity with getUser, and redirects guests. Public handbook remains static and independent of session data. No user database tables are added: Supabase Auth owns identity. Profile/preferences tables, RLS policies and account-scoped progress synchronization belong to the next milestone. Local progress is not isolated by account yet. Use separate browser profiles on shared devices.

CI uses no live credentials and verifies guest behavior, not real email delivery or authenticated sessions. Do not commit .env.local.

## Manual acceptance with a disposable Supabase project

1. Without environment variables, check guest learning, auth setup notice and account redirect.
2. Configure the project and email templates; verify auth forms in light/dark and mobile.
3. Register with a fresh email and matching password; reject short/mismatched passwords.
4. Enter an incorrect code, then the real signup code; verify account email.
5. Sign out; direct account navigation must redirect.
6. Sign in with a wrong password, then correct password; reload account and verify identity persists.
7. Request password recovery; use invalid and valid codes and set a new password.
8. Verify old password fails and new password succeeds.
9. Sign out and check browser back/refresh cannot reveal another user's current account response.
10. Use two separate browser profiles and verify identities are isolated.
11. Check public chapters, coding lab, search and previous local progress remain functional.
12. Check keyboard, focus, pending states, browser console and no Cache Components warning.

Live authenticated behavior requires the configured project and real email; never paste passwords or codes into GitHub or chat.

# Milestone 07 — Optional Supabase authentication

## Setup

Use the existing Supabase project, email/password provider and email confirmation. Keep the default Confirm signup and Reset password email templates unchanged. Copy the project URL and publishable key into .env.local using .env.example. Never use a secret or service-role key. Set AUTH_SITE_URL=http://localhost:3000 and add the exact http://localhost:3000/auth/callback and http://localhost:3000/auth/callback/recovery redirect URLs in Authentication > URL Configuration. Set the Site URL to http://localhost:3000. Use localhost consistently, not 127.0.0.1. In production use the actual HTTPS origin and matching callback allowlist. Configure the Supabase password minimum to at least 12 characters.

The default mail service is restricted to authorized recipients and rate limited. Use an authorized organization email for testing. Custom SMTP is needed before public rollout. No custom email templates are required for this flow. Request fresh links after switching from the old OTP flow. Open the newest link in the same browser profile that requested it; PKCE stores a verifier in a cookie. A different browser or a newer request can invalidate the earlier verifier. Expired and used links show a recovery message. Do not paste links, codes or credentials into chat or GitHub.

## Design

Request-scoped server-only Supabase clients with PKCE and HTTP-only, same-site lax cookies, secure in production. Callback exchanges the code server-side and redirects only to fixed relative destinations. Confirmation and recovery use distinct fixed callback routes. Recovery also requires a recent email-bound HTTP-only request marker and a successful PKCE exchange. The marker is cleared after exchange or a new authentication request. No query parameter determines the destination. Reset page and action require a verified session and a short-lived session-bound recovery marker. The marker is a workflow gate, not independent authorization; Supabase authorizes password updates. Successful password reset attempts global sign-out. Existing access tokens may remain valid until expiry. Account content reads runtime session data inside Suspense and verifies identity and email confirmation. Proxy refreshes auth/account sessions except the two callback routes. Private responses are no-store. Public handbook stays static.

No account-specific progress storage yet; separate browser profiles on shared devices. Database profiles, RLS and cloud sync are next milestone. CI uses mocked SDK requests and no live credentials; actual email delivery, provider behavior and authenticated session isolation need manual testing.

## Manual acceptance

1. Without credentials, verify guest pages and account redirect.
2. Configure project, site URL, exact callback allowlist and environment; check auth forms in light/dark and mobile.
3. Register with fresh authorized email; reject invalid/mismatched passwords; check your email screen.
4. Open the default confirmation link in the same browser; verify confirmed account. Check expired/used/missing-code links show the error page. Test resend with a disposable unconfirmed account, respecting provider limits.
5. Sign out; direct account access redirects.
6. Test wrong and correct password; refresh account and verify identity.
7. Request password reset link; open in same browser; confirm reset page and validate password fields. Direct reset page without recovery must be denied, including ordinary signed-in sessions.
8. Save new password, sign in with it and confirm old password fails.
9. Sign out and check back/refresh cannot retrieve private current account data.
10. Verify two browser profiles have independent identities; cross-browser email link failure is expected.
11. Check lessons, lab, search and existing progress.
12. Check keyboard, focus, pending states, browser console and no Cache Components warning.

Run standard CI commands and production HTTP smoke checks before merge.

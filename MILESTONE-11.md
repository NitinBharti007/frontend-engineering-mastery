# Milestone 11 — Production deployment

## Release strategy

Use Vercel Git integration with the private GitHub repository. Select the intended personal or team scope explicitly. Keep preview deployments guest-only and non-indexable. Use Deployment Checks when available to require Validate, Browser and accessibility, database, lighthouse and audit on the deployed commit. Otherwise disable automatic production-domain assignment where available and manually stage and promote a verified production build; do not bypass failing checks. If the selected plan cannot support gating, keep production release manual and document the limitation. Do not add a long-lived Vercel token to an unprotected workflow.

## Configure a separate production Supabase project

Create a new project in a region near the application functions. Do not copy development users or progress. In SQL Editor apply the complete committed migration supabase/migrations/20261126140000_learning_progress.sql once. Verify both tables, all ownership policies, RPC grants and RLS. Enable email authentication and confirmation, disable anonymous sign-ins, require passwords of at least 12 characters. Set Site URL to the exact HTTPS production origin, and allow only that origin plus /auth/callback and /auth/callback/recovery as appropriate. Keep the default confirmation and recovery link templates; PKCE requires the same browser. Configure a verified custom SMTP sender and rate limits before public registration. Never disable email confirmation as an email-delivery workaround. Test actual signup, resend, login, reset, logout and two-account isolation. Configure CAPTCHA or stronger abuse controls before enabling unrestricted public signups; app-side CAPTCHA token integration is not implemented. Use provider-supported limits and a restricted launch until abuse controls are verified.

## Vercel environment variables

Use Production scope only for SITE_URL, AUTH_SITE_URL, NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, PRODUCTION_ACCOUNTS_ENABLED and SITE_INDEXABLE. Both origins must match exactly. Set both flags to 0 initially. After migration, email and access-control readiness, set PRODUCTION_ACCOUNTS_ENABLED=1 and redeploy for account acceptance. Set SITE_INDEXABLE=1 only after release approval. Leave preview without Supabase credentials; hosted non-production environments disable accounts even when variables are accidentally present. Do not use a service-role key. Keep system environment variables exposed (VERCEL_ENV). Environment changes require a new build. Local non-Vercel behavior is unchanged.

Node 24, pnpm 10.24.0, Next.js framework, repository root, frozen install, pnpm build. Do not set a static output directory. Select a function region near production Supabase. Confirm deployment HTTPS, HSTS as delivered by the hosting layer, headers and redirects. Prefer a canonical domain and redirect other public aliases to it; do not derive redirects from incoming Host headers.

## Monitoring and privacy

Enable Vercel Observability and inspect build/runtime logs, error rates and function latency. Configure uptime monitoring against /api/health (liveness, not database readiness). The route returns no credentials or account information. Enable Speed Insights in the dashboard only after choosing the plan and reviewing privacy; client instrumentation is a follow-up if required. Do not collect email, tokens, callback query strings, private progress or code submissions in analytics. Review platform retention and usage costs. The application does not yet include a real-user metrics SDK or an external error-tracking integration. Record real-user Core Web Vitals after traffic exists; Lighthouse is not field data.

## Release checklist

- Verify all five CI jobs on the exact candidate commit and review preview.
- Configure production project and migration, SMTP, canonical origin and environment scope.
- Stage the production build with indexing disabled; verify HTTPS and security headers.
- Run the public smoke script against the verified HTTPS origin (no bypass tokens). For protected previews, use the Vercel dashboard/browser or approved scoped bypass process, not raw secrets in URLs.
- Verify real account confirmation, password recovery, isolation, cross-device sync and guest learning. Enable indexing only after acceptance.
- Inspect sitemap, robots, social preview, runtime logs and monitoring.
- Promote the tested production deployment without rebuilding when the platform supports it. A preview promoted to production can rebuild with different environment settings; test the actual production build.
- Record deployment URL, commit, deployment ID and configuration decisions. Rollback to a known-good production deployment if needed; do not roll back database migrations blindly.

The public smoke script checks guest routes, headers, health, sitemap/robots, auth configuration and social image. Set DEPLOYMENT_URL to the verified origin, EXPECT_INDEXABLE=1 and EXPECT_ACCOUNTS=1 only when the corresponding features are enabled. Run node scripts/deployment-smoke.mjs. It is not a live account test. Do not follow redirects to unverified hosts.

## Automated deployment fixtures

The application CI builds and starts two loopback configurations to verify preview noindex and account isolation even with opt-in flags present, and production canonical URLs, sitemap and social metadata with accounts disabled. Both use fixture configuration only. Health is request-time liveness with no-store, not a database availability probe. Vercel system environment exposure must remain enabled for environment isolation; production secrets must be scoped only to Production.

## Outstanding limits

Partial CSP, distributed rate limiting, field monitoring, custom SMTP, production migration, account settings, actual deployment and domain configuration require verified live setup. Only two published chapters exist; platform deployment does not complete the curriculum. No CodeRabbit.

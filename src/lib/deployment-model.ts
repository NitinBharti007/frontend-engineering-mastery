/** Deployment decisions never depend on an incoming Host header. */
export function publicOrigin(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" &&
      !url.username &&
      !url.password &&
      url.pathname === "/" &&
      !url.search &&
      !url.hash &&
      !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)
      ? url.origin
      : null;
  } catch {
    return null;
  }
}

export function deploymentPolicy(env: Record<string, string | undefined>) {
  const production = env.VERCEL_ENV === "production";
  const hosted = env.VERCEL === "1" || Boolean(env.VERCEL_ENV);
  const origin = publicOrigin(env.SITE_URL);
  return {
    origin,
    index: production && Boolean(origin) && env.SITE_INDEXABLE === "1",
    accounts:
      !hosted ||
      (production &&
        env.PRODUCTION_ACCOUNTS_ENABLED === "1" &&
        Boolean(origin) &&
        origin === publicOrigin(env.AUTH_SITE_URL)),
  };
}

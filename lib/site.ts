// Canonical and explicitly trusted origins. Vercel system variables can supply
// the production deployment host even before the custom domain is connected.
function valid(raw?: string) {
  if (!raw) return undefined;
  try {
    const u = new URL(raw);
    return u.protocol === "https:" ||
      (process.env.NODE_ENV !== "production" && u.protocol === "http:")
      ? u.origin
      : undefined;
  } catch {
    return undefined;
  }
}
export const allowedOrigins = () =>
  new Set(
    [
      valid(process.env.NEXT_PUBLIC_SITE_URL),
      valid(
        process.env.VERCEL_PROJECT_PRODUCTION_URL &&
          "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL,
      ),
      valid(process.env.VERCEL_URL && "https://" + process.env.VERCEL_URL),
      "https://drfesahat-com.vercel.app",
      "https://drfesahat.com",
      "https://www.drfesahat.com",
      ...(process.env.NODE_ENV !== "production"
        ? ["http://localhost:3000", "http://127.0.0.1:3000"]
        : []),
    ].filter((v): v is string => !!v),
  );
export function siteOrigin(req?: Request) {
  const candidate = req && valid(req.url);
  if (candidate && allowedOrigins().has(candidate)) return candidate;
  const configured = valid(process.env.NEXT_PUBLIC_SITE_URL);
  return (
    configured ||
    valid(
      process.env.VERCEL_PROJECT_PRODUCTION_URL &&
        "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL,
    ) ||
    "https://drfesahat-com.vercel.app"
  );
}
export function trustedRequest(req: Request) {
  const supplied = req.headers.get("origin");
  // Browser POST origin must be a permitted site and the actual request origin.
  return (
    !!supplied &&
    allowedOrigins().has(supplied) &&
    supplied === new URL(req.url).origin
  );
}

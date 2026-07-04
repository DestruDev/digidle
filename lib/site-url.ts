/** Public production domain — used for metadata when VERCEL_ENV is production. */
export const PRODUCTION_SITE_URL = "https://www.digiguessr.com";

/** Canonical site URL for metadata, robots, and sitemap. Set NEXT_PUBLIC_SITE_URL in production. */
export function getSiteUrl(): URL {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) {
    return new URL(explicit.endsWith("/") ? explicit : `${explicit}/`);
  }

  if (process.env.VERCEL_ENV === "production") {
    return new URL(`${PRODUCTION_SITE_URL}/`);
  }

  const vercel = process.env.VERCEL_URL?.trim();
  if (vercel) {
    return new URL(`https://${vercel}/`);
  }

  return new URL("http://localhost:3000/");
}

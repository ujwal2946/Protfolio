export function getSiteUrl(): URL | undefined {
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  const value = process.env.NEXT_PUBLIC_SITE_URL?.trim() || (host && `https://${host}`);
  if (!value) return undefined;
  try {
    const url = new URL(value);
    if (["https:", "http:"].includes(url.protocol)) return new URL(url.origin);
  } catch {}
  return undefined;
}

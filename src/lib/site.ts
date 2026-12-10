/** URL pública del sitio para metadata, sitemap y Open Graph. */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "") ||
  "http://localhost:3000"
).replace(/\/$/, "");

/** Muestra placeholders de fotos solo durante el desarrollo. */
export const showDevPlaceholders = process.env.NODE_ENV === "development";

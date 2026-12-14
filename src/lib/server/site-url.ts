import "server-only";

/** Adresa webu pro odkazy v e-mailech, v PDF a pro náhledy na sociálních sítích. */
export const siteUrl = () =>
  (process.env.SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
    "http://localhost:3000").replace(/\/$/, "");

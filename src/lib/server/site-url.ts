import "server-only";

/** Adresa webu pro odkazy v e-mailech, v PDF a pro náhledy na sociálních sítích. */
export function siteUrl() {
  const address = (process.env.SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || "http://localhost:3000").trim();
  // Adresa vložená bez https:// nesmí shodit celý web.
  return (/^https?:\/\//.test(address) ? address : `https://${address}`).replace(/\/+$/, "");
}

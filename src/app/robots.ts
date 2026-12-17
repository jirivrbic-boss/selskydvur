import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/server/site-url";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: ["/", "/api/menu"], disallow: ["/api/", "/*/admin", "/*/nabidka", "/*/newsletter"] },
    sitemap: `${siteUrl()}/sitemap.xml`,
    host: siteUrl(),
  };
}

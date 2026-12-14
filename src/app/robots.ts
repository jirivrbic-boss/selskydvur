import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/server/site-url";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: ["/", "/api/menu"], disallow: "/api/" }, sitemap: `${siteUrl()}/sitemap.xml` };
}

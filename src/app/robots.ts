import type { MetadataRoute } from "next";
import { siteConfig } from "@/data/site";

// NOTE: do not declare route-segment config here. `output: "export"` builds
// get equivalent static files from scripts/prepare-static-export.mjs instead,
// and Cache Components (default build) forbids the config.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${siteConfig.siteUrl}/sitemap.xml`,
    host: siteConfig.siteUrl,
  };
}

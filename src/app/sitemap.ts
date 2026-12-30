import type { MetadataRoute } from "next";
import { siteConfig } from "@/data/site";

// NOTE: do not declare route-segment config here. `output: "export"` builds
// get equivalent static files from scripts/prepare-static-export.mjs instead,
// and Cache Components (default build) forbids the config.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: siteConfig.siteUrl,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${siteConfig.siteUrl}/tickets`,
      changeFrequency: "weekly",
      priority: 0.8,
    },
  ];
}

import type { MetadataRoute } from "next";
import { siteConfig } from "@/data/site";

// Required for `output: "export"` (static hosting) builds.
export const dynamic = "force-static";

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

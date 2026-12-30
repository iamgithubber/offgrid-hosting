// Prepares a static-export build (interim static hosting) without touching the
// Vercel/server build:
//   - moves the app-router `sitemap.ts` / `robots.ts` metadata routes aside
//     (output: "export" rejects them without route-segment config, and Cache
//     Components forbids that config in the default build)
//   - writes equivalent static files into `public/`
// CI workspaces are ephemeral, so the moves never need to be reverted there.
import { existsSync, mkdirSync, renameSync, writeFileSync } from "node:fs";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://offgrid-nation.onrender.com";
const stashDir = ".static-export-disabled";

mkdirSync(stashDir, { recursive: true });
for (const file of ["sitemap.ts", "robots.ts"]) {
  const source = `src/app/${file}`;
  if (existsSync(source)) {
    renameSync(source, `${stashDir}/${file}`);
  }
}

mkdirSync("public", { recursive: true });

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${siteUrl}</loc>
    <changefreq>monthly</changefreq>
    <priority>1</priority>
  </url>
  <url>
    <loc>${siteUrl}/tickets</loc>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
</urlset>
`;

const robots = `User-agent: *
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
Host: ${siteUrl}
`;

writeFileSync("public/sitemap.xml", sitemap);
writeFileSync("public/robots.txt", robots);

console.log(`static export prepared for ${siteUrl}`);

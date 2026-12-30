import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

/**
 * Ticketing API origin (Render). Must be allowed in connect-src so the /gate
 * console can call the backend cross-origin from the Vercel host.
 */
const apiOrigin = new URL(
  process.env.NEXT_PUBLIC_API_URL ?? "https://ticketing-system-7vo2.onrender.com",
).origin;

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://checkout.razorpay.com${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.razorpay.com",
  "font-src 'self' data:",
  `connect-src 'self' ${apiOrigin} https://api.razorpay.com https://lumberjack.razorpay.com${isDev ? " ws: http: https:" : ""}`,
  "frame-src https://api.razorpay.com https://checkout.razorpay.com",
  "media-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

/**
 * Static export mode (`NEXT_STATIC_EXPORT=true`) is used when the site is
 * hosted as a plain static bundle (interim Render static site); the default
 * build targets Vercel/Node, where the security headers below are served.
 */
const isStaticExport = process.env.NEXT_STATIC_EXPORT === "true";

const nextConfig: NextConfig = {
  // Cache Components / partial prefetching are server-rendering features and
  // conflict with `output: "export"` route-config requirements.
  ...(isStaticExport ? {} : { cacheComponents: true, partialPrefetching: true }),
  poweredByHeader: false,
  ...(isStaticExport
    ? { output: "export" as const, images: { unoptimized: true } }
    : { images: { formats: ["image/avif", "image/webp"] } }),
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

// `headers()` is a server feature; Next rejects it for static exports.
if (!isStaticExport) {
  nextConfig.headers = async () => [
    {
      source: "/:path*",
      headers: securityHeaders,
    },
  ];
}

export default nextConfig;

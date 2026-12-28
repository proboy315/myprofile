import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Fonts and bundled artwork are read from node_modules / src at runtime
  // (share images, GitHub-Pages export, /api/media). Trace them explicitly
  // so Vercel's serverless functions ship them even when tree-shaking would
  // otherwise drop the files. AI-NOTE: keep these globs in sync with
  // src/lib/font-assets.ts and src/lib/bundled-media.ts.
  outputFileTracingIncludes: {
    "/**": [
      "./node_modules/@fontsource-variable/mona-sans/files/mona-sans-latin-wdth-normal.woff2",
      "./node_modules/@fontsource-variable/mona-sans/files/mona-sans-latin-ext-wdth-normal.woff2",
      "./node_modules/@fontsource-variable/mona-sans/files/mona-sans-vietnamese-wdth-normal.woff2",
      "./node_modules/@fontsource-variable/newsreader/files/newsreader-latin-opsz-normal.woff2",
      "./node_modules/@fontsource-variable/martian-mono/files/martian-mono-latin-wdth-normal.woff2",
      "./node_modules/@fontsource/mona-sans/files/mona-sans-latin-800-normal.woff",
      "./node_modules/@fontsource/mona-sans/files/mona-sans-latin-500-normal.woff",
      "./public/**/*",
    ],
  },
  async headers() {
    return [
      {
        // AI discovery files must stay fetchable by AI crawlers, and the
        // sitemap must NEVER be noindex — Google ignores a sitemap that
        // tells it not to index. (This bug shipped once; see docs/AI_NOTES.md.)
        source: "/(llms.txt|llms-full.txt|ai.txt)",
        headers: [{ key: "Cache-Control", value: "public, max-age=300, s-maxage=300" }],
      },
      {
        source: "/sitemap.xml",
        headers: [{ key: "Cache-Control", value: "public, max-age=3600, s-maxage=3600" }],
      },
      {
        // Sample artwork and the app icon: serve from the edge cache for a
        // day. Pages themselves stay fresh (they are generated per request).
        source: "/sample/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=86400, s-maxage=86400" },
        ],
      },
      {
        source: "/icon.svg",
        headers: [
          { key: "Cache-Control", value: "public, max-age=86400, s-maxage=86400" },
        ],
      },
      {
        source: "/api/media/:asset",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // No X-Frame-Options: /dashboard/embed is framed by the owner's
          // main site under a signed token (src/proxy.ts sets frame-ancestors).
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;

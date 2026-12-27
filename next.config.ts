import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ["pg", "sharp"],
  // Runtime exports and OG images read their installed font files.
  outputFileTracingIncludes: {
    "/**": [
      "./public/**/*.svg",
      "./node_modules/@fontsource-variable/mona-sans/files/*normal.woff2",
      "./node_modules/@fontsource-variable/newsreader/files/*normal.woff2",
      "./node_modules/@fontsource-variable/martian-mono/files/*normal.woff2",
      "./node_modules/@fontsource/mona-sans/files/mona-sans-latin-*-normal.woff",
    ],
  },
  async headers() {
    return [
      {
        source: "/(llms.txt|llms-full.txt|ai.txt|sitemap.xml)",
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;

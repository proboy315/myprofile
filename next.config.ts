import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ["pg", "sharp"],
  // The server applies these SQL files when it starts (see src/db/migrate.ts).
  outputFileTracingIncludes: {
    "/**": ["./drizzle/**/*", "./src/app/fonts/**/*", "./public/**/*"],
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

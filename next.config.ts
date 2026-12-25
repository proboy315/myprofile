import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Read at runtime, never baked into the build, so a secret set in Vercel's
  // environment variables is picked up when the app starts.
  env: {
    ANALYTICS_SECRET: process.env.ANALYTICS_SECRET || "",
    GITHUB_TOKEN: process.env.GITHUB_TOKEN || "",
    GITHUB_REPO: process.env.GITHUB_REPO || "",
    GITHUB_BRANCH: process.env.GITHUB_BRANCH || "",
    GITHUB_SITE_DIR: process.env.GITHUB_SITE_DIR || "",
    GITHUB_API_URL: process.env.GITHUB_API_URL || "",
    SITE_URL: process.env.SITE_URL || "http://localhost:3000",
  },
  // The server applies these SQL files when it starts (see src/db/migrate.ts).
  outputFileTracingIncludes: {
    "/**": ["./drizzle/**/*", "./src/app/fonts/**/*", "./public/**/*"],
  },
  async headers() {
    return [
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

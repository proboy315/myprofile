import { defineConfig, globalIgnores } from "eslint/config";
import nextCoreWebVitals from "eslint-config-next/core-web-vitals";

export default defineConfig([
  // Keep the starter on the flat config export that actually runs under the pinned ESLint/Next toolchain.
  ...nextCoreWebVitals,
  // The Vite preview app restored from root-level-repository-setup.zip
  // (src/glow, src/App.tsx, src/main.tsx, src/utils, vite.config.ts) is not
  // part of the Next.js build — it needs Vite deps to run standalone — so
  // it stays out of Next lint/typecheck (see tsconfig.json exclude).
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "src/glow/**",
    "src/App.tsx",
    "src/main.tsx",
    "src/utils/**",
    "src/vite-env.d.ts",
    "vite.config.ts",
  ]),
]);

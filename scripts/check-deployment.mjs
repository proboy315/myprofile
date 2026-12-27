// Checks only source and installed dependencies. Original public binaries are optional.
import { access, readFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const required = [
  "node_modules/@fontsource-variable/mona-sans/files/mona-sans-latin-wdth-normal.woff2",
  "node_modules/@fontsource-variable/mona-sans/files/mona-sans-latin-ext-wdth-normal.woff2",
  "node_modules/@fontsource-variable/mona-sans/files/mona-sans-vietnamese-wdth-normal.woff2",
  "node_modules/@fontsource-variable/newsreader/files/newsreader-latin-opsz-normal.woff2",
  "node_modules/@fontsource-variable/martian-mono/files/martian-mono-latin-wdth-normal.woff2",
  "node_modules/@fontsource/mona-sans/files/mona-sans-latin-800-normal.woff",
  "node_modules/@fontsource/mona-sans/files/mona-sans-latin-500-normal.woff",
  "src/lib/media.ts",
  "src/lib/bundled-media.ts",
  "src/lib/media.server.ts",
  "src/lib/font-assets.ts",
  "src/app/api/media/[asset]/route.ts",
  "src/app/analytics/page.tsx",
  "src/app/analytics/unlock/route.ts",
  "src/app/api/analytics/route.ts",
];
let problems = 0;
for (const file of required) {
  try { await access(path.join(root, file)); }
  catch {
    problems++;
    console.error(`Missing: ${file}`);
  }
}
for (const file of ["src/app/analytics/page.tsx", "src/app/analytics/unlock/route.ts", "src/app/api/analytics/route.ts"]) {
  const text = await readFile(path.join(root, file), "utf8").catch(() => "");
  if (/\b(analyticsEnabled|secretMatches)\b/.test(text)) {
    problems++;
    console.error(`Outdated analytics route: ${file}. Replace it with the compatibility route from the latest source.`);
  }
}
const fonts = await readFile(path.join(root, "src/app/fonts.ts"), "utf8").catch(() => "");
const home = await readFile(path.join(root, "src/app/(home)/page.tsx"), "utf8").catch(() => "");
if (/src:\s*["']\.\/fonts\//.test(fonts) || /import\s.+from\s+["'].+public\/landing\/.+\.webp/.test(home)) {
  problems++;
  console.error("Outdated asset imports remain in fonts.ts or the home page. Upload the complete updated source.");
}
if (problems) {
  console.error("\nDeployment source is incomplete. Commit the complete update (including package.json, package-lock.json, src/, and scripts/), run npm install, then retry.");
  process.exitCode = 1;
} else {
  console.log("Deployment preflight OK: npm fonts, source-bundled images, and current analytics routes are present.");
}

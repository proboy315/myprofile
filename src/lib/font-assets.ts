import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";

/** Fonts are npm dependencies, not manually uploaded binaries. */
const FILES = {
  "mona-sans-latin.woff2": "@fontsource-variable/mona-sans/files/mona-sans-latin-wdth-normal.woff2",
  "mona-sans-latin-ext.woff2": "@fontsource-variable/mona-sans/files/mona-sans-latin-ext-wdth-normal.woff2",
  "mona-sans-vietnamese.woff2": "@fontsource-variable/mona-sans/files/mona-sans-vietnamese-wdth-normal.woff2",
  "newsreader-latin.woff2": "@fontsource-variable/newsreader/files/newsreader-latin-opsz-normal.woff2",
  "martian-mono-latin.woff2": "@fontsource-variable/martian-mono/files/martian-mono-latin-wdth-normal.woff2",
  "mona-sans-800.woff": "@fontsource/mona-sans/files/mona-sans-latin-800-normal.woff",
  "mona-sans-500.woff": "@fontsource/mona-sans/files/mona-sans-latin-500-normal.woff",
} as const;

export function readFontFile(name: string) {
  const relative = FILES[name as keyof typeof FILES];
  if (!relative) throw new Error(`Unknown bundled font: ${name}`);
  return readFile(path.join(process.cwd(), "node_modules", relative));
}

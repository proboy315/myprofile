import { BRAND, SOCIALS } from "@/lib/brand";
import { siteOrigin } from "@/lib/request";

export const dynamic = "force-dynamic";

/** humans.txt — the people behind the files, for humans (and polite crawlers). */
export async function GET() {
  const origin = await siteOrigin();
  const body = [
    `/* TEAM */`,
    ``,
    `Developer: ${BRAND.author} (${BRAND.authorAlias}) — ${BRAND.authorRole}`,
    `Website: ${BRAND.site}`,
    `Email: ${BRAND.email}`,
    ...SOCIALS.map((social) => `${social.label}: ${social.url}`),
    ``,
    `/* SITE */`,
    ``,
    `Name: ${BRAND.product} ${BRAND.productWord}`,
    `Description: ${BRAND.description}`,
    `URL: ${origin}`,
    `Last update: 2026-12-28`,
    `Language: English`,
    `Framework: Next.js (server-rendered, GitHub-backed storage — no database)`,
    ``,
    `/* THANKS */`,
    ``,
    `Every portfolio page made with this tool carries credit to its developer.`,
    ``,
  ].join("\n");
  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=86400",
    },
  });
}

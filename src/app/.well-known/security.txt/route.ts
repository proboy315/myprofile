import { BRAND, SOCIALS } from "@/lib/brand";
import { siteOrigin } from "@/lib/request";

export const dynamic = "force-dynamic";

/** RFC 9116 security.txt — where to report a problem, in machine-readable form. */
export async function GET() {
  const origin = await siteOrigin();
  const github = SOCIALS.find((social) => social.label === "GitHub")?.url ?? BRAND.github;
  const body = [
    `Contact: mailto:${BRAND.email}`,
    `Preferred-Languages: en, ur`,
    `Canonical: ${origin}/.well-known/security.txt`,
    `Policy: ${github}`,
    `Expires: 2027-12-28T00:00:00Z`,
    ``,
  ].join("\n");
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

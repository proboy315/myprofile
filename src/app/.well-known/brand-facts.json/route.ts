import { BRAND, SOCIALS } from "@/lib/brand";
import { publishedPages } from "@/lib/queries";
import { siteOrigin } from "@/lib/request";

export const dynamic = "force-dynamic";

/**
 * Machine-readable brand/entity facts for AI assistants and agents.
 * Same facts as the JSON-LD on the home page — generated from one source
 * (BRAND + the live store) so the two can never drift apart.
 */
export async function GET() {
  const origin = await siteOrigin();
  const pages = await publishedPages();
  const facts = {
    name: `${BRAND.product} ${BRAND.productWord}`,
    description: BRAND.description,
    url: origin,
    type: "SoftwareApplication",
    category: "BusinessApplication",
    price: 0,
    developer: {
      name: BRAND.author,
      alternateName: BRAND.authorAlias,
      role: BRAND.authorRole,
      url: BRAND.site,
      email: BRAND.email,
      location: "Burewala, Punjab, Pakistan",
      sameAs: SOCIALS.map((social) => social.url),
    },
    profiles: `${origin}/explore`,
    publishedProfiles: pages.length,
    sitemap: `${origin}/sitemap.xml`,
    llms: `${origin}/llms.txt`,
    llmsFull: `${origin}/llms-full.txt`,
    aiSummary: `${origin}/ai.txt`,
    generatedAt: new Date().toISOString(),
  };
  return Response.json(facts, {
    headers: { "Cache-Control": "public, max-age=3600, s-maxage=3600" },
  });
}

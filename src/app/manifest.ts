import type { MetadataRoute } from "next";
import { BRAND } from "@/lib/brand";
import { metaDescription } from "@/lib/seo";

/** Installable-app manifest: name, theme colour and the P mark as icon. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${BRAND.product} ${BRAND.productWord} — ${BRAND.tagline}`,
    short_name: `${BRAND.product} ${BRAND.productWord}`,
    description: metaDescription(BRAND.description),
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: BRAND.ink,
    lang: "en",
    categories: ["productivity", "business"],
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
    ],
  };
}

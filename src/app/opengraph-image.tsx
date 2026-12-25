import { BRAND } from "@/lib/brand";
import { SHARE_SIZE, shareImage } from "@/lib/share-image";

export const alt = `${BRAND.product} ${BRAND.productWord}: make a page with your name on it`;
export const size = SHARE_SIZE;
export const contentType = "image/png";

export default function Image() {
  return shareImage({
    lines: ["Your name"],
    caption: `${BRAND.tagline} · by ${BRAND.author} (${BRAND.authorAlias})`,
    look: "vip",
    accent: BRAND.gold,
  });
}

import { SHARE_SIZE, shareImage } from "@/lib/share-image";

export const alt = "Portfolio: make a page with your name on it";
export const size = SHARE_SIZE;
export const contentType = "image/png";

export default function Image() {
  return shareImage({
    lines: ["Your name"],
    caption: "Make a portfolio page with your name on it",
    look: "marigold",
  });
}

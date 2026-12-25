import { splitName } from "@/lib/fit";
import { getPage } from "@/lib/queries";
import { SHARE_SIZE, shareImage } from "@/lib/share-image";

export const alt = "The name and role from this portfolio page";
export const size = SHARE_SIZE;
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const page = await getPage((await params).handle);
  if (!page) {
    return shareImage({ lines: ["No page here"], caption: "", look: "vip" });
  }
  const { name, role, look, accent } = page.data;
  return shareImage({ lines: splitName(name), caption: role, look, accent });
}

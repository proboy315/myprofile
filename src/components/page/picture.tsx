import type { ComponentProps } from "react";
import { cx } from "@/lib/cx";
import type { PageImage, PageItem } from "@/lib/page";

/** Uploads are resized and compressed when stored, so no optimizer is needed. */
export function Picture({
  image,
  alt,
  ...props
}: ComponentProps<"img"> & { image?: PageImage; alt: string }) {
  // The upload's id travels with the picture but isn't an attribute.
  const { id: _id, ...size } = image ?? {};
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img loading="lazy" decoding="async" alt={alt} {...size} {...props} />
  );
}

const FALLBACKS = ["band", "loud", "tint"];

/** A project's picture, or its name set large when there isn't one. */
export function Cover({
  item,
  index,
  className,
}: {
  item: PageItem;
  index: number;
  className?: string;
}) {
  if (item.image) {
    return (
      <div className={cx("cover-wrap overflow-hidden rounded-xl bg-line", className)}>
        <Picture
          image={item.image}
          alt=""
          className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transition-none"
        />
      </div>
    );
  }
  return (
    <div
      aria-hidden
      className={cx(
        FALLBACKS[index % FALLBACKS.length],
        "cover-wrap [container-type:inline-size] flex items-end overflow-hidden rounded-xl p-[6%]",
        className,
      )}
    >
      <span className="display text-[clamp(2rem,11cqi,7rem)]" dir="auto">
        {item.title}
      </span>
    </div>
  );
}

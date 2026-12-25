import { BRAND } from "@/lib/brand";
import { cx } from "@/lib/cx";

/** The product's name, set the way the names on the pages it makes are set. */
export function Wordmark({
  sub,
  className,
}: {
  /** Small line under the name, e.g. "Portfolio builder". */
  sub?: string;
  className?: string;
}) {
  return (
    <span className={cx("inline-flex flex-col", className)}>
      <span className="text-[1.5rem] leading-none font-extrabold tracking-[-0.045em] [font-stretch:112%]">
        {BRAND.product}
        <span className="text-[var(--dot,var(--accent))]">.</span>
      </span>
      {sub && (
        <span className="mt-1 text-[0.75rem] leading-none font-medium tracking-[0.14em] text-muted uppercase">
          {sub}
        </span>
      )}
    </span>
  );
}

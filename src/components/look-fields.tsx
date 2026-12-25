"use client";

import {
  LOOK_IDS,
  LOOKS,
  TYPEFACE_IDS,
  TYPEFACES,
  lookVars,
  typeVars,
  type LookId,
  type TypefaceId,
} from "@/lib/looks";
import { cx } from "@/lib/cx";

const card =
  "block cursor-pointer rounded-xl border-2 border-transparent p-1 has-checked:border-ink has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink";

/** Colour swatches. The checked one is what the form submits as `look`. */
export function LookField({
  value,
  onChange,
  name = "look",
}: {
  value: LookId;
  onChange: (look: LookId) => void;
  name?: string;
}) {
  return (
    <fieldset>
      <legend className="font-semibold">
        Look <span className="font-normal text-muted">({LOOKS[value].name})</span>
      </legend>
      <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
        {LOOK_IDS.map((id) => (
          <label key={id} className={card}>
            <input
              type="radio"
              name={name}
              value={id}
              checked={value === id}
              onChange={() => onChange(id)}
              className="sr-only"
            />
            <span
              aria-hidden
              style={lookVars(id)}
              className="flex h-16 flex-col justify-end overflow-hidden rounded-lg border border-line bg-bg text-ink"
            >
              <span className="display px-2 pb-1.5 text-xl">
                Aa<span className="text-accent">.</span>
              </span>
              <span className="band block h-2.5" />
            </span>
            <span className="mt-1 block px-0.5 pb-0.5 text-[0.8125rem] font-medium">
              {LOOKS[id].name}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Heading typeface, shown with the name it will be set in. */
export function TypefaceField({
  value,
  onChange,
  preview,
  name = "typeface",
}: {
  value: TypefaceId;
  onChange: (typeface: TypefaceId) => void;
  /** Set in each typeface so the choice is visible. */
  preview: string;
  name?: string;
}) {
  return (
    <fieldset>
      <legend className="font-semibold">
        Heading type{" "}
        <span className="font-normal text-muted">
          ({TYPEFACES[value].name})
        </span>
      </legend>
      <div className="mt-3 grid gap-2">
        {TYPEFACE_IDS.map((id) => (
          <label key={id} className={cx(card, "bg-wash px-4 py-2.5")}>
            <input
              type="radio"
              name={name}
              value={id}
              checked={value === id}
              onChange={() => onChange(id)}
              className="sr-only"
            />
            <span
              data-type={id}
              style={typeVars(id)}
              className="display block truncate py-0.5 text-[1.5rem]"
              dir="auto"
            >
              {preview || "Your name"}
            </span>
            <span className="mt-0.5 block text-[0.8125rem] text-muted">
              <b className="font-semibold text-ink">{TYPEFACES[id].name}</b>.{" "}
              {TYPEFACES[id].note}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

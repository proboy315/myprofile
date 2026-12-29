"use client";

import { createContext, use, useState, type ReactNode } from "react";
import { DEFAULT_LOOK, LOOK_IDS, LOOKS, lookVars, type LookId } from "@/lib/looks";

const LookContext = createContext<{
  look: LookId;
  setLook: (look: LookId) => void;
}>({ look: DEFAULT_LOOK, setLook: () => {} });

export const useLook = () => use(LookContext);

/** Colours the landing page with whichever look the visitor picks. */
export function LookScope({
  initial,
  children,
}: {
  initial: LookId;
  children: ReactNode;
}) {
  const [look, setLook] = useState(initial);
  return (
    <LookContext value={{ look, setLook }}>
      <div
        data-page
        data-look={look}
        style={lookVars(look)}
        className="bg-bg text-ink [&_*]:transition-[background-color,border-color] [&_*]:duration-300"
      >
        {children}
      </div>
    </LookContext>
  );
}

export function LookSwatches() {
  const { look, setLook } = useLook();
  return (
    <fieldset>
      <legend className="font-semibold">
        Pick a look: <span className="font-normal">{LOOKS[look].name}</span>
      </legend>
      <div className="mt-3 flex flex-wrap gap-2.5">
        {LOOK_IDS.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === look}
            aria-label={`${LOOKS[id].name} look`}
            title={LOOKS[id].name}
            onClick={() => setLook(id)}
            style={{ background: LOOKS[id].bg }}
            className="grid size-11 place-items-center rounded-full border border-edge outline-offset-3 outline-ink aria-pressed:outline-3"
          >
            <span
              className="size-4 rounded-full"
              style={{ background: LOOKS[id].accent }}
            />
          </button>
        ))}
      </div>
    </fieldset>
  );
}

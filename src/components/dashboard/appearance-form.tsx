"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { saveAppearance } from "@/actions/page";
import { SaveBar } from "@/components/dashboard/parts";
import { Form } from "@/components/form";
import { cx } from "@/lib/cx";
import { fitName } from "@/lib/fit";
import {
  LOOK_IDS,
  LOOKS,
  lookVars,
  TYPEFACE_IDS,
  TYPEFACES,
  typeVars,
  type LookId,
  type TypefaceId,
} from "@/lib/looks";

type Choice = { look: LookId; accent: string | null; typeface: TypefaceId };

const card =
  "block cursor-pointer rounded-xl border-2 border-transparent p-1 has-checked:border-ink has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink";

const SCREENS = {
  desktop: { label: "Computer", width: 1280, height: 800 },
  phone: { label: "Phone", width: 390, height: 780 },
};

/** The owner's real page in a frame, recoloured as choices change. */
function Preview({
  name,
  handle,
  choice: { look, accent, typeface },
}: {
  name: string;
  handle: string;
  choice: Choice;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [screen, setScreen] = useState<keyof typeof SCREENS>("desktop");
  const [room, setRoom] = useState(0);
  const { width, height } = SCREENS[screen];
  const scale = Math.min(room / width, screen === "phone" ? 0.8 : 1);

  const paint = useCallback(() => {
    const page =
      frame.current?.contentDocument?.querySelector<HTMLElement>("[data-page]");
    if (!page) return;
    const apply = (element: HTMLElement | null, style: CSSProperties) => {
      for (const [key, value] of Object.entries(style)) {
        const property = key.startsWith("--") ? key : "color-scheme";
        element?.style.setProperty(property, String(value));
      }
    };
    apply(page, { ...lookVars(look, accent), ...typeVars(typeface) });
    apply(page.querySelector("[data-name]"), fitName(name, typeface).style);
    page.dataset.type = typeface;
  }, [look, accent, typeface, name]);

  useEffect(paint, [paint]);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      setRoom(entry.contentRect.width),
    );
    if (box.current) observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="self-start xl:sticky xl:top-8">
      <div className="flex items-center justify-between gap-4">
        <h2 className="heading text-xl">Preview</h2>
        <div role="group" aria-label="Screen size" className="flex gap-1">
          {(Object.keys(SCREENS) as (keyof typeof SCREENS)[]).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={key === screen}
              onClick={() => setScreen(key)}
              className="min-h-10 rounded-lg px-3.5 font-medium text-muted hover:text-ink aria-pressed:bg-ink aria-pressed:text-white"
            >
              {SCREENS[key].label}
            </button>
          ))}
        </div>
      </div>
      <div ref={box} className="mt-4">
        <div
          className="mx-auto overflow-hidden rounded-xl border border-line bg-wash"
          style={{ width: width * scale, height: height * scale }}
        >
          <iframe
            ref={frame}
            src={`/${handle}?framed`}
            title="Preview of your page"
            onLoad={paint}
            className="origin-top-left border-0"
            style={{ width, height, transform: `scale(${scale})` }}
          />
        </div>
      </div>
    </div>
  );
}

export function AppearanceForm({
  name,
  handle,
  initial,
}: {
  name: string;
  handle: string;
  initial: Choice;
}) {
  const [choice, setChoice] = useState(initial);
  const set = (next: Partial<Choice>) => setChoice({ ...choice, ...next });
  const { look, accent, typeface } = choice;

  return (
    <Form action={saveAppearance} guard className="mt-10">
      <div className="grid gap-x-12 gap-y-12 xl:grid-cols-[24rem_minmax(0,1fr)]">
        <div className="grid h-fit gap-11">
          <fieldset>
            <legend className="heading text-xl">Look</legend>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-2">
              {LOOK_IDS.map((id) => (
                <label key={id} className={card}>
                  <input
                    type="radio"
                    name="look"
                    value={id}
                    checked={look === id}
                    onChange={() => set({ look: id })}
                    className="sr-only"
                  />
                  <span
                    aria-hidden
                    style={lookVars(id)}
                    className="flex h-24 flex-col justify-end overflow-hidden rounded-lg border border-line bg-bg text-ink"
                  >
                    <span className="display px-3 pb-2.5 text-3xl">
                      Aa<span className="text-accent">.</span>
                    </span>
                    <span className="band block h-4" />
                  </span>
                  <span className="mt-1.5 block px-1 pb-0.5 font-medium">
                    {LOOKS[id].name}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="heading text-xl">Accent colour</legend>
            <p className="mt-1 text-[0.9375rem] text-muted">
              For buttons, links and the dot after your name. Colours that would
              be hard to read are adjusted for you.
            </p>
            <input type="hidden" name="accent" value={accent ?? ""} />
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <input
                type="color"
                aria-label="Accent colour"
                value={accent ?? LOOKS[look].accent}
                onChange={(event) => set({ accent: event.target.value })}
                className="h-12 w-20 rounded-lg border border-edge bg-[#100c28] p-1"
              />
              {accent ? (
                <button
                  type="button"
                  className="link font-medium"
                  onClick={() => set({ accent: null })}
                >
                  Back to the {LOOKS[look].name} colour
                </button>
              ) : (
                <p className="text-muted">Using the {LOOKS[look].name} colour</p>
              )}
            </div>
          </fieldset>

          <fieldset>
            <legend className="heading text-xl">Heading type</legend>
            <div className="mt-4 grid gap-2">
              {TYPEFACE_IDS.map((id) => (
                <label key={id} className={cx(card, "bg-wash px-4 py-3")}>
                  <input
                    type="radio"
                    name="typeface"
                    value={id}
                    checked={typeface === id}
                    onChange={() => set({ typeface: id })}
                    className="sr-only"
                  />
                  <span
                    data-type={id}
                    style={typeVars(id)}
                    className="display block truncate py-1 text-[1.75rem]"
                    dir="auto"
                  >
                    {name}
                  </span>
                  <span className="mt-1 block text-[0.9375rem] text-muted">
                    <b className="font-semibold text-ink">
                      {TYPEFACES[id].name}
                    </b>
                    . {TYPEFACES[id].note}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <Preview name={name} handle={handle} choice={choice} />
      </div>
      <SaveBar label="Save appearance" />
    </Form>
  );
}

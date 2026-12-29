"use client";

import Form from "next/form";
import { useEffect, useState } from "react";
import { useHandleCheck, useHost } from "@/components/address";
import { ArrowRight, Crown } from "@/components/icons";
import { LookSwatches, useLook } from "@/components/landing/look-scope";
import { fitName } from "@/lib/fit";
import { slugify } from "@/lib/handles";

const PROMPT = "Your name";
/** A short, a medium and a long one, to show the letters changing width. */
const EXAMPLES = ["Mia Wu", "Hania Yousaf", "Bartholomew Achterberg"];

/** Types a few names into the empty field, once, then goes back to the prompt. */
function useTypedExample(playing: boolean) {
  const [text, setText] = useState(PROMPT);

  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!playing || still) return;

    let timer: ReturnType<typeof setTimeout>;
    const frames: { text: string; hold: number }[] = [];
    let shown = PROMPT;
    for (const next of [...EXAMPLES, PROMPT]) {
      for (let n = shown.length - 1; n > 0; n--) {
        frames.push({ text: shown.slice(0, n), hold: 24 });
      }
      for (let n = 1; n <= next.length; n++) {
        frames.push({
          text: next.slice(0, n),
          hold: n === next.length ? 1500 : 62,
        });
      }
      shown = next;
    }

    const play = (index: number) => {
      if (index >= frames.length) return;
      setText(frames[index].text);
      timer = setTimeout(() => play(index + 1), frames[index].hold);
    };
    timer = setTimeout(() => play(0), 1400);
    return () => clearTimeout(timer);
  }, [playing]);

  return playing ? text : PROMPT;
}

export function LandingHero({ host: serverHost }: { host: string }) {
  const { look } = useLook();
  const host = useHost(serverHost);
  const [name, setName] = useState("");
  const [visited, setVisited] = useState(false);
  const example = useTypedExample(!visited && name === "");

  const handle = slugify(name);
  const check = useHandleCheck(handle);
  const shown = name || example;

  return (
    <section className="shell relative pt-10 pb-12 lg:pt-14 lg:pb-14">
      {look === "aura" && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-28 right-[2%] h-80 w-80 rounded-full bg-[radial-gradient(circle_at_38%_32%,#f5ebff_0%,#c084fc_36%,#8b3cf7_64%,#4c1d95_84%,rgba(76,29,149,0)_78%)] opacity-45 blur-[2px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-[radial-gradient(ellipse_60%_80%_at_50%_0%,rgba(124,58,237,0.22),transparent_70%)]"
          />
        </>
      )}
      {look === "aura" && (
        <Crown
          weight="fill"
          aria-hidden
          className="relative mb-3 text-[38px] text-[#a855f7] drop-shadow-[0_0_12px_#8b2cf5]"
        />
      )}
      <h1 className="heading relative max-w-[24ch] text-[clamp(1.625rem,3vw,2.5rem)]">
        Make a portfolio page with your name on it.
      </h1>

      <Form action="/signup" className="mt-10 lg:mt-16">
        <input type="hidden" name="look" value={look} />
        <label htmlFor="hero-name" className="text-lg font-medium">
          Type your name here
        </label>
        <div className="name-box mt-2 border-b-4 border-ink pb-[1.5%]">
          {/* As tall as the largest size, so nothing below moves while typing. */}
          <div
            className="name name-line flex min-h-[17.9cqi] items-end"
            style={fitName(shown, "grotesk").style}
          >
            {/* The hidden copy sizes this box, and the real input fills it. */}
            <span className="relative min-w-[0.3em]">
              <span
                aria-hidden
                className={`whitespace-pre ${
                  name ? "invisible" : visited ? "opacity-35" : ""
                }`}
              >
                {shown}
              </span>
              <input
                id="hero-name"
                name="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                onFocus={() => setVisited(true)}
                maxLength={40}
                autoComplete="name"
                autoCapitalize="words"
                spellCheck={false}
                className="absolute inset-x-0 inset-y-[-0.15em] w-full bg-transparent p-0 [font:inherit] tracking-[inherit] caret-accent outline-none"
              />
            </span>
            <span aria-hidden className="name-dot">
              .
            </span>
            {!visited && !name && (
              <span
                aria-hidden
                className="caret ml-[0.04em] inline-block h-[0.78em] w-[0.055em] self-center bg-ink"
              />
            )}
          </div>
        </div>

        <div className="mt-7 grid items-start gap-x-12 gap-y-9 lg:mt-9 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-lg break-words lg:text-xl" role="status">
              {!handle ? (
                <>
                  Your page will live at <b>{host}/your-name</b>
                </>
              ) : check && !check.available ? (
                check.suggestion ? (
                  <>
                    <b>{handle}</b> is taken, but{" "}
                    <b>
                      {host}/{check.suggestion}
                    </b>{" "}
                    is free
                  </>
                ) : (
                  check.message
                )
              ) : (
                <>
                  <b>
                    {host}/{handle}
                  </b>{" "}
                  {check?.available && "is free"}
                </>
              )}
            </p>
            <button type="submit" className="btn btn-ink mt-5 min-h-14 px-7 text-lg">
              Claim your page
              <ArrowRight aria-hidden weight="bold" />
            </button>
          </div>
          <div className="lg:col-span-5 lg:justify-self-end">
            <LookSwatches />
          </div>
        </div>
      </Form>
    </section>
  );
}

"use client";

import { useState, type CSSProperties } from "react";
import { Pause, Play } from "@/components/icons";

function Words({ words, copy }: { words: string[]; copy?: boolean }) {
  return (
    <ul aria-hidden={copy} className="flex flex-none">
      {words.map((word) => (
        <li
          key={word}
          className="heading pr-10 text-[1.375rem] whitespace-nowrap lg:pr-14 lg:text-[1.625rem]"
        >
          {word}
          <span aria-hidden className="text-accent">
            .
          </span>
        </li>
      ))}
    </ul>
  );
}

/**
 * Skills sliding along under the hero. Each half of the track repeats the
 * words enough times to outrun a wide screen, which makes the loop seamless.
 */
export function Strip({ words }: { words: string[] }) {
  const [paused, setPaused] = useState(false);
  if (words.length === 0) return null;

  const repeats = Math.ceil(14 / words.length);
  const copies = (from: number) =>
    Array.from({ length: repeats - from }, (_, i) => (
      <Words key={i} words={words} copy />
    ));

  return (
    <div
      className="band strip relative"
      data-paused={paused || undefined}
      style={
        { "--duration": `${words.length * repeats * 3.2}s` } as CSSProperties
      }
    >
      <div className="strip-view overflow-hidden py-5 pr-16">
        <div className="strip-track">
          <div className="strip-half">
            <Words words={words} />
            {copies(1)}
          </div>
          <div className="strip-half" aria-hidden>
            {copies(0)}
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={() => setPaused(!paused)}
        aria-label={paused ? "Play the moving strip" : "Pause the moving strip"}
        className="strip-toggle absolute inset-y-0 right-0 grid w-16 place-items-center bg-bg text-muted hover:text-ink"
      >
        {paused ? (
          <Play aria-hidden weight="fill" />
        ) : (
          <Pause aria-hidden weight="fill" />
        )}
      </button>
    </div>
  );
}

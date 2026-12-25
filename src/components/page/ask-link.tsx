"use client";

import { ArrowDown } from "@/components/icons";

/** Jumps to the contact form with this service already chosen. */
export function AskLink({ topic }: { topic: string }) {
  return (
    <a
      href="#contact"
      className="link inline-flex items-center gap-1.5 font-semibold"
      onClick={() => {
        const select = document.querySelector<HTMLSelectElement>(
          '#contact select[name="topic"]',
        );
        if (select) select.value = topic;
      }}
    >
      Ask about this
      <span className="sr-only">: {topic}</span>
      <ArrowDown aria-hidden weight="bold" />
    </a>
  );
}

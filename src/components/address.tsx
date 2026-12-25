"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { HandleCheck } from "@/app/api/handles/route";
import { TextField, useForm } from "@/components/form";
import { Check } from "@/components/icons";
import { HANDLE_MAX } from "@/lib/handles";

const never = () => () => {};

/** The address in the browser's bar, which a proxy may hide from the server. */
export const useHost = (fallback: string) =>
  useSyncExternalStore(
    never,
    () => window.location.host,
    () => fallback,
  );

/** Asks the server whether an address is free, once typing pauses. */
export function useHandleCheck(handle: string, current?: string) {
  const [answer, setAnswer] = useState<{ for: string; check: HandleCheck }>();

  useEffect(() => {
    if (!handle || handle === current) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/handles?q=${encodeURIComponent(handle)}`,
          { signal: controller.signal },
        );
        if (response.ok) {
          setAnswer({ for: handle, check: await response.json() });
        }
      } catch {
        // Offline or replaced by a newer check. Saving checks again anyway.
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [handle, current]);

  return answer?.for === handle ? answer.check : null;
}

/** Address input with a live availability check. */
export function AddressField({
  host: serverHost,
  value,
  onChange,
  current,
}: {
  host: string;
  value: string;
  onChange: (value: string) => void;
  /** The owner's existing address, which is always fine to keep. */
  current?: string;
}) {
  const host = useHost(serverHost);
  const check = useHandleCheck(value, current);
  const { touch } = useForm();

  return (
    <div>
      <TextField
        name="handle"
        label="Page address"
        value={value}
        onChange={(event) =>
          onChange(event.target.value.toLowerCase().replace(/\s+/g, "-"))
        }
        maxLength={HANDLE_MAX}
        autoCapitalize="none"
        autoComplete="off"
        spellCheck={false}
      />
      <p className="mt-2 text-[0.9375rem] break-words text-muted">
        {host}/<b className="font-semibold text-ink">{value || "your-name"}</b>
      </p>
      <div role="status" className="text-[0.9375rem] font-medium">
        {check?.available && (
          <p className="mt-1 flex items-center gap-1.5 text-good">
            <Check aria-hidden weight="bold" />
            {check.message}
          </p>
        )}
        {check && !check.available && (
          <p className="mt-1 text-danger">
            {check.message}{" "}
            {check.suggestion && (
              <button
                type="button"
                className="link font-semibold"
                onClick={() => {
                  onChange(check.suggestion!);
                  touch("handle");
                }}
              >
                Use {check.suggestion}
              </button>
            )}
          </p>
        )}
      </div>
    </div>
  );
}

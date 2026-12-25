"use client";

import { useId, useRef, useState } from "react";
import { FieldError, useForm } from "@/components/form";
import { CircleNotch, UploadSimple } from "@/components/icons";
import { Picture } from "@/components/page/picture";
import { cx } from "@/lib/cx";

const FAILED = "The upload didn’t finish. Check your connection and try again.";

/** Uploads a picture straight away and submits its id with the form. */
export function ImageField({
  name,
  label,
  help,
  defaultId,
  tall = false,
}: {
  name: string;
  label: string;
  help: string;
  defaultId: string | null;
  /** Portrait preview instead of landscape. */
  tall?: boolean;
}) {
  const id = useId();
  const { errors, touch, busy, setBusy } = useForm();
  const [imageId, setImageId] = useState(defaultId ?? "");
  const [problem, setProblem] = useState("");
  const [dragging, setDragging] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const error = problem || errors[name];

  async function upload(file?: File) {
    if (!file) return;
    setProblem("");
    setBusy(true);
    try {
      const body = new FormData();
      body.set("file", file);
      const response = await fetch("/api/images", {
        method: "POST",
        body,
        headers: { "X-Portfolio-Upload": "1" },
      });
      const reply = await response.json();
      if (response.ok) {
        setImageId(reply.id);
        touch(name);
      } else {
        setProblem(reply.message ?? FAILED);
      }
    } catch {
      setProblem(FAILED);
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div role="group" aria-labelledby={`${id}-label`}>
      <p id={`${id}-label`} className="font-semibold">
        {label} <span className="font-normal text-muted">(optional)</span>
      </p>
      <p id={`${id}-help`} className="mt-0.5 text-[0.9375rem] text-muted">
        {help}
      </p>
      <input type="hidden" name={name} value={imageId} />

      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          upload(event.dataTransfer.files[0]);
        }}
        className={cx(
          "mt-3 grid place-items-center overflow-hidden rounded-xl bg-wash text-center",
          tall ? "aspect-[4/5] max-w-60" : "aspect-[16/10] max-w-md",
          dragging
            ? "outline-3 outline-ink"
            : !imageId && "border border-dashed border-edge",
        )}
      >
        {imageId ? (
          <Picture
            src={`/api/images/${imageId}`}
            alt="Current picture"
            className="size-full object-cover"
          />
        ) : (
          <p className="px-5 text-[0.9375rem] text-muted">
            Drop a picture here, or use the button below. JPG, PNG or WebP, up
            to 10 MB.
          </p>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <input
          ref={input}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
          className="hidden"
          onChange={(event) => {
            event.stopPropagation();
            upload(event.target.files?.[0]);
          }}
        />
        <button
          type="button"
          aria-describedby={`${id}-help`}
          aria-disabled={busy}
          onClick={() => !busy && input.current?.click()}
          className="btn btn-line"
        >
          {busy ? (
            <CircleNotch aria-hidden weight="bold" className="spin" />
          ) : (
            <UploadSimple aria-hidden weight="bold" />
          )}
          {busy ? "Uploading" : imageId ? "Replace" : "Upload a picture"}
        </button>
        {imageId && !busy && (
          <button
            type="button"
            className="link font-medium"
            onClick={() => {
              setImageId("");
              touch(name);
            }}
          >
            Remove
          </button>
        )}
      </div>
      <div role="status">
        {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
      </div>
    </div>
  );
}

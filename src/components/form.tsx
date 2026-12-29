"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  startTransition,
  use,
  useActionState,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { CircleNotch, Warning } from "@/components/icons";
import { cx } from "@/lib/cx";
import { IDLE, type FormState } from "@/lib/validation";

type FormAction = (state: FormState, form: FormData) => Promise<FormState>;

type FormInfo = {
  state: FormState;
  /** Problems from the last save, minus the fields edited since. */
  errors: Record<string, string>;
  pending: boolean;
  /** There are edits that haven't been saved. */
  dirty: boolean;
  /** Records an edit made by code instead of typing. */
  touch: (name: string) => void;
  /** A picture is uploading, so saving has to wait. */
  busy: boolean;
  setBusy: (busy: boolean) => void;
};

const FormContext = createContext<FormInfo>({
  state: IDLE,
  errors: {},
  pending: false,
  dirty: false,
  touch: () => {},
  busy: false,
  setBusy: () => {},
});

export const useForm = () => use(FormContext);

/**
 * A form wired to a server action. Typed values survive a failed save, the
 * first problem gets focus, and `guard` asks before edits are lost.
 */
export function Form({
  action,
  guard = false,
  className,
  children,
}: {
  action: FormAction;
  guard?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const [state, formAction, pending] = useActionState(action, IDLE);
  const [edited, setEdited] = useState(false);
  const [busy, setBusy] = useState(false);
  const [touched, setTouched] = useState({ since: state, names: [""] });
  const ref = useRef<HTMLFormElement>(null);
  const dirty = edited || (state.status === "error" && !pending);

  // Each save returns a new state object, which starts the list over.
  const changed = touched.since === state ? touched.names : [];
  const errors = Object.fromEntries(
    Object.entries(state.errors ?? {}).filter(
      ([name]) => !changed.includes(name),
    ),
  );
  const touch = (name: string) => {
    setEdited(true);
    if (errors[name]) setTouched({ since: state, names: [...changed, name] });
  };

  useEffect(() => {
    if (state.status !== "error") return;
    ref.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [state]);

  return (
    <FormContext
      value={{ state, errors, pending, dirty, touch, busy, setBusy }}
    >
      <form
        ref={ref}
        action={formAction}
        noValidate
        className={className}
        onChange={(event) => touch(event.target.name)}
        onSubmit={(event) => {
          // Submitting by hand stops React from clearing the fields afterwards.
          event.preventDefault();
          if (pending || busy) return;
          const { submitter } = event.nativeEvent as SubmitEvent;
          const data = new FormData(event.currentTarget, submitter);
          setEdited(false);
          startTransition(() => formAction(data));
        }}
      >
        {children}
      </form>
      {guard && <LeaveGuard active={dirty && !pending} />}
    </FormContext>
  );
}

/** Asks before following a link, or closing the tab, with unsaved edits. */
function LeaveGuard({ active }: { active: boolean }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [target, setTarget] = useState("");

  useEffect(() => {
    if (!active) return;
    const beforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey) return;
      const link = (event.target as Element).closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement) || link.target === "_blank") {
        return;
      }
      if (link.origin !== location.origin || dialog.current?.contains(link)) {
        return;
      }
      // A link marked data-leave means "throw these edits away", so it goes
      // straight there instead of asking a second time.
      if (link.dataset.leave !== undefined) return;
      event.preventDefault();
      event.stopPropagation();
      setTarget(link.pathname + link.search + link.hash);
      dialog.current?.showModal();
    };
    window.addEventListener("beforeunload", beforeUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [active]);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="leave-title"
      className="m-auto w-[min(26rem,calc(100%-2.5rem))] rounded-2xl bg-[#100c28] p-6"
    >
      <h2 id="leave-title" className="heading text-xl">
        Leave without saving?
      </h2>
      <p className="mt-2 text-muted">Your edits on this page will be lost.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          className="btn btn-ink"
          onClick={() => dialog.current?.close()}
        >
          Keep editing
        </button>
        <button
          type="button"
          className="btn btn-line"
          onClick={() => {
            dialog.current?.close();
            router.push(target);
          }}
        >
          Leave
        </button>
      </div>
    </dialog>
  );
}

/* ------------------------------------------------------------------ fields */

export function FieldError({ id, children }: { id: string; children: string }) {
  return (
    <p
      id={id}
      className="mt-2 flex items-start gap-1.5 text-[0.9375rem] font-medium text-[var(--error,var(--color-danger))]"
    >
      <Warning aria-hidden weight="bold" className="mt-[0.2em] shrink-0" />
      {children}
    </p>
  );
}

type SharedProps = {
  name: string;
  label: string;
  help?: ReactNode;
  /** Adds "(optional)" to the label. */
  optional?: boolean;
  hideLabel?: boolean;
  className?: string;
};

function useField(name: string, help: ReactNode) {
  const id = useId();
  const error = useForm().errors[name];
  return {
    error,
    helpId: `${id}-help`,
    errorId: `${id}-error`,
    control: {
      id,
      name,
      "aria-invalid": error ? (true as const) : undefined,
      "aria-describedby":
        cx(Boolean(help) && `${id}-help`, Boolean(error) && `${id}-error`) ||
        undefined,
    },
  };
}

function Labelled({
  field,
  label,
  help,
  optional,
  hideLabel,
  className,
  children,
}: Omit<SharedProps, "name"> & {
  field: ReturnType<typeof useField>;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <label
        htmlFor={field.control.id}
        className={hideLabel ? "sr-only" : "block font-semibold"}
      >
        {label}
        {optional && <span className="font-normal text-muted"> (optional)</span>}
      </label>
      {help && (
        <p id={field.helpId} className="mt-0.5 text-[0.9375rem] text-muted">
          {help}
        </p>
      )}
      <div className={hideLabel ? undefined : "mt-2"}>{children}</div>
      {field.error && <FieldError id={field.errorId}>{field.error}</FieldError>}
    </div>
  );
}

export function TextField({
  name,
  label,
  help,
  optional,
  hideLabel,
  className,
  ...input
}: SharedProps & Omit<ComponentProps<"input">, keyof SharedProps>) {
  const field = useField(name, help);
  return (
    <Labelled {...{ field, label, help, optional, hideLabel, className }}>
      <input type="text" {...input} {...field.control} className="input" />
    </Labelled>
  );
}

export function TextArea({
  name,
  label,
  help,
  optional,
  hideLabel,
  className,
  rows = 4,
  ...input
}: SharedProps & Omit<ComponentProps<"textarea">, keyof SharedProps>) {
  const field = useField(name, help);
  return (
    <Labelled {...{ field, label, help, optional, hideLabel, className }}>
      <textarea
        {...input}
        {...field.control}
        rows={rows}
        // Starts at `rows` lines and grows with the text where supported.
        style={{ minHeight: `calc(${rows * 1.45}em + 1.5rem)` }}
        className="input resize-y [field-sizing:content]"
      />
    </Labelled>
  );
}

export function Checkbox({
  name,
  label,
  help,
  defaultChecked,
}: {
  name: string;
  label: string;
  help?: string;
  defaultChecked?: boolean;
}) {
  const id = useId();
  return (
    <div className="flex items-start gap-3">
      <input
        type="checkbox"
        id={id}
        name={name}
        defaultChecked={defaultChecked}
        aria-describedby={help ? `${id}-help` : undefined}
        className="mt-0.5 size-5 shrink-0 accent-ink"
      />
      <div>
        <label htmlFor={id} className="cursor-pointer font-semibold">
          {label}
        </label>
        {help && (
          <p id={`${id}-help`} className="mt-0.5 text-[0.9375rem] text-muted">
            {help}
          </p>
        )}
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- buttons */

export function SubmitButton({
  children,
  pendingLabel,
  className = "btn btn-ink",
}: {
  children: ReactNode;
  pendingLabel: string;
  className?: string;
}) {
  const { pending, busy } = useForm();
  return (
    <button type="submit" aria-disabled={pending || busy} className={className}>
      {(pending || busy) && (
        <CircleNotch aria-hidden weight="bold" className="spin" />
      )}
      {busy ? "Uploading picture" : pending ? pendingLabel : children}
    </button>
  );
}

/** The result of the last save. Announced to screen readers. */
export function FormMessage({ className }: { className?: string }) {
  const { state, errors, pending, dirty } = useForm();
  const isError = state.status === "error";
  const left = Object.keys(errors).length;

  let message: string | undefined;
  if (pending) message = "";
  else if (!isError) message = dirty ? "" : state.message;
  else if (state.errors && left === 0) message = "";
  else {
    message =
      state.message ??
      (left === 1 ? "One field needs a change." : `${left} fields need a change.`);
  }

  return (
    <p
      role="status"
      className={cx(
        "font-medium",
        isError ? "text-[var(--error,var(--color-danger))]" : "text-good",
        !message && "sr-only",
        className,
      )}
    >
      {message}
    </p>
  );
}

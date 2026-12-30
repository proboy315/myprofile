/**
 * Shared MyProfile primitives: icons, panels' building blocks, modal, toasts.
 * Kept dependency-free so the profile views stay fast on mobile.
 */
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import type { IconName } from "./types";

export function cx(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/* ------------------------------------------------------------------- icons */

const ICONS: Record<IconName, ReactNode> = {
  crown: (
    <>
      <path d="M3 8.5l4.2 3.2L12 5l4.8 6.7L21 8.5 18.6 19H5.4z" />
      <path d="M6.8 22h10.4" />
    </>
  ),
  home: <path d="M3 10.8 12 3l9 7.8V19a2 2 0 0 1-2 2h-4v-6.5H9V21H5a2 2 0 0 1-2-2z" />,
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 21c.6-3.7 3.6-5.8 7.5-5.8s6.9 2.1 7.5 5.8" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20.5c.5-3.2 3-5 6.5-5s6 1.8 6.5 5" />
      <path d="M16 5.2a3.5 3.5 0 0 1 0 6.6" />
      <path d="M18 15.8c2.2.5 3.4 2.1 3.8 4.7" />
    </>
  ),
  sparkles: (
    <>
      <path d="M11 3l1.9 4.9L17.8 9.8l-4.9 1.9L11 16.6 9.1 11.7 4.2 9.8l4.9-1.9z" />
      <path d="M18.5 14.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z" />
    </>
  ),
  image: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <circle cx="8.5" cy="9.5" r="1.7" />
      <path d="M21 15.5 16.6 11 7 20.5" />
    </>
  ),
  trophy: (
    <>
      <path d="M7 4h10v5.2a5 5 0 0 1-10 0z" />
      <path d="M7 5.5H4v1.2A3.3 3.3 0 0 0 7.3 10" />
      <path d="M17 5.5h3v1.2A3.3 3.3 0 0 1 16.7 10" />
      <path d="M12 14.2V17" />
      <path d="M9 20.5h6" />
      <path d="M10 17h4v3.5h-4z" />
    </>
  ),
  bolt: <path d="M13.5 2.5 4.5 13.8h6L9.8 21.5l9.7-12h-6.4z" />,
  star: <path d="M12 3.2l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.7l6.1-.9z" />,
  flame: (
    <path d="M12 2.8c1.6 3.1 5.2 5.3 5.2 9.2a5.2 5.2 0 0 1-10.4 0c0-1.9.9-3.4 2-4.7.3 1.5 1 2.4 2 2.8-.2-2.6-.1-5 .8-7.3z" />
  ),
  link: (
    <>
      <path d="M10.2 13.8a4.8 4.8 0 0 0 6.8 0l2.2-2.2a4.8 4.8 0 0 0-6.8-6.8l-1.1 1.1" />
      <path d="M13.8 10.2a4.8 4.8 0 0 0-6.8 0l-2.2 2.2a4.8 4.8 0 0 0 6.8 6.8l1.1-1.1" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="m3.8 7.2 8.2 6 8.2-6" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21.5s7-5.6 7-11.2A7 7 0 1 0 5 10.3c0 5.6 7 11.2 7 11.2z" />
      <circle cx="12" cy="10" r="2.6" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3c2.8 3.1 2.8 14.9 0 18" />
      <path d="M12 3c-2.8 3.1-2.8 14.9 0 18" />
    </>
  ),
  pen: (
    <>
      <path d="M4 20h4.2L20 8.2 15.8 4 4 15.8z" />
      <path d="m13.6 6.2 4.2 4.2" />
    </>
  ),
  share: (
    <>
      <circle cx="6" cy="12" r="2.6" />
      <circle cx="18" cy="5.5" r="2.6" />
      <circle cx="18" cy="18.5" r="2.6" />
      <path d="m8.4 10.8 7.2-4" />
      <path d="m8.4 13.2 7.2 4" />
    </>
  ),
  copy: (
    <>
      <rect x="9" y="9" width="11.5" height="11.5" rx="2.2" />
      <path d="M5.5 15H5a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 5 3.5h8.5A1.5 1.5 0 0 1 15 5v.5" />
    </>
  ),
  check: <path d="m4.5 12.6 5 5L19.5 7" />,
  chevronLeft: <path d="M14.5 5.5 8 12l6.5 6.5" />,
  chevronRight: <path d="M9.5 5.5 16 12l-6.5 6.5" />,
  arrowRight: (
    <>
      <path d="M4 12h15" />
      <path d="m13 6 6 6-6 6" />
    </>
  ),
  arrowLeft: (
    <>
      <path d="M20 12H5" />
      <path d="m11 6-6 6 6 6" />
    </>
  ),
  arrowUpRight: (
    <>
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </>
  ),
  plus: (
    <>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </>
  ),
  trash: (
    <>
      <path d="M4 7h16" />
      <path d="M9.5 7V4.5h5V7" />
      <path d="m6.3 7 .9 12.5h9.6L17.7 7" />
      <path d="M10.3 11v5.5" />
      <path d="M13.7 11v5.5" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4.2-4.2" />
    </>
  ),
  menu: (
    <>
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </>
  ),
  close: (
    <>
      <path d="M6 6l12 12" />
      <path d="M18 6 6 18" />
    </>
  ),
  rocket: (
    <>
      <path d="M12 2.8c3.1 1.9 4.8 5.1 4.8 9.2l-2.2 2.9H9.4L7.2 12c0-4.1 1.7-7.3 4.8-9.2z" />
      <circle cx="12" cy="9.4" r="1.7" />
      <path d="M9.4 14.9 7 18.4l3.2-.8" />
      <path d="M14.6 14.9 17 18.4l-3.2-.8" />
      <path d="M10.6 19.6c.4 1 1 1.7 1.4 2.1.4-.4 1-1.1 1.4-2.1" />
    </>
  ),
  gem: (
    <>
      <path d="M6.2 4h11.6L21 9l-9 11L3 9z" />
      <path d="M3 9h18" />
      <path d="m9.2 4-3 5L12 20" />
      <path d="m14.8 4 3 5L12 20" />
    </>
  ),
  code: (
    <>
      <path d="m9 8-5 4 5 4" />
      <path d="m15 8 5 4-5 4" />
      <path d="m13.6 5-3.2 14" />
    </>
  ),
  quote: (
    <>
      <path d="M9.6 6.2C6.6 7.7 5 10.2 5 13.3V18h5.2v-6.2H7.6c0-1.9.9-3.1 3-4.2z" />
      <path d="M19.6 6.2c-3 1.5-4.6 4-4.6 7.1V18h5.2v-6.2H17c0-1.9.9-3.1 3-4.2z" />
    </>
  ),
  palette: (
    <>
      <path d="M12 3a9 9 0 1 0 0 18c1.5 0 2.2-1 2.2-2.1 0-1.6 1.1-2.2 2.4-2.2H18a3.2 3.2 0 0 0 3.2-3.2C21.2 7.9 17 3 12 3z" />
      <circle cx="7.8" cy="11.4" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="10.6" cy="7.7" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="14.8" cy="7.9" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="17.2" cy="11.2" r="1.1" fill="currentColor" stroke="none" />
    </>
  ),
  upload: (
    <>
      <path d="M12 16V4" />
      <path d="m7.5 8.5 4.5-4.5 4.5 4.5" />
      <path d="M4 15.5v4A1.5 1.5 0 0 0 5.5 21h13a1.5 1.5 0 0 0 1.5-1.5v-4" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3 20 6v6.2c0 4.8-3.4 7.9-8 8.8-4.6-.9-8-4-8-8.8V6z" />
      <path d="m8.6 12.2 2.5 2.5 4.4-5" />
    </>
  ),
  download: (
    <>
      <path d="M12 4v12" />
      <path d="m7.5 11.5 4.5 4.5 4.5-4.5" />
      <path d="M4 20.5h16" />
    </>
  ),
  external: (
    <>
      <path d="M14 4h6v6" />
      <path d="m20 4-9 9" />
      <path d="M18 14v5.5A1.5 1.5 0 0 1 16.5 21h-11A1.5 1.5 0 0 1 4 19.5v-11A1.5 1.5 0 0 1 5.5 7H11" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.5" />
      <path d="M12 7.8h.01" />
    </>
  ),
  alert: (
    <>
      <path d="M12 3.5 2.7 20h18.6z" />
      <path d="M12 10v4.5" />
      <path d="M12 17.6h.01" />
    </>
  ),
  lock: (
    <>
      <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
      <path d="M12 14.5v2.5" />
    </>
  ),
  wand: (
    <>
      <path d="m4.5 19.5 11-11" />
      <path d="m14.2 4 1.1 2.3 2.3 1.1-2.3 1.1-1.1 2.3-1.1-2.3-2.3-1.1 2.3-1.1z" />
      <path d="m19 13.4.7 1.5 1.5.7-1.5.7-.7 1.5-.7-1.5-1.5-.7 1.5-.7z" />
    </>
  ),
  layers: (
    <>
      <path d="m12 3 9 5-9 5-9-5z" />
      <path d="m3 12 9 5 9-5" />
      <path d="m3 16 9 5 9-5" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
    </>
  ),
  eye: (
    <>
      <path d="M2.2 12S5.8 5.6 12 5.6 21.8 12 21.8 12 18.2 18.4 12 18.4 2.2 12 2.2 12z" />
      <circle cx="12" cy="12" r="2.9" />
    </>
  ),
  refresh: (
    <>
      <path d="M20 11.2A8 8 0 0 0 5.9 6.6L4 8.4" />
      <path d="M4 4.2v4.2h4.2" />
      <path d="M4 12.8a8 8 0 0 0 14.1 4.6l1.9-1.8" />
      <path d="M20 19.8v-4.2h-4.2" />
    </>
  ),
  heart: (
    <path d="M12 20.2s-7.6-4.5-7.6-9.7A4.4 4.4 0 0 1 12 7.6a4.4 4.4 0 0 1 7.6 2.9c0 5.2-7.6 9.7-7.6 9.7z" />
  ),
  expand: (
    <>
      <path d="M9 4H4v5" />
      <path d="M15 4h5v5" />
      <path d="M20 15v5h-5" />
      <path d="M4 15v5h5" />
    </>
  ),
};

export function Icon({
  name,
  className = "h-5 w-5",
  strokeWidth = 1.7,
}: {
  name: IconName;
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {ICONS[name]}
    </svg>
  );
}

/** The MyProfile mark: a gradient tile with a person glyph and sparkle. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cx(
        "relative grid shrink-0 place-items-center overflow-hidden rounded-[13px] bg-[linear-gradient(140deg,var(--accent-2),var(--accent)_56%,#2b0f66)] shadow-[0_10px_28px_-10px_rgb(var(--accent-rgb)/.95)] ring-1 ring-white/25",
        className ?? "h-10 w-10",
      )}
      aria-hidden="true"
    >
      <span className="absolute -top-2.5 -right-2 h-7 w-7 rounded-full bg-white/35 blur-md" />
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="relative h-[56%] w-[56%] text-white">
        <circle cx="12" cy="8.4" r="3.5" />
        <path d="M4.9 20.2c.7-3.6 3.5-5.5 7.1-5.5s6.4 1.9 7.1 5.5" />
      </svg>
      <svg viewBox="0 0 24 24" className="absolute right-1 bottom-1 h-[22%] w-[22%] text-white" fill="currentColor" aria-hidden="true">
        <path d="M12 1.6l2.3 7.2 7.1 2.3-7.1 2.3L12 20.6l-2.3-7.2L2.6 11.1l7.1-2.3z" />
      </svg>
    </span>
  );
}

/** Gradient wordmark: "My" in white, "Profile" shimmering. */
export function Wordmark({
  sub,
  className,
  markClass = "h-10 w-10",
  subClass = "",
  textClass = "text-[21px]",
}: {
  sub?: string;
  className?: string;
  markClass?: string;
  subClass?: string;
  textClass?: string;
}) {
  return (
    <span className={cx("flex items-center gap-2.5", className)}>
      <LogoMark className={markClass} />
      <span className="flex flex-col leading-none">
        <span className={cx("font-extrabold tracking-[-0.02em] text-white", textClass)}>
          My<span className="text-shine">Profile</span>
        </span>
        {sub && <span className={cx("mt-1 text-[11px] leading-tight text-muted", subClass)}>{sub}</span>}
      </span>
    </span>
  );
}

/** The MyProfile crown, used as the brand mark and on avatar frames. */
export function CrownMark({ className, strokeWidth = 5 }: { className?: string; strokeWidth?: number }) {
  return (
    <svg
      viewBox="0 0 64 50"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path d="M8 16 L20 27 L32 9 L44 27 L56 16 L50 38 H14 Z" />
      <path d="M15 46 H49" />
      <g fill="currentColor" stroke="none">
        <circle cx="8" cy="13" r="4.5" />
        <circle cx="32" cy="6" r="4.5" />
        <circle cx="56" cy="13" r="4.5" />
      </g>
    </svg>
  );
}

/** Hexagonal badge frame (the reference design's achievement shape). */
export function Hex({
  from,
  to,
  edge,
  children,
  className,
}: {
  from: string;
  to: string;
  edge: string;
  children: ReactNode;
  className?: string;
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <span className={cx("relative grid h-[84px] w-[74px] shrink-0 place-items-center", className)}>
      <svg
        viewBox="0 0 74 84"
        className="absolute inset-0 h-full w-full"
        style={{ filter: `drop-shadow(0 0 8px ${edge}aa)` }}
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <linearGradient id={`hex-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={from} />
            <stop offset="1" stopColor={to} />
          </linearGradient>
        </defs>
        <path d="M37 3 L70 22 V62 L37 81 L4 62 V22 Z" fill={`url(#hex-${id})`} stroke={edge} strokeWidth="3" strokeLinejoin="round" />
        <path d="M37 10 L64 25.5 V58.5 L37 74 L10 58.5 V25.5 Z" fill="none" stroke={edge} strokeOpacity=".4" strokeLinejoin="round" />
      </svg>
      <span className="relative grid place-items-center">{children}</span>
    </span>
  );
}

/** Circular Star Score gauge. Animates from empty to the real score. */
export function ScoreRing({ value, size = 92, label }: { value: number; size?: number; label?: string }) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const radius = (size - 8) / 2;
  const circumference = 2 * Math.PI * radius;
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setShown(clamped));
    return () => cancelAnimationFrame(frame);
  }, [clamped]);
  return (
    <span className="relative inline-grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true" focusable="false">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgb(255 255 255 / 0.08)" strokeWidth={7} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--accent-2)"
          strokeWidth={7}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference - (circumference * Math.max(shown, 1.5)) / 100}
          style={{ transition: "stroke-dashoffset 1.1s cubic-bezier(.22,1,.36,1)", filter: "drop-shadow(0 0 6px rgb(var(--accent-rgb) / .8))" }}
        />
      </svg>
      <span className="absolute inset-0 flex flex-col items-center justify-center gap-0.5 leading-none">
        <span className="font-bold" style={{ fontSize: size * 0.29 }}>
          {clamped}
        </span>
        {label && <span className="text-[9px] font-semibold tracking-[0.16em] text-muted uppercase">{label}</span>}
      </span>
    </span>
  );
}

export function Monogram({ name, className }: { name: string; className?: string }) {
  const initials =
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "A";
  return (
    <span
      className={cx(
        "grid select-none place-items-center bg-[radial-gradient(circle_at_28%_20%,rgb(var(--accent-2-rgb)/.9),rgb(var(--accent-rgb)/.6)_46%,#160a35_100%)] font-bold tracking-tight text-white",
        className,
      )}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}

/* ----------------------------------------------------------------- controls */

type ButtonVariant = "primary" | "ghost" | "quiet" | "danger";

const BUTTON_CLASS: Record<ButtonVariant, string> = {
  primary: "btn-primary",
  ghost: "btn-ghost",
  quiet: "btn-quiet",
  danger: "btn-danger",
};

export function Button({
  variant = "primary",
  className,
  type = "button",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return <button type={type} className={cx(BUTTON_CLASS[variant], className)} {...rest} />;
}

export function Field({
  id,
  label,
  hint,
  error,
  optional,
  children,
  className,
}: {
  id: string;
  label: string;
  hint?: ReactNode;
  error?: string | null;
  optional?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cx("grid gap-1.5", className)}>
      <label htmlFor={id} className="flex flex-wrap items-center gap-2 text-[13px] font-semibold text-[#ece7fb]">
        {label}
        {optional && <span className="pill-muted">Optional</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs leading-relaxed font-medium text-[#ffb0bf]">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs leading-relaxed text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------- modals */

export function Modal({
  open,
  onClose,
  title,
  children,
  className,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  className?: string;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        closeRef.current();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const nodes = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    const timer = window.setTimeout(() => {
      const auto = panelRef.current?.querySelector<HTMLElement>("[data-autofocus]");
      (auto ?? panelRef.current)?.focus();
    }, 30);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      previous?.focus?.();
    };
  }, [open]);

  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6" role="dialog" aria-modal="true" aria-label={title}>
      <div className="animate-fade absolute inset-0 bg-[#03010c]/85 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div
        ref={panelRef}
        tabIndex={-1}
        className={cx(
          "panel animate-pop relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto p-5 shadow-[0_36px_100px_-24px_#000] outline-none sm:p-6",
          className,
        )}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="text-lg font-bold tracking-tight text-white">{title}</h2>
          <button type="button" onClick={onClose} className="icon-btn h-9 w-9" aria-label="Close dialog">
            <Icon name="close" className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}

/* ------------------------------------------------------------------- toasts */

const ToastContext = createContext<(message: string) => void>(() => {});

export function useToast(): (message: string) => void {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);
  const timer = useRef<number | null>(null);

  const show = useCallback((message: string) => {
    setToast({ id: Date.now(), message });
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(null), 3400);
  }, []);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div aria-live="polite" role="status" className="pointer-events-none fixed inset-x-0 bottom-5 z-[200] flex justify-center px-4">
        {toast && (
          <div
            key={toast.id}
            className="animate-toast pointer-events-auto flex max-w-md items-start gap-2.5 rounded-xl border border-[color:rgb(var(--accent-rgb)/.55)] bg-[#130b30]/95 px-4 py-3 text-sm font-medium text-white shadow-[0_20px_60px_-16px_rgb(var(--accent-rgb)/.8)] backdrop-blur"
          >
            <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,var(--accent),var(--accent-2))] text-white">
              <Icon name="check" className="h-3 w-3" strokeWidth={2.6} />
            </span>
            {toast.message}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}

/* ------------------------------------------------------------------ helpers */

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

/** Inline accent variables for a profile's root element. */
export function accentStyle(accent: { rgb: string; rgb2: string; hex: string; hex2: string }): CSSProperties {
  return {
    "--accent": accent.hex,
    "--accent-rgb": accent.rgb,
    "--accent-2": accent.hex2,
    "--accent-2-rgb": accent.rgb2,
  } as CSSProperties;
}

export const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--accent-2)]";

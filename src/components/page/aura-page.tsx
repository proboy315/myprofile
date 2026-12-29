"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  CaretLeft,
  CaretRight,
  Crown,
  Check,
  Diamond,
  EnvelopeSimple,
  Fire,
  Globe,
  Heart,
  House,
  Image as ImageIcon,
  Lightning,
  Link as LinkIcon,
  List,
  MagnifyingGlass,
  SealCheck,
  ShareNetwork,
  WhatsappLogo,
  Star,
  Trophy,
  User,
  Users,
  X,
} from "@/components/icons";
import { Cover, Picture } from "@/components/page/picture";
import { ShareButton } from "@/components/page/share-button";
import { cx } from "@/lib/cx";
import { LOOKS, lookVars, typeVars } from "@/lib/looks";
import { canContact, type PageData } from "@/lib/page";
import {
  AboutPanel,
  AchievementsPanel,
  ActivityPanel,
  BadgesPanel,
  ContactPanel,
  CrownMark,
  FaqPanel,
  FullGallery,
  GalleryPreview,
  PkFlag,
  QuotePanel,
  ServicesPanel,
  SkillsPanel,
  type AuraSendAction,
  type AuraTab,
} from "@/components/page/aura-panels";

/**
 * The Aura profile template — a faithful port of the owner's AuraTool
 * reference design (public/sample/convert-image-to-webpage.zip): dark
 * sidebar, sticky topbar, violet-moon banner hero, stat tiles, tabbed
 * panels. Every value on screen comes from the page owner's own data.
 *
 * Pages pick this template by choosing the Aura look (lib/looks.ts);
 * the portfolio template serves every other look. Fixed reference
 * colours are used on purpose so the design matches the source exactly
 * on every page using it.
 *
 * AI-NOTE: do not reintroduce the reference's invented XP/levels/likes
 * or its Generator/Leaderboard/Settings views — public profiles show
 * real work. Panels live in aura-panels.tsx; keep them data-driven.
 */

type GoFn = (tab: AuraTab, targetId?: string) => void;

const handleOf = (data: PageData) => data.basePath.replace(/^\//, "");

function headlineOf(data: PageData) {
  const intro = data.intro.trim();
  if (intro.length <= 170) return intro;
  const first = intro.match(/^[^.!?]+[.!?]/)?.[0]?.trim();
  return first && first.length >= 40 ? first : intro;
}

function initialsOf(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

/* --------------------------------------------------------------- sidebar */

function Sidebar({
  data,
  tab,
  open,
  onClose,
  onGo,
}: {
  data: PageData;
  tab: AuraTab;
  open: boolean;
  onClose: () => void;
  onGo: GoFn;
}) {
  const itemClass =
    "flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-[14.5px] font-medium transition";
  const items: {
    id: string;
    label: string;
    icon: ReactNode;
    go: () => void;
  }[] = [
    {
      id: "profile",
      label: "My Profile",
      icon: <House aria-hidden className="text-[19px]" />,
      go: () => onGo("about"),
    },
    {
      id: "about",
      label: "About",
      icon: <User aria-hidden className="text-[19px]" />,
      go: () => onGo("about", "aura-about"),
    },
    {
      id: "gallery",
      label: "Gallery",
      icon: <ImageIcon aria-hidden className="text-[19px]" />,
      go: () => onGo("gallery"),
    },
    {
      id: "achievements",
      label: "Achievements",
      icon: <Trophy aria-hidden className="text-[19px]" />,
      go: () => onGo("achievements"),
    },
    {
      id: "activity",
      label: "Activity",
      icon: <Lightning aria-hidden className="text-[19px]" />,
      go: () => onGo("activity"),
    },
  ];
  if (canContact(data))
    items.push({
      id: "contact",
      label: "Contact",
      icon: <EnvelopeSimple aria-hidden className="text-[19px]" />,
      go: () => onGo("about", "aura-contact"),
    });
  const activeId = tab === "about" ? "profile" : tab;

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/70 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={cx(
          "fixed inset-y-0 left-0 z-40 w-[240px] shrink-0 overflow-y-auto border-r border-[#1d1640] bg-[#080419] transition-[transform,visibility] lg:invisible lg:visible lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
          open ? "visible translate-x-0" : "invisible -translate-x-full",
        )}
      >
        <div className="relative flex min-h-full flex-col px-4 pb-6">
          <button
            type="button"
            onClick={() => onGo("about")}
            className="flex w-full flex-col items-center pt-[18px] pr-[12px]"
          >
            <svg viewBox="0 0 48 36" className="h-[42px] w-[56px] drop-shadow-[0_0_10px_rgba(168,85,247,.8)]" aria-hidden="true">
              <defs>
                <linearGradient id="aura-logo-grad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#C084FC" />
                  <stop offset="1" stopColor="#7C3AED" />
                </linearGradient>
              </defs>
              <path d="M4 30 L2 10 L14 20 L24 4 L34 20 L46 10 L44 30 Z" fill="url(#aura-logo-grad)" />
              <rect x="4" y="31" width="40" height="4" rx="2" fill="url(#aura-logo-grad)" />
              <circle cx="24" cy="24" r="3" fill="#FBBF24" />
            </svg>
            <span className="mt-[6px] max-w-full text-[22px] leading-7 font-bold tracking-wide break-words">
              {data.name}
            </span>
            <span className="mt-0.5 text-[12.5px] text-[#c9c3e0]">
              @{handleOf(data)}
            </span>
          </button>

          <nav className="mt-[26px] space-y-1" aria-label="Profile">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={item.go}
                aria-current={activeId === item.id ? "page" : undefined}
                className={cx(
                  itemClass,
                  activeId === item.id
                    ? "bg-gradient-to-r from-[#4f13cf] to-[#6c21e4] text-white shadow-[0_0_20px_rgba(108,33,228,.55)] ring-1 ring-[#8b4cf7]/60"
                    : "[&_svg]:text-[#a98ce8] text-[#d8d3ee] hover:bg-white/5 hover:text-white",
                )}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex-1" />
          <div className="mt-6 flex flex-col items-center rounded-2xl border border-[#38217a] bg-gradient-to-b from-[#160b38] to-[#0d0724] px-3 pt-[26px] pb-[15px] text-center">
            <Diamond
              weight="fill"
              aria-hidden
              className="text-[31px] text-[#8b3cf7] drop-shadow-[0_0_12px_rgba(139,60,247,.9)]"
            />
            <h3 className="mt-3 text-[18px] font-bold">Your own aura page</h3>
            <p className="mt-1.5 text-[12.5px] leading-[18px] text-[#c4bde0]">
              Work, links and story in one beautiful page.
            </p>
            <Link href="/signup" className="aura-btn mt-3.5 h-[39px] w-full gap-1.5 px-0 text-[12px]">
              Create your page
              <ArrowRight aria-hidden className="text-[10px]" />
            </Link>
          </div>

          <svg
            viewBox="0 0 170 120"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-28 w-full"
            aria-hidden="true"
          >
            <path
              d="M0 40 C40 20 60 90 110 75 S150 90 170 110 V120 H0Z"
              fill="#4c1d95"
              opacity=".25"
            />
            <path
              d="M0 80 C50 55 80 120 170 95 V120 H0Z"
              fill="#6d28d9"
              opacity=".18"
            />
          </svg>
        </div>
      </aside>
    </>
  );
}

/* ---------------------------------------------------------------- topbar */

function Topbar({
  data,
  onMenu,
  onContact,
  onTop,
}: {
  data: PageData;
  onMenu: () => void;
  onContact: () => void;
  onTop: () => void;
}) {
  const [bellOpen, setBellOpen] = useState(false);
  const bellRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!bellOpen) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent) {
        if (e.key === "Escape") setBellOpen(false);
      } else if (bellRef.current && !bellRef.current.contains(e.target as Node)) {
        setBellOpen(false);
      }
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [bellOpen]);

  return (
    <header className="sticky top-0 z-20 h-[66px] border-b border-[#1d1640] bg-[#07041a]/95 backdrop-blur">
      <div className="mx-auto flex h-full max-w-[1240px] items-center gap-3 pr-[25px] pl-4 lg:pl-[35px]">
        <button
          type="button"
          onClick={onMenu}
          aria-label="Open menu"
          className="p-2 text-lg lg:hidden"
        >
          <List aria-hidden />
        </button>

        <form
          action="/explore"
          method="get"
          role="search"
          className="relative w-full min-w-0 flex-1 sm:max-w-[421px] sm:flex-none"
        >
          <MagnifyingGlass
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[17px] text-[#cfc6ee]"
          />
          <input
            name="q"
            type="search"
            placeholder="Search people…"
            aria-label="Search people"
            className="h-10 w-full rounded-full border border-[#2a2052] bg-[#0f0b26] pr-4 pl-[49px] text-[14px] text-white outline-none placeholder:text-[#aaa3c6] focus:border-[#8b3cf7]"
          />
        </form>

        <div className="ml-auto flex items-center gap-2.5 sm:gap-3.5">
          {canContact(data) && (
            <button
              type="button"
              onClick={onContact}
              className="aura-btn hidden h-10 text-[13px] sm:inline-flex"
            >
              Let&apos;s Talk
            </button>
          )}
          <div className="relative hidden sm:block" ref={bellRef}>
            <button
              type="button"
              onClick={() => setBellOpen((open) => !open)}
              aria-expanded={bellOpen}
              aria-label="Notifications"
              className="grid h-11 w-11 place-items-center rounded-full border border-[#1f1844] bg-[#0e0a24] text-[20px] text-[#c9bdf0] hover:text-white"
            >
              <Bell aria-hidden />
            </button>
            {bellOpen && (
              <div className="aura-panel aura-rise absolute top-12 right-0 z-30 w-72 p-4 shadow-2xl shadow-black">
                <p className="text-sm font-bold">Notifications</p>
                <p className="mt-1.5 text-[13px] leading-5 text-[#aaa3c6]">
                  You&apos;re all caught up. New messages and page activity
                  will show up here.
                </p>
              </div>
            )}
          </div>
          <ShareButton name={data.name} />
          <button
            type="button"
            onClick={onTop}
            aria-label={`${data.name} — back to top`}
            className="h-[43px] w-[43px] shrink-0 overflow-hidden rounded-full border-2 border-[#8b3cf7] shadow-[0_0_14px_rgba(139,60,247,.6)]"
          >
            {data.photo ? (
              <Picture
                image={data.photo}
                alt=""
                className="h-full w-full object-cover object-[50%_20%]"
              />
            ) : (
              <span className="grid h-full w-full place-items-center bg-gradient-to-br from-[#7c22e0] to-[#2d0f6b] text-sm font-bold">
                {initialsOf(data.name)}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

function ShareIconButton({ name }: { name: string }) {
  const [copied, setCopied] = useState(false);
  async function share() {
    const url = window.location.href.split("#")[0] ?? window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: name, text: name, url });
        return;
      } catch {
        // Cancelled or refused — fall through to copy.
      }
    }
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const area = document.createElement("textarea");
      area.value = url;
      area.style.cssText = "position:fixed;opacity:0";
      document.body.append(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }
  return (
    <button
      type="button"
      onClick={share}
      aria-label={copied ? "Link copied" : "Share profile"}
      title={copied ? "Link copied" : "Share profile"}
      className="grid h-[42px] w-[42px] place-items-center rounded-[10px] border border-[#7130d8] bg-[#100828]/80 text-[18px] text-[#c4a1ff] transition hover:bg-[#2b1162] hover:text-white"
    >
      {copied ? <Check aria-hidden weight="bold" /> : <ShareNetwork aria-hidden />}
    </button>
  );
}

/* ------------------------------------------------------------------ hero */

function Hero({
  data,
  onContact,
  onSeeWork,
}: {
  data: PageData;
  onContact: () => void;
  onSeeWork: () => void;
}) {
  const roleParts = data.role
    .split("•")
    .map((part) => part.trim())
    .filter(Boolean);
  const headline = headlineOf(data);
  const brush =
    data.statement && data.statement.length <= 70 ? data.statement : null;
  const pk = /pakistan/i.test(data.location);

  return (
    <section className="relative pb-5 lg:min-h-[363px] lg:pb-0">
      {/* Violet-moon banner, drawn in CSS so every page gets it with no
          photo upload: glowing moon, star field, layered hills. */}
      <div className="absolute inset-x-0 top-0 h-[250px] overflow-hidden rounded-tl-2xl lg:h-[342px] min-[1420px]:rounded-tr-2xl">
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1280 280" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <radialGradient id="aura-sky" cx="50%" cy="20%" r="90%">
              <stop offset="0%" stopColor="#2A0A4A" />
              <stop offset="55%" stopColor="#160830" />
              <stop offset="100%" stopColor="#07070F" />
            </radialGradient>
            <radialGradient id="aura-moon-g" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#E9D5FF" />
              <stop offset="45%" stopColor="#C084FC" />
              <stop offset="100%" stopColor="#7C3AED" stopOpacity="0" />
            </radialGradient>
            <filter id="aura-blur" x="-40%" y="-60%" width="180%" height="220%">
              <feGaussianBlur stdDeviation="10" />
            </filter>
            <filter id="aura-blur2" x="-40%" y="-60%" width="180%" height="220%">
              <feGaussianBlur stdDeviation="4" />
            </filter>
          </defs>
          <rect width="1280" height="280" fill="url(#aura-sky)" />
          <circle cx="640" cy="105" r="150" fill="url(#aura-moon-g)" opacity=".9" />
          <circle cx="640" cy="105" r="86" fill="#B983F5" opacity=".85" />
          <circle cx="612" cy="82" r="14" fill="#9D5FE8" opacity=".5" />
          <circle cx="668" cy="118" r="10" fill="#9D5FE8" opacity=".45" />
          <circle cx="648" cy="140" r="7" fill="#9D5FE8" opacity=".4" />
          <g fill="#1E0A38" filter="url(#aura-blur)" opacity=".9">
            <ellipse cx="180" cy="70" rx="220" ry="46" />
            <ellipse cx="420" cy="40" rx="200" ry="40" />
            <ellipse cx="900" cy="55" rx="240" ry="48" />
            <ellipse cx="1140" cy="90" rx="200" ry="44" />
            <ellipse cx="640" cy="30" rx="260" ry="42" />
          </g>
          <g fill="#2A0F4D" filter="url(#aura-blur2)" opacity=".95">
            <ellipse cx="300" cy="150" rx="200" ry="34" />
            <ellipse cx="980" cy="160" rx="220" ry="36" />
            <ellipse cx="640" cy="190" rx="300" ry="40" />
          </g>
          <g fill="#05030C">
            <path d="M640 96 c-14 0 -24 10 -24 24 0 6 2 11 5 15 -8 3 -16 8 -22 15 -10 12 -14 28 -14 46 l-4 84 h118 l-4 -84 c0 -18 -4 -34 -14 -46 -6 -7 -14 -12 -22 -15 3 -4 5 -9 5 -15 0 -14 -10 -24 -24 -24z" />
            <path d="M640 84 l-6 -22 10 8 4 -20 6 18 12 -12 -2 20 12 -4 -8 16 14 2 -16 8 8 12 -16 -4 2 14 -10 -8 -2 14 -8 -10 -8 10 -2 -14 -10 8 2 -14 -16 4 8 -12 -16 -8 14 2 -8 -16 -12 4 2 -20 6 18 4 -20 10 8z" transform="translate(0,-6) scale(.92) translate(52,0)" />
            <path d="M585 196 c-30 10 -52 34 -58 84 h256 c-6 -50 -28 -74 -58 -84 z" />
          </g>
          <path d="M640 150 l-4 40 h8z" fill="#A855F7" opacity=".8" />
          <g fill="#C084FC" opacity=".9">
            <path d="M618 236 l6 -14 6 14 z" />
            <path d="M650 236 l6 -14 6 14 z" />
          </g>
          <g stroke="#A855F7" strokeWidth="1.4" fill="none" opacity=".55">
            <path d="M120 210 q60 -30 120 0 t120 0" />
            <path d="M920 220 q60 -30 120 0 t120 0" />
          </g>
        </svg>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_55%_60%_at_25%_80%,rgba(9,4,32,.85),transparent_75%)]" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#07041a] via-[#07041a]/60 to-transparent" />
      </div>

      <CrownMark
        strokeWidth={5.5}
        className="absolute top-[160px] left-[calc(52.3%-26px)] hidden h-[50px] w-[62px] text-[#a24dff] drop-shadow-[0_0_10px_#8b2cf5] min-[1180px]:block"
      />

      {brush && (
        <div
          aria-hidden="true"
          className="aura-brush pointer-events-none absolute top-2 right-2 w-max -rotate-[13deg] text-[18px] leading-[1.02] text-[#c995ff] [text-shadow:0_0_6px_#7e22ce,0_0_20px_#9333ea] select-none sm:text-[34px] lg:top-[62px] lg:right-[28px] lg:text-[clamp(32px,3.45vw,42px)]"
        >
          <p className="max-w-[9em] pl-3" dir="auto">
            {brush}
          </p>
          <svg
            viewBox="0 0 180 22"
            className="mt-0.5 ml-[1em] h-auto w-[4.3em] drop-shadow-[0_0_6px_#9333ea]"
            aria-hidden="true"
          >
            <path
              d="M3 17 C50 5 110 2 177 4 C120 8 70 12 30 21 C55 12 20 14 3 17Z"
              fill="#b56bff"
            />
          </svg>
        </div>
      )}

      <div className="relative flex flex-col items-center px-4 pt-[125px] text-center sm:pt-[120px] lg:flex-row lg:items-start lg:pt-[127px] lg:pr-0 lg:pl-[30px] lg:text-left">
        <div className="relative h-[170px] w-[170px] shrink-0 lg:h-[200px] lg:w-[200px]">
          <div className="h-full w-full rounded-full bg-[linear-gradient(135deg,#7C3AED,#A855F7_55%,#EC4899)] p-[4px] shadow-[0_0_34px_rgba(168,85,247,.55)]">
            <div className="h-full w-full overflow-hidden rounded-full bg-[radial-gradient(circle_at_35%_30%,#3B1A63,#12081F_70%)]">
              {data.photo ? (
                <Picture
                  image={data.photo}
                  alt={`Portrait of ${data.name}`}
                  loading="eager"
                  fetchPriority="high"
                  className="h-full w-full object-cover object-[50%_20%]"
                />
              ) : (
                <span className="grid h-full w-full place-items-center text-5xl font-bold text-[#E9D5FF]">
                  {initialsOf(data.name)}
                </span>
              )}
            </div>
          </div>
          <svg viewBox="0 0 48 36" className="absolute -top-[16px] left-1/2 h-[34px] w-[46px] -translate-x-1/2 drop-shadow-[0_0_8px_rgba(251,191,36,.9)]" aria-hidden="true">
            <path d="M4 30 L2 10 L14 20 L24 4 L34 20 L46 10 L44 30 Z" fill="#FBBF24" />
            <rect x="4" y="31" width="40" height="4" rx="2" fill="#FBBF24" />
          </svg>
          <span
            title={data.availability ?? "Online"}
            className="absolute right-2 bottom-2 h-[22px] w-[22px] rounded-full border-4 border-[#07070F] bg-[#22C55E] shadow-[0_0_10px_rgba(34,197,94,.8)]"
          />
        </div>

        <div className="mt-3 min-w-0 lg:mt-0 lg:ml-6 lg:pt-[56px]">
          <div className="flex flex-wrap items-center justify-center gap-2.5 lg:justify-start">
            <h1
              dir="auto"
              className="text-[32px] leading-[44px] font-bold tracking-[-0.01em] drop-shadow-[0_2px_8px_rgba(0,0,0,.8)] lg:text-[36px]"
            >
              {data.name}
            </h1>
            <SealCheck
              weight="fill"
              aria-hidden
              className="shrink-0 text-[24px] text-[#A855F7] drop-shadow-[0_0_6px_rgba(168,85,247,.8)]"
            />
          </div>
          <div className="mt-0.5 flex min-h-[29px] flex-wrap items-center justify-center gap-3.5 lg:justify-start">
            <span className="text-[19px] text-[#b9acdc]">
              @{handleOf(data)}
            </span>
            <span className="inline-flex h-[26px] items-center gap-1.5 rounded-full bg-[linear-gradient(135deg,#7C3AED,#A855F7_55%,#EC4899)] px-3 text-[12.5px] font-bold text-white shadow-[0_0_24px_rgba(168,85,247,.35)]">
              <Crown weight="fill" aria-hidden className="text-[13px]" />
              <span dir="auto">{data.availability ?? "Aura Master"}</span>
            </span>
          </div>
          {roleParts.length > 0 && (
            <p
              dir="auto"
              className="mt-2 text-[14px] leading-6 font-semibold lg:text-[15.5px]"
            >
              {roleParts.map((part, i) => (
                <span key={i}>
                  {i > 0 && (
                    <span className="mx-1.5 text-[#c9bdf0]" aria-hidden="true">
                      •
                    </span>
                  )}
                  {part}
                </span>
              ))}
            </p>
          )}
          <div className="mt-1.5 text-[15.5px] leading-[22px] text-[#c4bbe2]">
            {headline && (
              <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 lg:justify-start">
                <span dir="auto">{headline}</span>
                {pk && <PkFlag />}
              </p>
            )}
            {data.statement && (
              <p className="mt-0.5" dir="auto">
                {data.statement}{" "}
                <Lightning
                  weight="fill"
                  aria-hidden
                  className="inline-block align-[-2px] text-[16px] text-[#b56bff]"
                />
              </p>
            )}
          </div>

          {data.links.length > 0 && (
            <ul className="mt-4 flex flex-wrap justify-center gap-2 lg:justify-start">
              {data.links.map((link) => (
                <li key={link.url}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="me noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-[#5c28bd] bg-[#170b3c]/80 px-3.5 py-1.5 text-[13px] font-medium text-[#e2d4ff] backdrop-blur transition hover:bg-[#2c1270] hover:text-white"
                  >
                    <span dir="auto">{link.label}</span>
                    <ArrowUpRight
                      aria-hidden
                      className="text-[12px] text-[#a98cf5]"
                    />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mt-4 flex flex-wrap justify-center gap-[11px] lg:absolute lg:top-[264px] lg:right-[30px] lg:mt-0">
          {canContact(data) ? (
            <button
              type="button"
              onClick={onContact}
              className="flex h-[42px] items-center gap-2.5 rounded-[10px] border border-[#A855F7] bg-[rgba(124,58,237,.08)] px-4 text-[13px] font-semibold text-[#C084FC] transition hover:bg-[rgba(124,58,237,.2)] hover:text-white hover:shadow-[0_0_24px_rgba(168,85,247,.35)]"
            >
              <EnvelopeSimple aria-hidden className="text-[15px]" />
              Let&apos;s Talk
            </button>
          ) : (
            <button
              type="button"
              onClick={onSeeWork}
              className="flex h-[42px] items-center gap-3 rounded-[10px] border border-[#7130d8] bg-[#100828]/80 px-[15px] text-[13px] font-semibold transition hover:bg-[#2b1162]"
            >
              See my work
              <ArrowRight aria-hidden className="text-[14px]" />
            </button>
          )}
          <ShareIconButton name={data.name} />
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------- stats */

const STAT_ICONS: ReactNode[] = [
  <Fire key="fire" weight="fill" aria-hidden className="text-[22px]" />,
  <Star key="star" weight="fill" aria-hidden className="text-[22px]" />,
  <Trophy key="trophy" weight="fill" aria-hidden className="text-[22px]" />,
  <Heart key="heart" weight="fill" aria-hidden className="text-[22px]" />,
  <Users key="users" aria-hidden className="text-[22px]" />,
];

const STAT_BOXES = [
  "bg-[rgba(168,85,247,.15)] text-[#C084FC] shadow-[0_0_16px_rgba(168,85,247,.25)]",
  "bg-[rgba(251,191,36,.13)] text-[#FBBF24] shadow-[0_0_16px_rgba(251,191,36,.2)]",
  "bg-[rgba(251,191,36,.13)] text-[#FBBF24] shadow-[0_0_16px_rgba(251,191,36,.2)]",
  "bg-[rgba(236,72,153,.13)] text-[#EC4899] shadow-[0_0_16px_rgba(236,72,153,.2)]",
  "bg-[rgba(168,85,247,.15)] text-[#C084FC] shadow-[0_0_16px_rgba(168,85,247,.25)]",
];

function statTiles(data: PageData) {
  if (data.stats.length)
    return data.stats
      .slice(0, 5)
      .map((stat, i) => ({ ...stat, icon: STAT_ICONS[i % STAT_ICONS.length] }));
  const derived = [
    { value: String(data.sections.project.length), label: "Projects" },
    {
      value: String(
        new Set(data.sections.skill.flatMap((group) => group.tags)).size,
      ),
      label: "Skills",
    },
    { value: String(data.sections.service.length), label: "Services" },
    { value: String(data.sections.experience.length), label: "Roles" },
    { value: String(data.sections.credential.length), label: "Credentials" },
  ].filter((tile) => tile.value !== "0");
  return derived
    .slice(0, 5)
    .map((tile, i) => ({ ...tile, icon: STAT_ICONS[i % STAT_ICONS.length] }));
}

function Stats({ data }: { data: PageData }) {
  const tiles = statTiles(data);
  if (!tiles.length) return null;
  const five = tiles.length === 5;
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 md:gap-2 min-[1180px]:gap-[17px] min-[1180px]:px-1">
      {tiles.map((tile, i) => (
        <li
          key={tile.label}
          className={cx(
            "aura-panel flex items-center gap-3.5 px-4 py-3.5 transition hover:-translate-y-0.5 hover:border-[#A855F7]",
            five && "last:col-span-2 sm:last:col-span-1",
          )}
        >
          <span
            className={cx(
              "grid h-11 w-11 shrink-0 place-items-center rounded-xl",
              STAT_BOXES[i % STAT_BOXES.length],
            )}
          >
            {tile.icon}
          </span>
          <span className="min-w-0 xl:pl-2">
            <span className="block text-[17.5px] leading-6 font-bold">
              {tile.value}
            </span>
            <span className="block truncate text-xs text-[#c4bde0]">
              {tile.label}
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------------------------------------------ tabs */

const TABS: { id: AuraTab; label: string; icon: ReactNode }[] = [
  {
    id: "about",
    label: "About",
    icon: <User aria-hidden className="text-[16px]" />,
  },
  {
    id: "gallery",
    label: "Gallery",
    icon: <ImageIcon aria-hidden className="text-[16px]" />,
  },
  {
    id: "achievements",
    label: "Achievements",
    icon: <Trophy aria-hidden className="text-[16px]" />,
  },
  {
    id: "activity",
    label: "Activity",
    icon: <Lightning aria-hidden className="text-[16px]" />,
  },
];

function Tabs({
  tab,
  onChange,
}: {
  tab: AuraTab;
  onChange: (tab: AuraTab) => void;
}) {
  return (
    <div
      role="tablist"
      aria-label="Profile sections"
      className="flex gap-1.5 overflow-x-auto rounded-full border border-[#262640] bg-[#12121F] p-1.5"
    >
      {TABS.map(({ id, label, icon }) => (
        <button
          key={id}
          type="button"
          role="tab"
          id={`aura-tab-${id}`}
          aria-controls={`aura-panel-${id}`}
          aria-selected={tab === id}
          onClick={() => onChange(id)}
          className={cx(
            "flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition",
            tab === id
              ? "bg-[linear-gradient(135deg,#7C3AED,#A855F7_55%,#EC4899)] text-white shadow-[0_0_24px_rgba(168,85,247,.35)] [&_svg]:text-white"
              : "text-[#9A9AB0] hover:text-white [&_svg]:text-[#b7a2ee]",
          )}
        >
          {icon}
          {label}
        </button>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------- footer */

function Footer({
  data,
  onGo,
}: {
  data: PageData;
  onGo: GoFn;
}) {
  const nav: { label: string; go: () => void }[] = [
    { label: "About", go: () => onGo("about", "aura-about") },
    { label: "Gallery", go: () => onGo("gallery") },
    { label: "Achievements", go: () => onGo("achievements") },
    { label: "Activity", go: () => onGo("activity") },
  ];
  if (canContact(data))
    nav.push({ label: "Contact", go: () => onGo("about", "aura-contact") });

  return (
    <footer className="relative mx-auto w-full max-w-[1240px] border-t border-[#17112f] px-4 py-4 max-lg:pb-28">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p className="text-[13px] text-[#a99bd0]">
          © {new Date().getFullYear()} {data.name}
          {data.location ? ` · ${data.location}` : ""}
        </p>
        <nav
          aria-label="Profile sections"
          className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-[#a99bd0]"
        >
          {nav.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.go}
              className="hover:text-white"
            >
              {item.label}
            </button>
          ))}
          <Link
            href="/signup"
            className="font-semibold text-[#c084fc] hover:text-white"
          >
            Create your page — free
          </Link>
        </nav>
        {data.links.length > 0 && (
          <div className="flex items-center gap-[18px] text-[20px] text-[#a99bd0]">
            {data.links.map((link) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="me noopener noreferrer"
                aria-label={link.label}
                className="hover:text-white"
              >
                {/^mailto:/.test(link.url) ? (
                  <EnvelopeSimple aria-hidden />
                ) : /web|site|portfolio|blog/i.test(link.label) ? (
                  <Globe aria-hidden />
                ) : (
                  <LinkIcon aria-hidden />
                )}
              </a>
            ))}
          </div>
        )}
      </div>
    </footer>
  );
}

/* --------------------------------------------------------------- lightbox */

function Lightbox({
  data,
  index,
  onClose,
  onStep,
}: {
  data: PageData;
  index: number;
  onClose: () => void;
  onStep: (delta: number) => void;
}) {
  const item = data.sections.project[index];
  if (!item) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={item.title}
        className="aura-panel aura-rise max-h-[92vh] w-full max-w-2xl overflow-y-auto p-5"
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-lg font-bold" dir="auto">
              {item.title}
            </h3>
            {(item.subtitle || item.period) && (
              <p className="text-sm text-[#aaa3c6]">
                {item.subtitle}
                {item.subtitle && item.period ? " · " : ""}
                {item.period}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="shrink-0 rounded-lg p-1.5 text-[#aaa3c6] hover:bg-white/10 hover:text-white"
          >
            <X aria-hidden />
          </button>
        </div>

        <Cover item={item} index={index} className="aspect-[16/10] w-full" />

        {item.summary && (
          <p
            dir="auto"
            className="mt-4 text-[15px] leading-6 text-[#e4e0f4]"
          >
            {item.summary}
          </p>
        )}
        {item.highlights.length > 0 && (
          <ul className="mt-3 space-y-1.5">
            {item.highlights.map((highlight) => (
              <li
                key={highlight}
                className="flex items-start gap-2 text-sm text-[#d8d3ee]"
              >
                <Check
                  aria-hidden
                  weight="bold"
                  className="mt-0.5 shrink-0 text-[#a96bff]"
                />
                <span dir="auto">{highlight}</span>
              </li>
            ))}
          </ul>
        )}
        {item.tags.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2">
            {item.tags.map((tag) => (
              <li
                key={tag}
                className="flex h-7 items-center rounded-full border border-[#5c28bd] bg-[#170b3c] px-4 text-xs font-semibold text-[#d9c2ff]"
              >
                {tag}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-5 flex items-center justify-between">
          <button
            type="button"
            onClick={() => onStep(-1)}
            aria-label="Previous project"
            className="rounded-lg border border-[#261d4a] p-2.5 hover:bg-white/10"
          >
            <CaretLeft aria-hidden />
          </button>
          {item.linkUrl ? (
            <a
              href={item.linkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="aura-btn h-10 px-4 text-sm"
            >
              Visit project <ArrowUpRight aria-hidden />
            </a>
          ) : (
            <span className="text-sm text-[#aaa3c6]">
              {index + 1} of {data.sections.project.length}
            </span>
          )}
          <button
            type="button"
            onClick={() => onStep(1)}
            aria-label="Next project"
            className="rounded-lg border border-[#261d4a] p-2.5 hover:bg-white/10"
          >
            <CaretRight aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ page */

export function AuraPage({
  data,
  bar,
  send,
}: {
  data: PageData;
  bar?: ReactNode;
  send?: AuraSendAction;
}) {
  const [tab, setTab] = useState<AuraTab>("about");
  const [menuOpen, setMenuOpen] = useState(false);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const projectCount = data.sections.project.length;

  const goTab: GoFn = (next, targetId) => {
    setTab(next);
    setMenuOpen(false);
    if (targetId) {
      window.setTimeout(() => {
        document
          .getElementById(targetId)
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 80);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const step = (delta: number) =>
    setLightbox((current) =>
      current === null || !projectCount
        ? current
        : (current + delta + projectCount) % projectCount,
    );

  useEffect(() => {
    if (lightbox === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
      else if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "ArrowRight") step(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // step only reads lightbox/projectCount through the setter's updater.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lightbox, projectCount]);

  const experience = data.sections.experience;
  const waLink = data.links.find((link) =>
    /wa\.me|whatsapp/i.test(`${link.label} ${link.url}`),
  );

  return (
    <>
      <style>{`html{background:${LOOKS.aura.bg}}`}</style>
      <a href="#content" className="btn btn-brand skip-link">
        Skip to content
      </a>
      {bar}
      <div
        data-page
        data-look="aura"
        data-type={data.typeface}
        style={{
          ...lookVars("aura", data.accent),
          ...typeVars(data.typeface),
          fontFamily:
            "var(--font-inter), Inter, ui-sans-serif, system-ui, sans-serif",
        }}
        className="aura-root min-h-svh bg-[#07041a] text-white antialiased"
      >
        <div className="flex min-h-svh">
          <Sidebar
            data={data}
            tab={tab}
            open={menuOpen}
            onClose={() => setMenuOpen(false)}
            onGo={goTab}
          />

          <div className="flex min-w-0 flex-1 flex-col">
            <Topbar
              data={data}
              onMenu={() => setMenuOpen(true)}
              onContact={() => goTab("about", "aura-contact")}
              onTop={() => goTab("about")}
            />

            <main
              id="content"
              tabIndex={-1}
              className="mx-auto w-full max-w-[1240px] flex-1 outline-none"
            >
              <Hero
                data={data}
                onContact={() => goTab("about", "aura-contact")}
                onSeeWork={() => goTab("gallery")}
              />

              <div className="px-3 sm:px-[26px]">
                <Stats data={data} />
                <div className="mt-[26px]">
                  <Tabs tab={tab} onChange={(next) => goTab(next)} />
                </div>

                <div className="mt-4 pb-10">
                  {tab === "about" && (
                    <div role="tabpanel" id="aura-panel-about" aria-labelledby="aura-tab-about">
                      <div className="grid items-start gap-4 lg:grid-cols-[383fr_592fr]">
                        <div className="flex min-w-0 flex-col gap-4">
                          <AboutPanel data={data} />
                          <GalleryPreview
                            data={data}
                            onOpen={setLightbox}
                            onViewAll={() => goTab("gallery")}
                          />
                          <QuotePanel data={data} />
                        </div>
                        <div className="flex min-w-0 flex-col gap-[15px]">
                          <BadgesPanel
                            data={data}
                            onViewAll={() => goTab("achievements")}
                          />
                          <SkillsPanel data={data} />
                          <ActivityPanel
                            data={data}
                            items={experience.slice(0, 4)}
                            onViewAll={() => goTab("activity")}
                          />
                        </div>
                      </div>
                      <div className="mt-4">
                        <ServicesPanel data={data} />
                      </div>
                      <div className="mt-4">
                        <FaqPanel data={data} />
                      </div>
                      <div className="mt-4">
                        <ContactPanel data={data} send={send} />
                      </div>
                    </div>
                  )}

                  {tab === "gallery" && (
                    <div role="tabpanel" id="aura-panel-gallery" aria-labelledby="aura-tab-gallery">
                      <FullGallery data={data} onOpen={setLightbox} />
                    </div>
                  )}

                  {tab === "achievements" && (
                    <div role="tabpanel" id="aura-panel-achievements" aria-labelledby="aura-tab-achievements">
                      <AchievementsPanel data={data} />
                    </div>
                  )}

                  {tab === "activity" && (
                    <div role="tabpanel" id="aura-panel-activity" aria-labelledby="aura-tab-activity">
                      <ActivityPanel data={data} items={experience} />
                    </div>
                  )}
                </div>
              </div>
            </main>

            <Footer data={data} onGo={goTab} />
          </div>
        </div>

        {lightbox !== null && (
          <Lightbox
            data={data}
            index={lightbox}
            onClose={() => setLightbox(null)}
            onStep={step}
          />
        )}

        {waLink ? (
          <a
            href={waLink.url}
            target="_blank"
            rel="noopener noreferrer"
            className="fixed inset-x-3 bottom-3 z-40 flex items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(135deg,#7C3AED,#A855F7_55%,#EC4899)] py-3.5 text-[15px] font-extrabold text-white shadow-[0_8px_30px_rgba(124,58,237,.5)] lg:hidden"
          >
            <WhatsappLogo weight="fill" aria-hidden className="text-[19px]" />
            Chat on WhatsApp
          </a>
        ) : canContact(data) ? (
          <button
            type="button"
            onClick={() => goTab("about", "aura-contact")}
            className="fixed inset-x-3 bottom-3 z-40 flex items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(135deg,#7C3AED,#A855F7_55%,#EC4899)] py-3.5 text-[15px] font-extrabold text-white shadow-[0_8px_30px_rgba(124,58,237,.5)] lg:hidden"
          >
            <EnvelopeSimple aria-hidden className="text-[18px]" />
            Get in Touch — Let&apos;s Talk
          </button>
        ) : null}
      </div>
    </>
  );
}

/**
 * The generated MyProfile page (the public page).
 *
 * Layout follows the reference design: brand sidebar, sticky search topbar,
 * violet-moon cover, crown-framed avatar, stat tiles, four tabs and a
 * two-column panel grid. Every value comes from the owner's data. Levels,
 * Star Score, badges and activity are computed (see suggest.ts) — there are
 * no invented followers, likes or XP.
 *
 * SEO/AEO: one h1 (the owner's name), h2 per panel, a <title> and ≤158-char
 * description built from real fields, and ProfilePage + Person JSON-LD that
 * describes only what is visible here.
 */
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { assetSrc } from "./assets";
import { accentOf } from "./data";
import { useSeo } from "./seo";
import {
  badgesOf,
  countWorks,
  hashUrl,
  metaDescription,
  metaTitle,
  pageUrl,
  personJsonLd,
  prettyLink,
  safeHref,
  scoreOf,
  timeAgo,
  type Badge,
} from "./suggest";
import { ScoreRing, Button, CrownMark, Hex, Icon, LogoMark, Modal, Monogram, accentStyle, copyText, cx, useToast } from "./ui";
import type { ProfileTab, GalleryItem, IconName, Profile } from "./types";

const TAB_DEFS: { id: ProfileTab; label: string; icon: IconName }[] = [
  { id: "about", label: "About", icon: "user" },
  { id: "gallery", label: "Gallery", icon: "image" },
  { id: "achievements", label: "Achievements", icon: "trophy" },
  { id: "activity", label: "Activity", icon: "bolt" },
];

type Ctx = {
  profile: Profile;
  isOwner: boolean;
  scoreInfo: ReturnType<typeof scoreOf>;
  badges: Badge[];
  onEdit: () => void;
  selectTab: (tab: ProfileTab, scroll?: boolean) => void;
  openLightbox: (index: number) => void;
  jumpTo: (id: string) => void;
};

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function availabilityLine(value: string): string {
  if (/^open/i.test(value)) return `${value} — let's build something amazing together! 🚀`;
  if (/^building/i.test(value)) return `${value} — watch this space 🚀`;
  return value;
}

/* ------------------------------------------------------------------ pieces */

function PanelHeader({ icon, title, action }: { icon: IconName; title: string; action?: ReactNode }) {
  return (
    <div className="flex min-h-[34px] flex-wrap items-center gap-x-3 gap-y-2">
      <h2 className="flex items-center gap-2.5 text-[17px] leading-tight font-bold tracking-tight text-white">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-[color:rgb(var(--accent-rgb)/.42)] bg-[color:rgb(var(--accent-rgb)/.14)] text-[var(--accent-2)]">
          <Icon name={icon} className="h-4 w-4" />
        </span>
        {title}
      </h2>
      {action && <div className="ml-auto">{action}</div>}
    </div>
  );
}

function ViewAll({ onClick, label = "View All", controls }: { onClick: () => void; label?: string; controls?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-controls={controls}
      className="inline-flex items-center gap-1.5 rounded-full border border-[#2f2760] bg-white/[0.03] px-3 py-1.5 text-[12px] font-semibold text-[#d5cdf0] transition hover:border-[color:rgb(var(--accent-rgb)/.7)] hover:bg-[color:rgb(var(--accent-rgb)/.16)] hover:text-white"
    >
      {label}
      <Icon name="arrowRight" className="h-3.5 w-3.5" />
    </button>
  );
}

function EmptyNote({ children }: { children: ReactNode }) {
  return <p className="mt-3 rounded-xl border border-dashed border-[#2c2458] px-4 py-4 text-[13px] leading-relaxed text-muted">{children}</p>;
}

function AboutPanel({ profile, isOwner, onEdit }: { profile: Profile; isOwner: boolean; onEdit: () => void }) {
  const email = profile.email.trim();
  const site = profile.website.trim();
  const siteHref = safeHref(site);
  return (
    <section className="panel p-5" aria-labelledby="about-heading">
      <div className="flex items-center justify-between gap-3">
        <h2 id="about-heading" className="flex items-center gap-2.5 text-[17px] leading-tight font-bold tracking-tight text-white">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-[color:rgb(var(--accent-rgb)/.42)] bg-[color:rgb(var(--accent-rgb)/.14)] text-[var(--accent-2)]">
            <Icon name="user" className="h-4 w-4" />
          </span>
          About Me
        </h2>
        {isOwner && (
          <button type="button" onClick={onEdit} className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[var(--accent-2)] hover:underline">
            <Icon name="pen" className="h-3.5 w-3.5" />
            Edit
          </button>
        )}
      </div>
      {profile.bio.trim() ? (
        <p className="mt-3 text-[14px] leading-[22px] whitespace-pre-line text-[#e4e0f4]">{profile.bio.trim()}</p>
      ) : (
        <>
          <EmptyNote>
            {isOwner
              ? "Your bio is empty. Two or three sentences about what you do and how you work will make this page far more useful — and it feeds your Google description."
              : "A bio is on its way. In the meantime, the skills, featured work and links below tell you what this person does."}
          </EmptyNote>
          {isOwner && (
            <button type="button" onClick={onEdit} className="mt-3 text-[12.5px] font-semibold text-[var(--accent-2)] hover:underline">
              Add a bio →
            </button>
          )}
        </>
      )}
      {profile.availability.trim() && <p className="mt-2.5 text-[14px] leading-[22px] font-medium text-[var(--accent-2)]">{availabilityLine(profile.availability.trim())}</p>}
      {(profile.location.trim() || email || site) && (
        <ul className="mt-3.5 grid gap-2.5 border-t border-white/10 pt-3.5 text-[13.5px]">
          {profile.location.trim() && (
            <li className="flex items-start gap-3 leading-[21px] text-[#e4e0f4]">
              <Icon name="pin" className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-2)]" />
              <span className="min-w-0 break-words">{profile.location.trim()}</span>
            </li>
          )}
          {email && (
            <li className="flex items-start gap-3 leading-[21px]">
              <Icon name="mail" className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-2)]" />
              <a href={`mailto:${email}`} className="min-w-0 break-all text-[#e4e0f4] transition hover:text-white hover:underline">
                {email}
              </a>
            </li>
          )}
          {site && (
            <li className="flex items-start gap-3 leading-[21px]">
              <Icon name="globe" className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-2)]" />
              {siteHref ? (
                <a href={siteHref} target="_blank" rel="me noopener noreferrer" className="min-w-0 break-all font-medium text-[var(--accent-2)] hover:underline">
                  {prettyLink(site)}
                </a>
              ) : (
                <span className="min-w-0 break-all text-[#e4e0f4]">{site}</span>
              )}
            </li>
          )}
        </ul>
      )}
    </section>
  );
}

function BadgesPreview({ ctx }: { ctx: Ctx }) {
  const { badges, selectTab } = ctx;
  const preview = badges.slice(0, 5);
  return (
    <section className="panel p-5" aria-labelledby="badges-heading">
      <div className="flex items-center justify-between gap-3">
        <h2 id="badges-heading" className="flex items-center gap-2.5 text-[17px] leading-tight font-bold tracking-tight text-white">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-[#c8871f]/45 bg-[#c8871f]/10 text-[#f7b52c]">
            <Icon name="trophy" className="h-4 w-4" />
          </span>
          Badges &amp; Achievements
        </h2>
        <ViewAll onClick={() => selectTab("achievements", true)} controls="panel-achievements" />
      </div>
      <ul className="mt-4 grid grid-cols-3 justify-items-center gap-x-2 gap-y-4 sm:grid-cols-5 lg:grid-cols-4 xl:grid-cols-5">
        {preview.map((badge) => (
          <li key={badge.id} title={badge.how} className={cx("flex w-full flex-col items-center text-center transition hover:-translate-y-1", !badge.earned && "opacity-55")}>
            <Hex from={badge.from} to={badge.to} edge={badge.edge} className={cx("transition", !badge.earned && "grayscale")}>
              <Icon name={badge.icon} className="h-7 w-7 text-white" />
              {!badge.earned && (
                <span className="absolute right-5 bottom-4 grid h-6 w-6 place-items-center rounded-full border border-white/20 bg-[#0b0622]/90 text-white">
                  <Icon name="lock" className="h-3 w-3" />
                </span>
              )}
            </Hex>
            <span className="mt-2 text-[11.5px] leading-[16px] font-semibold text-[#f0ecfc]">
              {badge.name}
              <span className="block text-[11px] font-medium text-muted">{badge.earned ? badge.note : `${badge.progress}% there`}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[11.5px] leading-relaxed text-muted">
        Badges are earned from what is actually on this page. {badges.filter((b) => b.earned).length} of {badges.length} unlocked.
      </p>
    </section>
  );
}

function GalleryGrid({
  items,
  onOpen,
  offset = 0,
  className,
}: {
  items: GalleryItem[];
  onOpen: (index: number) => void;
  offset?: number;
  className?: string;
}) {
  return (
    <ul className={cx("grid gap-2", className)}>
      {items.slice(0, offset === 0 ? items.length : 6).map((item, index) => (
        <li key={item.id}>
          <button
            type="button"
            onClick={() => onOpen(index)}
            className="group relative block w-full overflow-hidden rounded-xl border border-[color:rgb(var(--accent-rgb)/.2)] bg-[#0b0720] text-left transition hover:border-[color:rgb(var(--accent-2-rgb)/.7)] hover:shadow-[0_0_26px_-6px_rgb(var(--accent-rgb)/.8)]"
            aria-label={`Open ${item.title || "gallery image"} in full screen`}
          >
            <img
              src={assetSrc(item.src)}
              alt={item.title || "Gallery image"}
              width={760}
              height={760}
              loading="lazy"
              decoding="async"
              className="aspect-square w-full object-cover transition duration-500 group-hover:scale-[1.07]"
            />
            <span className="absolute inset-0 bg-[linear-gradient(to_top,rgba(5,3,16,.9),transparent_55%)] opacity-0 transition group-hover:opacity-100" aria-hidden="true" />
            <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-2.5 opacity-0 transition group-hover:opacity-100">
              <span className="text-[11.5px] leading-tight font-semibold text-white">{item.title || "Gallery image"}</span>
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/15 text-white backdrop-blur">
                <Icon name="expand" className="h-3 w-3" />
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function GalleryPreview({ ctx }: { ctx: Ctx }) {
  const { profile, isOwner, selectTab, openLightbox, onEdit } = ctx;
  const items = profile.gallery;
  return (
    <section className="panel p-5" aria-labelledby="gallery-preview-heading">
      <div className="flex items-center justify-between gap-3">
        <h2 id="gallery-preview-heading" className="flex items-center gap-2.5 text-[17px] leading-tight font-bold tracking-tight text-white">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-[color:rgb(var(--accent-rgb)/.42)] bg-[color:rgb(var(--accent-rgb)/.14)] text-[var(--accent-2)]">
            <Icon name="image" className="h-4 w-4" />
          </span>
          My Gallery
        </h2>
        {items.length > 0 && <ViewAll onClick={() => selectTab("gallery", true)} controls="panel-gallery" label={`View All (${items.length})`} />}
      </div>
      {items.length > 0 ? (
        <>
          <GalleryGrid items={items} onOpen={openLightbox} offset={1} className="mt-4 grid-cols-3" />
          <p className="mt-3 text-[11.5px] leading-relaxed text-muted">Tap any piece to open it full screen. Use the arrow keys to move between images.</p>
        </>
      ) : (
        <>
          <EmptyNote>
            {isOwner
              ? "No gallery pieces yet. Add your own images or ready-made ready-made artwork to bring colour to this card."
              : "No gallery pieces yet — the artwork for this profile is still being made."}
          </EmptyNote>
          {isOwner && (
            <button type="button" onClick={onEdit} className="mt-3 text-[12.5px] font-semibold text-[var(--accent-2)] hover:underline">
              Add gallery images →
            </button>
          )}
        </>
      )}
    </section>
  );
}

function SkillsPanel({ ctx }: { ctx: Ctx }) {
  const { profile, isOwner, onEdit } = ctx;
  return (
    <section id="skills" className="panel scroll-mt-24 p-5" aria-labelledby="skills-heading">
      <PanelHeader
        icon="code"
        title="Skills & Technologies"
        action={isOwner ? <button type="button" onClick={onEdit} className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[var(--accent-2)] hover:underline"><Icon name="pen" className="h-3.5 w-3.5" />Edit</button> : undefined}
      />
      {profile.skills.length > 0 ? (
        <ul className="mt-3.5 flex flex-wrap gap-2">
          {profile.skills.map((skill) => (
            <li key={skill}>
              <span className="chip">{skill}</span>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyNote>{isOwner ? "No skills listed yet. Add five or more to fill your Star Score." : "No skills have been listed yet."}</EmptyNote>
      )}
    </section>
  );
}

function WorksPanel({ ctx }: { ctx: Ctx }) {
  const { profile } = ctx;
  const works = profile.works.filter((w) => w.title.trim());
  if (!works.length) return null;
  return (
    <section className="panel p-5" aria-labelledby="works-heading">
      <PanelHeader icon="rocket" title="Featured Work" />
      <ul className="mt-3.5 grid gap-2.5">
        {works.map((work) => {
          const href = safeHref(work.url);
          return (
            <li key={work.id} id={`work-${work.id}`} className="scroll-mt-24 rounded-xl border border-white/10 bg-white/[0.025] px-4 py-3.5 transition hover:border-[color:rgb(var(--accent-rgb)/.45)]">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-[color:rgb(var(--accent-rgb)/.36)] bg-[color:rgb(var(--accent-rgb)/.12)] text-[var(--accent-2)]">
                  <Icon name="rocket" className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  {href ? (
                    <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-start gap-1.5 text-[14.5px] leading-snug font-bold text-white transition hover:text-[var(--accent-2)]">
                      {work.title.trim()}
                      <Icon name="arrowUpRight" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    </a>
                  ) : (
                    <p className="text-[14.5px] leading-snug font-bold text-white">{work.title.trim()}</p>
                  )}
                  {work.note.trim() && <p className="mt-1 text-[13.5px] leading-relaxed text-[#c4bde0]">{work.note.trim()}</p>}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function ActivityIcon({ icon }: { icon: IconName }) {
  const tone: Partial<Record<IconName, string>> = {
    sparkles: "text-[var(--accent-2)]",
    image: "text-[#7dd3fc]",
    rocket: "text-[#ff9a76]",
    bolt: "text-[#ffc42e]",
    link: "text-[#5eead4]",
    palette: "text-[#f0abfc]",
    pen: "text-[var(--accent-2)]",
  };
  return (
    <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.04]">
      <Icon name={icon} className={cx("h-[18px] w-[18px]", tone[icon] ?? "text-[var(--accent-2)]")} />
    </span>
  );
}

function ActivityRows({ profile, limit }: { profile: Profile; limit?: number }) {
  const events = limit ? profile.activity.slice(0, limit) : profile.activity;
  return (
    <ul className="mt-3.5 grid gap-1">
      {events.map((event) => (
        <li key={event.id} className="flex items-center gap-3 rounded-xl px-1.5 py-2 transition hover:bg-white/[0.035]">
          <ActivityIcon icon={event.icon} />
          <div className="min-w-0 flex-1">
            <p className="text-[13.5px] leading-snug font-medium text-[#ece7fb]">{event.title}</p>
            <p className="mt-0.5 text-[11.5px] text-muted">
              <time dateTime={event.at} title={new Date(event.at).toLocaleString()}>
                {timeAgo(event.at)}
              </time>
            </p>
          </div>
          {event.chip && (
            <span className="shrink-0 rounded-full border border-[color:rgb(var(--accent-rgb)/.45)] bg-[color:rgb(var(--accent-rgb)/.14)] px-2.5 py-1 text-[11px] font-bold text-[#e3d5ff]">
              {event.chip}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

function ActivityPanel({ ctx }: { ctx: Ctx }) {
  const { profile, selectTab } = ctx;
  return (
    <section className="panel p-5" aria-labelledby="activity-heading">
      <div className="flex items-center justify-between gap-3">
        <h2 id="activity-heading" className="flex items-center gap-2.5 text-[17px] leading-tight font-bold tracking-tight text-white">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-[color:rgb(var(--accent-rgb)/.42)] bg-[color:rgb(var(--accent-rgb)/.14)] text-[var(--accent-2)]">
            <Icon name="bolt" className="h-4 w-4" />
          </span>
          Recent Activity
        </h2>
        {profile.activity.length > 0 && <ViewAll onClick={() => selectTab("activity", true)} controls="panel-activity" />}
      </div>
      {profile.activity.length > 0 ? (
        <>
          <ActivityRows profile={profile} limit={4} />
          <p className="mt-2 px-1.5 text-[11.5px] leading-relaxed text-muted">Real updates you made to this profile. Nothing is generated for you.</p>
        </>
      ) : (
        <EmptyNote>No activity yet. Changes you make while editing appear here with their real dates.</EmptyNote>
      )}
    </section>
  );
}

function QuotePanel({ motto }: { motto: string }) {
  return (
    <section className="panel flex items-center gap-3.5 px-5 py-4" aria-label="Motto">
      <Icon name="quote" className="h-7 w-7 shrink-0 text-[var(--accent-2)]" />
      <p className="min-w-0 flex-1 text-[14px] leading-relaxed font-medium text-[#ece7fb]">{motto}</p>
      <CrownMark className="h-6 w-8 shrink-0 text-[var(--accent-2)] opacity-70" />
    </section>
  );
}

/* ------------------------------------------------------------------- tabs */

function AboutTab({ ctx }: { ctx: Ctx }) {
  const { profile } = ctx;
  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <div className="grid content-start gap-5 lg:col-span-5">
        <AboutPanel profile={profile} isOwner={ctx.isOwner} onEdit={ctx.onEdit} />
        <BadgesPreview ctx={ctx} />
        <GalleryPreview ctx={ctx} />
        {profile.motto.trim() && <QuotePanel motto={profile.motto.trim()} />}
      </div>
      <div className="grid content-start gap-5 lg:col-span-7">
        <SkillsPanel ctx={ctx} />
        <WorksPanel ctx={ctx} />
        <ActivityPanel ctx={ctx} />
      </div>
    </div>
  );
}

function GalleryTab({ ctx }: { ctx: Ctx }) {
  const { profile, isOwner, onEdit, openLightbox } = ctx;
  return (
    <section className="panel p-5 sm:p-6" aria-labelledby="gallery-heading">
      <PanelHeader
        icon="image"
        title="My Gallery"
        action={isOwner ? <button type="button" onClick={onEdit} className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[var(--accent-2)] hover:underline"><Icon name="pen" className="h-3.5 w-3.5" />Manage gallery</button> : undefined}
      />
      {profile.gallery.length > 0 ? (
        <>
          <GalleryGrid items={profile.gallery} onOpen={openLightbox} className="mt-4 grid-cols-2 sm:grid-cols-3 xl:grid-cols-4" />
          <p className="mt-4 text-[12px] leading-relaxed text-muted">
            {profile.gallery.length} {profile.gallery.length === 1 ? "piece" : "pieces"} · captions double as image alt text · use ← → inside the viewer.
          </p>
        </>
      ) : (
        <>
          <EmptyNote>{isOwner ? "Your gallery is empty. Add images from the generator — uploads are resized in your browser." : "This gallery is still empty."}</EmptyNote>
          {isOwner && (
            <Button variant="ghost" className="mt-3 px-4 py-2 text-[13px]" onClick={onEdit}>
              <Icon name="upload" className="h-4 w-4" />
              Add gallery images
            </Button>
          )}
        </>
      )}
    </section>
  );
}

function AchievementsTab({ ctx }: { ctx: Ctx }) {
  const { badges, isOwner, onEdit } = ctx;
  const earned = badges.filter((b) => b.earned).length;
  return (
    <section className="panel p-5 sm:p-6" aria-labelledby="achievements-heading">
      <PanelHeader icon="trophy" title="All Achievements" />
      <p className="mt-2 text-[13px] leading-relaxed text-muted">
        {earned} of {badges.length} unlocked. Every badge has a visible rule and is worked out from this page only.
      </p>
      <ul className="mt-4 grid gap-3 lg:grid-cols-2">
        {badges.map((badge) => (
          <li key={badge.id} className={cx("flex items-start gap-4 rounded-xl border p-3.5", badge.earned ? "border-[color:rgb(var(--accent-rgb)/.4)] bg-[color:rgb(var(--accent-rgb)/.07)]" : "border-white/10 bg-white/[0.02]")}>
            <Hex from={badge.from} to={badge.to} edge={badge.edge} className={cx("h-[76px] w-[68px] shrink-0", !badge.earned && "opacity-70 grayscale")}>
              <Icon name={badge.icon} className="h-7 w-7 text-white" />
            </Hex>
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-bold tracking-tight text-white">
                {badge.name} <span className="ml-1 text-[11px] font-medium text-muted">{badge.note}</span>
              </p>
              <p className="mt-0.5 text-[13px] leading-relaxed text-[#c4bde0]">{badge.how}</p>
              {badge.earned ? (
                <p className="mt-2 inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#6ee7b7]">
                  <Icon name="check" className="h-3.5 w-3.5" strokeWidth={2.6} />
                  Unlocked
                </p>
              ) : (
                <>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10" role="presentation">
                    <div className="h-full rounded-full bg-[linear-gradient(90deg,var(--accent),var(--accent-2))] transition-[width] duration-700" style={{ width: `${badge.progress}%` }} />
                  </div>
                  <p className="mt-1 text-[11.5px] text-muted">{badge.progress}% complete</p>
                  {isOwner && (
                    <button type="button" onClick={onEdit} className="mt-2 text-[12px] font-semibold text-[var(--accent-2)] hover:underline">
                      Finish this in the generator →
                    </button>
                  )}
                </>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ActivityTab({ ctx }: { ctx: Ctx }) {
  const { profile, isOwner, onEdit } = ctx;
  return (
    <section className="panel p-5 sm:p-6" aria-labelledby="activity-tab-heading">
      <PanelHeader
        icon="bolt"
        title="Activity"
        action={isOwner ? <button type="button" onClick={onEdit} className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[var(--accent-2)] hover:underline"><Icon name="pen" className="h-3.5 w-3.5" />Edit profile</button> : undefined}
      />
      {profile.activity.length > 0 ? (
        <>
          <p className="mt-2 text-[13px] leading-relaxed text-muted">A dated log of the updates you really made. Times are shown in your own timezone.</p>
          <ActivityRows profile={profile} />
        </>
      ) : (
        <EmptyNote>No activity yet. Publishing an edit adds a real entry here.</EmptyNote>
      )}
    </section>
  );
}

/* ------------------------------------------------------------ shared chrome */

function Sidebar({
  profile,
  tab,
  menuOpen,
  onClose,
  ctx,
  sidebarRef,
}: {
  profile: Profile;
  tab: ProfileTab;
  menuOpen: boolean;
  onClose: () => void;
  ctx: Ctx;
  sidebarRef: React.RefObject<HTMLElement | null>;
}) {
  const { scoreInfo, isOwner, onEdit, selectTab, jumpTo } = ctx;
  const items: { id: string; label: string; icon: IconName; active: boolean; onClick: () => void }[] = [
    { id: "profile", label: "Profile", icon: "home", active: tab === "about", onClick: () => { selectTab("about"); jumpTo("profile-top"); } },
    { id: "gallery", label: "Gallery", icon: "image", active: tab === "gallery", onClick: () => selectTab("gallery", true) },
    { id: "achievements", label: "Achievements", icon: "trophy", active: tab === "achievements", onClick: () => selectTab("achievements", true) },
    { id: "activity", label: "Activity", icon: "bolt", active: tab === "activity", onClick: () => selectTab("activity", true) },
  ];
  const itemClass = "flex h-[42px] w-full items-center gap-[13px] rounded-[11px] px-[13px] text-[13px] font-medium transition";
  return (
    <>
      {menuOpen && <div className="fixed inset-0 z-30 bg-black/70 lg:hidden" onClick={onClose} aria-hidden="true" />}
      <aside
        id="profile-sidebar"
        ref={sidebarRef}
        aria-label="Profile navigation"
        className={cx(
          "fixed inset-y-0 left-0 z-40 w-[256px] shrink-0 overflow-y-auto border-r border-[#1d1640] bg-[#080419] transition-[transform,visibility] duration-300 lg:sticky lg:top-0 lg:h-screen lg:w-[188px] lg:translate-x-0 lg:visible xl:w-[204px]",
          menuOpen ? "visible translate-x-0" : "invisible -translate-x-full",
        )}
      >
        <div className="relative flex min-h-full flex-col px-3 pt-4 pb-6">
          <button
            type="button"
            onClick={() => { ctx.selectTab("about"); ctx.jumpTo("profile-top"); }}
            className="flex w-full flex-col items-center rounded-xl px-1 pt-2 pb-1"
            aria-label={`${profile.name} — back to the top of the profile`}
          >
            <CrownMark className="h-[46px] w-[62px] text-[var(--accent)] drop-shadow-[0_0_10px_rgb(var(--accent-rgb)/.75)]" />
            <span className="mt-1.5 max-w-full text-[19px] leading-6 font-bold break-words text-white">{profile.name}</span>
            <span className="mt-0.5 max-w-full text-[12px] break-all text-[#c9c3e0]">@{profile.handle}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="icon-btn absolute top-3 right-3 h-9 w-9 lg:hidden"
          >
            <Icon name="close" className="h-4 w-4" />
          </button>

          <nav className="mt-6 space-y-1" aria-label="Profile sections">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                aria-current={item.active ? "page" : undefined}
                className={cx(
                  itemClass,
                  item.active
                    ? "bg-[linear-gradient(90deg,rgb(var(--accent-rgb)/.95),rgb(var(--accent-2-rgb)/.62))] text-white shadow-[0_0_20px_rgb(var(--accent-rgb)/.45)] ring-1 ring-white/15"
                    : "text-[#d8d3ee] hover:bg-white/5 hover:text-white",
                )}
              >
                <Icon name={item.icon} className={cx("h-[18px] w-[18px] shrink-0", item.active ? "text-white" : "text-[var(--accent-2)]")} />
                {item.label}
              </button>
            ))}
          </nav>

          <div className="mt-6 rounded-[14px] border border-[color:rgb(var(--accent-rgb)/.45)] bg-[linear-gradient(to_bottom,rgb(var(--accent-rgb)/.18),rgba(13,7,36,.9))] px-3 pt-5 pb-4 text-center">
            <div className="flex justify-center">
              <ScoreRing value={scoreInfo.score} size={86} label="Score" />
            </div>
            <p className="mt-2 text-[12px] leading-tight text-muted">
              Lv. {scoreInfo.level} · {scoreInfo.title}
            </p>
            <p className="mt-1.5 text-[11.5px] leading-[17px] text-[#c4bde0]">
              {isOwner ? "The more you add, the brighter your profile." : "Star Score is earned from real profile content."}
            </p>
            <Button onClick={isOwner ? onEdit : () => { window.location.hash = "#/create"; }} className="mt-3 h-[38px] w-full px-0 text-[12.5px]">
              {isOwner ? "Boost my profile" : "Create your own"}
              <Icon name={isOwner ? "pen" : "sparkles"} className="h-3.5 w-3.5" />
            </Button>
          </div>

          <button type="button" onClick={() => { window.location.hash = "#/"; }} className={cx(itemClass, "mt-5 text-[#d8d3ee] hover:bg-white/5 hover:text-white")}>
            <Icon name="arrowLeft" className="h-[18px] w-[18px] shrink-0 text-[var(--accent-2)]" />
            Back to MyProfile
          </button>

          <svg viewBox="0 0 170 120" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-28 w-full" aria-hidden="true">
            <path d="M0 40 C40 20 60 90 110 75 S150 90 170 110 V120 H0Z" fill="#4c1d95" opacity=".22" />
            <path d="M0 80 C50 55 80 120 170 95 V120 H0Z" fill="#6d28d9" opacity=".16" />
          </svg>
        </div>
      </aside>
    </>
  );
}

type SearchHit = { id: string; group: string; label: string; icon: IconName; run: () => void };

function Topbar({
  profile,
  onMenu,
  menuOpen,
  menuButtonRef,
  ctx,
}: {
  profile: Profile;
  onMenu: () => void;
  menuOpen: boolean;
  menuButtonRef: React.RefObject<HTMLButtonElement | null>;
  ctx: Ctx;
}) {
  const { selectTab, openLightbox, jumpTo } = ctx;
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);

  const hits = useMemo<SearchHit[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const out: SearchHit[] = [];
    const close = (fn: () => void) => () => { fn(); setQuery(""); setOpen(false); };
    if (profile.name.toLowerCase().includes(q)) out.push({ id: "tab-about", group: "Section", label: "About", icon: "user", run: close(() => selectTab("about", true)) });
    profile.skills.forEach((skill, index) => {
      if (skill.toLowerCase().includes(q)) out.push({ id: `skill-${index}`, group: "Skill", label: skill, icon: "bolt", run: close(() => { selectTab("about", true); window.setTimeout(() => jumpTo("skills"), 80); }) });
    });
    profile.works.forEach((work) => {
      if (`${work.title} ${work.note}`.toLowerCase().includes(q)) out.push({ id: `work-${work.id}`, group: "Featured work", label: work.title, icon: "rocket", run: close(() => { selectTab("about", true); window.setTimeout(() => jumpTo(`work-${work.id}`), 80); }) });
    });
    profile.gallery.forEach((item, index) => {
      if (item.title.toLowerCase().includes(q)) out.push({ id: `gallery-${item.id}`, group: "Gallery", label: item.title, icon: "image", run: close(() => { selectTab("gallery", true); setLightboxLater(index); }) });
    });
    if (profile.gallery.length && "gallery".includes(q)) out.push({ id: "tab-gallery", group: "Section", label: "Gallery", icon: "image", run: close(() => selectTab("gallery", true)) });
    if (profile.activity.length && "activity".includes(q)) out.push({ id: "tab-activity", group: "Section", label: "Activity", icon: "bolt", run: close(() => selectTab("activity", true)) });
    if ("achievements badges".includes(q)) out.push({ id: "tab-achievements", group: "Section", label: "Achievements", icon: "trophy", run: close(() => selectTab("achievements", true)) });
    return out.slice(0, 12);
  }, [query, profile, selectTab, jumpTo]);

  function setLightboxLater(index: number) {
    window.setTimeout(() => openLightbox(index), 80);
  }

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [open]);

  useEffect(() => setActive(0), [query]);

  const share = async () => {
    const ok = await copyText(hashUrl(`/u/${profile.handle}`));
    toast(ok ? "Profile link copied to your clipboard." : "Couldn't copy automatically — copy the address from your browser bar.");
  };

  const panelOpen = open && query.trim().length > 0;

  return (
    <header className="glass sticky top-0 z-20 border-b border-[#1d1640]/90">
      <div className="flex h-[64px] items-center gap-2.5 px-4 sm:gap-3 sm:px-6 xl:px-8">
        <button ref={menuButtonRef} type="button" onClick={onMenu} aria-label="Open profile menu" aria-expanded={menuOpen} aria-controls="profile-sidebar" className="icon-btn h-10 w-10 lg:hidden">
          <Icon name="menu" className="h-5 w-5" />
        </button>

        <span className="min-w-0 flex-1 truncate text-[14px] font-semibold sm:hidden">{profile.name}</span>

        <div ref={wrapRef} className="relative hidden w-full max-w-[420px] sm:block" role="search">
          <Icon name="search" className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#cfc6ee]" />
          <input
            value={query}
            onChange={(event) => { setQuery(event.target.value); setOpen(true); }}
            onFocus={() => setOpen(true)}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") { event.preventDefault(); setActive((a) => Math.min(hits.length - 1, a + 1)); }
              else if (event.key === "ArrowUp") { event.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
              else if (event.key === "Enter") { event.preventDefault(); const hit = hits[active] ?? hits[0]; if (hit) hit.run(); }
              else if (event.key === "Escape") { setOpen(false); }
            }}
            placeholder="Search this profile…"
            aria-label="Search this profile"
            role="combobox"
            aria-expanded={panelOpen}
            aria-controls="profile-search-results"
            aria-autocomplete="list"
            aria-activedescendant={panelOpen && hits[active] ? `profile-search-${hits[active].id}` : undefined}
            autoComplete="off"
            spellCheck={false}
            className="h-10 w-full rounded-full border border-[#2a2052] bg-[#0f0b26] pr-4 pl-[46px] text-[14px] text-white outline-none transition placeholder:text-muted focus:border-[color:rgb(var(--accent-rgb)/.9)] focus:shadow-[0_0_0_3px_rgb(var(--accent-rgb)/.18)]"
          />
          {panelOpen && (
            <div id="profile-search-results" role="listbox" aria-label="Search results" className="panel animate-rise absolute inset-x-0 top-[48px] max-h-[70vh] overflow-y-auto p-2 shadow-[0_30px_80px_-20px_#000]">
              {hits.length === 0 ? (
                <p className="px-3 py-3 text-[13px] text-muted">Nothing on this profile matches “{query.trim()}”. Try a skill, a project or “gallery”.”</p>
              ) : (
                hits.map((hit, index) => (
                  <button
                    key={hit.id}
                    id={`profile-search-${hit.id}`}
                    type="button"
                    role="option"
                    aria-selected={index === active}
                    onPointerEnter={() => setActive(index)}
                    onClick={hit.run}
                    className={cx(
                      "flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition",
                      index === active ? "bg-[color:rgb(var(--accent-rgb)/.2)]" : "hover:bg-white/5",
                    )}
                  >
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-[color:rgb(var(--accent-rgb)/.36)] bg-[color:rgb(var(--accent-rgb)/.12)] text-[var(--accent-2)]">
                      <Icon name={hit.icon} className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13.5px] font-semibold text-white">{hit.label}</span>
                      <span className="block text-[11.5px] text-muted">{hit.group}</span>
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        <div className="ml-auto flex items-center gap-2 sm:ml-0">
          <button type="button" onClick={share} className="icon-btn h-10 w-10" aria-label="Copy profile link" title="Copy profile link">
            <Icon name="link" className="h-[18px] w-[18px]" />
          </button>
          <button
            type="button"
            onClick={() => { selectTab("about", true); jumpTo("profile-top"); }}
            aria-label="Show the start of this profile"
            className="h-[42px] w-[42px] shrink-0 overflow-hidden rounded-full border-2 border-[color:rgb(var(--accent-rgb)/.7)] bg-[#0d0a22] shadow-[0_0_14px_rgb(var(--accent-rgb)/.5)]"
          >
            {profile.avatar ? (
              <img src={assetSrc(profile.avatar)} alt="" width={600} height={600} decoding="async" className="h-full w-full object-cover" />
            ) : (
              <Monogram name={profile.name} className="h-full w-full text-[15px]" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

/* --------------------------------------------------------------------- view */

export function ProfileView({
  profile,
  isOwner,
  onEdit,
  onCreate,
}: {
  profile: Profile;
  isOwner: boolean;
  onEdit: (handle: string) => void;
  onCreate: () => void;
}) {
  const toast = useToast();
  const [tab, setTab] = useState<ProfileTab>("about");
  const [menuOpen, setMenuOpen] = useState(false);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const sidebarRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const accent = accentOf(profile.accent);
  const scoreInfo = useMemo(() => scoreOf(profile), [profile]);
  const badges = useMemo(() => badgesOf(profile, scoreInfo.level), [profile, scoreInfo.level]);
  const workCount = countWorks(profile);
  const url = hashUrl(`/u/${profile.handle}`);
  const siteUrl = pageUrl();

  useSeo({
    title: `${metaTitle(profile)} · MyProfile`,
    description: metaDescription(profile),
    jsonLd: personJsonLd(profile, url, siteUrl),
  });

  useEffect(() => {
    setTab("about");
    setMenuOpen(false);
    setLightbox(null);
  }, [profile.handle]);

  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // Wait one frame so the drawer has flipped from visibility:hidden to visible
    // before we move focus into it (an invisible element cannot take focus).
    const focusTimer = window.setTimeout(() => {
      sidebarRef.current?.querySelector<HTMLElement>("button")?.focus();
    }, 80);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      (previous ?? menuButtonRef.current)?.focus?.();
    };
  }, [menuOpen]);

  const jumpTo = (id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  };

  const selectTab = (next: ProfileTab, scroll = false) => {
    setTab(next);
    setMenuOpen(false);
    setLightbox(null);
    if (scroll) {
      window.requestAnimationFrame(() => {
        const bar = document.getElementById("profile-tabs");
        bar?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
      });
    }
  };

  const openLightbox = (index: number) => setLightbox(index);

  useEffect(() => {
    if (lightbox === null) return;
    const count = profile.gallery.length;
    if (!count) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") setLightbox((i) => (i === null ? i : (i + 1) % count));
      if (event.key === "ArrowLeft") setLightbox((i) => (i === null ? i : (i - 1 + count) % count));
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [lightbox, profile.gallery.length]);

  /* if the gallery shrinks while the viewer is open, never point past the end */
  useEffect(() => {
    if (lightbox !== null && lightbox >= profile.gallery.length) setLightbox(profile.gallery.length ? 0 : null);
  }, [lightbox, profile.gallery.length]);

  const ctx: Ctx = {
    profile,
    isOwner,
    scoreInfo,
    badges,
    onEdit: () => onEdit(profile.handle),
    selectTab,
    openLightbox,
    jumpTo,
  };

  const onTabKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const current = TAB_DEFS.findIndex((t) => t.id === tab);
    let nextIndex = current;
    if (event.key === "ArrowRight") nextIndex = (current + 1) % TAB_DEFS.length;
    else if (event.key === "ArrowLeft") nextIndex = (current - 1 + TAB_DEFS.length) % TAB_DEFS.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = TAB_DEFS.length - 1;
    else return;
    event.preventDefault();
    const next = TAB_DEFS[nextIndex];
    setTab(next.id);
    document.getElementById(`tab-${next.id}`)?.focus();
  };

  const name = profile.name.trim() || "Your name";
  const role = profile.role.trim();
  const secondary = profile.secondaryRole.trim();
  const photos = profile.gallery;
  const activePhoto = lightbox !== null ? photos[lightbox] : undefined;
  const openToWork = /^open/i.test(profile.availability);

  const stats: { icon: IconName; value: string; label: string; hue: string }[] = [
    { icon: "flame", value: String(scoreInfo.score), label: "Star Score", hue: "linear-gradient(140deg,#fb923c,#f43f5e)" },
    { icon: "star", value: `Lv. ${scoreInfo.level}`, label: "Level", hue: "linear-gradient(140deg,#fde047,#f59e0b)" },
    { icon: "rocket", value: String(workCount), label: "Featured Work", hue: "linear-gradient(140deg,#38bdf8,#6366f1)" },
    { icon: "bolt", value: String(profile.skills.length), label: "Skills", hue: "linear-gradient(140deg,#22d3ee,#0ea5e9)" },
    { icon: "image", value: String(photos.length), label: "Gallery", hue: "linear-gradient(140deg,#e879f9,#a855f7)" },
  ];

  return (
    <div style={accentStyle(accent)} className="glow-bg flex min-h-screen text-white">
      <a
        href="#profile-main"
        onClick={(event) => {
          event.preventDefault();
          const main = document.getElementById("profile-main");
          main?.focus();
          main?.scrollIntoView();
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[300] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#14082e]"
      >
        Skip to profile content
      </a>

      <Sidebar profile={profile} tab={tab} menuOpen={menuOpen} onClose={() => setMenuOpen(false)} ctx={ctx} sidebarRef={sidebarRef} />

      <div className="min-w-0 flex-1">
        <div aria-hidden="true" className="h-[3px] w-full bg-[linear-gradient(90deg,var(--accent),var(--accent-2),var(--accent))]" />
        <Topbar profile={profile} onMenu={() => setMenuOpen(true)} menuOpen={menuOpen} menuButtonRef={menuButtonRef} ctx={ctx} />

        <main id="profile-main" tabIndex={-1} className="outline-none">
          <div id="profile-top" className="scroll-mt-20">
            {/* ------------------------------------------------------ hero */}
            <section aria-label={`${name} — MyProfile page`} className="relative overflow-hidden pb-6 xl:h-[362px] xl:pb-0">
              <div className="absolute inset-x-0 top-0 h-[220px] overflow-hidden sm:h-[250px] xl:h-[300px]">
                {profile.banner ? (
                  <img
                    src={assetSrc(profile.banner)}
                    alt=""
                    width={1400}
                    height={788}
                    decoding="async"
                    fetchPriority="high"
                    className="animate-drift absolute inset-0 h-full w-full object-cover object-[48%_30%]"
                  />
                ) : (
                  <div className="absolute inset-0 bg-[linear-gradient(120deg,#170a3d,#3b1290_46%,#0c0722)]" />
                )}
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_58%_64%_at_22%_82%,rgba(9,4,32,.9),transparent_74%)]" aria-hidden="true" />
                <div className="absolute inset-0 bg-[linear-gradient(115deg,rgb(var(--accent-rgb)/.34),transparent_52%,rgb(var(--accent-2-rgb)/.16))] mix-blend-screen" aria-hidden="true" />
                <div className="animate-floaty-slow absolute top-6 left-[12%] h-36 w-36 rounded-full bg-[radial-gradient(circle,rgb(var(--accent-2-rgb)/.4),transparent_66%)] blur-2xl" aria-hidden="true" />
                <div className="absolute inset-0 bg-[color:rgb(var(--accent-rgb)/.22)] mix-blend-color" aria-hidden="true" />
                <div className="absolute inset-x-0 bottom-0 h-1/2 bg-[linear-gradient(to_top,rgb(7_4_26),rgb(7_4_26/.62)_45%,transparent)]" aria-hidden="true" />
              </div>

              <p
                aria-hidden="true"
                className="brush absolute top-3 right-4 w-max max-w-[55%] -rotate-[8deg] text-right text-[15px] leading-[1.04] select-none sm:top-3 sm:right-5 sm:max-w-none sm:text-[25px] sm:-rotate-[11deg] lg:text-[31px] xl:top-[52px] xl:right-[28px] xl:text-[34px]"
              >
                Born to<br />Shine
                <svg viewBox="0 0 180 22" className="mt-0.5 ml-[1em] h-auto w-[4.3em] drop-shadow-[0_0_6px_rgb(var(--accent-rgb))]" aria-hidden="true">
                  <path d="M3 17 C50 5 110 2 177 4 C120 8 70 12 30 21 C55 12 20 14 3 17Z" fill="currentColor" />
                </svg>
              </p>

              <div className="relative mx-auto max-w-[1240px] px-4 pt-[112px] pb-1 sm:px-6 sm:pt-[124px] xl:px-8 xl:pt-[100px]">
                <div className="flex flex-col items-center text-center xl:flex-row xl:items-start xl:gap-6 xl:text-left">
                  <div className="relative h-[164px] w-[164px] shrink-0 xl:h-[200px] xl:w-[200px]">
                    <div className="glow-accent h-full w-full rounded-full bg-[conic-gradient(from_140deg,var(--accent-2),var(--accent),#241155,var(--accent-2))] p-[4px] shadow-[0_0_46px_rgb(var(--accent-rgb)/.55)]">
                      <div className="h-full w-full overflow-hidden rounded-full bg-[#0d0a22]">
                        {profile.avatar ? (
                          <img src={assetSrc(profile.avatar)} alt="" width={600} height={600} decoding="async" className="h-full w-full object-cover" />
                        ) : (
                          <Monogram name={name} className="h-full w-full text-[52px] xl:text-[64px]" />
                        )}
                      </div>
                    </div>
                    <CrownMark
                      strokeWidth={5.5}
                      className="absolute -top-[22px] left-1/2 h-[34px] w-[44px] -translate-x-1/2 text-[var(--accent-2)] drop-shadow-[0_0_9px_rgb(var(--accent-rgb)/.95)]"
                    />
                    {openToWork && (
                      <span title={profile.availability} className="animate-pulse-dot absolute right-[14px] bottom-[12px] h-[22px] w-[22px] rounded-full border-[3px] border-[#0b0622] bg-[#34d399]">
                        <span className="sr-only">{profile.availability}</span>
                      </span>
                    )}
                  </div>

                  <div className="mt-3 min-w-0 xl:mt-0 xl:flex-1 xl:pt-[44px]">
                    <h1 className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[30px] leading-[1.15] font-bold tracking-[-0.02em] text-white sm:text-[34px] xl:justify-start xl:text-[36px]">
                      <span className="min-w-0 break-words">{name}</span>
                      <span title="MyProfile page" className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-[color:rgb(var(--accent-rgb)/.65)] bg-[color:rgb(var(--accent-rgb)/.2)] text-[var(--accent-2)]">
                        <Icon name="sparkles" className="h-4 w-4" />
                        <span className="sr-only">MyProfile page</span>
                      </span>
                    </h1>
                    <div className="mt-1 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 xl:justify-start">
                      <span className="text-[17px] text-[#b9acdc]">@{profile.handle}</span>
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-[color:rgb(var(--accent-rgb)/.65)] bg-[linear-gradient(90deg,rgb(var(--accent-rgb)/.28),rgb(var(--accent-2-rgb)/.16))] px-2.5 py-1 text-[12px] font-semibold shadow-[0_0_14px_rgb(var(--accent-rgb)/.28)]">
                        <Icon name="crown" className="h-3.5 w-3.5 text-[var(--accent-2)]" />
                        Lv. {scoreInfo.level} {scoreInfo.title}
                      </span>
                      {profile.availability.trim() && (
                        <span className="rounded-full border border-[#2f5f4a] bg-[#0e2620] px-2.5 py-1 text-[12px] font-semibold text-[#8ef0c3]">{profile.availability.trim()}</span>
                      )}
                    </div>

                    {(role || secondary) && (
                      <p className="mt-2.5 text-[14.5px] leading-6 font-semibold text-white sm:text-[15.5px]">
                        {role}
                        {role && secondary && (
                          <span className="mx-1.5 text-[#c9bdf0]" aria-hidden="true">
                            •
                          </span>
                        )}
                        {secondary}
                      </p>
                    )}
                    <div className="mt-1 space-y-0.5 text-[14.5px] leading-[22px] text-[#c8bfe6] sm:text-[15px]">
                      {profile.headline.trim() && <p>{profile.headline.trim()}</p>}
                      {profile.motto.trim() && <p>{profile.motto.trim()}</p>}
                    </div>
                  </div>

                  <div className="mt-5 flex shrink-0 flex-wrap items-center justify-center gap-2.5 xl:mt-[112px]">
                    {isOwner ? (
                      <Button onClick={() => onEdit(profile.handle)} className="h-[42px] px-4 text-[13px]">
                        <Icon name="pen" className="h-4 w-4" />
                        Edit Profile
                      </Button>
                    ) : (
                      <Button onClick={onCreate} className="h-[42px] px-4 text-[13px]">
                        <Icon name="sparkles" className="h-4 w-4" />
                        Create your own
                      </Button>
                    )}
                    <button
                      type="button"
                      onClick={async () => {
                        const ok = await copyText(hashUrl(`/u/${profile.handle}`));
                        toast(ok ? "Profile link copied to your clipboard." : "Couldn't copy automatically — copy the address from your browser bar.");
                      }}
                      aria-label="Copy profile link"
                      title="Copy profile link"
                      className="icon-btn h-[42px] w-[42px]"
                    >
                      <Icon name="share" className="h-[18px] w-[18px]" />
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* ----------------------------------------------------- stat tiles */}
            <div className="relative z-10 mx-auto max-w-[1240px] px-4 pt-2 sm:px-6 xl:px-8">
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
                {stats.map((stat, index) => (
                  <li
                    key={stat.label}
                    className="panel panel-lift animate-rise flex h-[72px] items-center gap-3 px-3.5 max-md:last:col-span-2 md:gap-2.5 md:px-3 xl:px-4"
                    style={{ animationDelay: `${index * 60}ms` }}
                  >
                    <span
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white shadow-[0_12px_24px_-14px_rgba(0,0,0,.95)] ring-1 ring-white/25"
                      style={{ backgroundImage: stat.hue }}
                    >
                      <Icon name={stat.icon} className="h-[20px] w-[20px]" strokeWidth={2} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[17px] leading-6 font-bold text-white">{stat.value}</span>
                      <span className="block truncate text-[11.5px] leading-tight text-[#c4bde0]">{stat.label}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* --------------------------------------------------------- tab bar */}
          <div className="mx-auto max-w-[1240px] px-4 pt-5 sm:px-6 xl:px-8">
            <div
              id="profile-tabs"
              role="tablist"
              aria-label="Profile sections"
              onKeyDown={onTabKeyDown}
              className="grid grid-cols-4 gap-1.5 sm:gap-2"
            >
              {TAB_DEFS.map((item) => {
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    id={`tab-${item.id}`}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-controls={`panel-${item.id}`}
                    tabIndex={active ? 0 : -1}
                    onClick={() => setTab(item.id)}
                    className={cx(
                      "flex h-[54px] min-w-0 flex-col items-center justify-center gap-1 rounded-xl border text-[11px] font-medium transition sm:h-[48px] sm:flex-row sm:gap-2.5 sm:text-[14.5px]",
                      active
                        ? "border-[color:rgb(var(--accent-2-rgb)/.75)] bg-[linear-gradient(100deg,rgb(var(--accent-rgb)/.92),rgb(var(--accent-2-rgb)/.52))] font-bold text-white shadow-[0_16px_38px_-16px_rgb(var(--accent-rgb)/.95)]"
                        : "border-[#241c4a] bg-[#0c0921]/80 text-[#d3cdea] hover:border-[color:rgb(var(--accent-rgb)/.6)] hover:bg-[color:rgb(var(--accent-rgb)/.1)] hover:text-white",
                    )}
                  >
                    <Icon name={item.icon} className={cx("h-4 w-4 shrink-0 sm:h-[18px] sm:w-[18px]", active ? "text-white" : "text-[var(--accent-2)]")} />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ----------------------------------------------------- tab content */}
          <div className="mx-auto max-w-[1240px] px-4 py-5 pb-4 sm:px-6 xl:px-8">
            <div
              key={tab}
              id={`panel-${tab}`}
              role="tabpanel"
              aria-labelledby={`tab-${tab}`}
              tabIndex={0}
              className="animate-rise outline-none"
            >
              {tab === "about" && <AboutTab ctx={ctx} />}
              {tab === "gallery" && <GalleryTab ctx={ctx} />}
              {tab === "achievements" && <AchievementsTab ctx={ctx} />}
              {tab === "activity" && <ActivityTab ctx={ctx} />}
            </div>
          </div>

          <footer className="mx-auto max-w-[1240px] px-4 pb-8 sm:px-6 xl:px-8">
            <div className="flex flex-col items-center justify-between gap-3 border-t border-white/5 pt-5 text-[12px] text-muted sm:flex-row">
              <p>
                © {new Date().getFullYear()} {name}
                {role ? ` · ${role}` : ""}
              </p>
              <a href="#/" className="inline-flex items-center gap-1.5 font-medium text-[#c4bde0] transition hover:text-white">
                Made with MyProfile
                <LogoMark className="h-4 w-4 rounded-[5px]" />
              </a>
            </div>
          </footer>
        </main>
      </div>

      {/* ---------------------------------------------------------- lightbox */}
      <Modal
        open={Boolean(activePhoto)}
        onClose={() => setLightbox(null)}
        title={activePhoto?.title || "Gallery image"}
        className="max-w-3xl"
      >
        {activePhoto && lightbox !== null && (
          <div>
            <img
              src={assetSrc(activePhoto.src)}
              alt={activePhoto.title || "Gallery image"}
              width={760}
              height={760}
              decoding="async"
              className="mx-auto max-h-[58vh] w-auto max-w-full rounded-xl border border-white/10 object-contain"
            />
            {photos.length > 1 && (
              <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                <Button variant="quiet" onClick={() => setLightbox((lightbox - 1 + photos.length) % photos.length)} aria-label="Previous image">
                  <Icon name="chevronLeft" className="h-4 w-4" />
                  Previous
                </Button>
                <p aria-live="polite" className="text-[12.5px] font-medium text-muted">
                  {lightbox + 1} of {photos.length}
                </p>
                <Button variant="quiet" onClick={() => setLightbox((lightbox + 1) % photos.length)} aria-label="Next image">
                  Next
                  <Icon name="chevronRight" className="h-4 w-4" />
                </Button>
              </div>
            )}
            {activePhoto.title && <p className="mt-3 text-center text-[13px] leading-relaxed text-muted">{activePhoto.title}</p>}
          </div>
        )}
      </Modal>
    </div>
  );
}

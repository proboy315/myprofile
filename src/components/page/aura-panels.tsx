import type { ReactNode } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Code,
  Crown as CrownIcon,
  Diamond,
  EnvelopeSimple,
  Globe,
  Image as ImageIcon,
  Lightning,
  Link as LinkIcon,
  MapPin,
  Medal,
  Question,
  Quotes,
  RocketLaunch,
  Star,
  Trophy,
  User,
} from "@/components/icons";
import { ContactForm } from "@/components/page/contact-form";
import { Cover } from "@/components/page/picture";
import {
  canContact,
  firstName,
  paragraphs,
  type PageData,
  type PageItem,
} from "@/lib/page";
import type { FormState } from "@/lib/validation";

/**
 * Panels for the Aura profile template (aura-page.tsx).
 *
 * This ports the owner's AuraTool reference design (the Vite app in
 * public/sample/convert-image-to-webpage.zip on main) panel by panel:
 * same dark palette, panel chrome, hexagon badges, pill skills and
 * activity rows — but every panel renders the page owner's real data.
 * The reference's invented numbers (XP, levels, follower counts, likes)
 * are deliberately not reproduced: a portfolio a recruiter can trust
 * shows real work, dates and credentials, not game stats.
 *
 * AI-NOTE: keep new Aura panels in this file, using .aura-panel cards and
 * the fixed palette below. Do not add fake counts or scores here.
 */

export type AuraTab = "about" | "gallery" | "achievements" | "activity";

export type AuraSendAction = (
  state: FormState,
  form: FormData,
) => Promise<FormState>;

/** Fixed reference palette parts that repeat across the template. */
export const AURA = {
  line: "#261d4a",
  lineSoft: "#1d1640",
  muted: "#aaa3c6",
  lilac: "#b794f6",
  violet: "#8b3cf7",
} as const;

/* ------------------------------------------------------- shared pieces */

export function CrownMark({
  className,
  strokeWidth = 5,
}: {
  className?: string;
  strokeWidth?: number;
}) {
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

export function PkFlag() {
  return (
    <svg
      viewBox="0 0 18 12"
      className="inline-block h-3 w-[18px] shrink-0 rounded-[2px]"
      role="img"
      aria-label="Pakistan flag"
    >
      <rect width="18" height="12" fill="#0b6b3a" />
      <rect width="4.5" height="12" fill="#fff" />
      <circle cx="11.2" cy="6" r="3.1" fill="#fff" />
      <circle cx="12.2" cy="5.1" r="2.8" fill="#0b6b3a" />
      <circle cx="13.1" cy="3.8" r="0.8" fill="#fff" />
    </svg>
  );
}

export function PanelHeader({
  icon,
  title,
  onViewAll,
}: {
  icon: ReactNode;
  title: string;
  onViewAll?: () => void;
}) {
  return (
    <div className="flex min-h-[30px] items-center justify-between gap-3">
      <h2 className="flex items-center gap-3.5 text-[18px] font-bold">
        {icon}
        {title}
      </h2>
      {onViewAll && (
        <button
          type="button"
          onClick={onViewAll}
          className="flex h-[29px] shrink-0 items-center gap-2 rounded-full border border-[#3b2778] bg-[#110a2e] px-3.5 text-xs font-semibold text-[#cdb4ff] transition hover:border-[#8b3cf7] hover:text-white"
        >
          View All <ArrowRight aria-hidden className="text-[10px]" />
        </button>
      )}
    </div>
  );
}

const HEX_PALETTES = [
  { from: "#3a1290", to: "#160643", edge: "#7b2ff7" },
  { from: "#4a2c0c", to: "#1d1008", edge: "#c8871f" },
  { from: "#5a1a10", to: "#220908", edge: "#e2561f" },
  { from: "#231a44", to: "#100b24", edge: "#6b5a9e" },
  { from: "#3d1299", to: "#1a0750", edge: "#8532f7" },
];

export function HexBadge({
  palette,
  uid,
  children,
}: {
  palette: (typeof HEX_PALETTES)[number];
  uid: number;
  children: ReactNode;
}) {
  const id = `aura-hex-${uid}`;
  return (
    <span className="relative grid h-[84px] w-[74px] shrink-0 place-items-center">
      <svg
        viewBox="0 0 74 84"
        className="absolute inset-0"
        style={{ filter: `drop-shadow(0 0 7px ${palette.edge}aa)` }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={palette.from} />
            <stop offset="1" stopColor={palette.to} />
          </linearGradient>
        </defs>
        <path
          d="M37 3 L70 22 V62 L37 81 L4 62 V22 Z"
          fill={`url(#${id})`}
          stroke={palette.edge}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M37 10 L64 25.5 V58.5 L37 74 L10 58.5 V25.5 Z"
          fill="none"
          stroke={palette.edge}
          strokeOpacity=".4"
          strokeLinejoin="round"
        />
      </svg>
      <span className="relative text-[34px]">{children}</span>
    </span>
  );
}

/** A fitting emblem for a credential, chosen from what the credential says. */
function badgeIcon(item: PageItem, index: number): ReactNode {
  const hay = `${item.title} ${item.subtitle} ${item.summary}`.toLowerCase();
  if (/crown|master|legend/.test(hay))
    return <CrownMark strokeWidth={6} className="h-8 w-10 text-[#b98aff]" />;
  if (/trophy|award|prize|winner|runner|finalist|champion/.test(hay))
    return (
      <Trophy
        weight="fill"
        aria-hidden
        className="text-[30px] text-[#ffcb3a] drop-shadow-[0_0_6px_#f59e0b]"
      />
    );
  if (/rocket|launch|creator|founder/.test(hay))
    return (
      <RocketLaunch
        weight="fill"
        aria-hidden
        className="text-[30px] text-[#ffb088] drop-shadow-[0_0_6px_#f97316]"
      />
    );
  if (/gem|diamond/.test(hay))
    return (
      <Diamond
        weight="fill"
        aria-hidden
        className="text-[30px] text-[#35b8ff] drop-shadow-[0_0_6px_#0ea5e9]"
      />
    );
  if (/star/.test(hay))
    return (
      <Star
        weight="fill"
        aria-hidden
        className="text-[30px] text-[#ffcb3a] drop-shadow-[0_0_6px_#f59e0b]"
      />
    );
  if (/code|develop|software|engineer|build/.test(hay))
    return <Code aria-hidden className="text-[32px] text-[#d9a8ff]" />;
  if (/certif|medal|degree|diploma|course/.test(hay))
    return (
      <Medal
        weight="fill"
        aria-hidden
        className="text-[30px] text-[#e2c290] drop-shadow-[0_0_6px_#c8871f]"
      />
    );
  const cycle = [
    <CrownMark key="c" strokeWidth={6} className="h-8 w-10 text-[#b98aff]" />,
    <Trophy
      key="t"
      weight="fill"
      aria-hidden
      className="text-[30px] text-[#ffcb3a] drop-shadow-[0_0_6px_#f59e0b]"
    />,
    <Star
      key="s"
      weight="fill"
      aria-hidden
      className="text-[30px] text-[#ffcb3a] drop-shadow-[0_0_6px_#f59e0b]"
    />,
    <RocketLaunch
      key="r"
      weight="fill"
      aria-hidden
      className="text-[30px] text-[#ffb088] drop-shadow-[0_0_6px_#f97316]"
    />,
    <Diamond
      key="d"
      weight="fill"
      aria-hidden
      className="text-[30px] text-[#35b8ff] drop-shadow-[0_0_6px_#0ea5e9]"
    />,
    <Medal
      key="m"
      weight="fill"
      aria-hidden
      className="text-[30px] text-[#e2c290] drop-shadow-[0_0_6px_#c8871f]"
    />,
  ];
  return cycle[index % cycle.length];
}

/* ------------------------------------------------------------------ about */

export function AboutPanel({ data }: { data: PageData }) {
  const rows: { key: string; icon: ReactNode; node: ReactNode }[] = [];
  if (data.location)
    rows.push({
      key: "location",
      icon: <MapPin aria-hidden />,
      node: data.location,
    });
  if (data.contactEmail)
    rows.push({
      key: "email",
      icon: <EnvelopeSimple aria-hidden />,
      node: (
        <a href={`mailto:${data.contactEmail}`} className="hover:text-[#b794f6]">
          {data.contactEmail}
        </a>
      ),
    });
  data.links.forEach((link, i) => {
    const web = /web|site|portfolio|blog/i.test(link.label) || i === 0;
    rows.push({
      key: `link-${link.url}`,
      icon: web ? <Globe aria-hidden /> : <LinkIcon aria-hidden />,
      node: (
        <a
          href={link.url}
          target="_blank"
          rel="me noopener noreferrer"
          title={link.url}
          className="text-[#b36cff] hover:underline"
        >
          {link.label}
        </a>
      ),
    });
  });

  if (!data.about && !rows.length) return null;
  return (
    <section className="aura-panel scroll-mt-[76px] px-5 pt-[14px] pb-[12px]" id="aura-about">
      <PanelHeader
        icon={<User aria-hidden className="text-[22px] text-[#a274f7]" />}
        title={data.headings.about || "About Me"}
      />
      {data.about && (
        <>
          <div className="mt-3 space-y-2.5">
            {paragraphs(data.about)
              .slice(0, 3)
              .map((paragraph, i) => (
                <p
                  key={i}
                  dir="auto"
                  className="text-[15px] leading-[23px] text-[#e4e0f4]"
                >
                  {paragraph}
                </p>
              ))}
          </div>
          <p className="mt-[9px] text-[15px] leading-[23px] font-medium text-[#a548fb]">
            Let&apos;s build something great together.
          </p>
        </>
      )}
      {rows.length > 0 && (
        <ul className="mt-3.5 space-y-[9px] border-t border-[#2b2253] pt-[9px] text-[15px]">
          {rows.map((row) => (
            <li key={row.key} className="flex items-center gap-4 leading-[21px]">
              <span className="shrink-0 text-[18px] text-[#a98cf5]">{row.icon}</span>
              <span className="min-w-0 break-words">{row.node}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function GalleryPreview({
  data,
  onOpen,
  onViewAll,
}: {
  data: PageData;
  onOpen: (index: number) => void;
  onViewAll: () => void;
}) {
  const projects = data.sections.project;
  if (!projects.length) return null;
  return (
    <section className="aura-panel px-2.5 pt-[11px] pb-2.5">
      <div className="px-1">
        <PanelHeader
          icon={<ImageIcon aria-hidden className="text-[23px] text-[#9b55f7]" />}
          title="My Gallery"
          onViewAll={onViewAll}
        />
      </div>
      <div className="mt-[9px] grid grid-cols-3 gap-2">
        {projects.slice(0, 6).map((item, i) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onOpen(i)}
            aria-label={`Open ${item.title}`}
            className="group aspect-[117/98] overflow-hidden rounded-lg border border-[#3a2380] transition hover:scale-[1.03] hover:border-[#9b55f7]"
          >
            <Cover item={item} index={i} className="h-full" />
          </button>
        ))}
      </div>
    </section>
  );
}

export function ServicesPanel({ data }: { data: PageData }) {
  const services = data.sections.service;
  if (!services.length) return null;
  return (
    <section className="aura-panel px-5 pt-[14px] pb-[12px]">
      <PanelHeader
        icon={<Briefcase aria-hidden className="text-[22px] text-[#a274f7]" />}
        title={data.headings.service || "What I offer"}
      />
      <ul className="mt-2 divide-y divide-[#1e1742]">
        {services.map((service) => (
          <li
            key={service.id}
            className="flex items-start justify-between gap-3 py-2.5"
          >
            <div className="min-w-0">
              <p className="text-[15px] font-semibold" dir="auto">
                {service.title}
              </p>
              {service.subtitle && (
                <p className="text-sm text-[#aaa3c6]" dir="auto">
                  {service.subtitle}
                </p>
              )}
            </div>
            {service.linkUrl && (
              <a
                href={service.linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`More about ${service.title}`}
                className="mt-1 shrink-0 text-[#a274f7] transition hover:text-white"
              >
                <ArrowUpRight aria-hidden className="text-[16px]" />
              </a>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function QuotePanel({ data }: { data: PageData }) {
  if (!data.statement) return null;
  return (
    <figure className="flex min-h-[48px] items-center gap-3 rounded-xl border border-[#5e28c4] bg-gradient-to-r from-[#1b0a4a] to-[#14083a] px-4 py-3 shadow-[0_0_18px_rgba(100,40,210,.3)]">
      <Quotes
        weight="fill"
        aria-hidden
        className="shrink-0 text-[22px] text-[#a274f7]"
      />
      <blockquote
        dir="auto"
        className="min-w-0 flex-1 text-[15px] leading-6 italic"
      >
        &ldquo;{data.statement}&rdquo;{" "}
        <figcaption className="inline text-[#b794f6] not-italic">
          — {firstName(data.name)}
        </figcaption>
      </blockquote>
      <CrownMark
        strokeWidth={5.5}
        className="h-5 w-7 shrink-0 text-[#a96bff]"
      />
    </figure>
  );
}

/* ------------------------------------------------- badges / skills / rows */

export function BadgesPanel({
  data,
  onViewAll,
}: {
  data: PageData;
  onViewAll?: () => void;
}) {
  const credentials = data.sections.credential;
  if (!credentials.length) return null;
  return (
    <section className="aura-panel px-5 pt-[14px] pb-2.5">
      <PanelHeader
        icon={<Trophy weight="fill" aria-hidden className="text-[22px] text-[#f7b52c]" />}
        title={data.headings.credential || "Badges & Achievements"}
        onViewAll={onViewAll}
      />
      <ul className="mt-2 grid grid-cols-3 gap-y-3 sm:grid-cols-5">
        {credentials.slice(0, 5).map((item, i) => (
          <li
            key={item.id}
            title={item.summary || undefined}
            className="flex flex-col items-center text-center"
          >
            <span className="transition hover:-translate-y-1">
              <HexBadge
                uid={i}
                palette={HEX_PALETTES[i % HEX_PALETTES.length]}
              >
                {badgeIcon(item, i)}
              </HexBadge>
            </span>
            <span className="mt-2 px-1 text-xs leading-[17px] font-semibold">
              <span dir="auto">{item.title}</span>
              {item.subtitle && (
                <span className="block text-[11px] font-normal text-[#aaa3c6]" dir="auto">
                  {item.subtitle}
                </span>
              )}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function SkillsPanel({ data }: { data: PageData }) {
  const skills = [
    ...new Set(data.sections.skill.flatMap((group) => group.tags)),
  ];
  if (!skills.length) return null;
  return (
    <section className="aura-panel px-5 pt-[12px] pb-[13px]">
      <PanelHeader
        icon={<Code aria-hidden className="text-[23px] text-[#9b55f7]" />}
        title={data.headings.skill || "Skills & Technologies"}
      />
      <ul className="mt-2 flex flex-wrap gap-x-[16px] gap-y-2.5 pl-0.5">
        {skills.map((skill) => (
          <li
            key={skill}
            className="flex h-7 items-center rounded-full border border-[#5c28bd] bg-[#170b3c] px-[19px] text-[12.5px] font-semibold text-[#d9c2ff] transition hover:bg-[#2c1270] hover:text-white"
          >
            {skill}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ActivityPanel({
  data,
  items,
  onViewAll,
}: {
  data: PageData;
  items: PageItem[];
  onViewAll?: () => void;
}) {
  if (!items.length) return null;
  return (
    <section className="aura-panel px-3 pt-[9px] pb-1.5">
      <div className="px-2">
        <PanelHeader
          icon={<Lightning weight="fill" aria-hidden className="text-[22px] text-[#9b55f7]" />}
          title={data.headings.experience || "Experience"}
          onViewAll={onViewAll}
        />
      </div>
      <ul className="mt-2 divide-y divide-[#1e1742]">
        {items.map((item) => (
          <li key={item.id} className="flex min-h-[54px] items-center">
            <span className="flex w-[64px] shrink-0 justify-center self-stretch border-r border-[#1e1742] sm:w-[94px]">
              <span className="self-center">
                <Briefcase aria-hidden className="text-[24px] text-[#a274f7]" />
              </span>
            </span>
            <div className="min-w-0 flex-1 px-4 py-1.5 sm:px-5">
              <p className="text-[14px] leading-[19px] font-medium" dir="auto">
                {item.title}
                {item.subtitle && (
                  <span className="font-normal text-[#aaa3c6]">
                    {" "}
                    · {item.subtitle}
                  </span>
                )}
              </p>
              {item.period && (
                <p className="text-[11.5px] leading-4 text-[#aaa3c6]">
                  {item.period}
                </p>
              )}
            </div>
            {item.tags[0] && (
              <span className="mr-1 flex h-[26px] shrink-0 items-center gap-1.5 rounded-full border border-[#3f2489] bg-[#170c3d] px-2.5 text-[11.5px] font-bold text-[#d9c2ff]">
                {item.tags[0]}
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------------------------------------------------------- tab panels */

export function FullGallery({
  data,
  onOpen,
}: {
  data: PageData;
  onOpen: (index: number) => void;
}) {
  const projects = data.sections.project;
  return (
    <section className="aura-panel p-5">
      <PanelHeader
        icon={<ImageIcon aria-hidden className="text-[23px] text-[#9b55f7]" />}
        title={`My Gallery (${projects.length})`}
      />
      {projects.length ? (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {projects.map((item, i) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onOpen(i)}
              aria-label={`Open ${item.title}`}
              className="group overflow-hidden rounded-xl border border-[#3a2380] text-left transition hover:border-[#9b55f7]"
            >
              <span className="block aspect-[4/3] overflow-hidden">
                <span className="block h-full w-full transition duration-300 group-hover:scale-105">
                  <Cover item={item} index={i} className="h-full" />
                </span>
              </span>
              <span className="flex items-center justify-between gap-2 px-3 py-2 text-[13px]">
                <span className="min-w-0">
                  <span className="block truncate font-medium" dir="auto">
                    {item.title}
                  </span>
                  {(item.subtitle || item.period) && (
                    <span className="block truncate text-[11px] text-[#aaa3c6]">
                      {item.subtitle}
                      {item.subtitle && item.period ? " · " : ""}
                      {item.period}
                    </span>
                  )}
                </span>
                {item.linkUrl && (
                  <ArrowUpRight
                    aria-hidden
                    className="shrink-0 text-[#a274f7]"
                  />
                )}
              </span>
            </button>
          ))}
        </div>
      ) : (
        <p className="mt-3 text-sm text-[#aaa3c6]">
          No projects to show yet — when there are, they will appear here.
        </p>
      )}
    </section>
  );
}

export function AchievementsPanel({ data }: { data: PageData }) {
  const credentials = data.sections.credential;
  return (
    <section className="aura-panel p-5">
      <PanelHeader
        icon={<Trophy weight="fill" aria-hidden className="text-[22px] text-[#f7b52c]" />}
        title={data.headings.credential || "Achievements"}
      />
      {credentials.length ? (
        <>
          <p className="mt-1 text-sm text-[#aaa3c6]">
            {credentials.length}{" "}
            {credentials.length === 1 ? "credential" : "credentials"}
          </p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {credentials.map((item, i) => (
              <li
                key={item.id}
                className="flex items-center gap-4 rounded-xl border border-[#261d4a] bg-[#0a0720]/60 p-3"
              >
                <HexBadge
                  uid={100 + i}
                  palette={HEX_PALETTES[i % HEX_PALETTES.length]}
                >
                  {badgeIcon(item, i)}
                </HexBadge>
                <div className="min-w-0">
                  <p className="font-semibold" dir="auto">
                    {item.title}
                  </p>
                  {(item.subtitle || item.period) && (
                    <p className="text-sm text-[#aaa3c6]" dir="auto">
                      {item.subtitle}
                      {item.subtitle && item.period ? " · " : ""}
                      {item.period}
                    </p>
                  )}
                  {item.summary && (
                    <p className="mt-1 text-sm leading-5 text-[#d8d3ee]" dir="auto">
                      {item.summary}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="mt-3 text-sm text-[#aaa3c6]">
          No credentials listed yet — certificates, awards and milestones
          will appear here.
        </p>
      )}
    </section>
  );
}

export function FaqPanel({ data }: { data: PageData }) {
  const questions = data.sections.faq;
  if (!questions.length) return null;
  return (
    <section className="aura-panel px-5 pt-[14px] pb-[10px]">
      <PanelHeader
        icon={<Question aria-hidden className="text-[22px] text-[#a274f7]" />}
        title={data.headings.faq || "Questions"}
      />
      <ul className="mt-1 divide-y divide-[#1e1742]">
        {questions.map((item) => (
          <li key={item.id} className="py-3.5">
            <p className="text-[15px] font-semibold" dir="auto">
              {item.title}
            </p>
            <div className="mt-1 space-y-2">
              {paragraphs(item.body).map((paragraph, i) => (
                <p
                  key={i}
                  dir="auto"
                  className="text-[14.5px] leading-6 text-[#c9c3e0]"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ContactPanel({
  data,
  send,
}: {
  data: PageData;
  send?: AuraSendAction;
}) {
  if (!canContact(data)) return null;
  return (
    <section className="aura-panel scroll-mt-24 p-5 sm:p-6" id="aura-contact">
      <PanelHeader
        icon={
          <EnvelopeSimple aria-hidden className="text-[22px] text-[#a274f7]" />
        }
        title={data.headings.contact || "Contact"}
      />
      {data.contactEmail && (
        <p className="mt-3 text-lg">
          <a
            href={`mailto:${data.contactEmail}`}
            className="font-semibold text-[#b36cff] hover:underline"
          >
            {data.contactEmail}
          </a>
        </p>
      )}
      {data.contactForm && (
        <div className="mt-5 max-w-xl">
          <ContactForm
            action={send}
            ownerName={firstName(data.name)}
            topics={data.sections.service.map((service) => service.title)}
          />
        </div>
      )}
    </section>
  );
}


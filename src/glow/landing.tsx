/**
 * Landing page for MyProfile: warm, jargon-free explanation with a clear
 * three-step process, a live card preview, an interactive colour switcher,
 * a bento showcase and a visible FAQ.
 *
 * SEO/AEO: one h1, section h2s, a visible FAQ mirrored 1:1 in FAQPage JSON-LD,
 * and no fabricated ratings, user counts or claims. The snippet preview uses
 * the demo profile's real generated title and description.
 */
import { useMemo, useState, type ReactNode } from "react";
import { assetSrc } from "./assets";
import { ACCENTS, accentOf } from "./data";
import { useSeo } from "./seo";
import { demoProfile } from "./store";
import { badgesOf, metaDescription, metaTitle, scoreOf } from "./suggest";
import { Button, CrownMark, Hex, Icon, LogoMark, ScoreRing, Wordmark, accentStyle, cx } from "./ui";
import type { AccentId, IconName } from "./types";

const PAGE_TITLE = "MyProfile — Create a beautiful profile page in minutes";
const PAGE_DESC =
  "Turn a few simple answers into a beautiful MyProfile page — your story, work, links and photos, easy to share and ready for Google to understand.";

const FAQS: { q: string; a: string }[] = [
  {
    q: "Is MyProfile free to use?",
    a: "Yes. Creating, editing, publishing and sharing a page is free in this preview. There is no paid plan holding anything back.",
  },
  {
    q: "Do I need an account to start?",
    a: "No. There is no sign-up wall: type your name and the builder starts shaping your page. Drafts and published pages are saved in this browser only.",
  },
  {
    q: "How does my page get found on Google?",
    a: "Every page is built with one clear title, a short description under 158 characters, an answer-first About section, tidy headings and schema.org ProfilePage and Person details. The builder shows you exactly what search engines will read before you publish. This preview is not a public website — connecting a public domain is what makes those pages crawlable.",
  },
  {
    q: "Where do the suggestions come from?",
    a: "From you. Headlines, bios, skills and address ideas are put together from carefully written templates and the answers you have already typed. No outside AI service is called and nothing is made up about you.",
  },
  {
    q: "Will it look good on my phone?",
    a: "Yes. The builder, your page and the gallery viewer are designed for phones first, with a slide-out menu, large tap targets and motion that can be switched off.",
  },
  {
    q: "Can I change or delete my page later?",
    a: "Any time. Open your page, choose Edit Profile, change what you like and press save. The publish step also lets you delete the page and its locally saved data, or download a JSON copy first.",
  },
];

const STEPS: { n: string; title: string; text: string; time: string; icon: IconName }[] = [
  {
    n: "1",
    title: "Answer a few easy questions",
    text: "Your name, your link and what you do. That is all we need to start — one tap on a suggestion fills the rest.",
    time: "About 30 seconds",
    icon: "wand",
  },
  {
    n: "2",
    title: "Watch your page come alive",
    text: "Every answer appears right away in a real, polished layout with colours, photos and a live preview. No blank page, no design choices.",
    time: "About 2 minutes",
    icon: "sparkles",
  },
  {
    n: "3",
    title: "Publish and share one link",
    text: "Check how Google will read your page, then copy your link and put it in your bio, on WhatsApp or on your CV.",
    time: "About 10 seconds",
    icon: "share",
  },
];

const MARQUEE_ITEMS = [
  "Moonlit covers",
  "Star Score",
  "One-tap suggestions",
  "Google-ready title",
  "Badges that mean something",
  "Gallery with a proper viewer",
  "Beautiful on any phone",
  "No sign-up",
  "Free to use",
];

function scrollToId(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  target.setAttribute("tabindex", "-1");
  target.focus({ preventScroll: true });
}

function ScrollLink({ id, children, className }: { id: string; children: ReactNode; className?: string }) {
  return (
    <button type="button" onClick={() => scrollToId(id)} className={cx("rounded-lg px-3 py-2 text-sm font-medium text-[#d6cfee] transition hover:text-white", className)}>
      {children}
    </button>
  );
}

export function Landing({
  onCreate,
  onOpen,
  ownerHandle,
  demoHandle,
}: {
  onCreate: () => void;
  onOpen: (handle: string) => void;
  ownerHandle: string | null;
  demoHandle: string;
}) {
  const demo = useMemo(() => demoProfile(), []);
  const score = useMemo(() => scoreOf(demo), [demo]);
  const badges = useMemo(() => badgesOf(demo, score.level), [demo, score.level]);
  const [theme, setTheme] = useState<AccentId>("violet");
  const accent = accentOf(theme);
  const title = ownerHandle ? "Edit my page" : "Create my page";

  const jsonLd = useMemo(
    () => ({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebApplication",
          name: "MyProfile",
          applicationCategory: "DesignApplication",
          operatingSystem: "Any (runs in a web browser)",
          description: PAGE_DESC,
          featureList: [
            "A title that introduces you well",
            "Google-friendly ProfilePage and Person details",
            "Answer-first About section",
            "Clean, tidy page structure",
            "Fast on any phone",
            "Made for everyone",
          ],
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        },
        {
          "@type": "FAQPage",
          mainEntity: FAQS.map((faq) => ({
            "@type": "Question",
            name: faq.q,
            acceptedAnswer: { "@type": "Answer", text: faq.a },
          })),
        },
      ],
    }),
    [],
  );
  useSeo({ title: PAGE_TITLE, description: PAGE_DESC, jsonLd });

  return (
    <div style={accentStyle(accent)} className="glow-bg min-h-screen overflow-x-clip">
      <a
        href="#main"
        onClick={(event) => {
          event.preventDefault();
          scrollToId("main");
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[300] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#14082e]"
      >
        Skip to content
      </a>

      <header className="glass sticky top-0 z-40 border-b border-white/5">
        <div className="mx-auto flex h-[70px] max-w-6xl items-center gap-3 px-4 sm:px-6">
          <a href="#/" className="min-w-0 shrink-0" aria-label="MyProfile home">
            <Wordmark sub="Your profile, in its best light." subClass="hidden sm:block" markClass="h-9 w-9 sm:h-10 sm:w-10" textClass="text-[19px] sm:text-[21px]" />
          </a>
          <nav aria-label="Main" className="ml-auto hidden items-center gap-0.5 lg:flex">
            <ScrollLink id="how">How it works</ScrollLink>
            <ScrollLink id="showcase">What you get</ScrollLink>
            <ScrollLink id="found">Google-ready</ScrollLink>
            <ScrollLink id="faq">FAQ</ScrollLink>
            <button type="button" onClick={() => onOpen(demoHandle)} className="rounded-lg px-3 py-2 text-sm font-medium text-[#d6cfee] transition hover:text-white">
              Live example
            </button>
          </nav>
          <div className="ml-auto flex items-center gap-2 lg:ml-3">
            {ownerHandle && (
              <button type="button" onClick={() => onOpen(ownerHandle)} className="btn-quiet hidden px-3.5 py-2 text-[13px] sm:inline-flex">
                My page
              </button>
            )}
            <Button onClick={onCreate} className="px-3.5 text-[13px] whitespace-nowrap sm:px-5 sm:text-sm">
              {title}
              <Icon name="sparkles" className="h-4 w-4 shrink-0" />
            </Button>
          </div>
        </div>
      </header>

      <main id="main" tabIndex={-1} className="outline-none">
        {/* ------------------------------------------------------------- hero */}
        <section className="relative mx-auto grid max-w-6xl items-center gap-14 px-4 pt-12 pb-16 sm:px-6 lg:grid-cols-[1.02fr_0.98fr] lg:gap-8 lg:pt-20 lg:pb-24">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[-9rem] left-[-9rem] h-[30rem] w-[30rem] rounded-full bg-[radial-gradient(circle,rgb(var(--accent-rgb)/.34),transparent_64%)] blur-3xl"
          />
          <div className="animate-rise relative">
            <p className="eyebrow">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--accent-2)] opacity-70" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--accent-2)]" />
              </span>
              Free · No sign-up · Ready in about 2 minutes
            </p>
            <h1 className="mt-6 text-[clamp(2.6rem,6.6vw,4.6rem)] leading-[1.02] font-bold tracking-[-0.04em] text-white">
              Your name deserves
              <span className="text-shine block">a beautiful page.</span>
            </h1>
            <p className="mt-6 max-w-[35rem] text-[17px] leading-relaxed text-[#d3ccec] sm:text-[18.5px]">
              MyProfile turns a few simple answers into one gorgeous page — your story, work, photos and links — and makes it easy for Google and new clients to find you.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button onClick={onCreate} className="min-h-[54px] px-7 text-[15px]">
                {ownerHandle ? "Edit my page" : "Create my page"}
                <Icon name="arrowRight" className="h-4 w-4" />
              </Button>
              <Button variant="ghost" onClick={() => onOpen(demoHandle)} className="min-h-[54px] px-6 text-[15px]">
                See a live example
                <Icon name="eye" className="h-4 w-4" />
              </Button>
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-muted">
              {["No design skills needed", "Works on your phone", "Your data stays in your browser"].map((item) => (
                <li key={item} className="flex items-center gap-1.5">
                  <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-[color:rgb(var(--accent-rgb)/.28)] text-[var(--accent-2)]">
                    <Icon name="check" className="h-2.5 w-2.5" strokeWidth={3} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>

            <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
                <span className="text-[12px] font-semibold tracking-[0.12em] text-muted uppercase">Try a colour</span>
                <div role="group" aria-label="Preview colour theme" className="flex flex-wrap items-center gap-2">
                  {ACCENTS.map((option) => {
                    const active = option.id === theme;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setTheme(option.id)}
                        className={cx(
                          "flex items-center gap-2 rounded-full border py-1.5 pr-3 pl-1.5 text-[12.5px] font-semibold transition",
                          active ? "border-white/70 bg-white/10 text-white" : "border-[#2c2458] text-[#c9c2e6] hover:border-white/35 hover:text-white",
                        )}
                      >
                        <span className="h-4.5 w-4.5 rounded-full ring-1 ring-white/30" style={{ backgroundImage: `linear-gradient(135deg, ${option.hex}, ${option.hex2})` }} aria-hidden="true" />
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <p className="mt-2 text-[12px] text-muted">Tap one — the whole page changes colour so you can picture yours.</p>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[440px] lg:max-w-[430px]">
            <div aria-hidden="true" className="animate-floaty-slow absolute -inset-10 rounded-full bg-[radial-gradient(circle_at_50%_42%,rgb(var(--accent-rgb)/.52),transparent_64%)] blur-3xl" />
            <div aria-hidden="true" className="absolute inset-x-10 -top-6 -bottom-6 rotate-[4deg] rounded-[38px] border border-white/10 bg-[linear-gradient(150deg,rgb(var(--accent-rgb)/.24),rgba(34,211,238,.06))]" />
            <div aria-hidden="true" className="animate-spin-slow absolute -top-10 -right-6 hidden h-28 w-28 rounded-full border border-dashed border-white/15 lg:block" />

            <div className="panel animate-floaty relative mx-auto w-full max-w-[400px] overflow-hidden shadow-[0_50px_120px_-50px_rgb(var(--accent-rgb)/.9)] lg:-rotate-[1.4deg]">
              <div className="relative h-36 overflow-hidden sm:h-40">
                <img src={assetSrc(demo.banner)} alt="" width={1400} height={788} decoding="async" className="h-full w-full scale-105 object-cover object-center" />
                <div className="absolute inset-0 bg-[linear-gradient(115deg,rgb(var(--accent-rgb)/.4),transparent_55%)] mix-blend-color" aria-hidden="true" />
                <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(9,6,24,.97),rgba(9,6,24,.12)_58%,rgba(66,20,150,.18))]" aria-hidden="true" />
                <p className="brush absolute top-4 right-4 w-max -rotate-[9deg] text-right text-[19px] leading-[1.02] sm:text-[23px]" aria-hidden="true">
                  Born to
                  <br />
                  Shine
                </p>
              </div>
              <div className="relative px-4 pb-4">
                <div className="flex items-end gap-3">
                  <span className="relative -mt-10 grid h-[76px] w-[76px] shrink-0 place-items-center rounded-full bg-[conic-gradient(from_140deg,var(--accent-2),var(--accent),#241155,var(--accent-2))] p-[3px] shadow-[0_0_32px_rgb(var(--accent-rgb)/.6)]">
                    <img src={assetSrc(demo.avatar)} alt="" width={600} height={600} decoding="async" className="h-full w-full rounded-full object-cover" />
                    <CrownMark className="absolute -top-[18px] left-1/2 h-6 w-8 -translate-x-1/2 text-[var(--accent-2)] drop-shadow-[0_0_8px_rgb(var(--accent-rgb))]" strokeWidth={5.5} />
                  </span>
                  <div className="min-w-0 pb-1">
                    <p className="truncate text-[19px] leading-tight font-bold">{demo.name}</p>
                    <p className="truncate text-[12.5px] text-muted">@{demo.handle}</p>
                  </div>
                  <span className="ml-auto mb-1 hidden shrink-0 items-center gap-1.5 rounded-lg border border-[color:rgb(var(--accent-rgb)/.65)] bg-[linear-gradient(90deg,rgb(var(--accent-rgb)/.34),rgb(var(--accent-2-rgb)/.2))] px-2 py-1 text-[11px] font-semibold sm:flex">
                    <Icon name="crown" className="h-3.5 w-3.5 text-[var(--accent-2)]" />
                    Lv. {score.level} {score.title}
                  </span>
                </div>
                <p className="mt-3 text-[13px] font-semibold text-[#ece7fb]">
                  {demo.role} · {demo.secondaryRole}
                </p>
                <p className="mt-0.5 text-[12.5px] leading-relaxed text-muted">{demo.headline}</p>

                <ul className="mt-4 grid grid-cols-3 gap-2">
                  {[
                    { label: "Star Score", value: String(score.score), icon: "flame" as IconName },
                    { label: "Skills", value: String(demo.skills.length), icon: "bolt" as IconName },
                    { label: "Projects", value: String(demo.works.length), icon: "rocket" as IconName },
                  ].map((stat) => (
                    <li key={stat.label} className="rounded-xl border border-white/10 bg-[#0c0823]/85 px-2.5 py-2.5">
                      <span className="flex items-center gap-1.5 text-[11px] text-muted">
                        <span className="tile grid h-5.5 w-5.5 place-items-center rounded-md text-white">
                          <Icon name={stat.icon} className="h-3 w-3" />
                        </span>
                        {stat.label}
                      </span>
                      <span className="mt-1 block text-[18px] leading-none font-bold">{stat.value}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 grid grid-cols-4 gap-2">
                  {demo.gallery.map((item) => (
                    <span key={item.id} className="group relative block overflow-hidden rounded-lg border border-white/10">
                      <img src={assetSrc(item.src)} alt="" width={760} height={760} loading="lazy" decoding="async" className="aspect-square w-full object-cover transition duration-500 group-hover:scale-110" />
                      <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(6,3,22,.8),transparent_55%)] opacity-70" aria-hidden="true" />
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="animate-floaty-slow absolute -top-7 -left-7 hidden w-[150px] flex-col items-center rounded-2xl border border-white/10 bg-[#0b0723]/92 p-3 text-center shadow-[0_26px_60px_-24px_#000] backdrop-blur lg:flex">
              <ScoreRing value={score.score} size={74} label="Score" />
              <p className="mt-2 text-[11px] leading-tight text-muted">Star Score out of 100</p>
            </div>

            <div className="animate-floaty-slow absolute -bottom-10 right-2 hidden items-center gap-2.5 rounded-2xl border border-white/10 bg-[#0b0723]/92 px-3.5 py-3 text-[12px] font-semibold shadow-[0_26px_60px_-24px_#000] backdrop-blur sm:flex" style={{ animationDelay: "1.6s" }}>
              <span className="tile grid h-8 w-8 place-items-center rounded-full text-white">
                <Icon name="search" className="h-4 w-4" />
              </span>
              <span>
                Google-ready
                <span className="block text-[10.5px] font-medium text-muted">title, description &amp; details</span>
              </span>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------- marquee band */}
        <div className="relative overflow-hidden border-y border-white/5 bg-[#07041c]/70 py-4" aria-hidden="true">
          <div className="animate-marquee flex w-max items-center gap-8 pr-8">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, index) => (
              <span key={`${item}-${index}`} className="flex items-center gap-8 text-[13.5px] font-medium tracking-wide whitespace-nowrap text-[#cfc8ea]">
                {item}
                <span className="text-[var(--accent-2)]">✦</span>
              </span>
            ))}
          </div>
        </div>

        {/* -------------------------------------------------------- how it works */}
        <section id="how" className="py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-[44rem] text-center">
              <p className="eyebrow">Simple from start to finish</p>
              <h2 className="mt-4 text-[clamp(1.9rem,3.8vw,3rem)] leading-[1.07] font-bold tracking-[-0.03em]">
                Three easy steps. <span className="text-gradient">No design skills needed.</span>
              </h2>
              <p className="mt-4 text-[16.5px] leading-relaxed text-[#cfc8e8]">
                Answer what you feel like answering, tap a suggestion when you want one, and skip anything you would rather add later. Your page is never blank.
              </p>
            </div>
            <ol className="relative mt-12 grid gap-4 md:grid-cols-3">
              {STEPS.map((step, index) => (
                <li key={step.n} className="panel panel-lift animate-rise relative p-6" style={{ animationDelay: `${index * 90}ms` }}>
                  <div className="flex items-start justify-between gap-3">
                    <span className="tile grid h-12 w-12 place-items-center rounded-2xl text-white">
                      <Icon name={step.icon} className="h-[22px] w-[22px]" />
                    </span>
                    <span
                      aria-hidden="true"
                      className="bg-[linear-gradient(160deg,rgb(var(--accent-2-rgb)/.9),rgb(var(--accent-rgb)/.1))] bg-clip-text text-[52px] leading-none font-extrabold text-transparent"
                    >
                      {step.n}
                    </span>
                  </div>
                  <p className="mt-5 text-[11px] font-semibold tracking-[0.14em] text-[var(--accent-2)] uppercase">
                    Step {step.n} · {step.time}
                  </p>
                  <h3 className="mt-1.5 text-[18.5px] leading-snug font-bold tracking-tight">{step.title}</h3>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-[#c4bde0]">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ----------------------------------------------------------- bento showcase */}
        <section id="showcase" className="border-y border-white/5 bg-[#07041c]/50 py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-5">
              <div className="max-w-[40rem]">
                <p className="eyebrow">Made to show you off</p>
                <h2 className="mt-4 text-[clamp(1.9rem,3.6vw,2.8rem)] leading-[1.08] font-bold tracking-[-0.03em]">
                  Not just a list of links. <span className="text-gradient">A page with a pulse.</span>
                </h2>
              </div>
              <p className="max-w-[24rem] text-[14.5px] leading-relaxed text-muted">
                Every part is already designed, already responsive and already filled in from your answers. You just pick the words.
              </p>
            </div>

            <div className="mt-9 grid gap-4 lg:grid-cols-3">
              {/* A: cover + identity */}
              <article className="panel panel-lift animate-rise relative overflow-hidden p-0 lg:col-span-2">
                <div className="relative h-40 overflow-hidden">
                  <img src={assetSrc(demo.banner)} alt="Sample cover art: a cloaked figure facing a huge violet moon" width={1400} height={788} loading="lazy" decoding="async" className="h-full w-full object-cover object-[50%_32%]" />
                  <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(9,6,24,.98),transparent_70%)]" aria-hidden="true" />
                  <p className="brush absolute top-4 right-5 w-max -rotate-[8deg] text-right text-[24px]" aria-hidden="true">
                    Born to
                    <br />
                    Shine
                  </p>
                </div>
                <div className="relative flex items-end gap-3 px-5 pb-5 sm:px-6">
                  <span className="-mt-11 grid h-[76px] w-[76px] shrink-0 place-items-center rounded-full bg-[conic-gradient(from_140deg,var(--accent-2),var(--accent),#241155,var(--accent-2))] p-[3px]">
                    <img src={assetSrc(demo.avatar)} alt="" width={600} height={600} loading="lazy" decoding="async" className="h-full w-full rounded-full object-cover" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-[18px] leading-tight font-bold tracking-tight">A cover that stops the scroll</h3>
                    <p className="mt-1 text-[13.5px] leading-relaxed text-[#c4bde0]">Six art covers or your own photo, a glowing avatar frame and your name in the biggest type on the page.</p>
                  </div>
                </div>
              </article>

              {/* B: badges */}
              <article className="panel panel-lift animate-rise flex flex-col p-5 sm:p-6" style={{ animationDelay: "70ms" }}>
                <h3 className="text-[16.5px] font-bold tracking-tight">Badges that mean something</h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#c4bde0]">Earned by real additions — a full bio, a gallery, more projects. No fake XP.</p>
                <ul className="mt-4 flex flex-1 items-center justify-around gap-1">
                  {badges.slice(0, 3).map((badge) => (
                    <li key={badge.id} className="flex flex-col items-center text-center">
                      <Hex from={badge.from} to={badge.to} edge={badge.edge} className="h-[74px] w-[66px] transition hover:-translate-y-1">
                        <Icon name={badge.icon} className="h-6 w-6 text-white" />
                      </Hex>
                      <span className="mt-1.5 text-[11px] leading-tight font-semibold">{badge.name}</span>
                    </li>
                  ))}
                </ul>
              </article>

              {/* C: gallery */}
              <article className="panel panel-lift animate-rise p-5 sm:p-6">
                <h3 className="text-[16.5px] font-bold tracking-tight">A gallery with a proper viewer</h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#c4bde0]">Tap any picture to open it full screen; arrow keys move between them.</p>
                <div className="mt-4 grid grid-cols-4 gap-2">
                  {demo.gallery.map((item) => (
                    <span key={item.id} className="block overflow-hidden rounded-lg border border-white/10">
                      <img src={assetSrc(item.src)} alt={item.title} width={760} height={760} loading="lazy" decoding="async" className="aspect-square w-full object-cover transition duration-500 hover:scale-110" />
                    </span>
                  ))}
                </div>
              </article>

              {/* D: score */}
              <article className="panel panel-lift animate-rise flex flex-col items-start p-5 sm:p-6">
                <h3 className="text-[16.5px] font-bold tracking-tight">A score you actually earn</h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#c4bde0]">The Star Score only counts what is really on your page, and tells you exactly what to add next.</p>
                <div className="mt-4 flex items-center gap-4">
                  <ScoreRing value={score.score} size={98} label="Score" />
                  <div className="grid gap-1.5 text-[12.5px] text-[#d7d0ef]">
                    {["Full bio", "5+ skills", "3+ projects", "4+ pictures"].map((row) => (
                      <span key={row} className="flex items-center gap-1.5">
                        <span className="grid h-4 w-4 place-items-center rounded-full bg-[color:rgb(var(--accent-rgb)/.3)] text-[var(--accent-2)]">
                          <Icon name="check" className="h-2.5 w-2.5" strokeWidth={3} />
                        </span>
                        {row}
                      </span>
                    ))}
                  </div>
                </div>
              </article>

              {/* E: suggestions */}
              <article className="panel panel-lift animate-rise p-5 sm:p-6" style={{ animationDelay: "70ms" }}>
                <h3 className="text-[16.5px] font-bold tracking-tight">One-tap suggestions, in your words</h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#c4bde0]">Stuck on a headline or a bio? Tap one and it fills in — written from what you already typed.</p>
                <div className="mt-4 rounded-xl border border-white/10 bg-[#0b0820] p-3.5">
                  <p className="pill-muted inline-flex">Tap a headline idea</p>
                  <p className="mt-2 text-[13px] leading-relaxed text-[#e2dcf5]">“Turning ideas into clear, human interfaces with Figma.”</p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {["Figma", "UI Design", "Prototyping"].map((chip) => (
                      <span key={chip} className="rounded-full border border-[color:rgb(var(--accent-rgb)/.5)] bg-[color:rgb(var(--accent-rgb)/.14)] px-2.5 py-1 text-[11px] font-semibold text-[#e6d9ff]">
                        {chip}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------ built to be found */}
        <section id="found" className="py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="panel relative grid gap-9 overflow-hidden p-6 sm:p-9 lg:grid-cols-[1.02fr_0.98fr] lg:items-start lg:p-10">
              <div aria-hidden="true" className="pointer-events-none absolute -top-28 -right-24 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgb(var(--accent-rgb)/.36),transparent_66%)] blur-2xl" />
              <div className="relative">
                <p className="eyebrow">Google-ready from day one</p>
                <h2 className="mt-4 text-[clamp(1.9rem,3.6vw,2.8rem)] leading-[1.08] font-bold tracking-[-0.03em]">
                  Beautiful to look at.
                  <br />
                  <span className="text-gradient">Easy to find on Google.</span>
                </h2>
                <p className="mt-4 max-w-[34rem] text-[16px] leading-relaxed text-[#cfc8e8]">
                  A pretty page nobody can find helps nobody. Every page is built with the quiet, important details that help search engines understand who you are — and you can see each one before you publish.
                </p>
                <ul className="mt-7 grid gap-3 sm:grid-cols-2">
                  {[
                    "A clear title and short description, written from your answers",
                    "ProfilePage + Person details that search engines understand",
                    "An About section that answers “who is this?” in the first line",
                    "Tidy headings and a logical page structure",
                    "Fast loading, with images and fonts built in",
                    "Keyboard-friendly gallery and visible focus rings",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-[14px] leading-snug text-[#e2dcf5]">
                      <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[linear-gradient(140deg,rgb(var(--accent-rgb)/.7),rgb(var(--accent-2-rgb)/.3))] text-white">
                        <Icon name="check" className="h-3 w-3" strokeWidth={3} />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
                <p className="mt-6 max-w-[34rem] rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-[13px] leading-relaxed text-muted">
                  <Icon name="info" className="mr-1.5 inline h-3.5 w-3.5 align-[-2px] text-[var(--accent-2)]" />
                  Being honest: good details help a page be understood, but rankings also depend on your content, your competition and links. MyProfile gives you a clean, truthful start — not a guaranteed position.
                </p>
              </div>

              <div className="relative grid gap-4">
                <div className="rounded-2xl border border-white/10 bg-[#0b0820]/90 p-4 sm:p-5">
                  <p className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-muted uppercase">
                    <Icon name="search" className="h-3.5 w-3.5" />
                    What a search result can look like
                  </p>
                  <div className="mt-4 rounded-xl border border-white/10 bg-[#080619] p-4">
                    <p className="flex items-center gap-2 text-[12px] text-[#a9a2c9]">
                      <LogoMark className="h-6 w-6 rounded-lg" />
                      MyProfile
                      <span aria-hidden="true">›</span> u <span aria-hidden="true">›</span> {demo.handle}
                    </p>
                    <p className="mt-2 text-[17px] leading-snug font-medium text-[#9fb8ff] sm:text-[19px]">{metaTitle(demo)}</p>
                    <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#b9b3d4]">{metaDescription(demo)}</p>
                  </div>
                  <p className="mt-3 text-[12.5px] leading-relaxed text-muted">Generated from the demo profile’s real fields. Your own title and description update as you type.</p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#0b0820]/90 p-4 sm:p-5">
                  <p className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-muted uppercase">
                    <Icon name="code" className="h-3.5 w-3.5" />
                    Details that search engines read
                  </p>
                  <pre className="mt-4 overflow-x-auto rounded-xl border border-white/10 bg-[#080619] p-4 text-[12px] leading-relaxed text-[#c9c2e8]">
{`{
  "@type": "ProfilePage",
  "mainEntity": {
    "@type": "Person",
    "name": "Your name",
    "alternateName": "@your-handle",
    "jobTitle": "What you do",
    "knowsAbout": ["Your", "skills"],
    "sameAs": ["https://your-links"]
  }
}`}
                  </pre>
                  <p className="mt-3 text-[12.5px] leading-relaxed text-muted">Only facts that appear on your page are included — no invented ratings, follower counts or reviews.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------- live demo */}
        <section className="pb-16 sm:pb-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="relative overflow-hidden rounded-[28px] border border-[color:rgb(var(--accent-rgb)/.42)]">
              <img src={assetSrc(demo.banner)} alt="" width={1400} height={788} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover object-[50%_28%]" />
              <div className="absolute inset-0 bg-[linear-gradient(100deg,rgba(6,3,22,.97)_0%,rgba(6,3,22,.88)_42%,rgba(6,3,22,.55)_100%)]" aria-hidden="true" />
              <div className="relative grid gap-7 p-6 sm:p-10 lg:grid-cols-[1.08fr_0.92fr] lg:items-center">
                <div>
                  <p className="eyebrow">Live example</p>
                  <h2 className="mt-4 text-[clamp(1.8rem,3.5vw,2.7rem)] leading-[1.08] font-bold tracking-[-0.03em]">
                    This is a real MyProfile page. <span className="text-shine">Go and poke at it.</span>
                  </h2>
                  <p className="mt-3 max-w-[34rem] text-[15.5px] leading-relaxed text-[#d5cdec]">
                    Shahan Ali’s page is made with the same builder you are about to try: moonlit cover, a Star Score worked out from real content, badges earned for real additions, a gallery with a keyboard-friendly viewer and a dated activity feed.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Button onClick={() => onOpen(demoHandle)} className="min-h-12 px-6">
                      Open @{demoHandle}’s page
                      <Icon name="arrowUpRight" className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" onClick={onCreate} className="min-h-12 px-5">
                      Start mine
                      <Icon name="sparkles" className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-[#0a0620]/80 p-4 backdrop-blur-sm sm:p-5">
                  <div className="flex items-center gap-3">
                    <span className="grid h-[54px] w-[54px] shrink-0 place-items-center rounded-full bg-[conic-gradient(from_140deg,var(--accent-2),var(--accent),#241155,var(--accent-2))] p-[2.5px]">
                      <img src={assetSrc(demo.avatar)} alt="" width={600} height={600} loading="lazy" decoding="async" className="h-full w-full rounded-full object-cover" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[16px] leading-tight font-bold">{demo.name}</p>
                      <p className="truncate text-[12.5px] text-muted">@{demo.handle} · {demo.role}</p>
                    </div>
                  </div>
                  <ul className="mt-4 grid grid-cols-3 gap-2">
                    {[
                      { label: "Star Score", value: `${score.score}/100` },
                      { label: "Level", value: `${score.level}` },
                      { label: "Badges", value: `${badges.filter((b) => b.earned).length}/${badges.length}` },
                    ].map((row) => (
                      <li key={row.label} className="rounded-xl border border-white/10 bg-white/[0.04] px-2 py-2.5 text-center">
                        <span className="block text-[17px] leading-none font-bold text-white">{row.value}</span>
                        <span className="mt-1 block text-[10.5px] tracking-wide text-muted uppercase">{row.label}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-[12px] leading-relaxed text-muted">All worked out from what is on the page — no fake followers, likes or XP.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------------ FAQ */}
        <section id="faq" className="border-t border-white/5 py-16 sm:py-20">
          <div className="mx-auto grid max-w-6xl gap-9 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="eyebrow">Straight answers</p>
              <h2 className="mt-4 text-[clamp(1.9rem,3.5vw,2.7rem)] leading-[1.08] font-bold tracking-[-0.03em]">Questions, answered before you ask.</h2>
              <p className="mt-4 text-[15px] leading-relaxed text-muted">Everything here is also what the page tells search engines in its FAQ details.</p>
              <Button onClick={onCreate} className="mt-6 min-h-12 px-5">
                {title}
                <Icon name="arrowRight" className="h-4 w-4" />
              </Button>
            </div>
            <div className="grid gap-3">
              {FAQS.map((faq) => (
                <details key={faq.q} className="group panel px-5 py-4 open:border-[color:rgb(var(--accent-rgb)/.55)]">
                  <summary className="flex list-none items-center justify-between gap-4 text-left text-[15.5px] font-semibold text-[#f2eefc] marker:hidden">
                    <span>{faq.q}</span>
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-[color:rgb(var(--accent-rgb)/.45)] bg-[color:rgb(var(--accent-rgb)/.14)] text-[var(--accent-2)] transition-transform duration-300 group-open:rotate-45">
                      <Icon name="plus" className="h-3.5 w-3.5" />
                    </span>
                  </summary>
                  <p className="mt-3 text-[14.5px] leading-relaxed text-[#c4bde0]">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------- final CTA */}
        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
          <div className="relative overflow-hidden rounded-[32px] border border-white/10 px-6 py-14 text-center sm:px-10 sm:py-20">
            <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_62%_92%_at_50%_0%,rgb(var(--accent-rgb)/.5),transparent_70%)]" />
            <div aria-hidden="true" className="grid-lines absolute inset-0 opacity-50" />
            <div aria-hidden="true" className="animate-floaty-slow absolute -bottom-24 left-1/2 h-72 w-[36rem] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse,rgb(var(--accent-2-rgb)/.34),transparent_66%)] blur-3xl" />
            <div className="relative">
              <LogoMark className="mx-auto h-14 w-14" />
              <h2 className="mt-6 text-[clamp(2.1rem,5vw,3.7rem)] leading-[1.03] font-bold tracking-[-0.04em]">
                One link. <span className="text-shine">Your whole story.</span>
              </h2>
              <p className="mx-auto mt-5 max-w-[34rem] text-[16px] leading-relaxed text-[#d5cdec]">
                Put it in your bio, send it on WhatsApp, add it to your CV — one link that shows your work, your skills and how to reach you.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Button onClick={onCreate} className="min-h-[54px] px-8 text-[15px]">
                  {ownerHandle ? "Open the builder" : "Create my page"}
                  <Icon name="sparkles" className="h-4 w-4" />
                </Button>
                <Button variant="ghost" onClick={() => onOpen(demoHandle)} className="min-h-[54px] px-6 text-[15px]">
                  See a live example
                </Button>
              </div>
              <p className="mt-5 text-[12.5px] text-muted">Free in this preview · No sign-up · Saved in your browser</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/5 bg-[#050214]/80">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1.3fr_0.7fr_1fr]">
          <div>
            <a href="#/" className="inline-flex" aria-label="MyProfile home">
              <Wordmark markClass="h-9 w-9" />
            </a>
            <p className="mt-3 max-w-[26rem] text-[13.5px] leading-relaxed text-muted">
              A simple, beautiful profile builder for people who would rather show their work than learn a page builder. Titles, descriptions and structured details are written from what you actually type.
            </p>
            <p className="mt-3 text-[12.5px] text-[#8c85ac]">Preview demo — pages live in this browser and are never uploaded.</p>
          </div>
          <nav aria-label="Footer">
            <h2 className="text-[13px] font-semibold tracking-[0.12em] text-white uppercase">Explore</h2>
            <ul className="mt-3 grid gap-2 text-[14px]">
              <li>
                <button type="button" onClick={onCreate} className="text-[#c4bde0] transition hover:text-white">
                  {title}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpen(demoHandle)} className="text-[#c4bde0] transition hover:text-white">
                  Live example page
                </button>
              </li>
              <li>
                <ScrollLink id="how" className="px-0 py-0 text-[#c4bde0]">
                  How it works
                </ScrollLink>
              </li>
              <li>
                <ScrollLink id="faq" className="px-0 py-0 text-[#c4bde0]">
                  FAQ
                </ScrollLink>
              </li>
            </ul>
          </nav>
          <div>
            <h2 className="text-[13px] font-semibold tracking-[0.12em] text-white uppercase">Built by</h2>
            <p className="mt-3 text-[13.5px] leading-relaxed text-muted">
              MyProfile is designed and built by Shahan Ali (PROBOY), a full-stack developer in Burewala, Punjab, Pakistan.
            </p>
            <a href="https://shahan.is-a.dev" target="_blank" rel="author noopener noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[var(--accent-2)] hover:underline">
              shahan.is-a.dev
              <Icon name="arrowUpRight" className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
        <div className="border-t border-white/5 py-5 text-center text-[12px] text-[#8c85ac]">
          © {new Date().getFullYear()} MyProfile · A preview demo. No trackers, no invented numbers, no fake social proof.
        </div>
      </footer>
    </div>
  );
}

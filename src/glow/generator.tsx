/**
 * The MyProfile generator: four short steps (You → Story → Showcase → Publish).
 *
 * Design rules that keep setup easy:
 *  - only name, address and role are required; everything else can be skipped;
 *  - every open field offers one-tap, locally generated suggestions;
 *  - the finished layout is visible the whole time (no blank canvas);
 *  - the Publish step shows the real title, description and JSON-LD.
 * Nothing leaves the browser; drafts autosave locally for new profiles.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { AVATAR_PRESETS, BANNER_PRESETS, GALLERY_PRESETS, assetSrc } from "./assets";
import { ACCENTS, AVAILABILITY, MOTTOS, PLATFORMS, TEMPLATES, accentOf, type Template } from "./data";
import { fileToImageDataUrl } from "./image";
import { useSeo } from "./seo";
import { clearDraft, getOwner, getProfile, newProfile, readDraft, removeProfile, saveProfile, setOwner, takenHandles, uid } from "./store";
import {
  activityFrom,
  badgesOf,
  bioIdeas,
  cleanHandleInput,
  handleIdeas,
  handleProblem,
  headlineIdeas,
  linkProblem,
  metaDescription,
  metaTitle,
  normalizeLink,
  personJsonLd,
  platformHint,
  scoreOf,
  slugify,
  suggestRoles,
  suggestSkills,
  truncate,
} from "./suggest";
import { ScoreRing, Button, CrownMark, Field, Hex, Icon, LogoMark, Modal, Wordmark, accentStyle, cx, useToast } from "./ui";
import type { AccentId, IconName, Profile, SocialLink, SocialPlatform, Work } from "./types";

const MAX_GALLERY = 8;
const MAX_SKILLS = 24;
const MAX_WORKS = 6;

const STEP_LABELS = ["You", "Story", "Showcase", "Publish"] as const;

const FEATURED_PLATFORMS: SocialPlatform[] = ["Website", "GitHub", "LinkedIn", "X", "Instagram", "Email", "YouTube", "Custom"];

type LinkErrors = Record<string, string>;

function cloneProfile(p: Profile): Profile {
  return {
    ...p,
    skills: [...p.skills],
    socials: p.socials.map((s) => ({ ...s })),
    works: p.works.map((w) => ({ ...w })),
    gallery: p.gallery.map((g) => ({ ...g })),
    activity: p.activity.map((a) => ({ ...a })),
  };
}

function validate(step: number, d: Profile, original: string | null, taken: string[]): LinkErrors {
  const e: LinkErrors = {};
  if (step === 0) {
    if (d.name.trim().length < 2) e.name = "Please add your name (at least 2 characters).";
    const hp = handleProblem(d.handle, taken, original ?? "");
    if (hp) e.handle = hp;
    if (d.role.trim().length < 2) e.role = "Tell people what you do — one short role is enough.";
  }
  if (step === 1) {
    if (d.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())) e.email = "That email address doesn't look right.";
    if (d.website.trim() && linkProblem("Website", d.website)) e.website = linkProblem("Website", d.website) ?? "";
    if (d.headline.trim().length > 90) e.headline = "Keep the headline to 90 characters or fewer.";
  }
  if (step === 2) {
    d.socials.forEach((s) => {
      if (!s.url.trim()) return;
      const problem = linkProblem(s.platform, s.url);
      if (problem) e[`social-${s.id}`] = problem;
    });
    d.works.forEach((w) => {
      const problem = w.url.trim() ? linkProblem("Website", w.url) : null;
      if (problem) e[`work-url-${w.id}`] = problem;
      if (w.title.trim().length > 70) e[`work-title-${w.id}`] = "Keep the title under 70 characters.";
      if (w.note.trim().length > 180) e[`work-note-${w.id}`] = "Keep the note under 180 characters.";
    });
  }
  return e;
}

/* --------------------------------------------------------------- sub-pieces */

function Stepper({ step, onGo }: { step: number; onGo: (index: number) => void }) {
  return (
    <ol className="hidden-scrollbar -mx-1 flex items-center gap-2 overflow-x-auto px-1 py-1" aria-label="Generator steps">
      {STEP_LABELS.map((label, index) => (
        <li key={label} className="shrink-0">
          <button type="button" className="step-dot" aria-current={index === step ? "step" : undefined} onClick={() => onGo(index)}>
            <span className={cx("grid h-4.5 w-4.5 place-items-center rounded-full text-[10px] font-bold", index <= step ? "bg-[linear-gradient(135deg,var(--accent),var(--accent-2))] text-white" : "bg-white/10 text-[#a49dc4]")}>
              {index < step ? <Icon name="check" className="h-2.5 w-2.5" strokeWidth={3} /> : index + 1}
            </span>
            {label}
          </button>
        </li>
      ))}
    </ol>
  );
}

function SectionIntro({ title, text, id }: { title: string; text: string; id?: string }) {
  return (
    <div className="mb-5">
      <h2 id={id} className="text-[22px] leading-tight font-bold tracking-[-0.02em] sm:text-[26px]">
        {title}
      </h2>
      <p className="mt-1.5 max-w-[46rem] text-[14px] leading-relaxed text-muted">{text}</p>
    </div>
  );
}

function SubHeading({ icon, title, hint }: { icon: IconName; title: string; hint?: string }) {
  return (
    <div className="mb-3 flex items-start gap-2.5">
      <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-[color:rgb(var(--accent-rgb)/.42)] bg-[color:rgb(var(--accent-rgb)/.12)] text-[var(--accent-2)]">
        <Icon name={icon} className="h-4 w-4" />
      </span>
      <div>
        <h3 className="text-[16px] font-bold tracking-tight">{title}</h3>
        {hint && <p className="mt-0.5 text-[13px] leading-relaxed text-muted">{hint}</p>}
      </div>
    </div>
  );
}

function IdeaList({ ideas, onPick, label }: { ideas: { label: string; text: string }[]; onPick: (text: string) => void; label: string }) {
  return (
    <div>
      <p className="text-[12px] font-semibold tracking-[0.08em] text-muted uppercase">{label}</p>
      <ul className="mt-2 grid gap-2">
        {ideas.map((idea) => (
          <li key={idea.label + idea.text}>
            <button
              type="button"
              onClick={() => onPick(idea.text)}
              className="group flex w-full items-start gap-2.5 rounded-xl border border-[#2c2458] bg-white/[0.025] px-3 py-2.5 text-left text-[13px] leading-relaxed transition hover:border-[color:rgb(var(--accent-rgb)/.65)] hover:bg-[color:rgb(var(--accent-rgb)/.1)]"
            >
              <span className="pill-muted mt-0.5 shrink-0">{idea.label}</span>
              <span className="min-w-0 flex-1 text-[#d7d0ef] group-hover:text-white">{idea.text}</span>
              <span className="mt-0.5 shrink-0 text-[11px] font-semibold text-[var(--accent-2)] opacity-0 transition group-hover:opacity-100">Use</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function MiniStat({ icon, value, label }: { icon: IconName; value: string; label: string }) {
  return (
    <div className="rounded-xl border border-[color:rgb(var(--accent-rgb)/.22)] bg-[#0c0823]/80 px-2.5 py-2">
      <span className="flex items-center gap-1.5 text-[10.5px] text-muted">
        <Icon name={icon} className="h-3.5 w-3.5 shrink-0 text-[var(--accent-2)]" />
        {label}
      </span>
      <span className="mt-0.5 block truncate text-[15px] leading-none font-bold">{value}</span>
    </div>
  );
}

function PreviewPanel({ draft }: { draft: Profile }) {
  const accent = accentOf(draft.accent);
  const { score, level, title } = scoreOf(draft);
  const badges = badgesOf(draft, level).slice(0, 4);
  const name = draft.name.trim() || "Your Name";
  const role = draft.role.trim() || "What you do";
  const secondary = draft.secondaryRole.trim();
  return (
    <div className="grid gap-2.5">
      <p className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-muted uppercase">
        <Icon name="eye" className="h-3.5 w-3.5" />
        Live preview
      </p>
      <div style={accentStyle(accent)} className="overflow-hidden rounded-2xl border border-[color:rgb(var(--accent-rgb)/.36)] bg-[#0a0620] shadow-[0_30px_80px_-44px_rgb(var(--accent-rgb)/.95)]">
        <div aria-hidden="true" className="flex items-center gap-1.5 border-b border-white/5 bg-[#0d0827]/90 px-3 py-2">
          <span className="h-2 w-2 rounded-full bg-[#ff5f57]" />
          <span className="h-2 w-2 rounded-full bg-[#febc2e]" />
          <span className="h-2 w-2 rounded-full bg-[#28c840]" />
          <span className="ml-2 flex min-w-0 flex-1 items-center gap-1.5 truncate rounded-md border border-white/10 bg-black/30 px-2 py-0.5 text-[10px] text-[#a9a2c9]">
            <LogoMark className="h-3.5 w-3.5 rounded-[4px]" />
            <span className="truncate">myprofile.app/u/{draft.handle || "your-handle"}</span>
          </span>
        </div>
        <div className="relative h-24 overflow-hidden sm:h-28">
          {draft.banner ? (
            <img src={assetSrc(draft.banner)} alt="" width={1400} height={788} decoding="async" loading="lazy" className="h-full w-full object-cover" />
          ) : (
            <div className="h-full w-full bg-[linear-gradient(120deg,#1b0b46,#3b1290_45%,#0c0722)]" />
          )}
          <div className="absolute inset-0 bg-[linear-gradient(to_top,rgb(9 6 24/.98),rgb(9 6 24/.2)_58%,rgb(70 22 160/.25))]" aria-hidden="true" />
          <p className="brush absolute top-2.5 right-3 w-max -rotate-[11deg] text-[19px]" aria-hidden="true">
            Born to<br />Shine
          </p>
        </div>
        <div className="relative px-4 pb-4">
          <div className="flex items-end gap-3">
            <span className="glow-accent relative -mt-9 grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full border-[3px] border-[color:rgb(var(--accent-2-rgb)/.7)] bg-[#0d0a22]">
              {draft.avatar ? (
                <img src={assetSrc(draft.avatar)} alt="" width={600} height={600} decoding="async" loading="lazy" className="h-full w-full object-cover" />
              ) : (
                <span className="grid h-full w-full place-items-center bg-[radial-gradient(circle_at_28%_20%,rgb(var(--accent-2-rgb)/.9),rgb(var(--accent-rgb)/.6)_46%,#160a35_100%)] text-[19px] font-bold">
                  {name.split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("") || "A"}
                </span>
              )}
              <CrownMark className="absolute -top-[15px] left-1/2 h-[22px] w-[30px] -translate-x-1/2 text-[var(--accent-2)] drop-shadow-[0_0_8px_rgb(var(--accent-rgb))]" strokeWidth={5.5} />
            </span>
            <div className="min-w-0 pb-0.5">
              <p className="truncate text-[18px] leading-tight font-bold">{name}</p>
              <p className="truncate text-[12px] text-muted">@{draft.handle || "your-handle"}</p>
            </div>
            <span className="ml-auto mb-0.5 hidden shrink-0 items-center gap-1.5 rounded-lg border border-[color:rgb(var(--accent-rgb)/.6)] bg-[linear-gradient(90deg,rgb(var(--accent-rgb)/.3),rgb(var(--accent-2-rgb)/.18))] px-2 py-1 text-[10.5px] font-semibold sm:flex">
              <Icon name="crown" className="h-3 w-3 text-[var(--accent-2)]" />
              Lv. {level} {title}
            </span>
          </div>
          <p className="mt-2.5 truncate text-[13px] font-semibold text-[#ece7fb]">
            {role}
            {secondary ? <span className="text-muted"> · {secondary}</span> : null}
          </p>
          <p className="mt-0.5 line-clamp-2 text-[12.5px] leading-relaxed text-muted">
            {draft.headline.trim() || draft.motto.trim() || draft.bio.trim() || "Your headline and bio will appear here."}
          </p>
          <div className="mt-3 flex items-center gap-3">
            <ScoreRing value={score} size={70} label="Score" />
            <div className="grid min-w-0 flex-1 grid-cols-2 gap-2">
              <MiniStat icon="bolt" value={String(draft.skills.length)} label="Skills" />
              <MiniStat icon="rocket" value={String(draft.works.length)} label="Featured" />
            </div>
          </div>
          {draft.skills.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {draft.skills.slice(0, 7).map((skill) => (
                <li key={skill} className="rounded-full border border-[color:rgb(var(--accent-rgb)/.45)] bg-[color:rgb(var(--accent-rgb)/.12)] px-2.5 py-1 text-[11px] font-semibold text-[#e6d9ff]">
                  {skill}
                </li>
              ))}
              {draft.skills.length > 7 && <li className="px-1 py-1 text-[11px] text-muted">+{draft.skills.length - 7} more</li>}
            </ul>
          )}
          <ul className="mt-3 hidden grid-cols-4 gap-1.5 sm:grid">
            {badges.map((badge) => (
              <li key={badge.id} className={cx("flex flex-col items-center text-center", !badge.earned && "opacity-55 grayscale")} title={badge.how}>
                <Hex from={badge.from} to={badge.to} edge={badge.edge} className="h-[52px] w-[46px]">
                  <Icon name={badge.icon} className="h-4 w-4 text-white" />
                </Hex>
                <span className="mt-1 max-w-full truncate text-[10px] font-semibold">{badge.name}</span>
              </li>
            ))}
          </ul>
          {draft.gallery.length > 0 && (
            <div className="mt-3 hidden grid-cols-4 gap-1.5 md:grid">
              {draft.gallery.slice(0, 4).map((item) => (
                <img key={item.id} src={assetSrc(item.src)} alt="" width={760} height={760} loading="lazy" decoding="async" className="aspect-square w-full rounded-lg border border-white/10 object-cover" />
              ))}
            </div>
          )}
        </div>
      </div>
      <p className="text-[11.5px] leading-relaxed text-muted">
        This card updates as you type, and uses the same colours, badges and type as your finished profile.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ main view */

export function Generator({
  editing,
  demoHandle,
  onDone,
  onOpen,
}: {
  editing: string | null;
  demoHandle: string;
  onDone: (handle: string) => void;
  onOpen: (handle: string) => void;
}) {
  const toast = useToast();
  const [initial] = useState(() => {
    const owner = getOwner();
    if (editing) {
      const existing = getProfile(editing);
      if (existing && owner === editing) return { draft: cloneProfile(existing), original: editing as string | null, restored: false };
    }
    const stored = readDraft();
    if (stored && (stored.name.trim() || stored.handle.trim())) {
      return { draft: cloneProfile(stored), original: null as string | null, restored: true };
    }
    return { draft: newProfile(), original: null as string | null, restored: false };
  });

  const [draft, setDraft] = useState<Profile>(initial.draft);
  const [original] = useState<string | null>(initial.original);
  const [restored, setRestored] = useState(initial.restored);
  // The address follows the name for new profiles until the person edits it by hand.
  const [handleTouched, setHandleTouched] = useState(initial.restored || initial.original !== null);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<LinkErrors>({});
  const [skillInput, setSkillInput] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [saving, setSaving] = useState(false);

  const errorRef = useRef<HTMLDivElement>(null);
  const formTopRef = useRef<HTMLDivElement>(null);
  const avatarInput = useRef<HTMLInputElement>(null);
  const bannerInput = useRef<HTMLInputElement>(null);
  const galleryInput = useRef<HTMLInputElement>(null);

  const isEdit = original !== null;
  useSeo({
    title: isEdit ? `Edit your MyProfile page — MyProfile` : "Create your MyProfile page — MyProfile",
    description: "Name, address and role — that is all you need to start. Smart suggestions fill the rest and you can publish in about two minutes.",
  });

  /* Drafts autosave for new profiles only; edits stay unsaved until you press Save. */
  useEffect(() => {
    if (original !== null) return;
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem("starlight.draft.v1", JSON.stringify(draft));
      } catch {
        /* storage full or blocked: autosave is best-effort */
      }
    }, 500);
    return () => window.clearTimeout(timer);
  }, [draft, original]);

  useEffect(() => {
    if (Object.keys(errors).length) errorRef.current?.focus();
  }, [errors]);

  const set = <K extends keyof Profile>(key: K, value: Profile[K]) => {
    setDraft((d) => ({ ...d, [key]: value }) as Profile);
  };

  const taken = useMemo(() => takenHandles(original ?? ""), [original]);
  const handleIdeasList = useMemo(() => handleIdeas(draft.name, draft.role, taken, original ?? ""), [draft.name, draft.role, taken, original]);
  const roleIdeas = useMemo(() => suggestRoles(draft.role, 8), [draft.role]);
  const skillIdeas = useMemo(() => suggestSkills(draft.role, draft.skills, 12), [draft.role, draft.skills]);
  const headlineList = useMemo(() => headlineIdeas(draft), [draft]);
  const bioList = useMemo(() => bioIdeas(draft), [draft]);
  const scoreInfo = useMemo(() => scoreOf(draft), [draft]);
  const liveHandleProblem = draft.handle ? handleProblem(draft.handle, taken, original ?? "") : null;
  const handlePreview = `${typeof window !== "undefined" ? window.location.host + window.location.pathname : ""}#/u/${draft.handle || "your-handle"}`;

  /* ------------------------------------------------------------ nav actions */

  const goTo = (index: number) => {
    if (index === step) return;
    if (index > step) {
      const found: LinkErrors = {};
      for (let s = step; s < index; s++) Object.assign(found, validate(s, draft, original, taken));
      if (Object.keys(found).length) {
        setErrors(found);
        return;
      }
    }
    setErrors({});
    setStep(index);
    window.requestAnimationFrame(() => formTopRef.current?.scrollIntoView({ block: "start", behavior: "auto" }));
  };

  const finish = () => {
    const found: LinkErrors = {};
    for (let s = 0; s < 3; s++) Object.assign(found, validate(s, draft, original, taken));
    if (Object.keys(found).length) {
      setErrors(found);
      const firstStep = found.name || found.handle || found.role ? 0 : found.email || found.website || found.headline ? 1 : 2;
      setStep(firstStep);
      toast("Almost there — a few fields need a quick fix.");
      return;
    }
    setErrors({});
    setSaving(true);
    const now = new Date();
    const handle = draft.handle.trim().toLowerCase();
    const prev = original ? getProfile(original) ?? null : null;
    const socials = draft.socials.filter((s) => s.url.trim()).map((s) => ({ ...s, platform: s.platform, url: normalizeLink(s.platform, s.url) }));
    const works = draft.works
      .filter((w) => w.title.trim())
      .map((w) => ({ ...w, title: w.title.trim(), note: w.note.trim(), url: w.url.trim() ? normalizeLink("Website", w.url) : "" }));
    const skills = Array.from(new Map(draft.skills.map((s) => [s.trim().toLowerCase(), s.trim()])).values()).filter(Boolean);
    const clean: Profile = {
      ...draft,
      handle,
      name: draft.name.trim(),
      role: draft.role.trim(),
      secondaryRole: draft.secondaryRole.trim(),
      headline: draft.headline.trim(),
      motto: draft.motto.trim(),
      bio: draft.bio.trim(),
      location: draft.location.trim(),
      email: draft.email.trim(),
      website: draft.website.trim() ? normalizeLink("Website", draft.website) : "",
      skills,
      socials,
      works,
      gallery: draft.gallery.slice(0, MAX_GALLERY).map((g) => ({ ...g, title: g.title.trim() || "Gallery image" })),
      createdAt: prev?.createdAt ?? draft.createdAt,
      updatedAt: now.toISOString(),
      activity: prev?.activity ?? [],
    };
    const profile: Profile = { ...clean, activity: activityFrom(prev, clean, now) };

    if (prev && original && original !== handle) removeProfile(original);
    const ok = saveProfile(profile);
    setOwner(handle);
    if (!isEdit) clearDraft();
    setSaving(false);
    toast(ok ? (prev ? "Changes saved — your profile is up to date." : "Your profile is live. Go and share it.") : "Saved for this session only — browser storage is full. Export the JSON to keep it.");
    onDone(handle);
  };

  const onNext = () => {
    if (step === 3) {
      finish();
      return;
    }
    const found = validate(step, draft, original, taken);
    if (Object.keys(found).length) {
      setErrors(found);
      return;
    }
    setErrors({});
    setStep((s) => Math.min(3, s + 1));
    window.requestAnimationFrame(() => formTopRef.current?.scrollIntoView({ block: "start", behavior: "auto" }));
  };

  const onBack = () => {
    setErrors({});
    setStep((s) => Math.max(0, s - 1));
  };

  /* --------------------------------------------------------------- mutations */

  const applyTemplate = (template: Template) => {
    setDraft((d) => {
      const typedName = d.name.trim();
      const role = template.roles[0];
      const skills = d.skills.length ? d.skills : template.skills.slice(0, 6);
      const vars = { name: typedName || "your name", role, location: d.location, skills };
      const raw = template.bio(vars);
      const bio = d.bio.trim() ? d.bio : typedName ? raw : raw.replace("I'm your name, ", "I'm ");
      return {
        ...d,
        role,
        skills,
        accent: template.accent,
        banner: template.banner,
        motto: d.motto.trim() || template.motto,
        headline: d.headline.trim() || template.headline({ ...vars, role }),
        bio,
        availability: d.availability || "Open to work",
      };
    });
    toast(`Filled with the ${template.label} template — everything stays editable.`);
  };

  const applyRole = (role: string) => {
    setDraft((d) => {
      const vars = { name: d.name.trim() || "your name", role, location: d.location, skills: d.skills };
      const template = TEMPLATES.find((t) => t.roles.includes(role));
      return {
        ...d,
        role,
        headline: d.headline.trim() ? d.headline : template ? template.headline(vars) : d.headline,
      };
    });
    setErrors((e) => {
      if (!e.role) return e;
      const next = { ...e };
      delete next.role;
      return next;
    });
  };

  const addSkill = (raw: string) => {
    const value = raw.replace(/\s+/g, " ").trim();
    if (!value) return;
    setDraft((d) => {
      if (d.skills.length >= MAX_SKILLS) return d;
      if (d.skills.some((s) => s.toLowerCase() === value.toLowerCase())) return d;
      return { ...d, skills: [...d.skills, value.slice(0, 32)] };
    });
  };

  const removeSkill = (skill: string) => setDraft((d) => ({ ...d, skills: d.skills.filter((s) => s !== skill) }));

  const addSocial = () => {
    if (draft.socials.length >= 8) {
      toast("Eight links is the limit for now. Remove one to add another.");
      return;
    }
    const used = new Set(draft.socials.map((s) => s.platform));
    const platform = FEATURED_PLATFORMS.find((p) => !used.has(p)) ?? "Custom";
    setDraft((d) => ({ ...d, socials: [...d.socials, { id: uid("s"), platform, url: "" }] }));
  };

  const updateSocial = (id: string, patch: Partial<SocialLink>) => {
    setDraft((d) => ({ ...d, socials: d.socials.map((s) => (s.id === id ? { ...s, ...patch } : s)) }));
    setErrors((e) => {
      const key = `social-${id}`;
      if (!e[key]) return e;
      const next = { ...e };
      delete next[key];
      return next;
    });
  };

  const removeSocial = (id: string) => setDraft((d) => ({ ...d, socials: d.socials.filter((s) => s.id !== id) }));

  const addWork = () => {
    if (draft.works.length >= MAX_WORKS) {
      toast(`Six featured projects is the limit for now. Remove one to add another.`);
      return;
    }
    setDraft((d) => ({ ...d, works: [...d.works, { id: uid("w"), title: "", note: "", url: "" }] }));
  };

  const updateWork = (id: string, patch: Partial<Work>) => {
    setDraft((d) => ({ ...d, works: d.works.map((w) => (w.id === id ? { ...w, ...patch } : w)) }));
    setErrors((e) => {
      const next = { ...e };
      delete next[`work-url-${id}`];
      delete next[`work-title-${id}`];
      delete next[`work-note-${id}`];
      return next;
    });
  };

  const removeWork = (id: string) => setDraft((d) => ({ ...d, works: d.works.filter((w) => w.id !== id) }));

  const addGalleryPreset = (key: string, label: string) => {
    if (draft.gallery.length >= MAX_GALLERY) {
      toast(`The gallery holds ${MAX_GALLERY} pieces for now. Remove one to add another.`);
      return;
    }
    setDraft((d) => ({ ...d, gallery: [...d.gallery, { id: uid("g"), src: key, title: label }] }));
  };

  const addGalleryUpload = async (file: File | undefined) => {
    if (!file) return;
    if (draft.gallery.length >= MAX_GALLERY) {
      toast(`The gallery holds ${MAX_GALLERY} pieces for now. Remove one to add another.`);
      return;
    }
    const result = await fileToImageDataUrl(file, { max: 900, aspect: 1, quality: 0.78 });
    if (!result.ok) {
      toast(result.error);
      return;
    }
    const title = file.name.replace(/\.[a-z0-9]+$/i, "").replace(/[_-]+/g, " ").trim().slice(0, 60) || "Gallery image";
    setDraft((d) => (d.gallery.length >= MAX_GALLERY ? d : { ...d, gallery: [...d.gallery, { id: uid("g"), src: result.dataUrl, title }] }));
  };

  const uploadSingle = async (kind: "avatar" | "banner", file: File | undefined) => {
    if (!file) return;
    const result = await fileToImageDataUrl(
      file,
      kind === "avatar" ? { max: 512, aspect: 1, quality: 0.82 } : { max: 1200, aspect: 16 / 9, quality: 0.78 },
    );
    if (!result.ok) {
      toast(result.error);
      return;
    }
    set(kind, result.dataUrl);
    toast(kind === "avatar" ? "Avatar updated." : "Cover updated.");
  };

  const resetDraft = () => {
    clearDraft();
    setDraft(newProfile());
    setHandleTouched(false);
    setRestored(false);
    setConfirmReset(false);
    setStep(0);
    setErrors({});
    toast("Fresh start — your old draft was discarded.");
  };

  const deleteProfile = () => {
    if (!original) return;
    removeProfile(original);
    setOwner(null);
    clearDraft();
    setConfirmDelete(false);
    toast("Profile deleted from this browser.");
    onDone("");
  };

  const errorList = Object.values(errors);
  const missing = scoreInfo.items.filter((item) => item.earned < item.weight);
  const doneCount = scoreInfo.items.length - missing.length;

  /* -------------------------------------------------------------- rendering */

  return (
    <div className="glow-bg min-h-screen">
      <a
        href="#main"
        onClick={(event) => {
          event.preventDefault();
          formTopRef.current?.scrollIntoView({ block: "start" });
          formTopRef.current?.focus();
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[300] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#14082e]"
      >
        Skip to the generator
      </a>

      <header className="glass sticky top-0 z-40 border-b border-white/5">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 sm:px-6">
          <a href="#/" className="shrink-0" aria-label="MyProfile home">
            <Wordmark sub="Profile builder" subClass="hidden sm:block" markClass="h-9 w-9" textClass="text-[19px] sm:text-[21px]" />
          </a>
          <div className="ml-auto flex items-center gap-2">
            <button type="button" onClick={() => onOpen(demoHandle)} className="btn-quiet hidden px-3.5 py-2 text-[12.5px] sm:inline-flex">
              See a finished example
              <Icon name="arrowUpRight" className="h-3.5 w-3.5" />
            </button>
            {!isEdit && (
              <button type="button" onClick={() => setConfirmReset(true)} className="btn-quiet px-3.5 py-2 text-[12.5px]">
                <Icon name="refresh" className="h-3.5 w-3.5" />
                Start over
              </button>
            )}
          </div>
          <div className="order-last w-full lg:order-none lg:ml-auto lg:w-auto">
            <Stepper step={step} onGo={goTo} />
            <div className="mt-2 hidden items-center gap-2.5 sm:flex">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10" role="presentation">
                <div
                  className="h-full rounded-full bg-[linear-gradient(90deg,var(--accent),var(--accent-2))] transition-[width] duration-500"
                  style={{ width: `${((step + 1) / STEP_LABELS.length) * 100}%` }}
                />
              </div>
              <span className="text-[11px] font-semibold tracking-wide text-muted">
                Step {step + 1} of {STEP_LABELS.length}
              </span>
            </div>
          </div>
        </div>
      </header>

      <main id="main" className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <div ref={formTopRef} tabIndex={-1} className="outline-none">
          <div className="mb-7 max-w-[48rem]">
            <p className="eyebrow">
              <Icon name="sparkles" className="h-3.5 w-3.5" />
              {isEdit ? "Editing your profile" : "Your new MyProfile page"}
            </p>
            <h1 className="mt-4 text-[clamp(1.9rem,4.4vw,2.9rem)] leading-[1.06] font-bold tracking-[-0.03em]">
              {isEdit ? "Make it even more you." : "Less typing. More shine."}
            </h1>
            <p className="mt-3 text-[15.5px] leading-relaxed text-[#cfc8e8]">
              Only your name, address and role are required. Everything else can be skipped, guessed with one tap or added later — your progress appears live on the right.
            </p>
          </div>

          {step === 0 && (
            <ol className="panel mb-6 grid gap-2.5 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-4" aria-label="What happens in the builder">
              {[
                { n: "1", title: "You", text: "Name, link and role", time: "30 sec" },
                { n: "2", title: "Story", text: "A few lines about you", time: "1 min" },
                { n: "3", title: "Showcase", text: "Colours, photos and links", time: "1 min" },
                { n: "4", title: "Publish", text: "Check it and share your link", time: "10 sec" },
              ].map((item, index) => (
                <li
                  key={item.title}
                  className={cx(
                    "flex items-start gap-3 rounded-xl border px-3.5 py-3 transition",
                    index === 0
                      ? "border-[color:rgb(var(--accent-2-rgb)/.6)] bg-[linear-gradient(120deg,rgb(var(--accent-rgb)/.3),rgb(var(--accent-2-rgb)/.08))] shadow-[0_0_28px_-12px_rgb(var(--accent-rgb)/.95)]"
                      : index < step
                        ? "border-[color:rgb(var(--accent-rgb)/.35)] bg-[color:rgb(var(--accent-rgb)/.08)]"
                        : "border-white/10 bg-white/[0.03]",
                  )}
                >
                  <span className="tile grid h-7 w-7 shrink-0 place-items-center rounded-lg text-[12px] font-bold text-white">
                    {item.n}
                  </span>
                  <span className="min-w-0">
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] font-bold text-white">
                      {item.title}
                      <span className="pill-muted">{item.time}</span>
                    </span>
                    <span className="mt-0.5 block text-[12px] leading-snug text-muted">{item.text}</span>
                  </span>
                </li>
              ))}
            </ol>
          )}

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] xl:grid-cols-[minmax(0,1fr)_420px] xl:gap-8">
            <div className="min-w-0">
              <form
                noValidate
                onSubmit={(event) => {
                  event.preventDefault();
                  onNext();
                }}
                className="panel relative p-5 sm:p-7"
                aria-describedby={errorList.length ? "form-errors" : undefined}
              >
                {restored && step === 0 && (
                  <div className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-[color:rgb(var(--accent-rgb)/.4)] bg-[color:rgb(var(--accent-rgb)/.1)] px-4 py-3 text-[13px] text-[#e3d9ff]">
                    <Icon name="info" className="h-4 w-4 shrink-0 text-[var(--accent-2)]" />
                    <span className="min-w-0 flex-1">We restored the draft you were working on. Starting fresh discards it.</span>
                    <button type="button" onClick={() => setConfirmReset(true)} className="text-[12.5px] font-semibold text-[var(--accent-2)] underline underline-offset-2">
                      Start fresh
                    </button>
                  </div>
                )}

                {errorList.length > 0 && (
                  <div
                    id="form-errors"
                    ref={errorRef}
                    tabIndex={-1}
                    role="alert"
                    className="mb-5 rounded-xl border border-[#c2445e]/55 bg-[#c2445e]/10 px-4 py-3 text-[13.5px] text-[#ffc2ce] outline-none"
                  >
                    <p className="font-semibold">Just a couple of things before we continue:</p>
                    <ul className="mt-1.5 list-disc space-y-0.5 pl-5">
                      {errorList.map((message) => (
                        <li key={message}>{message}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {step === 0 && (
                  <section aria-labelledby="step-you">
                    <SectionIntro id="step-you" title="First, the basics" text="Three lines and you are through step one. Not sure what to write? Start with a template — it fills role, skills and a bio you can edit." />

                    <div className="mb-6">
                      <p className="text-[12px] font-semibold tracking-[0.08em] text-muted uppercase">Start from a template</p>
                      <ul className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                        {TEMPLATES.map((template) => {
                          const active = draft.role === template.roles[0];
                          return (
                            <li key={template.id}>
                              <button
                                type="button"
                                aria-pressed={active}
                                onClick={() => applyTemplate(template)}
                                className={cx(
                                  "group flex h-full w-full flex-col items-start gap-1 rounded-xl border px-3 py-3 text-left transition",
                                  active
                                    ? "border-[color:rgb(var(--accent-rgb)/.85)] bg-[color:rgb(var(--accent-rgb)/.16)] shadow-[0_0_22px_-6px_rgb(var(--accent-rgb)/.7)]"
                                    : "border-[#2c2458] bg-white/[0.025] hover:border-[color:rgb(var(--accent-rgb)/.6)] hover:bg-[color:rgb(var(--accent-rgb)/.1)]",
                                )}
                              >
                                <span className="grid h-8 w-8 place-items-center rounded-lg border border-[color:rgb(var(--accent-rgb)/.4)] bg-[color:rgb(var(--accent-rgb)/.12)] text-[var(--accent-2)]">
                                  <Icon name={template.icon} className="h-4 w-4" />
                                </span>
                                <span className="text-[13.5px] leading-tight font-bold">{template.label}</span>
                                <span className="text-[11.5px] leading-snug text-muted">{template.blurb}</span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                      <p className="mt-2 text-[12px] leading-relaxed text-muted">A template only fills empty fields and sets the look — nothing is locked.</p>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <Field
                        id="name"
                        label="Your name"
                        error={errors.name}
                        hint="The name that leads your title on Google and sits on your cover."
                        className="sm:col-span-2"
                      >
                        <input
                          id="name"
                          name="name"
                          value={draft.name}
                          onChange={(event) => {
                            const value = event.target.value;
                            setDraft((d) => ({ ...d, name: value, handle: !isEdit && !handleTouched ? slugify(value) : d.handle }));
                          }}
                          className="field"
                          placeholder="e.g. Ayesha Khan"
                          maxLength={60}
                          autoComplete="name"
                          autoCapitalize="words"
                          aria-invalid={errors.name ? "true" : undefined}
                          aria-describedby={errors.name ? "name-error" : "name-hint"}
                        />
                      </Field>

                      <Field
                        id="handle"
                        label="Your profile address"
                        error={errors.handle}
                        hint={
                          liveHandleProblem ? (
                            "Lowercase letters, numbers and hyphens — 3 to 24 characters."
                          ) : (
                            <span className="text-[#7fe3b0]">That address is free. Your link is ready below.</span>
                          )
                        }
                        className="sm:col-span-2"
                      >
                        <div className="relative">
                          <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[14.5px] text-muted">@</span>
                          <input
                            id="handle"
                            name="handle"
                            value={draft.handle}
                            onChange={(event) => {
                              setHandleTouched(true);
                              set("handle", cleanHandleInput(event.target.value));
                            }}
                            className="field pl-8"
                            placeholder="yourname"
                            maxLength={24}
                            autoComplete="username"
                            autoCapitalize="none"
                            spellCheck={false}
                            inputMode="url"
                            aria-invalid={errors.handle ? "true" : undefined}
                            aria-describedby={errors.handle ? "handle-error" : "handle-hint"}
                          />
                        </div>
                        <p className="text-[12px] leading-relaxed break-all text-muted">
                          Your link: <span className="font-medium text-[#e3d9ff]">{handlePreview}</span>
                        </p>
                        {handleIdeasList.length > 0 && (
                          <>
                            <p className="text-[12px] font-semibold text-[#cfc8e8]">Free ideas — tap one to use it:</p>
                            <ul className="flex flex-wrap gap-2">
                              {handleIdeasList.map((idea) => (
                                <li key={idea}>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setHandleTouched(true);
                                      set("handle", idea);
                                    }}
                                    className={cx("chip-select", draft.handle === idea && "border-[color:rgb(var(--accent-rgb)/.8)] bg-[color:rgb(var(--accent-rgb)/.2)] text-white")}
                                  >
                                    <Icon name="plus" className="h-3 w-3" />
                                    {idea}
                                  </button>
                                </li>
                              ))}
                            </ul>
                          </>
                        )}
                      </Field>

                      <Field id="role" label="What you do" error={errors.role} hint="One line under your name. Tap a suggestion or write your own." className="sm:col-span-2">
                        <input
                          id="role"
                          name="role"
                          value={draft.role}
                          onChange={(event) => set("role", event.target.value)}
                          className="field"
                          placeholder="e.g. Full-Stack Developer"
                          maxLength={60}
                          autoComplete="organization-title"
                          aria-invalid={errors.role ? "true" : undefined}
                          aria-describedby={errors.role ? "role-error" : "role-hint"}
                        />
                        {roleIdeas.length > 0 && (
                          <ul className="mt-1 flex flex-wrap gap-2">
                            {roleIdeas.map((role) => (
                              <li key={role}>
                                <button type="button" onClick={() => applyRole(role)} className={cx("chip-select", draft.role === role && "border-[color:rgb(var(--accent-rgb)/.8)] bg-[color:rgb(var(--accent-rgb)/.2)] text-white")}>
                                  {draft.role.toLowerCase() === role.toLowerCase() ? <Icon name="check" className="h-3 w-3" strokeWidth={2.6} /> : <Icon name="plus" className="h-3 w-3" />}
                                  {role}
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                      </Field>

                      <Field id="secondary" label="Also known for" optional hint="A second line that sits beside your main role.">
                        <input
                          id="secondary"
                          value={draft.secondaryRole}
                          onChange={(event) => set("secondaryRole", event.target.value)}
                          className="field"
                          placeholder="e.g. Shopify expert, Illustrator, AI tinkerer"
                          maxLength={60}
                        />
                      </Field>

                      <fieldset>
                        <legend className="mb-1.5 text-[13px] font-semibold text-[#ece7fb]">
                          Availability <span className="pill-muted ml-1">Optional</span>
                        </legend>
                        <ul className="flex flex-wrap gap-2">
                          {AVAILABILITY.map((option) => {
                            const active = draft.availability === option;
                            return (
                              <li key={option}>
                                <button
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() => set("availability", active ? "" : option)}
                                  className={cx("chip-select", active && "border-[color:rgb(var(--accent-rgb)/.85)] bg-[color:rgb(var(--accent-rgb)/.2)] text-white")}
                                >
                                  {active && <Icon name="check" className="h-3 w-3" strokeWidth={2.6} />}
                                  {option}
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                        <p className="mt-1.5 text-xs leading-relaxed text-muted">Shown as a small line under your bio. Tap again to remove it.</p>
                      </fieldset>
                    </div>
                  </section>
                )}

                {step === 1 && (
                  <section aria-labelledby="step-story">
                    <SectionIntro id="step-story" title="Tell your story in a few lines" text="This is what people and search engines read first. Write it yourself or tap a ready-made option — every suggestion is built from the fields you have already filled." />

                    <div className="grid gap-6">
                      <Field id="headline" label="Headline" optional error={errors.headline} hint="One sentence that sums up your work. Aim for 40–80 characters.">
                        <input
                          id="headline"
                          value={draft.headline}
                          onChange={(event) => set("headline", event.target.value)}
                          className="field"
                          placeholder="e.g. Full-Stack Developer building fast, friendly web apps"
                          maxLength={90}
                          aria-invalid={errors.headline ? "true" : undefined}
                          aria-describedby={errors.headline ? "headline-error" : "headline-hint"}
                        />
                        <IdeaList ideas={headlineList} onPick={(text) => set("headline", truncate(text, 90))} label="Tap a headline idea" />
                      </Field>

                      <Field id="bio" label="About you" optional hint={<span>{draft.bio.trim().length} characters — 140+ earns the Storyteller badge and gives search engines a usable summary.</span>}>
                        <textarea
                          id="bio"
                          value={draft.bio}
                          onChange={(event) => set("bio", event.target.value)}
                          className="field min-h-[132px] resize-y"
                          placeholder="Who are you, what do you make, and how do you like to work?"
                          maxLength={600}
                          aria-describedby="bio-hint"
                        />
                        <IdeaList ideas={bioList} onPick={(text) => set("bio", text)} label="Ready-made bios, built from your answers" />
                      </Field>

                      <Field id="motto" label="Motto" optional hint="A short line for your hero and the quote card. Tap one to use it.">
                        <input
                          id="motto"
                          value={draft.motto}
                          onChange={(event) => set("motto", event.target.value)}
                          className="field"
                          placeholder="e.g. Quiet work. Loud results."
                          maxLength={60}
                        />
                        <ul className="mt-1 flex flex-wrap gap-2">
                          {MOTTOS.map((motto) => (
                            <li key={motto}>
                              <button
                                type="button"
                                onClick={() => set("motto", draft.motto === motto ? "" : motto)}
                                className={cx("chip-select", draft.motto === motto && "border-[color:rgb(var(--accent-rgb)/.85)] bg-[color:rgb(var(--accent-rgb)/.2)] text-white")}
                              >
                                {motto}
                              </button>
                            </li>
                          ))}
                        </ul>
                      </Field>

                      <div className="grid gap-5 sm:grid-cols-2">
                        <Field id="location" label="Location" optional hint="City, Country. Helps local searches and your structured data.">
                          <input
                            id="location"
                            value={draft.location}
                            onChange={(event) => set("location", event.target.value)}
                            className="field"
                            placeholder="e.g. Lahore, Pakistan"
                            maxLength={60}
                            autoComplete="address-level2"
                          />
                        </Field>
                        <Field id="email" label="Public email" optional error={errors.email} hint="Shown on your profile so people can reach you. Skip it if you would rather not.">
                          <input
                            id="email"
                            type="email"
                            value={draft.email}
                            onChange={(event) => set("email", event.target.value)}
                            className="field"
                            placeholder="you@example.com"
                            maxLength={80}
                            autoComplete="email"
                            inputMode="email"
                            aria-invalid={errors.email ? "true" : undefined}
                            aria-describedby={errors.email ? "email-error" : "email-hint"}
                          />
                        </Field>
                        <Field id="website" label="Website" optional error={errors.website} hint="Your portfolio, shop or main link. https:// is added if you forget it." className="sm:col-span-2">
                          <input
                            id="website"
                            value={draft.website}
                            onChange={(event) => set("website", event.target.value)}
                            className="field"
                            placeholder="yourdomain.com"
                            maxLength={120}
                            autoComplete="url"
                            inputMode="url"
                            spellCheck={false}
                            aria-invalid={errors.website ? "true" : undefined}
                            aria-describedby={errors.website ? "website-error" : "website-hint"}
                          />
                        </Field>
                      </div>

                      <fieldset>
                        <legend className="mb-1 text-[13px] font-semibold text-[#ece7fb]">
                          Skills <span className="pill-muted ml-1">Optional</span>
                        </legend>
                        <p className="text-xs leading-relaxed text-muted">Pick from the ideas or type your own. Five or more fills the Star Score bar; they also appear as tags under your name.</p>
                        {draft.skills.length > 0 && (
                          <ul className="mt-3 flex flex-wrap gap-2">
                            {draft.skills.map((skill) => (
                              <li key={skill}>
                                <button type="button" onClick={() => removeSkill(skill)} className="chip" aria-label={`Remove ${skill}`}>
                                  {skill}
                                  <Icon name="close" className="h-3 w-3 opacity-70" />
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                        <div className="mt-3 flex gap-2">
                          <input
                            id="skill-input"
                            value={skillInput}
                            onChange={(event) => setSkillInput(event.target.value)}
                            onKeyDown={(event) => {
                              if (event.key === "Enter" || event.key === ",") {
                                event.preventDefault();
                                addSkill(skillInput);
                                setSkillInput("");
                              }
                            }}
                            className="field"
                            placeholder="Type a skill and press Enter"
                            maxLength={32}
                            aria-label="Add a custom skill"
                          />
                          <Button
                            variant="ghost"
                            className="shrink-0 px-4"
                            onClick={() => {
                              addSkill(skillInput);
                              setSkillInput("");
                            }}
                            disabled={!skillInput.trim()}
                          >
                            Add
                          </Button>
                        </div>
                        {skillIdeas.length > 0 && (
                          <ul className="mt-3 flex flex-wrap gap-2">
                            {skillIdeas.map((skill) => (
                              <li key={skill}>
                                <button type="button" onClick={() => addSkill(skill)} className="chip-select">
                                  <Icon name="plus" className="h-3 w-3" />
                                  {skill}
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                      </fieldset>
                    </div>
                  </section>
                )}

                {step === 2 && (
                  <section aria-labelledby="step-showcase">
                    <SectionIntro id="step-showcase" title="Make it look like you" text="Cover, avatar, accent colour, gallery, links and featured work. Skip anything you do not have yet — your profile still looks complete without it." />

                    <div className="grid gap-8">
                      <div>
                        <SubHeading icon="palette" title="The look" hint="Your accent colour drives the glow, rings, badges and buttons across the whole page." />
                        <div className="grid gap-5 sm:grid-cols-2">
                          <div>
                            <p id="avatar-label" className="mb-2 text-[12px] font-semibold tracking-[0.08em] text-muted uppercase">
                              Avatar
                            </p>
                            <div className="flex items-center gap-3">
                              <span className="grid h-[68px] w-[68px] shrink-0 place-items-center overflow-hidden rounded-full border-2 border-[color:rgb(var(--accent-rgb)/.6)] bg-[#0d0a22]">
                                {draft.avatar ? (
                                  <img src={assetSrc(draft.avatar)} alt="" width={600} height={600} className="h-full w-full object-cover" decoding="async" />
                                ) : (
                                  <span className="text-[19px] font-bold text-muted">{(draft.name.trim()[0] || "A").toUpperCase()}</span>
                                )}
                              </span>
                              <div className="grid gap-2">
                                <div className="flex flex-wrap gap-2">
                                  <button type="button" className="chip-select" onClick={() => avatarInput.current?.click()}>
                                    <Icon name="upload" className="h-3.5 w-3.5" />
                                    Upload photo
                                  </button>
                                  <button
                                    type="button"
                                    className={cx("chip-select", draft.avatar === AVATAR_PRESETS[0].key && "border-[color:rgb(var(--accent-rgb)/.85)] bg-[color:rgb(var(--accent-rgb)/.2)] text-white")}
                                    aria-pressed={draft.avatar === AVATAR_PRESETS[0].key}
                                    onClick={() => set("avatar", draft.avatar === AVATAR_PRESETS[0].key ? "" : AVATAR_PRESETS[0].key)}
                                  >
                                    <Icon name="sparkles" className="h-3.5 w-3.5" />
                                    Illustrated portrait
                                  </button>
                                  {draft.avatar && (
                                    <button type="button" className="chip-select" onClick={() => set("avatar", "")}>
                                      <Icon name="close" className="h-3.5 w-3.5" />
                                      Use initials
                                    </button>
                                  )}
                                </div>
                                <p className="text-[11.5px] leading-relaxed text-muted">Square crops to 512px in your browser. No photo? Initials look good too.</p>
                              </div>
                            </div>
                            <input
                              ref={avatarInput}
                              type="file"
                              accept="image/*"
                              className="sr-only"
                              tabIndex={-1}
                              aria-label="Upload avatar image"
                              onChange={(event) => {
                                void uploadSingle("avatar", event.target.files?.[0]);
                                event.target.value = "";
                              }}
                            />
                          </div>

                          <div>
                            <fieldset>
                              <legend className="mb-2 text-[12px] font-semibold tracking-[0.08em] text-muted uppercase">Accent colour</legend>
                              <ul className="flex flex-wrap gap-2.5">
                                {ACCENTS.map((accent) => {
                                  const active = draft.accent === accent.id;
                                  return (
                                    <li key={accent.id}>
                                      <button
                                        type="button"
                                        aria-pressed={active}
                                        onClick={() => set("accent", accent.id as AccentId)}
                                        className={cx(
                                          "flex items-center gap-2 rounded-full border py-1.5 pr-3 pl-1.5 text-[12.5px] font-semibold transition",
                                          active ? "border-white/70 bg-white/10 text-white" : "border-[#2c2458] bg-white/[0.025] text-[#c9c2e6] hover:border-white/30 hover:text-white",
                                        )}
                                      >
                                        <span className="grid h-5 w-5 place-items-center rounded-full" style={{ backgroundImage: `linear-gradient(135deg, ${accent.hex}, ${accent.hex2})` }}>
                                          {active && <Icon name="check" className="h-3 w-3 text-white" strokeWidth={3} />}
                                        </span>
                                        {accent.label}
                                      </button>
                                    </li>
                                  );
                                })}
                              </ul>
                              <p className="mt-2 text-[11.5px] leading-relaxed text-muted">Six palettes, all checked for readable contrast on the dark surface.</p>
                            </fieldset>
                          </div>
                        </div>

                        <div className="mt-5">
                          <p id="banner-label" className="mb-2 text-[12px] font-semibold tracking-[0.08em] text-muted uppercase">
                            Cover
                          </p>
                          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-6" aria-labelledby="banner-label">
                            {BANNER_PRESETS.map((preset) => {
                              const active = draft.banner === preset.key;
                              return (
                                <li key={preset.key}>
                                  <button
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() => set("banner", draft.banner === preset.key ? "" : preset.key)}
                                    className={cx(
                                      "group relative block w-full overflow-hidden rounded-xl border-2 transition",
                                      active ? "border-[color:var(--accent-2)] shadow-[0_0_22px_-4px_rgb(var(--accent-rgb)/.9)]" : "border-transparent hover:border-[color:rgb(var(--accent-rgb)/.55)]",
                                    )}
                                  >
                                    <img src={assetSrc(preset.key)} alt={`${preset.label} cover art`} width={760} height={760} loading="lazy" decoding="async" className="aspect-[16/10] w-full object-cover" />
                                    <span className="absolute inset-x-0 bottom-0 bg-[linear-gradient(to_top,rgba(5,3,16,.92),transparent)] px-1.5 pt-4 pb-1 text-[10.5px] leading-tight font-semibold text-white">
                                      {preset.label}
                                    </span>
                                    {active && (
                                      <span className="absolute top-1.5 right-1.5 grid h-5 w-5 place-items-center rounded-full bg-[var(--accent)] text-white">
                                        <Icon name="check" className="h-3 w-3" strokeWidth={3} />
                                      </span>
                                    )}
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <button type="button" className="chip-select" onClick={() => bannerInput.current?.click()}>
                              <Icon name="upload" className="h-3.5 w-3.5" />
                              Upload a cover
                            </button>
                            {draft.banner && (
                              <button type="button" className="chip-select" onClick={() => set("banner", "")}>
                                <Icon name="close" className="h-3.5 w-3.5" />
                                Use plain gradient
                              </button>
                            )}
                            <span className="text-[11.5px] text-muted">Wide images look best (16:9).</span>
                          </div>
                          <input
                            ref={bannerInput}
                            type="file"
                            accept="image/*"
                            className="sr-only"
                            tabIndex={-1}
                            aria-label="Upload cover image"
                            onChange={(event) => {
                              void uploadSingle("banner", event.target.files?.[0]);
                              event.target.value = "";
                            }}
                          />
                        </div>
                      </div>

                      <div>
                        <SubHeading icon="image" title="Gallery" hint={`Up to ${MAX_GALLERY} pieces. Add 4 to earn the Curator badge; click any image on your profile to open it full screen.`} />
                        {draft.gallery.length > 0 ? (
                          <ul className="grid gap-3 sm:grid-cols-2">
                            {draft.gallery.map((item, index) => (
                              <li key={item.id} className="rounded-xl border border-[#2c2458] bg-white/[0.025] p-2.5">
                                <div className="flex gap-3">
                                  <img src={assetSrc(item.src)} alt={item.title || "Gallery image"} width={760} height={760} loading="lazy" decoding="async" className="h-[68px] w-[68px] shrink-0 rounded-lg object-cover" />
                                  <div className="min-w-0 flex-1">
                                    <label htmlFor={`gallery-title-${item.id}`} className="text-[11px] font-semibold tracking-[0.06em] text-muted uppercase">
                                      Caption for image {index + 1}
                                    </label>
                                    <input
                                      id={`gallery-title-${item.id}`}
                                      value={item.title}
                                      onChange={(event) =>
                                        setDraft((d) => ({ ...d, gallery: d.gallery.map((g) => (g.id === item.id ? { ...g, title: event.target.value } : g)) }))
                                      }
                                      className="field mt-1 px-2.5 py-2 text-[13px]"
                                      placeholder="What is in this image?"
                                      maxLength={80}
                                    />
                                  </div>
                                  <button
                                    type="button"
                                    className="icon-btn h-9 w-9 self-start"
                                    aria-label={`Remove ${item.title || "image"} from the gallery`}
                                    onClick={() => setDraft((d) => ({ ...d, gallery: d.gallery.filter((g) => g.id !== item.id) }))}
                                  >
                                    <Icon name="trash" className="h-4 w-4" />
                                  </button>
                                </div>
                                <p className="mt-1.5 pl-1 text-[11px] leading-relaxed text-muted">This caption becomes the image’s alt text on your profile.</p>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="rounded-xl border border-dashed border-[#2c2458] px-4 py-4 text-[13px] leading-relaxed text-muted">
                            Nothing here yet. Add the ready-made ready-made artwork below, or upload your own work — you can come back for this later.
                          </p>
                        )}

                        <div className="mt-4">
                          <p className="text-[12px] font-semibold tracking-[0.08em] text-muted uppercase">Add ready-made artwork</p>
                          <ul className="mt-2 grid grid-cols-4 gap-2">
                            {GALLERY_PRESETS.map((preset) => {
                              const included = draft.gallery.some((g) => g.src === preset.key);
                              return (
                                <li key={preset.key}>
                                  <button
                                    type="button"
                                    onClick={() => addGalleryPreset(preset.key, preset.label)}
                                    disabled={included || draft.gallery.length >= MAX_GALLERY}
                                    aria-label={included ? `${preset.label} is already in your gallery` : `Add ${preset.label} to your gallery`}
                                    className="group relative block w-full overflow-hidden rounded-xl border border-[#2c2458] transition hover:border-[color:rgb(var(--accent-rgb)/.7)] disabled:cursor-not-allowed disabled:opacity-45"
                                  >
                                    <img src={assetSrc(preset.key)} alt="" width={760} height={760} loading="lazy" decoding="async" className="aspect-square w-full object-cover transition duration-500 group-hover:scale-110" />
                                    <span className="absolute inset-x-0 bottom-0 bg-[linear-gradient(to_top,rgba(5,3,16,.94),transparent)] px-2 pt-5 pb-1.5 text-left text-[10.5px] leading-tight font-semibold text-white">
                                      {included ? "Added" : preset.label}
                                    </span>
                                    {!included && (
                                      <span className="absolute top-1.5 right-1.5 grid h-5 w-5 place-items-center rounded-full bg-[var(--accent)] text-white">
                                        <Icon name="plus" className="h-3 w-3" strokeWidth={2.6} />
                                      </span>
                                    )}
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            className="chip-select"
                            onClick={() => galleryInput.current?.click()}
                            disabled={draft.gallery.length >= MAX_GALLERY}
                          >
                            <Icon name="upload" className="h-3.5 w-3.5" />
                            Upload your image
                          </button>
                          <span className="text-[11.5px] text-muted">
                            {draft.gallery.length} of {MAX_GALLERY} used · resized in your browser
                          </span>
                          <input
                            ref={galleryInput}
                            type="file"
                            accept="image/*"
                            className="sr-only"
                            tabIndex={-1}
                            aria-label="Upload a gallery image"
                            onChange={(event) => {
                              void addGalleryUpload(event.target.files?.[0]);
                              event.target.value = "";
                            }}
                          />
                        </div>
                      </div>

                      <div>
                        <SubHeading icon="link" title="Links people can follow" hint="Three or more earns the Connector badge. Add your social profiles, website or a public email." />
                        <ul className="grid gap-2.5">
                          {draft.socials.map((social) => {
                            const rowError = errors[`social-${social.id}`];
                            const hint = platformHint(social.platform);
                            return (
                              <li key={social.id} className="grid gap-2 sm:grid-cols-[10.5rem_minmax(0,1fr)_auto] sm:items-start">
                                <label className="sr-only" htmlFor={`platform-${social.id}`}>
                                  Link type
                                </label>
                                <select
                                  id={`platform-${social.id}`}
                                  value={social.platform}
                                  onChange={(event) => updateSocial(social.id, { platform: event.target.value as SocialPlatform })}
                                  className="field"
                                >
                                  {PLATFORMS.map((platform) => (
                                    <option key={platform.id} value={platform.id}>
                                      {platform.id}
                                    </option>
                                  ))}
                                </select>
                                <div>
                                  <label className="sr-only" htmlFor={`url-${social.id}`}>
                                    {social.platform} link
                                  </label>
                                  <input
                                    id={`url-${social.id}`}
                                    value={social.url}
                                    onChange={(event) => updateSocial(social.id, { url: event.target.value })}
                                    className="field"
                                    placeholder={social.platform === "Email" ? hint : `https://${hint}`}
                                    maxLength={160}
                                    inputMode={social.platform === "Email" ? "email" : "url"}
                                    autoCapitalize="none"
                                    spellCheck={false}
                                    aria-invalid={rowError ? "true" : undefined}
                                  />
                                  {rowError && (
                                    <p role="alert" className="mt-1 text-xs text-[#ffb0bf]">
                                      {rowError}
                                    </p>
                                  )}
                                </div>
                                <button
                                  type="button"
                                  className="icon-btn h-[42px] w-[42px] justify-self-start"
                                  aria-label={`Remove ${social.platform} link`}
                                  onClick={() => removeSocial(social.id)}
                                >
                                  <Icon name="trash" className="h-4 w-4" />
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                        {draft.socials.length === 0 && (
                          <p className="rounded-xl border border-dashed border-[#2c2458] px-4 py-4 text-[13px] leading-relaxed text-muted">
                            No links yet. Even one good link helps people (and search engines) connect the dots.
                          </p>
                        )}
                        <button type="button" className="btn-ghost mt-3 px-4 py-2 text-[13px]" onClick={addSocial}>
                          <Icon name="plus" className="h-3.5 w-3.5" />
                          Add a link
                        </button>
                      </div>

                      <div>
                        <SubHeading icon="rocket" title="Featured work" hint="Projects or pieces you are proud of. Three or more earns the Toolsmith badge. Links are optional." />
                        <ul className="grid gap-2.5">
                          {draft.works.map((item) => {
                            const urlError = errors[`work-url-${item.id}`];
                            return (
                              <li key={item.id} className="rounded-xl border border-[#2c2458] bg-white/[0.025] p-3">
                                <div className="grid gap-2.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
                                  <div>
                                    <label className="sr-only" htmlFor={`work-title-${item.id}`}>
                                      Project title
                                    </label>
                                    <input
                                      id={`work-title-${item.id}`}
                                      value={item.title}
                                      onChange={(event) => updateWork(item.id, { title: event.target.value })}
                                      className="field"
                                      placeholder="Project title"
                                      maxLength={70}
                                    />
                                  </div>
                                  <div>
                                    <label className="sr-only" htmlFor={`work-url-${item.id}`}>
                                      Project link
                                    </label>
                                    <input
                                      id={`work-url-${item.id}`}
                                      value={item.url}
                                      onChange={(event) => updateWork(item.id, { url: event.target.value })}
                                      className="field"
                                      placeholder="Link (optional)"
                                      maxLength={160}
                                      inputMode="url"
                                      autoCapitalize="none"
                                      spellCheck={false}
                                      aria-invalid={urlError ? "true" : undefined}
                                    />
                                  </div>
                                  <button
                                    type="button"
                                    className="icon-btn h-[42px] w-[42px] justify-self-start"
                                    aria-label={`Remove ${item.title || "project"}`}
                                    onClick={() => removeWork(item.id)}
                                  >
                                    <Icon name="trash" className="h-4 w-4" />
                                  </button>
                                </div>
                                {urlError && (
                                  <p role="alert" className="mt-1 text-xs text-[#ffb0bf]">
                                    {urlError}
                                  </p>
                                )}
                                <div className="mt-2.5">
                                  <label className="sr-only" htmlFor={`work-note-${item.id}`}>
                                    One-line description
                                  </label>
                                  <input
                                    id={`work-note-${item.id}`}
                                    value={item.note}
                                    onChange={(event) => updateWork(item.id, { note: event.target.value })}
                                    className="field"
                                    placeholder="One line about what it is and why it matters"
                                    maxLength={180}
                                  />
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                        {draft.works.length === 0 && (
                          <p className="rounded-xl border border-dashed border-[#2c2458] px-4 py-4 text-[13px] leading-relaxed text-muted">
                            No featured work yet. A single project is enough to get started — you can always add more later.
                          </p>
                        )}
                        <button type="button" className="btn-ghost mt-3 px-4 py-2 text-[13px]" onClick={addWork}>
                          <Icon name="plus" className="h-3.5 w-3.5" />
                          Add a project
                        </button>
                      </div>
                    </div>
                  </section>
                )}

                {step === 3 && (
                  <section aria-labelledby="step-publish">
                    <SectionIntro id="step-publish" title="One last look, then you are live" text="Nothing here is permanent. Save now and refine whenever you like — the generator remembers what you already filled." />

                    <div className="grid gap-5">
                      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-[color:rgb(var(--accent-rgb)/.3)] bg-[color:rgb(var(--accent-rgb)/.07)] px-4 py-4">
                        <ScoreRing value={scoreInfo.score} size={84} label="MyProfile" />
                        <div className="min-w-[12rem] flex-1">
                          <p className="text-[15px] font-bold">
                            Star Score {scoreInfo.score}/100 · Lv. {scoreInfo.level} {scoreInfo.title}
                          </p>
                          <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10" role="presentation">
                            <div className="h-full rounded-full bg-[linear-gradient(90deg,var(--accent),var(--accent-2))] transition-[width] duration-700" style={{ width: `${scoreInfo.score}%` }} />
                          </div>
                          <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
                            {doneCount} of {scoreInfo.items.length} checks complete. The score only counts what is really on your page.
                          </p>
                        </div>
                      </div>

                      {missing.length > 0 && (
                        <div>
                          <h3 className="text-[15px] font-bold tracking-tight">Quick wins</h3>
                          <ul className="mt-2 grid gap-2">
                            {missing.slice(0, 5).map((item) => (
                              <li key={item.id} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-xl border border-[#2c2458] bg-white/[0.025] px-3.5 py-2.5">
                                <span className="pill-muted shrink-0">+{item.weight - item.earned}</span>
                                <span className="min-w-[10rem] flex-1 text-[13px] leading-snug text-[#d7d0ef]">{item.hint}</span>
                                <button type="button" className="text-[12.5px] font-semibold text-[var(--accent-2)] hover:underline" onClick={() => goTo(item.step)}>
                                  Fix in {STEP_LABELS[item.step]}
                                </button>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div>
                        <h3 className="text-[15px] font-bold tracking-tight">What Google reads</h3>
                        <p className="mt-1 text-[13px] leading-relaxed text-muted">Generated from your fields as you type. This is the title, snippet and URL a search result would show.</p>
                        <div className="mt-3 rounded-xl border border-white/10 bg-[#0b0820] p-4">
                          <p className="flex items-center gap-2 text-[12px] break-all text-[#a9a2c9]">
                            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-[color:rgb(var(--accent-rgb)/.6)] bg-[color:rgb(var(--accent-rgb)/.18)] text-[var(--accent-2)]">
                              <CrownMark className="h-3 w-4" strokeWidth={7} />
                            </span>
                            MyProfile page
                            <span aria-hidden="true">›</span> u <span aria-hidden="true">›</span> {draft.handle || "your-handle"}
                          </p>
                          <p className="mt-2 text-[17px] leading-snug font-medium text-[#9fb8ff] sm:text-[19px]">{metaTitle(draft)}</p>
                          <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#b9b3d4]">{metaDescription(draft)}</p>
                          <p className="mt-2 text-[11.5px] break-all text-muted">{typeof window !== "undefined" ? `${window.location.host}${window.location.pathname}#/u/${draft.handle || "your-handle"}` : `#/u/${draft.handle}`}</p>
                        </div>
                        <details className="panel mt-3 px-4 py-3">
                          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[13px] font-semibold text-[#e3d9ff]">
                            <span className="flex items-center gap-2">
                              <Icon name="code" className="h-4 w-4 text-[var(--accent-2)]" />
                              Structured data (JSON-LD) for this profile
                            </span>
                            <Icon name="chevronRight" className="h-4 w-4 text-muted" />
                          </summary>
                          <pre className="mt-3 max-h-72 overflow-auto rounded-lg border border-white/10 bg-[#080619] p-3 text-[11.5px] leading-relaxed text-[#c9c2e8]">
{JSON.stringify(
  personJsonLd(
    { ...draft, handle: draft.handle || "your-handle" },
    `${typeof window !== "undefined" ? window.location.href.split("#")[0] : ""}#/u/${draft.handle || "your-handle"}`,
    typeof window !== "undefined" ? `${window.location.origin}${window.location.pathname}` : "",
  ),
  null,
  2,
)}
                          </pre>
                          <p className="mt-2 text-[11.5px] leading-relaxed text-muted">ProfilePage + Person. Only facts visible on your page are described.</p>
                        </details>
                      </div>

                      <div className="rounded-xl border border-[#2c2458] bg-white/[0.025] px-4 py-3.5 text-[13px] leading-relaxed text-[#cfc8e8]">
                        <p className="flex items-start gap-2">
                          <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-2)]" />
                          <span>
                            {isEdit
                              ? "Saving updates your profile in place, keeps its original creation date and adds a real activity entry for what changed."
                              : "Your profile is stored in this browser only. Copy the link to share it with anyone using this browser, or export the JSON if you want a portable copy."}
                          </span>
                        </p>
                      </div>
                    </div>
                  </section>
                )}

                <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-white/5 pt-5">
                  {step > 0 ? (
                    <Button variant="quiet" onClick={onBack}>
                      <Icon name="arrowLeft" className="h-4 w-4" />
                      Back
                    </Button>
                  ) : (
                    <a href="#/" className="btn-quiet">
                      <Icon name="home" className="h-4 w-4" />
                      Home
                    </a>
                  )}
                  <p className="hidden text-[12px] text-muted sm:block">
                    {step === 3 ? "You can change everything later." : `Next: ${STEP_LABELS[step + 1]} — optional fields can stay empty.`}
                  </p>
                  <Button type="submit" disabled={saving} className="ml-auto min-h-[48px] px-6 text-[14.5px]">
                    {step === 3 ? (
                      <>
                        {isEdit ? "Save changes" : "Publish my profile"}
                        <Icon name="sparkles" className="h-4 w-4" />
                      </>
                    ) : (
                      <>
                        Continue
                        <Icon name="arrowRight" className="h-4 w-4" />
                      </>
                    )}
                  </Button>
                </div>
              </form>

              {isEdit && original && (
                <div className="panel mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-[#5a2436] p-5">
                  <div className="min-w-[14rem] flex-1">
                    <h2 className="text-[15px] font-bold text-[#ffc2ce]">Danger zone</h2>
                    <p className="mt-1 text-[13px] leading-relaxed text-muted">Deleting removes @{original} from this browser, including its gallery and activity. You can export a copy first from the profile page.</p>
                  </div>
                  <Button variant="danger" onClick={() => setConfirmDelete(true)}>
                    <Icon name="trash" className="h-4 w-4" />
                    Delete profile
                  </Button>
                </div>
              )}
            </div>

            <aside className="order-first min-w-0 lg:order-none" aria-label="Live profile preview">
              <div className="lg:sticky lg:top-[96px]">
                <PreviewPanel draft={draft} />
                <p className="mt-3 hidden text-[11.5px] leading-relaxed text-muted lg:block">
                  Preview only. Your real page also gets a cover, tabs, badges, a gallery lightbox and an activity feed.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </main>

      <Modal open={confirmDelete} onClose={() => setConfirmDelete(false)} title={`Delete @${original ?? ""}?`}>
        <p className="text-[14px] leading-relaxed text-[#cfc8e8]">
          This removes the profile from this browser for good: its pages, gallery and activity. It cannot be undone.
        </p>
        <div className="mt-5 flex flex-wrap justify-end gap-3">
          <Button variant="quiet" onClick={() => setConfirmDelete(false)} data-autofocus>
            Keep it
          </Button>
          <Button variant="danger" onClick={deleteProfile}>
            <Icon name="trash" className="h-4 w-4" />
            Delete for good
          </Button>
        </div>
      </Modal>

      <Modal open={confirmReset} onClose={() => setConfirmReset(false)} title="Start over with a blank draft?">
        <p className="text-[14px] leading-relaxed text-[#cfc8e8]">
          Everything you have typed in this new draft will be discarded. A profile you already published is not affected — edit it from its page instead.
        </p>
        <div className="mt-5 flex flex-wrap justify-end gap-3">
          <Button variant="quiet" onClick={() => setConfirmReset(false)} data-autofocus>
            Keep my draft
          </Button>
          <Button variant="danger" onClick={resetDraft}>
            <Icon name="refresh" className="h-4 w-4" />
            Start over
          </Button>
        </div>
      </Modal>
    </div>
  );
}

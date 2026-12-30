/**
 * Smart suggestions, profile scoring, badges and SEO metadata — all local.
 *
 * These helpers never call a network service. "Suggestions" are curated
 * lookups and template sentences built from the owner's own answers, so the
 * interface can honestly say where its ideas come from.
 */
import { PLATFORMS, ROLE_BANK, TEMPLATES, listWords, whereIn, type Template } from "./data";
import type { ActivityEvent, IconName, Profile, SocialPlatform } from "./types";

const RESERVED = new Set([
  "admin", "administrator", "api", "u", "create", "edit", "login", "signup", "signin", "logout",
  "dashboard", "studio", "profile", "profiles", "explore", "about", "settings", "glow", "starlight", "myprofile",
  "www", "help", "support", "blog", "docs", "terms", "privacy", "sitemap", "robots", "llms", "assets",
  "static", "public", "new", "null", "undefined", "me", "my", "app", "home", "index", "official",
  "team", "contact",
]);

const HOUR = 3_600_000;

/* ------------------------------------------------------------------ handles */

export function slugify(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-")
    .slice(0, 24)
    .replace(/-+$/g, "");
}

/** Keeps a trailing hyphen while the person is still typing. */
export function cleanHandleInput(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-{2,}/g, "-").replace(/^-+/, "").slice(0, 24);
}

export function handleProblem(handle: string, taken: Iterable<string>, current = ""): string | null {
  const h = handle.trim().toLowerCase();
  if (!h) return "Pick the address you want for your profile.";
  if (h.length < 3) return "Use at least 3 characters.";
  if (h.length > 24) return "Keep it to 24 characters or fewer.";
  if (!/^[a-z0-9][a-z0-9-]*[a-z0-9]$/.test(h)) {
    return "Use lowercase letters, numbers and hyphens only — start and end with a letter or number.";
  }
  if (RESERVED.has(h)) return "That address is reserved — try one of the suggestions.";
  const takenSet = new Set(Array.from(taken, (t) => t.toLowerCase()));
  if (h !== current.toLowerCase() && takenSet.has(h)) {
    return "That address is already taken on this device — try one of the suggestions.";
  }
  return null;
}

export function handleIdeas(name: string, role: string, taken: Iterable<string>, current = ""): string[] {
  const takenSet = new Set(Array.from(taken, (t) => t.toLowerCase()));
  const base = slugify(name);
  // No name yet -> no ideas. (Placeholder ideas like "glow-dev" made no sense.)
  if (!base) return [];
  const roleWord = slugify(role.split(/[\s/&-]+/).filter((word) => word.length > 2 && word.toLowerCase() !== base)[0] ?? "");
  const template = findTemplate(role);
  const suffix =
    template?.id === "designer" ? "design" : template?.id === "creator" ? "studio" : template?.id === "founder" ? "hq" : template?.id === "student" ? "me" : "dev";
  const candidates = [
    base,
    `${base}-${suffix}`,
    `${base}-${roleWord || "hq"}`,
    `the-${base}`,
    `${base}-official`,
    `${base}-${suffix === "dev" ? "codes" : "hq"}`,
    `${base}${new Date().getFullYear() % 100}`,
    `${base}-${suffix === "dev" ? "x" : "one"}`,
  ];
  const out: string[] = [];
  for (const candidate of candidates) {
    if (!candidate || out.includes(candidate)) continue;
    if (handleProblem(candidate, takenSet, current)) continue;
    out.push(candidate);
    if (out.length >= 4) break;
  }
  return out;
}

/* --------------------------------------------------------------- suggestions */

export function findTemplate(role: string): Template | undefined {
  const r = role.trim().toLowerCase();
  if (!r) return undefined;
  const exact = TEMPLATES.find((t) => t.roles.some((x) => x.toLowerCase() === r));
  if (exact) return exact;
  const keys: [string, string[]][] = [
    ["developer", ["develop", "engineer", "programmer", "coder", "devops", "software", "fullstack", "full-stack", "frontend", "backend", "shopify", "wordpress", "app "]],
    ["designer", ["design", "ui", "ux", "brand", "graphic", "illustrat"]],
    ["creator", ["creator", "content", "video", "photo", "music", "artist", "write", "copywriter", "social", "influenc"]],
    ["founder", ["founder", "startup", "product manager", "entrepreneur", "indie", "consult", "business"]],
    ["student", ["student", "graduate", "intern", "learner", "fresher"]],
  ];
  for (const [id, words] of keys) {
    if (words.some((word) => r.includes(word))) return TEMPLATES.find((t) => t.id === id);
  }
  return undefined;
}

export function suggestRoles(query: string, limit = 8): string[] {
  const q = query.trim().toLowerCase();
  if (!q) return ROLE_BANK.slice(0, limit);
  const tokens = q.split(/\s+/).filter(Boolean);
  const scored = ROLE_BANK.map((role) => {
    const r = role.toLowerCase();
    let s = 0;
    if (r === q) s = 10;
    else if (r.startsWith(q)) s = 7;
    else if (r.includes(q)) s = 5;
    for (const token of tokens) {
      if (token.length > 1 && r.includes(token)) s += 2;
    }
    return { role, s };
  })
    .filter((item) => item.s > 0)
    .sort((a, b) => b.s - a.s);
  if (!scored.length) return ROLE_BANK.slice(0, limit);
  return scored.slice(0, limit).map((item) => item.role);
}

const UNIVERSAL_SKILLS = [
  "Communication", "Problem solving", "Teamwork", "Time management", "Public speaking", "Research", "Writing", "Project management",
];

export function suggestSkills(role: string, chosen: string[], limit = 12): string[] {
  const have = new Set(chosen.map((s) => s.trim().toLowerCase()));
  const template = findTemplate(role);
  const pool = template
    ? [...template.skills, ...UNIVERSAL_SKILLS]
    : [...UNIVERSAL_SKILLS, "Figma", "Canva", "Excel", "Social media", "Python", "Data analysis", "AI tools"];
  const out: string[] = [];
  for (const skill of pool) {
    const key = skill.toLowerCase();
    if (!key || have.has(key) || out.some((o) => o.toLowerCase() === key)) continue;
    out.push(skill);
    if (out.length >= limit) break;
  }
  return out;
}

export type Idea = { label: string; text: string };

export function headlineIdeas(p: Profile): Idea[] {
  const template = findTemplate(p.role);
  const focus = template?.focus ?? "work that gets noticed";
  const role = p.role.trim() || "Creator";
  const skill = p.skills[0]?.trim();
  const city = p.location.trim().split(",")[0]?.trim();
  return [
    { label: "Outcome", text: `Turning ideas into ${focus}${skill ? ` with ${skill}` : ""}` },
    { label: "Short & sharp", text: `${role}${city ? ` · ${city}` : ""}` },
    { label: "Confident", text: `${role} who sweats the details${skill ? ` — ${skill} is home turf` : ""}` },
  ];
}

export function bioIdeas(p: Profile): Idea[] {
  const name = p.name.trim() || "Your name";
  const role = p.role.trim() || "creator";
  const template = findTemplate(p.role);
  const focus = template?.focus ?? "work that people remember";
  const where = whereIn(p.location);
  const skills = p.skills.map((s) => s.trim()).filter(Boolean);
  const skillLine = skills.length ? ` My toolkit includes ${listWords(skills.slice(0, 4))}.` : "";
  const avail = p.availability.trim();
  const availLine = !avail
    ? ""
    : avail === "Not looking right now"
      ? " Not looking for new work right now, but always happy to talk shop."
      : ` Currently ${avail.charAt(0).toLowerCase()}${avail.slice(1)}.`;
  return [
    { label: "Short & direct", text: `I'm ${name}, a ${role}${where}. I turn ideas into ${focus}.${skillLine}` },
    {
      label: "Story first",
      text: `I'm ${name}, a ${role}${where}. The short version: I turn ideas into ${focus}. The longer version: I care about the craft, I sweat the small details, and I'd rather ship something useful than something fancy.${skillLine}${availLine}`,
    },
    {
      label: "Recruiter friendly",
      text: `${name} — ${role}${where}.${skillLine || ` I focus on ${focus}.`}${availLine} The fastest way to reach me is through the contact details on this page.`,
    },
  ];
}

/* ----------------------------------------------------- title + description */

export function truncate(text: string, max = 158): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, Math.max(1, max - 1));
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s,;:.-]+$/, "")}…`;
}

export function firstSentences(text: string, count = 2): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return "";
  const parts = clean.match(/[^.!?]+[.!?]+/g) ?? [clean];
  return parts.slice(0, count).join(" ").trim() || clean;
}

export function metaTitle(p: Profile): string {
  const name = p.name.trim() || "Your name";
  const role = p.role.trim();
  const withHandle = role ? `${name} (@${p.handle}) — ${role}` : `${name} (@${p.handle})`;
  const title = withHandle.length <= 60 ? withHandle : role ? `${name} — ${role}` : name;
  return truncate(title, 62);
}

export function metaDescription(p: Profile): string {
  const name = p.name.trim() || "This creator";
  const role = p.role.trim();
  const location = p.location.trim().replace(/[,\s]+$/, "");
  const first = name.split(/\s+/)[0] || name;
  const identity = `${name}${role ? ` is a ${role}` : " has a MyProfile page"}${location ? ` based in ${location}` : ""}.`;
  let desc = identity;
  const lead = firstSentences(p.bio, 2);
  if (lead) desc += ` ${lead}`;
  else if (p.headline.trim()) desc += ` ${p.headline.trim().replace(/[.!?]+$/, "")}.`;
  if (desc.length < 100) desc += ` Explore ${first}'s skills, featured work and contact details.`;
  return truncate(desc, 158);
}

export function pageUrl(): string {
  if (typeof window === "undefined") return "/";
  return `${window.location.origin}${window.location.pathname}${window.location.search}`;
}

export function hashUrl(path: string): string {
  return `${pageUrl()}#${path}`;
}

/** schema.org ProfilePage + Person, describing only what the page shows. */
export function personJsonLd(p: Profile, url: string, siteUrl: string): Record<string, unknown> {
  const parts = p.location.split(",").map((part) => part.trim()).filter(Boolean);
  const locality = parts[0] ?? "";
  const country = parts.length > 1 ? parts[parts.length - 1] : "";
  const sameAs = Array.from(new Set([...p.socials.map((s) => s.url.trim()), p.website.trim()].filter((u) => /^https?:\/\//i.test(u))));
  const person: Record<string, unknown> = {
    "@type": "Person",
    "@id": `${url}#person`,
    name: p.name.trim() || "MyProfile page",
    alternateName: `@${p.handle}`,
    url,
    description: metaDescription(p),
  };
  const role = p.role.trim();
  if (role) person.jobTitle = p.secondaryRole.trim() ? `${role} · ${p.secondaryRole.trim()}` : role;
  if (p.skills.length) person.knowsAbout = p.skills.slice(0, 12);
  if (sameAs.length) person.sameAs = sameAs;
  if (locality) {
    person.address = { "@type": "PostalAddress", addressLocality: locality, ...(country ? { addressCountry: country } : {}) };
  }
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email.trim())) person.email = p.email.trim();

  const page: Record<string, unknown> = {
    "@type": "ProfilePage",
    "@id": `${url}#page`,
    url,
    name: metaTitle(p),
    description: metaDescription(p),
    dateCreated: p.createdAt,
    dateModified: p.updatedAt,
    isPartOf: { "@type": "WebSite", name: "MyProfile", url: siteUrl },
    mainEntity: { "@id": `${url}#person` },
  };
  return { "@context": "https://schema.org", "@graph": [page, person] };
}

/* ---------------------------------------------------------- score + badges */

export const LEVEL_TITLES = ["First Step", "Builder", "Shining", "Standout", "Pro", "Star", "Brilliant", "Stellar", "Spotlight", "Legend"];

export function levelOf(score: number): number {
  return Math.max(1, Math.min(10, Math.ceil(score / 10)));
}

export function levelTitle(level: number): string {
  return LEVEL_TITLES[Math.max(1, Math.min(10, level)) - 1];
}

export type ScoreItem = { id: string; label: string; earned: number; weight: number; hint: string; step: number };

export function countWorks(p: Profile): number {
  return p.works.filter((w) => w.title.trim()).length;
}

/**
 * Star Score (0–100): real points for real content. Nothing is random and
 * nothing is timed, so two people with the same profile always score the same.
 */
export function scoreOf(p: Profile): { items: ScoreItem[]; score: number; level: number; title: string } {
  const bioLen = p.bio.trim().length;
  const socialCount = p.socials.filter((s) => s.url.trim()).length;
  const galleryCount = p.gallery.length;
  const workCount = countWorks(p);
  const skillCount = p.skills.length;
  const items: ScoreItem[] = [
    { id: "name", label: "Name", weight: 6, earned: p.name.trim().length >= 2 ? 6 : 0, hint: "Add your name so people know whose profile this is.", step: 0 },
    { id: "handle", label: "Profile address", weight: 6, earned: handleProblem(p.handle, [], p.handle) === null ? 6 : 0, hint: "Pick a clean address: 3–24 lowercase letters, numbers or hyphens.", step: 0 },
    { id: "role", label: "Role", weight: 10, earned: p.role.trim().length >= 2 ? 10 : 0, hint: "Say what you do in a few words.", step: 0 },
    { id: "headline", label: "Headline", weight: 6, earned: p.headline.trim().length >= 12 ? 6 : 0, hint: "Write a one-line headline of 12+ characters.", step: 1 },
    { id: "motto", label: "Motto", weight: 4, earned: p.motto.trim() ? 4 : 0, hint: "Add a short motto or personal line.", step: 1 },
    { id: "bio", label: "Bio", weight: 14, earned: bioLen >= 140 ? 14 : bioLen >= 60 ? 7 : 0, hint: bioLen ? "Grow your bio to 140+ characters for full marks." : "Tell people what you do and how you work.", step: 1 },
    { id: "location", label: "Location", weight: 6, earned: p.location.trim().length >= 2 ? 6 : 0, hint: "Add your city and country — it helps local searches.", step: 1 },
    { id: "email", label: "Email", weight: 4, earned: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email.trim()) ? 4 : 0, hint: "Add a public contact email.", step: 1 },
    { id: "website", label: "Website", weight: 4, earned: linkProblem("Website", p.website) === null && p.website.trim() ? 4 : 0, hint: "Link your portfolio or main site.", step: 1 },
    { id: "avatar", label: "Avatar", weight: 4, earned: p.avatar.trim() ? 4 : 0, hint: "Add a photo or pick an illustrated portrait.", step: 2 },
    { id: "banner", label: "Cover", weight: 2, earned: p.banner.trim() ? 2 : 0, hint: "Pick a cover image.", step: 2 },
    { id: "skills", label: "Skills", weight: 10, earned: Math.min(10, skillCount * 2), hint: "Add at least 5 skills.", step: 1 },
    { id: "socials", label: "Links", weight: 8, earned: Math.min(8, socialCount * 2), hint: "Add at least 4 links (socials, website, email).", step: 2 },
    { id: "gallery", label: "Gallery", weight: 8, earned: Math.min(8, galleryCount * 2), hint: "Add at least 4 gallery pieces.", step: 2 },
    { id: "works", label: "Featured work", weight: 8, earned: workCount >= 3 ? 8 : workCount === 2 ? 6 : workCount === 1 ? 3 : 0, hint: "Feature at least 3 projects or pieces of work.", step: 2 },
  ];
  const score = items.reduce((sum, item) => sum + item.earned, 0);
  const level = levelOf(score);
  return { items, score, level, title: levelTitle(level) };
}

export type Badge = {
  id: string;
  name: string;
  note: string;
  how: string;
  icon: IconName;
  from: string;
  to: string;
  edge: string;
  earned: boolean;
  progress: number;
  step: number;
};

/** Badges are earned by real profile content, with a visible rule on each. */
export function badgesOf(p: Profile, level: number): Badge[] {
  const galleryCount = p.gallery.length;
  const workCount = countWorks(p);
  const socialCount = p.socials.filter((s) => s.url.trim()).length;
  const bioLen = p.bio.trim().length;
  const identity = [p.location, p.email, p.website].filter((v) => v.trim()).length;
  const defs: Badge[] = [
    { id: "master", name: "Rising Star", note: `Lv. ${level}`, how: "Reach Level 5 by completing your profile", icon: "crown", from: "#3a1290", to: "#160643", edge: "#7b2ff7", earned: level >= 5, progress: Math.min(100, Math.round((level / 5) * 100)), step: 3 },
    { id: "story", name: "Storyteller", note: "140+ char bio", how: "Write a bio of 140 characters or more", icon: "quote", from: "#4a2c0c", to: "#1d1008", edge: "#c8871f", earned: bioLen >= 140, progress: Math.min(100, Math.round((bioLen / 140) * 100)), step: 1 },
    { id: "builder", name: "Toolsmith", note: `${workCount} project${workCount === 1 ? "" : "s"}`, how: "Feature 3 projects or pieces of work", icon: "rocket", from: "#5a1a10", to: "#220908", edge: "#e2561f", earned: workCount >= 3, progress: Math.min(100, Math.round((workCount / 3) * 100)), step: 2 },
    { id: "curator", name: "Curator", note: `${galleryCount} image${galleryCount === 1 ? "" : "s"}`, how: "Add 4 pieces to your gallery", icon: "gem", from: "#0f2f5c", to: "#08152b", edge: "#38bdf8", earned: galleryCount >= 4, progress: Math.min(100, Math.round((galleryCount / 4) * 100)), step: 2 },
    { id: "connector", name: "Connector", note: `${socialCount} link${socialCount === 1 ? "" : "s"}`, how: "Add 3 links people can follow", icon: "link", from: "#0b3b36", to: "#071d1b", edge: "#2dd4bf", earned: socialCount >= 3, progress: Math.min(100, Math.round((socialCount / 3) * 100)), step: 2 },
    { id: "pathfinder", name: "Pathfinder", note: `${identity}/3 details`, how: "Add your location, email and website", icon: "globe", from: "#3d1299", to: "#1a0750", edge: "#8532f7", earned: identity >= 3, progress: Math.round((identity / 3) * 100), step: 1 },
    { id: "first", name: "First Light", note: `@${p.handle || "you"}`, how: "Publish your MyProfile page", icon: "sparkles", from: "#3a1290", to: "#160643", edge: "#a855f7", earned: true, progress: 100, step: 3 },
  ];
  return defs.sort((a, b) => Number(b.earned) - Number(a.earned) || b.progress - a.progress);
}

/* ------------------------------------------------------------------ activity */

export function activityFrom(prev: Profile | null, next: Profile, now = new Date()): ActivityEvent[] {
  const stamp = now.toISOString();
  const base = Math.floor(now.getTime() / 1000);
  const make = (icon: IconName, title: string, chip: string | undefined, index: number): ActivityEvent => ({
    id: `ev-${base}-${index}`,
    icon,
    title,
    at: stamp,
    ...(chip ? { chip } : {}),
  });
  if (!prev) return [make("sparkles", "Created a MyProfile page", "Live", 0)];

  const events: ActivityEvent[] = [];
  let i = 0;
  const galleryDelta = next.gallery.length - prev.gallery.length;
  if (galleryDelta > 0) {
    events.push(make("image", `Added ${galleryDelta} ${galleryDelta === 1 ? "piece" : "pieces"} to the gallery`, `+${galleryDelta}`, i++));
  }
  const worksDelta = countWorks(next) - countWorks(prev);
  if (worksDelta > 0) {
    events.push(make("rocket", `Added ${worksDelta} featured ${worksDelta === 1 ? "project" : "projects"}`, `+${worksDelta}`, i++));
  }
  const skillsDelta = next.skills.length - prev.skills.length;
  if (skillsDelta > 0) {
    events.push(make("bolt", `Added ${skillsDelta} new ${skillsDelta === 1 ? "skill" : "skills"}`, `+${skillsDelta}`, i++));
  }
  const linksDelta =
    next.socials.filter((s) => s.url.trim()).length - prev.socials.filter((s) => s.url.trim()).length;
  if (linksDelta > 0) {
    events.push(make("link", `Connected ${linksDelta} new ${linksDelta === 1 ? "link" : "links"}`, `+${linksDelta}`, i++));
  }
  if (prev.avatar !== next.avatar || prev.banner !== next.banner || prev.accent !== next.accent) {
    events.push(make("palette", "Refreshed the profile look", undefined, i++));
  }
  if (
    prev.name !== next.name ||
    prev.role !== next.role ||
    prev.secondaryRole !== next.secondaryRole ||
    prev.bio !== next.bio ||
    prev.headline !== next.headline ||
    prev.motto !== next.motto ||
    prev.availability !== next.availability
  ) {
    events.push(make("pen", "Updated the profile story", undefined, i++));
  }
  return [...events, ...prev.activity].slice(0, 12);
}

/* --------------------------------------------------------------------- links */

export function normalizeLink(platform: SocialPlatform, raw: string): string {
  const value = raw.trim();
  if (!value) return "";
  if (platform === "Email") return /^mailto:/i.test(value) ? value : `mailto:${value}`;
  if (/^(https?:|mailto:|tel:)/i.test(value)) return value;
  return `https://${value.replace(/^\/+/, "")}`;
}

export function linkProblem(platform: SocialPlatform, raw: string): string | null {
  const value = raw.trim();
  if (!value) return null;
  if (platform === "Email") {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.replace(/^mailto:/i, "")) ? null : "That email address doesn't look right.";
  }
  let url: URL;
  try {
    url = new URL(normalizeLink(platform, value));
  } catch {
    return "That doesn't look like a valid link.";
  }
  const http = /^https?:$/.test(url.protocol);
  if (!http) return platform === "Custom" && /^(mailto:|tel:)$/.test(url.protocol) ? null : "Use a link that starts with https://.";
  if (!url.hostname.includes(".") && url.hostname !== "localhost") return "Add the full domain, like example.com.";
  return null;
}

/** Only these schemes ever become an href. */
export function safeHref(url: string): string {
  const value = url.trim();
  return /^(https?:\/\/|mailto:|tel:)/i.test(value) ? value : "";
}

export function prettyLink(url: string): string {
  return url.replace(/^https?:\/\//i, "").replace(/^mailto:/i, "").replace(/^www\./i, "").replace(/\/$/, "");
}

export function platformHint(platform: SocialPlatform): string {
  return PLATFORMS.find((p) => p.id === platform)?.hint ?? "";
}

export function timeAgo(iso: string, now = Date.now()): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";
  const diff = Math.max(0, now - then);
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "yesterday";
  if (days < 30) return `${days} days ago`;
  return new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" }).format(new Date(then));
}

export { HOUR };

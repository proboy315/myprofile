/**
 * Browser-local profile store for the preview app.
 *
 * Everything an owner types stays in this browser (localStorage). There is no
 * account system here and no fake network call: the Next.js app in src/app is
 * the server-backed product, this module is the instant, static demo of the
 * same idea. Storage failures (private mode, full quota) fall back to memory
 * and are reported honestly by returning false from the save helpers.
 */
import { HOUR } from "./suggest";
import type { ActivityEvent, GalleryItem, Profile, SocialLink, Work } from "./types";

const STORAGE_KEY = "starlight.profiles.v1";

/** Handle of the always-available live example. */
export const DEMO_HANDLE = "proboy315";

export type Db = { profiles: Record<string, Profile>; owner: string | null };

export function uid(prefix = "id"): string {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

function ago(hours: number, now: number): string {
  return new Date(now - hours * HOUR).toISOString();
}

const work = (id: string, title: string, note: string): Work => ({ id, title, note, url: "https://shahan.is-a.dev" });
const art = (id: string, src: string, title: string): GalleryItem => ({ id, src, title });
const link = (id: string, platform: SocialLink["platform"], url: string): SocialLink => ({ id, platform, url });

/**
 * The live example: Shahan Ali (PROBOY), built only from facts already public
 * in this repository (src/lib/brand.ts, docs/AI_NOTES.md) plus the MyProfile
 * artwork generated for this preview. Nothing here is a claimed metric.
 */
export function demoProfile(now = Date.now()): Profile {
  const activity: ActivityEvent[] = [
    { id: "demo-1", icon: "sparkles", title: "Published the MyProfile page", at: ago(96, now), chip: "Live" },
    { id: "demo-2", icon: "image", title: "Added 4 pieces to the gallery", at: ago(30, now), chip: "+4" },
    { id: "demo-3", icon: "rocket", title: "Added 4 featured projects", at: ago(6, now), chip: "+4" },
    { id: "demo-4", icon: "pen", title: "Refined the headline and bio", at: ago(2, now) },
  ];
  return {
    version: 1,
    name: "Shahan Ali",
    handle: DEMO_HANDLE,
    role: "Full-Stack Developer",
    secondaryRole: "AI & WhatsApp Bot Architect",
    headline: "Full-Stack Developer from Pakistan",
    motto: "Dream Big • Build Bigger ⚡",
    bio: "I'm Shahan Ali, a self-taught Full-Stack Developer from Pakistan. I specialize in React, TypeScript, Node.js and Shopify, and I love working on WhatsApp & Telegram bots, AI solutions and more.",
    location: "Burewala, Punjab, Pakistan",
    email: "shahanali.dev@gmail.com",
    website: "https://shahan.is-a.dev",
    availability: "Open to freelance",
    skills: ["React", "Next.js", "TypeScript", "Node.js", "Shopify", "WhatsApp Bots", "Telegram Bots", "Gemini AI", "SEO"],
    socials: [
      link("demo-s1", "Website", "https://shahan.is-a.dev"),
      link("demo-s2", "WhatsApp", "https://wa.me/923261684315"),
      link("demo-s3", "Instagram", "https://instagram.com/itx___proboy"),
      link("demo-s4", "Email", "mailto:shahanali.dev@gmail.com"),
    ],
    works: [
      work("demo-w1", "PROBOY MD", "Open-source WhatsApp bot framework."),
      work("demo-w2", "PROBOY Encrypt / Decrypt", "Browser tool for encrypting and decrypting text."),
      work("demo-w3", "PROBOY JS Obfuscator", "JavaScript obfuscation tool for developers."),
      work("demo-w4", "PROBOY Sim Database", "A small mock database for prototyping apps."),
    ],
    gallery: [
      art("demo-g1", "preset:crown", "The Crown"),
      art("demo-g2", "preset:moon", "Moonlit Path"),
      art("demo-g3", "preset:rose", "Violet Rose"),
      art("demo-g4", "preset:storm", "Violet Storm"),
    ],
    avatar: "preset:avatar",
    banner: "preset:banner",
    accent: "violet",
    createdAt: ago(96, now),
    updatedAt: ago(2, now),
    activity,
  };
}

/** A blank draft: the violet moon cover is a visual default, not user data. */
export function newProfile(now = Date.now()): Profile {
  return {
    version: 1,
    name: "",
    handle: "",
    role: "",
    secondaryRole: "",
    headline: "",
    motto: "",
    bio: "",
    location: "",
    email: "",
    website: "",
    availability: "",
    skills: [],
    socials: [],
    works: [],
    gallery: [],
    avatar: "",
    banner: "preset:banner",
    accent: "violet",
    createdAt: new Date(now).toISOString(),
    updatedAt: new Date(now).toISOString(),
    activity: [],
  };
}

function seed(): Db {
  const demo = demoProfile();
  return { profiles: { [DEMO_HANDLE]: demo }, owner: null };
}

function isValidDb(value: unknown): value is Db {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<Db>;
  return (
    !!candidate.profiles &&
    typeof candidate.profiles === "object" &&
    !Array.isArray(candidate.profiles) &&
    (candidate.owner === null || typeof candidate.owner === "string")
  );
}

let cache: Db | null = null;

function persist(db: Db): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    return true;
  } catch {
    return false;
  }
}

export function loadDb(): Db {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (isValidDb(parsed)) {
        cache = parsed;
        // The live example must always exist so /u/proboy315 and the landing
        // page's "see a live profile" never dead-end.
        if (!cache.profiles[DEMO_HANDLE]) {
          cache.profiles[DEMO_HANDLE] = demoProfile();
          persist(cache);
        }
        return cache;
      }
    }
  } catch {
    /* storage blocked or corrupt: keep going with an in-memory copy */
  }
  cache = seed();
  persist(cache);
  return cache;
}

export function listProfiles(): Profile[] {
  return Object.values(loadDb().profiles).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function getProfile(handle: string): Profile | undefined {
  return loadDb().profiles[handle.trim().toLowerCase()];
}

/** Every handle except `current` — used for "is this address free?" checks. */
export function takenHandles(current = ""): string[] {
  return Object.keys(loadDb().profiles).filter((h) => h !== current);
}

export function getOwner(): string | null {
  return loadDb().owner;
}

export function setOwner(handle: string | null): void {
  const db = loadDb();
  db.owner = handle;
  persist(db);
}

export function saveProfile(profile: Profile): boolean {
  const db = loadDb();
  db.profiles[profile.handle] = profile;
  return persist(db);
}

export function removeProfile(handle: string): boolean {
  const db = loadDb();
  delete db.profiles[handle];
  if (db.owner === handle) db.owner = null;
  return persist(db);
}

/* --------------------------------------------------------------- draft copy */

const DRAFT_KEY = "starlight.draft.v1";

export function readDraft(): Profile | null {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    const draft = parsed as Partial<Profile>;
    return typeof draft.name === "string" && typeof draft.handle === "string" ? ({ ...newProfile(), ...draft } as Profile) : null;
  } catch {
    return null;
  }
}

export function writeDraft(draft: Profile): void {
  try {
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    /* best effort: the wizard still works without autosave */
  }
}

export function clearDraft(): void {
  try {
    window.localStorage.removeItem(DRAFT_KEY);
  } catch {
    /* ignore */
  }
}

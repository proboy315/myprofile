export const HANDLE_MAX = 30;

/** Paths the app uses itself, plus names that would be confusing on a page. */
const RESERVED = new Set([
  "about",
  "account",
  "admin",
  "api",
  "app",
  "assets",
  "auth",
  "contact",
  "dashboard",
  "example",
  "examples",
  "explore",
  "favicon",
  "help",
  "home",
  "images",
  "login",
  "logout",
  "new",
  "official",
  "portfolio",
  "proboy",
  "shahan",
  "preview",
  "privacy",
  "public",
  "register",
  "root",
  "sample",
  "settings",
  "sign-in",
  "sign-up",
  "signin",
  "signout",
  "signup",
  "sitemap",
  "static",
  "support",
  "terms",
  "www",
]);

const SPECIAL: Record<string, string> = {
  ß: "ss",
  æ: "ae",
  œ: "oe",
  ø: "o",
  đ: "d",
  ð: "d",
  ł: "l",
  ı: "i",
  þ: "th",
};

/** Turns any text into a URL-safe slug: "Łukasz Ożóg" becomes "lukasz-ozog". */
export function slugify(input: string, max = HANDLE_MAX) {
  return input
    .toLowerCase()
    .replace(/[ßæœøđðłıþ]/g, (char) => SPECIAL[char])
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+/, "")
    .slice(0, max)
    .replace(/-+$/, "");
}

/** Why a page address can't be used, or null when it's fine. */
export function handleProblem(handle: string): string | null {
  if (handle.length < 2) return "Use at least 2 letters or numbers.";
  if (handle.length > HANDLE_MAX) {
    return `Keep it to ${HANDLE_MAX} characters.`;
  }
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(handle)) {
    return "Use lowercase letters, numbers and single hyphens.";
  }
  if (RESERVED.has(handle)) return "That address is reserved. Try another.";
  return null;
}

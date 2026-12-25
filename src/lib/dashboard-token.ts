/** Shared by the API and proxy. No Node-only APIs so it also runs in Proxy. */
export type EmbedClaim = { origin: string; exp: number; nonce: string; scope: "analytics" };

export const dashboardSecret = () => process.env.DASHBOARD_SECRET?.trim() || "";

/** Constant-time comparison for bearer secrets (length is not a secret). */
export function matchesSecret(value: string | null) {
  const secret = dashboardSecret();
  if (!secret || !value || value.length !== secret.length) return false;
  let different = 0;
  for (let i = 0; i < secret.length; i++) different |= secret.charCodeAt(i) ^ value.charCodeAt(i);
  return different === 0;
}

export function bearer(request: Request) {
  const value = request.headers.get("authorization");
  return value?.startsWith("Bearer ") ? value.slice(7) : request.headers.get("x-dashboard-secret");
}

export function originOf(value: string | null | undefined) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) return null;
    return url.origin;
  } catch { return null; }
}

/** Trusted parent sites for embedding. The current app origin is always allowed. */
export function allowedOrigin(value: string | null | undefined, self?: string) {
  const origin = originOf(value);
  if (!origin) return false;
  if (origin === originOf(self)) return true;
  const configured = process.env.DASHBOARD_ALLOWED_ORIGINS?.split(",").map((v) => originOf(v.trim())).filter(Boolean);
  const allowed = configured?.length ? configured : ["https://shahan.is-a.dev"];
  return allowed.includes(origin);
}

async function key() {
  const secret = dashboardSecret();
  if (!secret) throw new Error("DASHBOARD_SECRET is not configured");
  return crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

const base64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unbase64 = (value: string) => Uint8Array.from(atob(value.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

export async function signEmbedToken(origin: string, ttlSeconds = 900) {
  const claim: EmbedClaim = {
    origin,
    exp: Math.floor(Date.now() / 1000) + Math.min(3600, Math.max(60, ttlSeconds)),
    nonce: crypto.randomUUID(),
    scope: "analytics",
  };
  const payload = base64(new TextEncoder().encode(JSON.stringify(claim)));
  const signature = base64(new Uint8Array(await crypto.subtle.sign("HMAC", await key(), new TextEncoder().encode(payload))));
  return { token: `${payload}.${signature}`, expiresAt: new Date(claim.exp * 1000).toISOString() };
}

export async function verifyEmbedToken(token: string | null | undefined): Promise<EmbedClaim | null> {
  if (!token || token.length > 2048 || !dashboardSecret()) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  try {
    const valid = await crypto.subtle.verify("HMAC", await key(), unbase64(signature), new TextEncoder().encode(payload));
    if (!valid) return null;
    const claim = JSON.parse(new TextDecoder().decode(unbase64(payload))) as EmbedClaim;
    if (claim.scope !== "analytics" || typeof claim.exp !== "number" || !Number.isFinite(claim.exp) || typeof claim.nonce !== "string" || !originOf(claim.origin) || claim.exp <= Math.floor(Date.now() / 1000)) return null;
    return claim;
  } catch { return null; }
}

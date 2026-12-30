/**
 * MyProfile preview app — hash router + shell.
 *
 * Routes:
 *   #/                landing
 *   #/create          new profile generator
 *   #/create/<handle> edit a profile owned by this browser
 *   #/u/<handle>      public MyProfile page
 *   anything else     404 view (noindex)
 *
 * Hash routing is deliberate: the single-file build can be opened from any
 * static host or sub-path without server rewrites.
 */
import { useCallback, useEffect, useState } from "react";
import { Generator } from "./glow/generator";
import { Landing } from "./glow/landing";
import { ProfileView } from "./glow/profile";
import { useSeo } from "./glow/seo";
import { DEMO_HANDLE, getOwner, getProfile, loadDb } from "./glow/store";
import { Button, CrownMark, ToastProvider } from "./glow/ui";

type Route =
  | { name: "home" }
  | { name: "create"; handle?: string }
  | { name: "profile"; handle: string }
  | { name: "notfound" };

function parseHash(hash: string): Route {
  const trimmed = hash.replace(/^#/, "").replace(/^\/+/, "").replace(/\/+$/, "");
  if (!trimmed) return { name: "home" };
  const parts = trimmed
    .split("/")
    .filter(Boolean)
    .map((part) => {
      try {
        return decodeURIComponent(part);
      } catch {
        return part;
      }
    });
  if (parts[0] === "create") return { name: "create", handle: parts[1] ? parts[1].toLowerCase() : undefined };
  if (parts[0] === "u" && parts[1]) return { name: "profile", handle: parts[1].toLowerCase() };
  return { name: "notfound" };
}

function go(path: string): void {
  const next = `#${path}`;
  if (window.location.hash === next) return;
  window.location.hash = next;
}

function NotFound({ onOpen }: { onOpen: (handle: string) => void }) {
  useSeo({
    title: "Page not found · MyProfile",
    description: "That address does not match a profile or page on MyProfile. Head back to the generator to create your own MyProfile page in about two minutes.",
    noindex: true,
  });
  return (
    <div className="glow-bg flex min-h-screen items-center justify-center px-4 py-16">
      <main className="panel animate-rise w-full max-w-lg p-7 text-center sm:p-9">
        <CrownMark className="mx-auto h-12 w-16 text-[var(--accent-2)] drop-shadow-[0_0_14px_rgb(var(--accent-rgb)/.9)]" />
        <p className="eyebrow mt-5">404 · Page not found</p>
        <h1 className="mt-4 text-[clamp(1.8rem,4vw,2.4rem)] leading-[1.08] font-bold tracking-[-0.03em]">This page is off the map.</h1>
        <p className="mt-3 text-[14.5px] leading-relaxed text-[#cfc8e8]">
          The link may be mistyped, or that profile was deleted from this browser. Nothing is lost — a new MyProfile page takes about two minutes.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button onClick={() => go("/create")} className="min-h-12 px-5">
            Create my profile
            <span aria-hidden="true">✨</span>
          </Button>
          <Button variant="ghost" onClick={() => onOpen(DEMO_HANDLE)} className="min-h-12 px-5">
            See the live example
          </Button>
          <Button variant="quiet" onClick={() => go("/")} className="min-h-12 px-5">
            Home
          </Button>
        </div>
      </main>
    </div>
  );
}

function Shell() {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));

  useEffect(() => {
    loadDb();
    const onHash = () => setRoute(parseHash(window.location.hash));
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [route]);

  const create = useCallback(() => go("/create"), []);
  const open = useCallback((handle: string) => go(`/u/${encodeURIComponent(handle)}`), []);
  const done = useCallback((handle: string) => {
    if (handle) go(`/u/${encodeURIComponent(handle)}`);
    else go("/");
  }, []);

  const owner = getOwner();
  const ownerProfile = owner ? getProfile(owner) : undefined;

  if (route.name === "create") {
    return <Generator key={route.handle ?? "new"} editing={route.handle ?? null} demoHandle={DEMO_HANDLE} onDone={done} onOpen={open} />;
  }

  if (route.name === "profile") {
    const profile = getProfile(route.handle);
    if (profile) {
      return (
        <ProfileView
          key={profile.handle}
          profile={profile}
          isOwner={owner === profile.handle}
          onEdit={(handle) => go(`/create/${handle}`)}
          onCreate={create}
        />
      );
    }
    return <NotFound onOpen={open} />;
  }

  if (route.name === "notfound") return <NotFound onOpen={open} />;

  return <Landing onCreate={create} onOpen={open} ownerHandle={ownerProfile ? ownerProfile.handle : null} demoHandle={DEMO_HANDLE} />;
}

export default function App() {
  return (
    <ToastProvider>
      <Shell />
    </ToastProvider>
  );
}

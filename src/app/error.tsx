"use client";

import { useEffect } from "react";

export default function ErrorPage({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="shell flex min-h-svh flex-col items-start justify-center py-16">
      <h1 className="display max-w-[14ch] text-[clamp(2.5rem,7vw,5rem)]">
        That didn&rsquo;t load.
      </h1>
      <p className="mt-5 max-w-[34em] text-lg text-muted">
        Something went wrong on our side. Your saved work is safe. Try again,
        and if it keeps happening, wait a minute first.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button type="button" onClick={retry} className="btn btn-ink">
          Try again
        </button>
        {/* A full page load clears whatever state caused the error. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className="btn btn-line">
          Go to the home page
        </a>
      </div>
      {error.digest && (
        <p className="mt-8 text-[0.9375rem] text-muted">
          Reference: {error.digest}
        </p>
      )}
    </main>
  );
}

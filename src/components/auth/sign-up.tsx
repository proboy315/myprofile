"use client";

import Link from "next/link";
import { useState } from "react";
import { signUp } from "@/actions/auth";
import { AddressField, useHost } from "@/components/address";
import { AuthShell } from "@/components/auth/auth-shell";
import { Form, FormMessage, SubmitButton, TextField } from "@/components/form";
import { slugify } from "@/lib/handles";
import type { LookId, TypefaceId } from "@/lib/looks";
import { KINDS } from "@/lib/validation";

/**
 * Signup is only five fields. Everything else — the look, the sections,
 * availability, the contact form — starts from sensible defaults and can
 * be changed any time in the dashboard. The pattern is Linktree's:
 * name → your address → you're in, then a short checklist on the
 * dashboard walks you through finishing the page.
 *
 * AI-NOTE: do not put setup choices back on this screen. Defaults are sent
 * as hidden fields below; the look/typeface pickers live in Appearance.
 */
export function SignUp({
  host: serverHost,
  initialName,
  look: initialLook,
}: {
  host: string;
  initialName: string;
  look: LookId;
}) {
  const host = useHost(serverHost);
  const [name, setName] = useState(initialName);
  // The address follows the name until it's edited by hand.
  const [ownHandle, setOwnHandle] = useState<string | null>(null);
  const handle = ownHandle ?? slugify(name);

  return (
    <AuthShell
      title="Create your page"
      intro={
        <>
          Already have one?{" "}
          <Link href="/login" className="link font-semibold text-ink">
            Sign in
          </Link>
        </>
      }
      name={name}
      look={initialLook}
      typeface={"grotesk" satisfies TypefaceId}
      caption={`${host}/${handle || "your-name"}`}
    >
      <Form action={signUp} className="grid gap-6">
        {/* Sensible defaults now, changeable later in the dashboard. */}
        <input type="hidden" name="look" value={initialLook} />
        <input type="hidden" name="typeface" value="grotesk" />
        <input type="hidden" name="available" value="on" />
        <input type="hidden" name="availabilityNote" value="Available for work" />
        <input type="hidden" name="contactForm" value="on" />
        {KINDS.map((kind) => (
          <input key={kind} type="hidden" name="sections" value={kind} />
        ))}

        <TextField
          name="name"
          label="Your name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={80}
          autoComplete="name"
        />
        <AddressField host={host} value={handle} onChange={setOwnHandle} />
        <TextField
          name="role"
          label="What you do"
          optional
          placeholder="Full-stack developer"
          help="One short line — it sits under your name on the page."
          maxLength={80}
        />
        <TextField
          name="email"
          label="Email"
          help="For signing in. It isn't shown on your page."
          type="email"
          autoComplete="email"
        />
        <TextField
          name="password"
          label="Password"
          help="At least 8 characters. You can change it later."
          type="password"
          autoComplete="new-password"
        />

        <p className="text-[0.9375rem] text-muted">
          That&rsquo;s it — after this you&rsquo;ll get a short checklist to
          finish your page. Everything can be changed later.
        </p>
        <SubmitButton
          pendingLabel="Creating your page"
          className="btn btn-ink min-h-13 w-full"
        >
          Create my page
        </SubmitButton>
        <FormMessage />
      </Form>
    </AuthShell>
  );
}

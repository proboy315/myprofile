"use client";

import Link from "next/link";
import { useState } from "react";
import { signUp } from "@/actions/auth";
import { AddressField, useHost } from "@/components/address";
import { AuthShell } from "@/components/auth/auth-shell";
import { Form, FormMessage, SubmitButton, TextField } from "@/components/form";
import { SectionPicker } from "@/components/dashboard/section-picker";
import { slugify } from "@/lib/handles";
import type { LookId } from "@/lib/looks";
import { KINDS } from "@/lib/validation";

const ALL_KINDS = [...KINDS];

export function SignUp({
  host: serverHost,
  initialName,
  look,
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
      look={look}
      caption={`${host}/${handle || "your-name"}`}
    >
      <Form action={signUp} className="grid gap-5">
        <input type="hidden" name="look" value={look} />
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
          name="email"
          label="Email"
          help="For signing in. It isn’t shown on your page."
          type="email"
          autoComplete="email"
        />
        <TextField
          name="password"
          label="Password"
          help="At least 8 characters."
          type="password"
          autoComplete="new-password"
        />
        <SectionPicker initial={ALL_KINDS} />
        <SubmitButton
          pendingLabel="Creating your page"
          className="btn btn-ink mt-1 min-h-13 w-full"
        >
          Create my page
        </SubmitButton>
        <FormMessage />
      </Form>
    </AuthShell>
  );
}

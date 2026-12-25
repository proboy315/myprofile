"use client";

import Link from "next/link";
import { useState } from "react";
import { signUp } from "@/actions/auth";
import { AddressField, useHost } from "@/components/address";
import { AuthShell } from "@/components/auth/auth-shell";
import { Checkbox, Form, FormMessage, SubmitButton, TextField } from "@/components/form";
import { SectionPicker } from "@/components/dashboard/section-picker";
import { LookField, TypefaceField } from "@/components/look-fields";
import { slugify } from "@/lib/handles";
import { DEFAULT_LOOK, type LookId, type TypefaceId } from "@/lib/looks";
import { KINDS } from "@/lib/validation";

const ALL_KINDS = [...KINDS];

/** Everything someone can choose while creating a page, on one screen. */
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
  const [look, setLook] = useState<LookId>(initialLook);
  const [typeface, setTypeface] = useState<TypefaceId>("grotesk");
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
      typeface={typeface}
      caption={`${host}/${handle || "your-name"}`}
    >
      <Form action={signUp} className="grid gap-6">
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

        <LookField value={look} onChange={setLook} />
        <TypefaceField
          value={typeface}
          onChange={setTypeface}
          preview={name}
        />
        <SectionPicker initial={ALL_KINDS} />

        <div className="grid gap-4 border-t border-line pt-5">
          <Checkbox
            name="available"
            label="Say I'm available for work"
            help="Adds a green dot and a note above your name."
            defaultChecked
          />
          <TextField
            name="availabilityNote"
            label="That note"
            optional
            defaultValue="Available for work"
            maxLength={60}
          />
          <Checkbox
            name="contactForm"
            label="Take messages through a contact form"
            help="They land in your dashboard, so your email can stay private."
            defaultChecked
          />
        </div>

        <p className="text-[0.9375rem] text-muted">
          Everything here can be changed later, including the address, the
          pictures and the sections.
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

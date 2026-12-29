"use client";

import { useRef, useState } from "react";
import { deleteAccount, saveCredentials, saveHandle } from "@/actions/account";
import { AddressField } from "@/components/address";
import { Form, FormMessage, SubmitButton, TextField } from "@/components/form";

const actions = "flex flex-wrap items-center gap-x-4 gap-y-2";

export function HandleForm({ handle, host }: { handle: string; host: string }) {
  const [value, setValue] = useState(handle);
  return (
    <Form action={saveHandle} className="grid gap-6">
      <AddressField
        host={host}
        value={value}
        onChange={setValue}
        current={handle}
      />
      <div className={actions}>
        <SubmitButton pendingLabel="Saving">Save address</SubmitButton>
        <FormMessage />
      </div>
    </Form>
  );
}

export function CredentialsForm({ email }: { email: string }) {
  return (
    <Form action={saveCredentials} className="grid gap-6">
      <TextField
        name="email"
        label="Email"
        type="email"
        defaultValue={email}
        autoComplete="email"
      />
      <TextField
        name="newPassword"
        label="New password"
        help="Leave this empty to keep the one you have."
        type="password"
        autoComplete="new-password"
      />
      <TextField
        name="currentPassword"
        label="Current password"
        help="Needed to save any change here."
        type="password"
        autoComplete="current-password"
      />
      <div className={actions}>
        <SubmitButton pendingLabel="Saving">Save sign-in details</SubmitButton>
        <FormMessage />
      </div>
    </Form>
  );
}

export function DeleteAccount({ handle }: { handle: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <div>
      <p>
        Removes your page at /{handle}, everything on it, your pictures and your
        messages. There&rsquo;s no way to bring them back.
      </p>
      <button
        type="button"
        className="btn btn-line mt-5 border-danger text-danger"
        onClick={() => dialog.current?.showModal()}
      >
        Delete my account
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="delete-account-title"
        className="m-auto w-[min(28rem,calc(100%-2.5rem))] rounded-2xl bg-[#100c28] p-6"
      >
        <h2 id="delete-account-title" className="heading text-xl">
          Delete your account and page?
        </h2>
        <p className="mt-2 text-muted">
          Enter your password to confirm. This happens immediately.
        </p>
        <Form action={deleteAccount} className="mt-5 grid gap-5">
          <TextField
            name="password"
            label="Password"
            type="password"
            autoComplete="current-password"
          />
          <div className="flex flex-wrap gap-3">
            <SubmitButton pendingLabel="Deleting" className="btn btn-danger">
              Delete everything
            </SubmitButton>
            <button
              type="button"
              className="btn btn-line"
              onClick={() => dialog.current?.close()}
            >
              Keep my account
            </button>
          </div>
        </Form>
      </dialog>
    </div>
  );
}

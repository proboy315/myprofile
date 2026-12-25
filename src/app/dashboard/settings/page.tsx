import type { Metadata } from "next";
import { headers } from "next/headers";
import { FieldGroup, PageTitle } from "@/components/dashboard/parts";
import {
  CredentialsForm,
  DeleteAccount,
  HandleForm,
} from "@/components/dashboard/settings-forms";
import { requireAccount } from "@/lib/queries";
import { StorageNote } from "@/components/dashboard/storage-note";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const [{ user, portfolio }, list] = await Promise.all([
    requireAccount(),
    headers(),
  ]);
  return (
    <div className="max-w-[56rem]">
      <PageTitle title="Settings" />
      <div className="mt-10 grid gap-14">
        <StorageNote />
        <FieldGroup
          title="Page address"
          about="If you change it, links you’ve already shared stop working."
        >
          <HandleForm
            handle={portfolio.handle}
            host={list.get("x-forwarded-host") ?? list.get("host") ?? ""}
          />
        </FieldGroup>
        <FieldGroup
          title="Sign-in details"
          about="A new password signs out your other devices."
        >
          <CredentialsForm email={user.email} />
        </FieldGroup>
        <FieldGroup title="Delete account">
          <DeleteAccount handle={portfolio.handle} />
        </FieldGroup>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { SignUp } from "@/components/auth/sign-up";
import { DEFAULT_LOOK, isLook } from "@/lib/looks";
import { getAccount } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Create your page",
  description:
    "Claim your address (like /your-name), add your projects, services and experience through short forms, and publish a portfolio page that search engines and AI assistants can find.",
  alternates: { canonical: "/signup" },
};

export default async function SignUpPage({
  searchParams,
}: PageProps<"/signup">) {
  if (await getAccount()) redirect("/dashboard");
  const { name, look } = await searchParams;
  const list = await headers();
  return (
    <SignUp
      host={list.get("x-forwarded-host") ?? list.get("host") ?? ""}
      initialName={typeof name === "string" ? name.slice(0, 80) : ""}
      look={isLook(look) ? look : DEFAULT_LOOK}
    />
  );
}

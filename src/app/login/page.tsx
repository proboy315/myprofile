import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { signIn } from "@/actions/auth";
import { AuthShell } from "@/components/auth/auth-shell";
import { Form, FormMessage, SubmitButton, TextField } from "@/components/form";
import { getAccount } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to edit your portfolio page, projects and messages.",
  alternates: { canonical: "/login" },
  robots: { index: false, follow: true },
};

export default async function LoginPage() {
  if (await getAccount()) redirect("/dashboard");
  return (
    <AuthShell
      title="Sign in"
      intro={
        <>
          No page yet?{" "}
          <Link href="/signup" className="link font-semibold text-ink">
            Create one
          </Link>
        </>
      }
      name="Welcome back"
      look="marigold"
    >
      <Form action={signIn} className="grid gap-5">
        <TextField
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
        />
        <TextField
          name="password"
          label="Password"
          type="password"
          autoComplete="current-password"
        />
        <SubmitButton
          pendingLabel="Signing in"
          className="btn btn-ink mt-1 min-h-13 w-full"
        >
          Sign in
        </SubmitButton>
        <FormMessage />
      </Form>
    </AuthShell>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { MessageList } from "@/components/dashboard/message-list";
import { PageTitle } from "@/components/dashboard/parts";
import { listMessages, requireAccount } from "@/lib/queries";

export const metadata: Metadata = { title: "Messages" };

export default async function MessagesPage() {
  const { portfolio } = await requireAccount();
  const rows = await listMessages(portfolio.id);
  return (
    <div className="max-w-[56rem]">
      <PageTitle
        title="Messages"
        about="Notes people send through the contact form on your page."
      />
      {rows.length === 0 ? (
        <div className="mt-9 rounded-2xl bg-wash px-6 py-14 text-center sm:px-12">
          <p className="mx-auto max-w-[32em] text-lg">
            {!portfolio.contactForm
              ? "Your contact form is switched off, so nobody can write to you from your page."
              : portfolio.published
                ? "No messages yet. Share your page and this is where the replies land."
                : "No messages yet. The contact form starts working once you publish your page."}
          </p>
          <Link
            href={
              portfolio.contactForm ? "/dashboard" : "/dashboard/profile"
            }
            className="btn btn-ink mt-6"
          >
            {!portfolio.contactForm
              ? "Switch it on"
              : portfolio.published
                ? "Get your link"
                : "Go to publish"}
          </Link>
        </div>
      ) : (
        <MessageList
          rows={rows.map((message) => ({
            id: message.id,
            name: message.name,
            email: message.email,
            topic: message.topic,
            body: message.body,
            sentAt: message.createdAt.toISOString(),
            read: message.readAt !== null,
          }))}
        />
      )}
    </div>
  );
}

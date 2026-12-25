import { eq } from "drizzle-orm";
import { db } from "@/db";
import { messages, portfolios } from "@/db/schema";
import { allow } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request";
import { contactSchema } from "@/lib/validation";
import { recordEvent } from "@/lib/analytics";

export const dynamic = "force-dynamic";

/**
 * Contact messages from pages this app pushed to GitHub, where the server
 * actions aren't available. The form posts here with the page's address, and
 * the message lands in the same dashboard inbox.
 */
export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  const wantsJson = request.headers.get("accept")?.includes("json");
  const reply = (status: number, message: string, ok: boolean) =>
    wantsJson
      ? Response.json({ ok, message }, { status })
      : new Response(page(ok, message), {
          status,
          headers: { "Content-Type": "text/html; charset=utf-8" },
        });

  if (!form) return reply(400, "The form didn't arrive.", false);
  // Hidden from people. Only bots fill it in.
  if (form.get("leave_this_empty")) return reply(200, "Message sent.", true);

  const handle = String(form.get("handle") ?? "").toLowerCase().slice(0, 40);
  const parsed = contactSchema.safeParse({
    name: form.get("name") ?? "",
    email: form.get("email") ?? "",
    topic: form.get("topic") ?? "",
    body: form.get("body") ?? "",
  });
  if (!parsed.success) {
    return reply(400, parsed.error.issues[0]?.message ?? "Check the form.", false);
  }

  const [portfolio] = await db
    .select({
      id: portfolios.id,
      published: portfolios.published,
      contactForm: portfolios.contactForm,
    })
    .from(portfolios)
    .where(eq(portfolios.handle, handle))
    .limit(1);
  if (!portfolio?.contactForm || !portfolio.published) {
    return reply(404, "That page isn't taking messages.", false);
  }
  if (!(await allow(`contact:${await clientIp()}:${portfolio.id}`, 5, 3600))) {
    return reply(429, "You've sent a few messages already. Try again in an hour.", false);
  }

  await db.insert(messages).values({ ...parsed.data, portfolioId: portfolio.id });
  await recordEvent("message_received", portfolio.id, `/${handle}`);
  return reply(200, "Message sent.", true);
}

/** Shown when the form posts without JavaScript, which is how exports do it. */
function page(ok: boolean, message: string) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>${ok ? "Message sent" : "Not sent"}</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#1a0710;color:#f6f6fb;
font:17px/1.6 ui-sans-serif,system-ui,sans-serif;padding:24px}main{max-width:34rem;text-align:center}
h1{font-size:clamp(2rem,6vw,3rem);margin:0 0 .5rem;letter-spacing:-.03em}p{color:#c9c6d4;margin:0 0 2rem}
a{display:inline-block;background:#e4c16f;color:#1a0710;font-weight:700;text-decoration:none;
padding:.9rem 1.6rem;border-radius:.6rem}</style></head>
<body><main><h1>${ok ? "Message sent" : "Not sent"}</h1><p>${message}</p>
<a href="javascript:history.back()">Go back</a></main></body></html>`;
}

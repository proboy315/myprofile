import { BRAND } from "@/lib/brand";

/**
 * The help text, written once as plain text so the help page and the
 * "copy everything" button can never disagree. Plain words only: users
 * come here to publish and share a page, not to learn how the plumbing
 * works — keep it that way (see docs/AI_NOTES.md).
 */
export function guideText(origin: string) {
  return `# ${BRAND.product} ${BRAND.productWord} — help

This tool was developed by ${BRAND.author} (${BRAND.authorAlias}).
Developer website: ${BRAND.site}
This app: ${origin}

====================================================================
1. THE BASICS — YOUR PAGE IN 3 STEPS
====================================================================

1. Claim your address: type your name on the home page and press
   "Claim your page". Your page lives at ${origin}/your-name.
2. Fill in the short forms: profile, projects, services, experience,
   skills, credentials and questions. A project only needs a title and
   a line or two — everything else is optional and can be added later.
3. Press "Publish my page". A moment later your live page opens.
   That is the whole setup.

Every change you save shows on your page right away. There is nothing
to install, upload or maintain at any point.

====================================================================
2. MAKE IT YOURS
====================================================================

- Appearance: pick a look, an accent colour and a typeface. You see
  your page change as you choose.
- Sections: switch whole sections on or off, and rename their headings.
- Hide anything temporarily instead of deleting it — unpublished items
  stay saved in your dashboard.

====================================================================
3. SHARE IT
====================================================================

Dashboard -> Share gives you:
- your link, ready to copy;
- a QR code people can scan from a business card or a poster;
- one-tap sharing to WhatsApp, X, LinkedIn, Facebook and email.

Put the one link in your Instagram/TikTok bio, your CV, your email
signature and your other profiles. One link, everywhere you already are.

====================================================================
4. MESSAGES & ANALYTICS
====================================================================

- Messages sent through your page's contact form arrive in your
  dashboard inbox. Your email stays private unless you choose to show it.
- Analytics (dashboard -> Analytics) shows views, visitors, where they
  came from and what they read. Bots and your own previews are excluded,
  and no tracking cookies are used.

====================================================================
5. GOOGLE & AI SEARCH
====================================================================

Published pages are built to be found: your own address, a sitemap that
updates itself, an entry in the public directory at ${origin}/explore,
and structured information search engines and AI assistants can read.
Publish, then share the link where your audience already is — that is
what gets a new page discovered.

Files for crawlers (all automatic):
  ${origin}/sitemap.xml
  ${origin}/llms.txt
  ${origin}/llms-full.txt
  ${origin}/ai.txt

====================================================================
6. TROUBLESHOOTING
====================================================================

- "Address is taken": try adding a middle name, a city, or a number —
  the signup form suggests the closest free address.
- I published but the link does not open for others: press Publish in
  your dashboard so the page goes live, then copy the link from Share.
- A change is not showing: press Save on that page of the dashboard,
  then open your page again. Changes are instant.
- Sign-in trouble: use "Sign in" with the email you signed up with.

====================================================================
7. CREDITS
====================================================================

This tool was developed by ${BRAND.author} (${BRAND.authorAlias}).
${BRAND.site}
Every page it makes carries his credit.
`;
}

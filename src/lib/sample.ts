import type { PageData, PageImage, PageItem } from "@/lib/page";

/**
 * The example page shown at /example. It uses the same components as real
 * pages, but the person and the work are invented, and the page says so.
 */
const cover = (name: string): PageImage => ({
  src: `/sample/${name}.webp`,
  width: 1600,
  height: 1000,
  id: null,
});

const item = (fields: Partial<PageItem> & { title: string }): PageItem => ({
  id: fields.title,
  slug: null,
  subtitle: "",
  period: "",
  summary: "",
  body: "",
  tags: [],
  highlights: [],
  image: null,
  linkUrl: null,
  sourceUrl: null,
  featured: false,
  ...fields,
});

export const SAMPLE: PageData = {
  basePath: "/example",
  name: "Hania Yousaf",
  role: "Product designer and front-end developer",
  intro:
    "I design small, sturdy web apps for shops, clinics and city teams, then build the front end myself.",
  statement: "Most software I like was made for one person with one problem.",
  about: `I started by painting signs for my uncle's bakery in Ichhra. Then I made the order sheet, then the website. The order sheet was the one people kept asking about.

Since then I've worked with small teams that need a tool by next month, not a platform by next year. I run the interviews, draw the screens, and write the React and CSS that ship.

I'm happiest with two-way interfaces in Urdu and English, awkward data, and people who don't have time for a tutorial.`,
  location: "Lahore, Pakistan",
  availability: "Taking on work from March",
  contactEmail: "hania@example.com",
  contactForm: true,
  photo: { src: "/sample/portrait.jpg", width: 1376, height: 1712, id: null },
  links: [
    { label: "GitHub", url: "https://example.com/github" },
    { label: "LinkedIn", url: "https://example.com/linkedin" },
    { label: "Instagram", url: "https://example.com/instagram" },
  ],
  stats: [
    { value: "7", label: "years designing" },
    { value: "19", label: "tools shipped" },
    { value: "2", label: "languages in every interface" },
  ],
  headings: {
    about: "Behind the screens",
    project: "Selected work",
    service: "What I can do for you",
    experience: "Where I've been",
    skill: "Toolkit",
    credential: "Credentials",
    faq: "Before you write",
    contact: "Tell me about the problem",
  },
  look: "studio",
  accent: null,
  typeface: "grotesk",
  sections: {
    project: [
      item({
        slug: "roti-route",
        title: "Roti Route",
        subtitle: "Web app for a bakery",
        period: "2026",
        summary:
          "Plans the 5 am bread run for three riders, so every shop gets its order before it opens.",
        body: `The bakery was planning its delivery round on the back of a flour sack. Three riders, forty-one shops, and one person who knew the order by heart. When he was ill, the bread was late.

I rode along for four mornings before drawing anything. The riders didn't want a map. They wanted the next stop, how many loaves, and whether the shop had already phoned to complain.

So the app opens on exactly that. The map is there, one tap away, and it redraws the round when a shop calls in late. It also prints a paper sheet, because a phone in the rain at 5 am is still a phone in the rain.`,
        highlights: [
          "Re-plans the round when an order changes",
          "Works offline in the lanes where signal drops",
          "Prints a paper run sheet as a backup",
        ],
        tags: ["React", "TypeScript", "Leaflet", "PostgreSQL"],
        image: cover("roti-route"),
        linkUrl: "https://example.com/roti-route",
        sourceUrl: "https://example.com/roti-route/source",
        featured: true,
      }),
      item({
        slug: "barsaat",
        title: "Barsaat",
        subtitle: "Dashboard for a drainage team",
        period: "2025",
        summary:
          "Shows which underpasses will flood in the next three hours, in words a control room can act on.",
        body: `The drainage team already had the rainfall data. What they didn't have was a sentence. Every storm began with somebody reading a spreadsheet aloud over the phone.

Barsaat turns the hourly readings into one line at the top of the screen: which underpass, and when. The chart underneath is there to answer the next question, which is always "how sure are you?"`,
        highlights: [
          "One plain sentence per warning",
          "Large type, readable from across the room",
        ],
        tags: ["D3", "Svelte", "Python"],
        image: cover("barsaat"),
        linkUrl: "https://example.com/barsaat",
      }),
      item({
        slug: "nuqta",
        title: "Nuqta",
        subtitle: "Urdu type tester",
        period: "2025",
        summary:
          "Compare Nastaliq fonts on your own text, at real sizes, before you buy a licence.",
        body: `Nastaliq slopes, stacks and needs far more line height than Latin type, so most font testers cut its tops off. Nuqta gives it room.

Type a sentence, pick up to three fonts, and see them side by side at the sizes you'll really use.`,
        tags: ["Next.js", "HarfBuzz", "WebAssembly"],
        image: cover("nuqta"),
        sourceUrl: "https://example.com/nuqta/source",
      }),
      item({
        slug: "khata",
        title: "Khata",
        subtitle: "Credit ledger for corner shops",
        period: "2024",
        summary:
          "Replaces the paper credit book with a phone app that still works when the network doesn't.",
        body: `Corner shops run on trust and a notebook. Khata keeps the notebook's one great feature, which is that it never needs a signal.

Entries save on the phone first and sync later. A shopkeeper can add a sale with one thumb while weighing sugar with the other hand.`,
        tags: ["React Native", "SQLite"],
        image: cover("khata"),
        linkUrl: "https://example.com/khata",
      }),
    ],
    service: [
      item({
        title: "Design sprint",
        subtitle: "Two weeks, fixed price",
        summary:
          "From a messy brief to a clickable prototype that real users have tried.",
        highlights: [
          "Five interviews with the people who'll use it",
          "The key screens, drawn and linked",
          "One round of testing, with a written summary",
        ],
        tags: ["Figma", "User interviews"],
      }),
      item({
        title: "Front-end build",
        subtitle: "Four to eight weeks",
        summary:
          "Your designs or mine, built as a fast, accessible web app your team can maintain.",
        highlights: [
          "Typed React components with tests",
          "Works with a keyboard and a screen reader",
          "Handover session and notes",
        ],
        tags: ["React", "TypeScript", "Tailwind CSS"],
      }),
      item({
        title: "Urdu and English interfaces",
        subtitle: "Priced per screen",
        summary:
          "Layouts, type and forms that hold up in both directions, checked by someone who reads both.",
        tags: ["RTL layout", "Nastaliq"],
      }),
    ],
    experience: [
      item({
        title: "Independent designer and developer",
        subtitle: "Lahore and remote",
        period: "2023 – now",
        summary:
          "Tools for bakeries, clinics and one very patient city drainage team.",
      }),
      item({
        title: "Product designer",
        subtitle: "Pathar Studio",
        period: "2020 – 2023",
        summary:
          "Led design on eleven client apps in a team of six. Set up the shared component library that every project after it started from.",
      }),
      item({
        title: "Interface designer",
        subtitle: "Charbagh Software",
        period: "2019 – 2020",
        summary:
          "Rebuilt the booking screens for a chain of dental clinics and learned to write CSS on the job.",
      }),
    ],
    skill: [
      item({
        title: "Design",
        tags: [
          "Figma",
          "User interviews",
          "Prototyping",
          "Design systems",
          "Typesetting",
        ],
      }),
      item({
        title: "Front end",
        tags: [
          "React",
          "TypeScript",
          "Next.js",
          "Tailwind CSS",
          "Accessibility",
        ],
      }),
      item({
        title: "Data and servers",
        tags: ["PostgreSQL", "Node.js", "D3", "Python"],
      }),
    ],
    credential: [
      item({
        title: "Certificate in web accessibility",
        subtitle: "Open Web Institute",
        period: "May 2025",
        summary: "A twelve-week course with an audited final project.",
        linkUrl: "https://example.com/certificate",
      }),
      item({
        title: "Civic Design Prize, runner-up",
        subtitle: "Lahore Design Week",
        period: "November 2025",
        summary: "For the Barsaat flood dashboard.",
      }),
    ],
    faq: [
      item({
        title: "How do you price a project?",
        body: "A fixed price for a fixed list of things, agreed before I start. If the list changes, we talk about it first.",
      }),
      item({
        title: "Can you join an existing team?",
        body: "Yes. I've worked inside teams of three to twenty. I'll use your tools and your board, and I only need one person to report to.",
      }),
      item({
        title: "What do you need from me to start?",
        body: "A paragraph about the problem, and thirty minutes with someone who has it. A finished brief is welcome but not required.",
      }),
    ],
  },
};

import type { PageData, PageImage, PageItem } from "@/lib/page";

/**
 * PROBOY's own page, built with this tool and served at /proboy. The content
 * is his real work, taken from shahan.is-a.dev, so people can see what a
 * finished page holds before they make one.
 */
// Cover artwork is bundled into the app and served by /api/media
// (src/lib/media.ts). The old `/proboy/<name>.webp` paths never existed in
// public/, so every cover on this page was a broken image.
const COVERS: Record<string, string> = {
  "proboy-md": "/api/media/proboy-md?v=faeffbbd2a23eace4a3a",
  "proboy-encrypt": "/api/media/proboy-encrypt?v=251efcf206b9473553a2",
  "proboy-obfuscator": "/api/media/proboy-obfuscator?v=8f68c7a69fb4978b47c6",
  "proboy-sim": "/api/media/proboy-sim?v=3e767f86fa335c1610a7",
};
const cover = (name: string): PageImage => ({
  src: COVERS[name] ?? `/api/media/${name}`,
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

export const PROBOY: PageData = {
  basePath: "/proboy",
  name: "Shahan Ali",
  role: "Full-Stack & Frontend Developer",
  intro:
    "I build fast, thoughtfully designed web apps, Shopify stores and AI tools with React and Node.js.",
  statement: "Engineering reliable software from Burewala, Punjab, Pakistan.",
  about: `I design and build full-stack apps, from the frontend to backend APIs and databases. For projects that fit free-tier limits, you pay only my project-based development fee, with no recurring hosting or database bill. I flag any paid services or usage limits before we start.

Shahan Ali (PROBOY) is a full-stack and frontend developer in Burewala, Punjab, Pakistan. He builds React and Node.js applications, responsive interfaces, Shopify Liquid storefronts, WhatsApp bots and Google Gemini AI tools.

He is an ICS student at Govt Graduate College Burewala, and he maintains ProBoy-MD, an open-source Node.js WhatsApp Multi-Device bot built with Baileys.

His work covers frontend engineering, REST APIs, database design, technical SEO and web performance. He publishes under the PROBOY name and the handles proboy315, shahan315 and itx_proboy.`,
  location: "Burewala, Punjab, Pakistan",
  availability: "Available for work",
  contactEmail: "shahanali.dev@gmail.com",
  // This page isn't stored in the database, so there's no inbox for a form to
  // write to. Visitors get his real address and WhatsApp instead.
  contactForm: false,
  photo: null,
  links: [
    { label: "GitHub", url: "https://github.com/ProBoy315" },
    { label: "WhatsApp", url: "https://wa.me/923261684315" },
    { label: "Instagram", url: "https://instagram.com/itx___proboy" },
    { label: "shahan.is-a.dev", url: "https://shahan.is-a.dev" },
  ],
  stats: [
    { value: "4", label: "real projects" },
    { value: "224", label: "bot commands" },
    { value: "4", label: "core services" },
    { value: "24", label: "live UI demos" },
  ],
  headings: {
    about: "Behind the code",
    project: "Work you can inspect",
    service: "What I can build",
    experience: "Where I am now",
    skill: "The stack I ship with",
    credential: "Credentials",
    faq: "Questions, answered",
    contact: "Tell me what you're building",
  },
  look: "aura",
  accent: null,
  typeface: "grotesk",
  sections: {
    project: [
      item({
        slug: "proboy-md",
        title: "ProBoy-MD",
        subtitle: "Open-source flagship",
        period: "Maintained since 2024",
        summary:
          "Open-source Node.js WhatsApp Multi-Device bot built on Baileys, with 224 verified command files, pairing-code auth, and role-gated dispatch.",
        body: `ProBoy-MD is a modular Node.js WhatsApp Multi-Device automation bot built with @whiskeysockets/baileys (7.0.0-rc.9 declared) by Shahan Ali (PROBOY / proboy315).

It pairs with a phone number instead of a QR code, loads 224 verified command modules with alias collision handling, and gates every command by role so an owner, a sudo user, a moderator, a group admin and a normal member each see only what they're allowed to run.

ProBoy-MD uses the unofficial Baileys library and is separate from the official WhatsApp Business Platform API.`,
        highlights: [
          "Baileys Multi-Device WebSocket session handling with pairing-code authentication",
          "224 verified JavaScript command modules with alias collision handling",
          "Owner, sudo, moderator, group-admin and bot-admin permission gates",
          "Interactive button layer, media utilities, and Gemini/AI proxy helpers",
        ],
        tags: [
          "Node.js",
          "JavaScript",
          "Baileys Multi-Device",
          "REST Webhooks",
        ],
        image: cover("proboy-md"),
        linkUrl: "https://shahan.is-a.dev/projects/proboy-md",
        sourceUrl: "https://github.com/ProBoy315/ProBoy-MD",
        featured: true,
      }),
      item({
        slug: "proboy-encrypt-decrypt",
        title: "ProBoy Encrypt & Decrypt",
        subtitle: "Browser security tool",
        period: "2025",
        summary:
          "Browser-native Web Crypto AES-256-GCM encryption suite with PBKDF2 key derivation, PNG LSB image steganography, and a local encrypted history vault.",
        body: `Everything runs in the browser. Text is encrypted with AES-256-GCM through the Web Crypto API, the key is derived from a passphrase with PBKDF2, and nothing is uploaded.

The steganography mode hides the ciphertext in the least significant bits of a PNG, so the file still looks like an ordinary picture. History is kept in a local encrypted vault.`,
        highlights: [
          "AES-256-GCM through the Web Crypto API, no server round trip",
          "PBKDF2 key derivation from a passphrase",
          "PNG LSB steganography, plus a local encrypted history vault",
        ],
        tags: ["Web Crypto API", "AES-256-GCM", "Canvas LSB Steganography"],
        image: cover("proboy-encrypt"),
        linkUrl: "https://shahan.is-a.dev/projects/proboy-encrypt-decrypt",
      }),
      item({
        slug: "proboy-js-obfuscator",
        title: "ProBoy JS Obfuscator",
        subtitle: "Developer utility",
        period: "2025",
        summary:
          "Client-side JavaScript code transformation utility for identifier mangling, string encoding, and local download without uploading source files.",
        body: `Paste code, pick the transforms, download the result. Identifier mangling renames locals to unreadable names, string encoding turns literals into escape sequences, and the whole thing happens in the browser so source files never leave the machine.`,
        tags: ["JavaScript", "AST / Code Transform", "Browser Developer Utility"],
        image: cover("proboy-obfuscator"),
        linkUrl: "https://shahan.is-a.dev/projects/proboy-js-obfuscator",
      }),
      item({
        slug: "proboy-sim-database",
        title: "ProBoy-SiM_Database",
        subtitle: "Archived concept",
        period: "Archived",
        summary:
          "Archived notes about a lookup concept. It is not used as proof of a working database, backend, or third-party data access.",
        body: `Listed separately and clearly labelled, because it is an archived concept rather than a shipped system. It makes no claim about a live backend or third-party data access.`,
        tags: ["HTML", "CSS"],
        image: cover("proboy-sim"),
        linkUrl: "https://shahan.is-a.dev/projects/proboy-sim-database",
      }),
    ],
    service: [
      item({
        title: "React & Node.js Full-Stack Development",
        subtitle: "Core service",
        summary:
          "End-to-end React, TypeScript, Node.js APIs, authentication, and database-backed dashboards.",
        highlights: [
          "Custom React + TypeScript application architecture with route-level code splitting",
          "Node.js REST APIs, webhook handlers, rate limiting, and server-side validation",
          "Database design and integration (MySQL relational schemas, Firebase/Firestore, or Upstash Redis)",
        ],
        tags: ["React 19", "TypeScript", "Vite", "Tailwind CSS"],
      }),
      item({
        title: "Frontend Dev",
        subtitle: "Specialist service",
        summary:
          "Responsive React interfaces, interactive state UX, keyboard navigation, and Web Vitals optimization.",
        tags: ["HTML5 & CSS3", "Accessibility", "Core Web Vitals"],
      }),
      item({
        title: "Shopify Liquid",
        subtitle: "Core service",
        summary:
          "Custom Online Store 2.0 themes, Liquid sections, AJAX cart drawers, variant selectors, and storefront speed.",
        tags: [
          "Shopify Online Store 2.0",
          "Shopify Liquid",
          "Shopify AJAX Cart API",
        ],
        linkUrl: "https://shahan.is-a.dev/services/shopify-development",
      }),
      item({
        title: "WhatsApp Bots",
        subtitle: "Core service",
        summary:
          "Modular Node.js + Baileys Multi-Device bots with pairing codes, role permissions, group moderation, and API workflows.",
        tags: ["Node.js", "JavaScript", "@whiskeysockets/baileys"],
        linkUrl: "https://shahan.is-a.dev/services/whatsapp-bot-development",
      }),
      item({
        title: "Gemini AI & APIs",
        subtitle: "Core service",
        summary:
          "Server-side Google Gemini API integrations, structured JSON validation, and multi-step business workflow automation.",
        tags: ["Google Gemini API", "Node.js", "TypeScript"],
        linkUrl: "https://shahan.is-a.dev/services/ai-integrations-automation",
      }),
    ],
    experience: [
      item({
        title: "ICS student",
        subtitle: "Govt Graduate College Burewala",
        period: "Current",
        summary:
          "Studying Intermediate in Computer Science while taking client work and maintaining open source.",
      }),
      item({
        title: "Maintainer, ProBoy-MD",
        subtitle: "Open source",
        period: "Ongoing",
        summary:
          "Keeps 224 command modules working against a moving Baileys release, with pairing-code auth and role gates.",
        linkUrl: "https://github.com/ProBoy315/ProBoy-MD",
      }),
      item({
        title: "Freelance full-stack developer",
        subtitle: "Remote, from Burewala",
        period: "Ongoing",
        summary:
          "React and Node.js apps, Shopify Liquid storefronts, WhatsApp bots and Gemini AI automations for clients, scoped clearly from day one.",
        linkUrl: "https://shahan.is-a.dev",
      }),
    ],
    skill: [
      item({
        title: "Full-Stack & Backend Engineering",
        tags: [
          "React & TypeScript",
          "Node.js & Serverless APIs",
          "REST Contracts & Webhooks",
          "Auth, Sessions & Rate Limiting",
          "Input Validation & Error Handling",
          "SaaS & MVP Architecture",
        ],
      }),
      item({
        title: "Frontend UI/UX & Interactive Apps",
        tags: [
          "HTML5, CSS3 & Tailwind CSS",
          "Vite & Code Splitting",
          "Responsive & Dark UI Systems",
          "Keyboard & A11y Fundamentals",
          "360° Viewers, Kanban & Charts",
          "Core Web Vitals Optimization",
        ],
      }),
      item({
        title: "WhatsApp Bots & Messaging",
        tags: [
          "ProBoy-MD (224 Commands)",
          "Baileys Multi-Device",
          "Pairing-Code & Multi-Session",
          "Modular Command Routing",
          "Role Gates & Moderation",
          "Notification Workflows",
        ],
      }),
      item({
        title: "Shopify & E-Commerce",
        tags: [
          "Shopify Online Store 2.0",
          "Liquid Sections & Schemas",
          "Shopify AJAX Cart API",
          "Variant & Collection Filters",
          "Storefront Speed Tuning",
          "Order/Webhook Sync",
        ],
      }),
      item({
        title: "AI, Automation & Search (SEO/AEO/GEO)",
        tags: [
          "Google Gemini API & Prompts",
          "Structured AI Validation",
          "Workflow Automation Pipelines",
          "Technical SEO, Canonical & Schema",
          "AEO Direct Answers & FAQs",
          "GEO & LLMO Entity Hygiene",
        ],
      }),
      item({
        title: "Databases, Security, Linux & Hosting",
        tags: [
          "MySQL, Firestore & Upstash Redis",
          "Web Crypto AES-256-GCM",
          "JS Obfuscation Boundaries",
          "Linux CLI & PM2 Setup",
          "Git, GitHub, Vercel, Netlify, Render",
          "Privacy-First Analytics & Audits",
        ],
      }),
    ],
    credential: [
      item({
        title: "Google Gemini QuizOff 2026",
        subtitle: "CampusCrew & Unstop",
        period: "19 July 2026",
        summary:
          "Certificate of Recognition for Google Gemini QuizOff 2026, a nationwide AI competition with 5,25,000+ student participants across 48,500+ institutions and 35+ countries. It recognises participation and does not imply employment or endorsement by Google.",
        tags: [
          "Certificate of Recognition",
          "5,25,000+ participants",
          "35+ countries",
        ],
      }),
    ],
    faq: [
      item({
        title: "Who is Shahan Ali (PROBOY)?",
        body: "Shahan Ali (PROBOY, proboy315, shahan315, itx_proboy) is a Full-Stack Developer and Frontend Engineer from Burewala, Punjab, Pakistan. He currently studies ICS at Govt Graduate College Burewala and builds React & Node.js web apps, the open-source ProBoy-MD WhatsApp bot, Shopify Liquid themes, and Gemini AI tools.",
      }),
      item({
        title: "What services does Shahan Ali (PROBOY) offer?",
        body: "Four primary commercial services: React & Node.js Full-Stack Development, Shopify Liquid & E-commerce Development, WhatsApp Bot Development (Node.js & Baileys), and Gemini AI & API Automation, supported by dedicated Frontend Engineering (React, TypeScript, Tailwind CSS, accessibility, and Web Performance optimization).",
      }),
      item({
        title: "What is ProBoy-MD and how is it built?",
        body: "ProBoy-MD is an open-source WhatsApp Multi-Device bot built on Node.js and Baileys (unofficial WhatsApp Web protocol, separate from the official WhatsApp Business Platform). Source inspection confirms 224 JavaScript command files, pairing-code login, role gates, and modular command loading.",
      }),
      item({
        title: "How do you price a project?",
        body: "For projects that fit free-tier limits, you pay only the project-based development fee, with no recurring hosting or database bill. Any paid service or usage limit is flagged before work starts.",
      }),
      item({
        title: "How can I contact or hire Shahan Ali?",
        body: "Use the form on this page, email shahanali.dev@gmail.com, or send a WhatsApp message to +92 326 1684315. Include your goal, timeline and any existing site or repository.",
      }),
    ],
  },
};

/**
 * Curated content the generator suggests from.
 *
 * These are prompts, not facts: every value is copied into the owner's draft
 * and stays fully editable. Nothing is sent anywhere — suggestions are local
 * lookups, so we never claim they are "AI generated".
 */
import type { AccentId, IconName, SocialPlatform } from "./types";

export type Accent = { id: AccentId; label: string; hex: string; rgb: string; hex2: string; rgb2: string };

export const ACCENTS: Accent[] = [
  { id: "violet", label: "Violet", hex: "#8b3cf7", rgb: "139 60 247", hex2: "#c084fc", rgb2: "192 132 252" },
  { id: "aurora", label: "Aurora", hex: "#4f7cff", rgb: "79 124 255", hex2: "#38e8d0", rgb2: "56 232 208" },
  { id: "ember", label: "Ember", hex: "#ff5a3c", rgb: "255 90 60", hex2: "#ffb347", rgb2: "255 179 71" },
  { id: "rose", label: "Rose", hex: "#e8479b", rgb: "232 71 155", hex2: "#ff9ad5", rgb2: "255 154 213" },
  { id: "emerald", label: "Emerald", hex: "#10b981", rgb: "16 185 129", hex2: "#7df0c0", rgb2: "125 240 192" },
  { id: "gold", label: "Gold", hex: "#d9a441", rgb: "217 164 65", hex2: "#ffe08a", rgb2: "255 224 138" },
];

export const DEFAULT_ACCENT: AccentId = "violet";

export function accentOf(id: AccentId): Accent {
  return ACCENTS.find((a) => a.id === id) ?? ACCENTS[0];
}

/** "a", "a and b", "a, b and c" */
export function listWords(items: string[]): string {
  const clean = items.map((i) => i.trim()).filter(Boolean);
  if (clean.length <= 1) return clean[0] ?? "";
  if (clean.length === 2) return `${clean[0]} and ${clean[1]}`;
  return `${clean.slice(0, -1).join(", ")} and ${clean[clean.length - 1]}`;
}

export function whereIn(location: string): string {
  const l = location.trim().replace(/[,\s]+$/, "");
  return l ? ` based in ${l}` : "";
}

export const AVAILABILITY: string[] = [
  "Open to work",
  "Open to freelance",
  "Open to collaborations",
  "Building something new",
  "Not looking right now",
];

export const MOTTOS: string[] = [
  "Dream big. Build bigger. ⚡",
  "Quiet work. Loud results.",
  "Stay curious. Ship things.",
  "Show the work. Let it speak.",
  "Small steps, every single day.",
  "Design with intent. Build with care.",
];

export type TemplateVars = { name: string; role: string; location: string; skills: string[] };

export type Template = {
  id: string;
  label: string;
  blurb: string;
  icon: IconName;
  accent: AccentId;
  banner: string;
  /** Used in generated headlines and bios: "turning ideas into ___". */
  focus: string;
  roles: string[];
  skills: string[];
  motto: string;
  headline: (v: TemplateVars) => string;
  bio: (v: TemplateVars) => string;
};

const toLabel = (v: TemplateVars) => v.name.trim() || "your name";

export const TEMPLATES: Template[] = [
  {
    id: "developer",
    label: "Developer",
    blurb: "Engineers who ship",
    icon: "code",
    accent: "violet",
    banner: "preset:banner",
    focus: "fast, dependable products",
    roles: [
      "Full-Stack Developer",
      "Front-End Developer",
      "Back-End Developer",
      "Mobile App Developer",
      "Shopify Developer",
      "WordPress Developer",
      "DevOps Engineer",
    ],
    skills: [
      "React",
      "TypeScript",
      "Next.js",
      "Node.js",
      "Tailwind CSS",
      "PostgreSQL",
      "REST APIs",
      "Git & GitHub",
      "Docker",
      "AWS",
    ],
    motto: "Dream big. Build bigger. ⚡",
    headline: (v) => `${v.role} who ships clean, dependable products`,
    bio: (v) =>
      `I'm ${toLabel(v)}, a ${v.role}${whereIn(v.location)}. I turn ideas into fast, reliable products that people actually enjoy using. My daily toolkit includes ${
        listWords(v.skills.slice(0, 3)) || "modern web technologies"
      }, and I care about clean code, clear communication and shipping on time.`,
  },
  {
    id: "designer",
    label: "Designer",
    blurb: "Designers & art directors",
    icon: "palette",
    accent: "rose",
    banner: "preset:rose",
    focus: "clear, human interfaces",
    roles: [
      "Product Designer",
      "UI/UX Designer",
      "Brand Designer",
      "Graphic Designer",
      "Web Designer",
      "Motion Designer",
    ],
    skills: [
      "Figma",
      "UI Design",
      "UX Research",
      "Design Systems",
      "Prototyping",
      "Branding",
      "Webflow",
      "Framer",
      "Typography",
      "Accessibility",
    ],
    motto: "Design with intent. Build with care.",
    headline: (v) => `${v.role} turning messy problems into clear interfaces`,
    bio: (v) =>
      `I'm ${toLabel(v)}, a ${v.role}${whereIn(v.location)}. I turn half-formed ideas into interfaces people understand at first glance. I work with ${
        listWords(v.skills.slice(0, 3)) || "type, colour and layout"
      }, and I sweat the small details that make a product feel effortless.`,
  },
  {
    id: "creator",
    label: "Creator",
    blurb: "Content makers & artists",
    icon: "sparkles",
    accent: "ember",
    banner: "preset:storm",
    focus: "stories people want to share",
    roles: [
      "Content Creator",
      "Video Editor",
      "Photographer",
      "Music Producer",
      "Illustrator",
      "Copywriter",
      "Social Media Manager",
    ],
    skills: [
      "Storytelling",
      "Video Editing",
      "Photography",
      "Premiere Pro",
      "Canva",
      "Copywriting",
      "Short-form Video",
      "Community Building",
      "Brand Voice",
    ],
    motto: "Show the work. Let it speak.",
    headline: (v) => `${v.role} making things people want to share`,
    bio: (v) =>
      `I'm ${toLabel(v)}, a ${v.role}${whereIn(v.location)}. I make things people want to watch, read and share — and I help brands find a voice that sounds like them. You'll usually find me with ${
        listWords(v.skills.slice(0, 3)) || "a camera and a deadline"
      }.`,
  },
  {
    id: "founder",
    label: "Founder",
    blurb: "Founders & operators",
    icon: "rocket",
    accent: "aurora",
    banner: "preset:banner",
    focus: "products that go from sketch to scale",
    roles: ["Founder", "Co-Founder", "Product Manager", "Indie Hacker", "Startup Operator", "Consultant"],
    skills: [
      "Product Strategy",
      "Growth",
      "Leadership",
      "Fundraising",
      "Go-to-Market",
      "Analytics",
      "Sales",
      "Public Speaking",
      "Operations",
    ],
    motto: "Quiet work. Loud results.",
    headline: (v) => `${v.role} building things worth talking about`,
    bio: (v) =>
      `I'm ${toLabel(v)}, a ${v.role}${whereIn(v.location)}. I build and grow products from first sketch to real customers. I work at the intersection of ${
        listWords(v.skills.slice(0, 3)) || "product, growth and people"
      }, and I believe clarity beats complexity every time.`,
  },
  {
    id: "student",
    label: "Student",
    blurb: "Students & early careers",
    icon: "target",
    accent: "emerald",
    banner: "preset:moon",
    focus: "learning by building real things",
    roles: [
      "Computer Science Student",
      "Software Engineering Student",
      "Design Student",
      "Business Student",
      "Data Science Student",
      "Recent Graduate",
    ],
    skills: [
      "Python",
      "Java",
      "HTML & CSS",
      "Git & GitHub",
      "Problem Solving",
      "Teamwork",
      "Public Speaking",
      "Data Analysis",
    ],
    motto: "Small steps, every single day.",
    headline: (v) => `${v.role} building in public and learning fast`,
    bio: (v) =>
      `I'm ${toLabel(v)}, a ${v.role}${whereIn(v.location)}. I'm building my skills one project at a time and looking for internships and junior roles where I can learn fast and contribute from day one. Right now I'm sharpening ${
        listWords(v.skills.slice(0, 3)) || "my fundamentals"
      }.`,
  },
];

export const EXTRA_ROLES: string[] = [
  "AI Engineer",
  "Data Scientist",
  "Digital Marketer",
  "SEO Specialist",
  "Virtual Assistant",
  "Project Manager",
  "Teacher",
  "Researcher",
  "Freelancer",
];

export const ROLE_BANK: string[] = Array.from(
  new Set([...TEMPLATES.flatMap((t) => t.roles), ...EXTRA_ROLES]),
);

export const PLATFORMS: { id: SocialPlatform; hint: string }[] = [
  { id: "Website", hint: "yourdomain.com" },
  { id: "GitHub", hint: "github.com/yourname" },
  { id: "LinkedIn", hint: "linkedin.com/in/yourname" },
  { id: "X", hint: "x.com/yourname" },
  { id: "Instagram", hint: "instagram.com/yourname" },
  { id: "YouTube", hint: "youtube.com/@yourname" },
  { id: "Behance", hint: "behance.net/yourname" },
  { id: "Dribbble", hint: "dribbble.com/yourname" },
  { id: "Telegram", hint: "t.me/yourname" },
  { id: "WhatsApp", hint: "wa.me/923001234567" },
  { id: "Discord", hint: "discord.gg/invite-code" },
  { id: "Email", hint: "you@example.com" },
  { id: "Custom", hint: "any link you want to share" },
];

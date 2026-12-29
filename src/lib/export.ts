import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import type { DeployFile } from "@/lib/kinds";
import { BRAND, credit } from "@/lib/brand";
import { readImage } from "@/lib/store";
import { fitName, splitName } from "@/lib/fit";
import {
  LOOKS,
  TYPEFACES,
  lookVars,
  typeVars,
  type LookId,
  type TypefaceId,
} from "@/lib/looks";
import {
  canContact,
  hasAbout,
  paragraphs,
  stripWords,
  type PageData,
  type PageImage,
  type PageItem,
} from "@/lib/page";
import { SECTIONS } from "@/lib/sections";
import { readFontFile } from "@/lib/font-assets";
import { pageSchema, projectSchema } from "@/lib/schema-org";
import { metaDescription } from "@/lib/seo";

/** Which type files a look-and-typeface pair needs. */
const FONT_FILES = {
  grotesk: ["mona-sans-latin.woff2"],
  serif: ["newsreader-latin.woff2", "mona-sans-latin.woff2"],
  mono: ["martian-mono-latin.woff2", "mona-sans-latin.woff2"],
} satisfies Record<TypefaceId, string[]>;

const esc = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** Only http(s) and mailto addresses, so exported pages can't run a script. */
function href(value: string | null) {
  if (!value) return null;
  return /^(https?:|mailto:)/i.test(value) ? esc(value) : null;
}

const attr = (name: string, value: string | null | undefined) =>
  value ? ` ${name}="${value}"` : "";

/** Reads the pictures a page uses: uploads from the database, others from disk. */
async function collectImages(data: PageData) {
  const used = [
    data.photo,
    ...Object.values(data.sections).flatMap((items) =>
      items.map((item) => item.image),
    ),
  ].filter((image): image is PageImage => Boolean(image));
  const files: DeployFile[] = [];
  /** src on the page -> path in the export, relative to the page's folder. */
  const paths = new Map<string, string>();
  for (const image of used) {
    if (paths.has(image.src)) continue;
    if (image.id) {
      const row = await readImage(image.id).catch(() => null);
      if (!row) continue;
      paths.set(image.src, `img/${image.id}.webp`);
      files.push({
        path: `img/${image.id}.webp`,
        content: row.data,
        binary: true,
      });
    } else if (image.src.startsWith("/")) {
      // A file shipped with the app, such as a project cover.
      const buffer = await readFile(
        path.join(process.cwd(), "public", image.src),
      ).catch(() => null);
      if (!buffer) continue;
      const name = image.src.replace(/^\/+/, "").replace(/\//g, "-");
      paths.set(image.src, `img/${name}`);
      files.push({ path: `img/${name}`, content: buffer.toString("base64"), binary: true });
    }
  }
  return { files, paths };
}

async function fontFiles(typeface: TypefaceId) {
  const files: DeployFile[] = [];
  for (const name of FONT_FILES[typeface]) {
    // Fonts live in the @fontsource npm packages (see font-assets.ts).
    // They were read from src/app/fonts/ before, a folder that never
    // existed in this repo, so every exported page silently shipped
    // without its fonts. Never read from src/app/fonts/ again.
    const content = await readFontFile(name).catch(() => null);
    if (content) {
      files.push({
        path: `fonts/${name}`,
        content: content.toString("base64"),
        binary: true,
      });
    }
  }
  return files;
}

/* ------------------------------------------------------------------ markup */

const CSS = `
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%;scroll-behavior:smooth;scroll-padding-top:5.5rem}
body{margin:0;background:var(--bg);color:var(--ink);font-family:var(--font-mona),ui-sans-serif,system-ui,sans-serif;
line-height:1.5;overflow-wrap:break-word;-webkit-font-smoothing:antialiased}
main :is(p,li,dd,dt,h1,h2,h3){overflow-wrap:anywhere}
img{max-width:100%;display:block}a{color:inherit}
:is(h1,h2,h3){margin:0;text-wrap:balance}
.shell{width:min(100% - 2*var(--gutter),76rem);margin-inline:auto}
.section{padding-block:4.5rem}
.display{font-family:var(--display);font-weight:var(--display-weight);font-stretch:var(--display-stretch);
letter-spacing:var(--display-tracking);line-height:1}
.heading{font-family:var(--display);font-weight:var(--display-weight);font-stretch:var(--display-stretch);
letter-spacing:calc(var(--display-tracking)*.55);line-height:1.15}
.muted{color:var(--muted)}.accent{color:var(--accent)}
.link{text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:.22em;
text-decoration-color:color-mix(in oklab,currentColor 45%,transparent)}
.link:hover{text-decoration-color:currentColor}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;min-height:2.9rem;padding:.65rem 1.3rem;
border:1px solid transparent;border-radius:.6rem;font-weight:650;text-decoration:none;font-size:1rem}
.btn-accent{background:var(--accent);color:var(--on-accent)}
.btn-line{border-color:var(--edge)}
.btn:hover{filter:brightness(1.06)}
.skip{position:absolute;left:.75rem;top:.75rem;z-index:30}
.skip:not(:focus){clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
header.bar{position:sticky;top:0;z-index:20;background:var(--bg);border-bottom:1px solid var(--line)}
header.bar .shell{display:flex;align-items:center;justify-content:space-between;gap:1.5rem;min-height:4.5rem}
header.bar nav{display:flex;gap:1.6rem;flex-wrap:wrap}
header.bar nav a{text-decoration:none;font-weight:500}
header.bar nav a:hover{text-decoration:underline;text-underline-offset:.3em}
.brand{font-family:var(--display);font-weight:var(--display-weight);font-size:1.25rem;letter-spacing:-.03em;text-decoration:none}
.hero{padding:3.5rem 0 4rem}
.status{display:flex;align-items:center;gap:.6rem;font-weight:500;margin:0 0 1.5rem}
.status i{width:.65rem;height:.65rem;border-radius:50%;background:#23a35d;flex:none}
.name-box{container-type:inline-size}
.name{font-family:var(--display);font-weight:var(--display-weight);letter-spacing:var(--display-tracking);
line-height:.94;margin:0;font-size:calc(var(--name-size)*1cqi);font-stretch:var(--name-stretch)}
.name span{display:block;white-space:nowrap}
.role{font-family:var(--display);font-weight:var(--display-weight);font-stretch:var(--display-stretch);
letter-spacing:calc(var(--display-tracking)*.55);font-size:clamp(1.4rem,2.4vw,2rem);margin:1.6rem 0 0;line-height:1.15}
.intro{font-size:1.15rem;line-height:1.65;color:var(--muted);max-width:34em;margin:1rem 0 0}
.actions{display:flex;flex-wrap:wrap;gap:.75rem;margin-top:2rem}
.links{display:flex;flex-wrap:wrap;gap:.4rem 1.5rem;margin:2.2rem 0 0;padding:0;list-style:none}
.photo{margin:2.5rem auto 0;max-width:34rem;border-radius:1rem;overflow:hidden;background:var(--line)}
.split{display:grid;gap:0}
.strip{background:var(--band-bg);color:var(--band-ink);overflow:hidden;padding:1.2rem 0;position:relative}
.strip .track{display:flex;width:max-content;animation:slide var(--dur,40s) linear infinite}
.strip ul{display:flex;list-style:none;margin:0;padding:0;flex:none}
.strip li{font-family:var(--display);font-weight:var(--display-weight);font-stretch:var(--display-stretch);
letter-spacing:calc(var(--display-tracking)*.55);white-space:nowrap;padding-right:2.5rem;font-size:1.5rem}
@keyframes slide{to{transform:translateX(-50%)}}
h2.big{font-family:var(--display);font-weight:var(--display-weight);font-stretch:var(--display-stretch);
letter-spacing:var(--display-tracking);font-size:clamp(2.25rem,5.2vw,4.25rem);line-height:1;margin:0}
.grid{display:grid;gap:3rem 2rem;margin-top:2.8rem}
.card{position:relative}
.card h3{font-family:var(--display);font-weight:var(--display-weight);font-stretch:var(--display-stretch);
letter-spacing:calc(var(--display-tracking)*.55);font-size:1.75rem;line-height:1.15;margin:0}
.card h3 a{text-decoration:none}
.card h3 a:hover{text-decoration:underline;text-underline-offset:.16em}
.cover{aspect-ratio:16/10;border-radius:.8rem;overflow:hidden;background:var(--line)}
.cover img{width:100%;height:100%;object-fit:cover}
.fallback{aspect-ratio:16/10;border-radius:.8rem;display:flex;align-items:flex-end;padding:6%;
background:var(--tint-bg);color:var(--tint-ink);container-type:inline-size;overflow:hidden}
.fallback span{font-family:var(--display);font-weight:var(--display-weight);font-stretch:var(--display-stretch);
letter-spacing:var(--display-tracking);line-height:1;font-size:11cqi}
.rows{margin-top:2.8rem;border-bottom:1px solid var(--line)}
.row{border-top:1px solid var(--line);padding:2rem 0;display:grid;gap:1.2rem 3rem}
.row h3{font-family:var(--display);font-weight:var(--display-weight);font-stretch:var(--display-stretch);
letter-spacing:calc(var(--display-tracking)*.55);font-size:clamp(1.6rem,2.6vw,2.25rem);margin:0;line-height:1.15}
dl.facts{margin:0;border-bottom:1px solid var(--line)}
dl.facts div{border-top:1px solid var(--line);padding:1rem 0}
dl.facts dt{color:var(--muted);margin:0}dl.facts dd{margin:.2rem 0 0;font-weight:500}
.stats{display:grid;gap:0;margin:2.8rem 0 0;border-bottom:1px solid var(--line)}
.stats div{display:flex;flex-wrap:wrap-reverse;align-items:baseline;justify-content:space-between;gap:.4rem 1rem;
border-top:1px solid var(--line);padding:1rem 0}
.stats dd{margin:0;font-family:var(--display);font-weight:var(--display-weight);font-stretch:var(--display-stretch);
letter-spacing:var(--display-tracking);font-size:clamp(2.25rem,10vw,3rem);line-height:1;color:var(--accent)}
.stats dt{margin:0;font-size:1.1rem}
ul.points{list-style:none;margin:1.4rem 0 0;padding:0;display:grid;gap:.6rem}
ul.points li{display:flex;gap:.7rem}
ul.points li:before{content:"";width:.55rem;height:.55rem;border-radius:50%;background:var(--accent);flex:none;margin-top:.55rem}
.tags{color:var(--muted);margin:.7rem 0 0}
form.contact{display:grid;gap:1.1rem;background:var(--base-bg);color:var(--base-ink);border-radius:1rem;padding:1.6rem}
form.contact label{display:block;font-weight:600;margin-bottom:.4rem}
form.contact :is(input,textarea,select){width:100%;padding:.7rem .85rem;border:1px solid var(--base-edge);
border-radius:.6rem;background:var(--base-field);color:var(--base-ink);font:inherit}
form.contact .btn{background:var(--base-accent);color:var(--base-on-accent);border:0}
footer{background:var(--band-bg);color:var(--band-ink);padding:2rem 0}
footer .shell{display:flex;flex-wrap:wrap;gap:.6rem 2rem;align-items:center;justify-content:space-between}
footer a{color:inherit}
@media(min-width:48rem){:root{--gutter:2.5rem}}
@media(min-width:60rem){
  .split{grid-template-columns:minmax(var(--gutter),1fr) minmax(0,44rem) minmax(0,32rem) minmax(0,1fr);
  min-height:min(48rem,calc(100svh - 9.5rem));align-items:center}
  .split>.copy{grid-column:2;padding-right:3.5rem}
  .split>.shot{grid-column:3/-1;align-self:stretch}
  .split .photo{margin:0;height:100%;max-width:none;border-radius:0}
  .split .photo img{width:100%;height:100%;object-fit:cover;object-position:50% 20%}
  .row{grid-template-columns:minmax(0,5fr) minmax(0,7fr)}
  .row.three{grid-template-columns:2fr 4fr 6fr}
  .about{grid-template-columns:minmax(0,7fr) minmax(0,4fr);gap:3rem}
  .contact-wrap{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:3rem;align-items:start}
  .tools{grid-template-columns:repeat(auto-fit,minmax(17rem,1fr));gap:3rem}
}
@media(prefers-reduced-motion:reduce){.strip .track{animation:none}.strip{overflow-x:auto}}
/* Aura look (keep in sync with src/app/globals.css) */
[data-look="aura"] body{background-image:radial-gradient(52rem 32rem at 10% -8%,rgba(124,58,237,.30),transparent 65%),radial-gradient(44rem 30rem at 94% 2%,rgba(168,85,247,.22),transparent 65%),radial-gradient(46rem 32rem at 50% 112%,rgba(124,58,237,.18),transparent 65%)}
[data-look="aura"] .card,[data-look="aura"] .row,[data-look="aura"] .cover,[data-look="aura"] .fallback{border:1px solid rgba(255,255,255,.14);box-shadow:0 24px 60px -24px rgba(0,0,0,.65)}
[data-look="aura"] .name{text-shadow:0 0 44px rgba(168,85,247,.5)}
[data-look="aura"] .btn-accent{box-shadow:0 12px 36px -10px rgba(168,85,247,.75)}
`;

/**
 * The variables a page needs, as one CSS declaration block. They are the same
 * values the app uses, so an exported page looks like the page in the app.
 */
function variables(data: PageData) {
  const style = {
    ...lookVars(data.look, data.accent),
    ...typeVars(data.typeface),
  } as Record<string, string>;
  const name = fitName(data.name, data.typeface).style as Record<string, string>;
  const displayFace =
    data.typeface === "serif"
      ? '"Newsreader","Mona"'
      : data.typeface === "mono"
        ? '"Martian","Mona"'
        : '"Mona",ui-sans-serif,system-ui,sans-serif';
  return [
    Object.entries(style)
      .filter(([key]) => key.startsWith("--"))
      .map(([key, value]) => `${key}:${value}`)
      .join(";"),
    `--gutter:1.25rem`,
    `--font-mona:"Mona"`,
    // The heading face. Every .display/.heading/.name rule reads this.
    `--display:${displayFace}`,
    // The name is sized as a share of its own line, worked out in fit.ts.
    `--name-size:${name["--stack-size"] ?? 26}`,
    `--name-stretch:${name["--stack-stretch"] ?? "100%"}`,
  ].join(";");
}

/** Emits @font-face rules for the files being pushed with the page. */
function fontFaces(typeface: TypefaceId, depth: number) {
  const base = `${depth ? "../" : ""}fonts/`;
  const faces: string[] = [`@font-face{font-family:"Mona";src:url("${base}mona-sans-latin.woff2") format("woff2-variations");font-weight:200 900;font-stretch:75% 125%;font-display:swap}`];
  const meta: Record<string, string> = {
    serif: `"Newsreader";src:url("${base}newsreader-latin.woff2") format("woff2-variations");font-weight:200 800`,
    mono: `"Martian";src:url("${base}martian-mono-latin.woff2") format("woff2-variations");font-weight:100 800;font-stretch:75% 112.5%`,
  };
  if (typeface !== "grotesk") {
    faces.push(`@font-face{font-family:${meta[typeface]};font-display:swap}`);
  }
  return faces.join("\n");
}

function navLinks(data: PageData, depth: number) {
  const prefix = depth ? "../" : "";
  const links = [
    ...(hasAbout(data) ? [{ id: "about", label: "About" }] : []),
    ...SECTIONS.filter((section) => data.sections[section.kind].length > 0).map(
      (section) => ({ id: section.anchor, label: section.nav }),
    ),
  ];
  return links
    .map(
      (link) =>
        `<a href="${prefix}#${link.id}"${link.id === "work" ? "" : ""}>${esc(link.label)}</a>`,
    )
    .join("");
}

function itemMeta(item: PageItem) {
  return esc([item.subtitle, item.period].filter(Boolean).join(", "));
}

function cover(item: PageItem, src: string | null, index: number) {
  if (src) {
    return `<div class="cover"><img src="${esc(src)}" alt="" loading="lazy" width="${item.image?.width ?? 1600}" height="${item.image?.height ?? 1000}"></div>`;
  }
  const tone = ["band", "loud", "tint"][index % 3];
  return `<div class="fallback" data-tone="${tone}"><span>${esc(item.title)}</span></div>`;
}

function projectCard(data: PageData, item: PageItem, src: string | null, index: number, depth: number) {
  const link = item.slug ? `${depth ? "../" : ""}${esc(item.slug)}/` : href(item.linkUrl);
  const title = link ? `<a href="${esc(link)}">${esc(item.title)}</a>` : esc(item.title);
  const tags = item.tags.length
    ? `<p class="tags">Built with ${esc(item.tags.join(", "))}</p>`
    : "";
  return `<article class="card">${cover(item, src, index)}
<div style="margin-top:1.2rem"><h3>${title}</h3>
${itemMeta(item) ? `<p class="muted" style="margin:.4rem 0 0">${itemMeta(item)}</p>` : ""}
<p style="margin:.8rem 0 0;font-size:1.1rem;line-height:1.6">${esc(item.summary)}</p>${tags}</div></article>`;
}

/* ------------------------------------------------------------------ export */

/**
 * Builds the files for one portfolio: an index page, a page per project, the
 * pictures and the fonts. Everything is relative, so the folder works on
 * GitHub Pages, any static host, or straight off the disk.
 */
export async function exportSite(
  data: PageData,
  /**
   * `dir` is the folder in the repository. With `flatten`, paths come back
   * relative to the page itself, which is what the preview route serves.
   */
  options: {
    origin: string;
    dir: string;
    flatten?: boolean;
    /**
     * Absolute GitHub Pages URL of this profile's folder, e.g.
     * https://owner.github.io/repo/site/name — used for the exported
     * sitemap.xml/robots.txt so they point at the pages host. Defaults to
     * the canonical app URL (used by the preview route).
     */
    liveBase?: string;
  },
): Promise<DeployFile[]> {
  const prefix = options.flatten
    ? ""
    : `${options.dir}/${data.basePath.slice(1)}/`;
  const { files: pictureFiles, paths } = await collectImages(data);
  const fonts = await fontFiles(data.typeface);
  const src = (image: PageImage | null, depth: number) => {
    if (!image) return null;
    const local = paths.get(image.src);
    return local ? `${depth ? "../" : ""}${local}` : image.src;
  };

  const pages: DeployFile[] = [];
  const title = data.role ? `${data.name}, ${data.role}` : data.name;
  const description = metaDescription(data.intro || data.statement || `${data.name}'s portfolio`);
  const look = LOOKS[data.look];

  const shell = (opts: {
    depth: number;
    title: string;
    description: string;
    canonical: string;
    body: string;
    /** Absolute og:image URL, when the page has a photo. */
    image?: string | null;
    /** JSON-LD nodes describing exactly what this HTML shows. */
    schema?: Record<string, unknown>[];
  }) => {
    const css = variables(data);
    const ld = (opts.schema ?? [])
      .map((node) => `<script type="application/ld+json">${JSON.stringify(node).replace(/</g, "\\u003c")}</script>`)
      .join("\n");
    return `<!doctype html>
<!--
  ============================================================
  AI / DEVELOPER NOTE — READ THIS BEFORE EDITING THIS PAGE
  This file is GENERATED by the ${BRAND.product} ${BRAND.productWord} static
  export (src/lib/export.ts in the generator repository). Do not hand-edit
  it: the next export overwrites it. To change this page, edit the source
  profile in the generator app, re-export, and push again.
  Generator app docs: README.md + docs/AI_NOTES.md (append-only log).
  ============================================================
-->
<html lang="en" data-look="${data.look}" data-type="${data.typeface}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(opts.title)}</title>
<meta name="description" content="${esc(opts.description)}">
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">
<link rel="canonical" href="${esc(opts.canonical)}">
<meta name="generator" content="${BRAND.product} ${BRAND.productWord} by ${BRAND.author}">
<meta property="og:type" content="profile">
<meta property="og:title" content="${esc(opts.title)}">
<meta property="og:description" content="${esc(opts.description)}">
<meta property="og:url" content="${esc(opts.canonical)}">${opts.image ? `
<meta property="og:image" content="${esc(opts.image)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(opts.title)}">
<meta name="twitter:description" content="${esc(opts.description)}">
<meta name="twitter:image" content="${esc(opts.image)}">` : ""}
<meta name="theme-color" content="${look.bg}">${ld ? `
${ld}` : ""}
<style>
${fontFaces(data.typeface, opts.depth)}
:root{${css}}
${CSS}
</style>
</head>
<body>
<a class="btn btn-accent skip" href="#content">Skip to content</a>
${opts.body}
</body>
</html>
`;
  };

  const header = (depth: number) => `<header class="bar"><div class="shell">
<a class="brand" href="${depth ? "../" : "#content"}">${esc(data.name)}<span class="accent">.</span></a>
<nav aria-label="Sections">${navLinks(data, depth)}</nav>
${canContact(data) ? `<a class="btn btn-accent" href="${depth ? "../" : ""}#contact">Get in touch</a>` : ""}
</div></header>`;

  const footer = `<footer><div class="shell">
<p style="margin:0">© ${new Date().getFullYear()} ${esc(data.name)}</p>
<p style="margin:0" class="muted">This page was made with ${esc(BRAND.product)} ${esc(BRAND.productWord)}. This tool was developed by <a class="link" href="${BRAND.site}" rel="author" style="color:inherit">${esc(BRAND.author)} (${esc(BRAND.authorAlias)})</a> · ${esc(BRAND.site.replace(/^https?:\/\//, ""))}</p>
</div></footer>`;

  /* ---- the main page ---- */
  const name = fitName(data.name, data.typeface);
  const nameHtml = name.lines
    .map(
      (line, i) =>
        `<span>${esc(line)}${i === name.lines.length - 1 ? '<i class="accent" style="font-style:normal">.</i>' : ""}</span>`,
    )
    .join("");

  const words = stripWords(data);
  const strip = words.length
    ? `<div class="strip" style="--dur:${words.length * 3.2}s"><div class="track">${
        [0, 1]
          .map(
            (half) =>
              `<ul${half ? ' aria-hidden="true"' : ""}>${words
                .map((word) => `<li>${esc(word)}<span class="accent">.</span></li>`)
                .join("")}</ul>`,
          )
          .join("")
      }</div></div>`
    : "";

  const hero = data.photo
    ? `<section class="hero split"><div class="copy shell">
${data.availability ? `<p class="status"><i></i>${esc(data.availability)}</p>` : ""}
<div class="name-box"><h1 class="name">${nameHtml}</h1></div>
${data.role ? `<p class="role">${esc(data.role)}</p>` : ""}
${data.intro ? `<p class="intro">${esc(data.intro)}</p>` : ""}
${heroActions(data)}${heroLinks(data, 0)}</div>
<div class="shot"><div class="photo"><img src="${esc(src(data.photo, 0) ?? "")}" alt="Portrait of ${esc(data.name)}" width="${data.photo.width}" height="${data.photo.height}"></div></div></section>`
    : `<section class="hero"><div class="shell">
${data.availability ? `<p class="status"><i></i>${esc(data.availability)}</p>` : ""}
<div class="name-box"><h1 class="name">${nameHtml}</h1></div>
${data.role ? `<p class="role">${esc(data.role)}</p>` : ""}
${data.intro ? `<p class="intro">${esc(data.intro)}</p>` : ""}
${heroActions(data)}${heroLinks(data, 0)}</div></section>`;

  const about = hasAbout(data)
    ? `<section class="section" id="about"><div class="shell about">
<div><h2 class="big">${esc(data.headings.about)}</h2>
${data.statement ? `<p style="margin:1.8rem 0 0;font-size:1.5rem;line-height:1.35;font-weight:600">${esc(data.statement)}</p>` : ""}
${paragraphs(data.about)
  .map((part) => `<p style="margin:1.2rem 0 0;font-size:1.1rem;line-height:1.7;max-width:62ch">${esc(part)}</p>`)
  .join("")}</div>
${
  data.stats.length || data.location
    ? `<dl class="stats">${data.stats
        .map(
          (stat) =>
            `<div><dt>${esc(stat.label)}</dt><dd>${esc(stat.value)}</dd></div>`,
        )
        .join("")}${
        data.location
          ? `<div><dt>Based in</dt><dd style="font-size:1.1rem;font-family:inherit;font-stretch:normal;letter-spacing:0;color:var(--ink)">${esc(data.location)}</dd></div>`
          : ""
      }</dl>`
    : ""
}
</div></section>`
    : "";

  const projects = data.sections.project;
  const work = projects.length
    ? `<section class="section" id="work"><div class="shell">
<h2 class="big">${esc(data.headings.project)}</h2>
<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,20rem),1fr))">
${projects
  .map((item, i) => projectCard(data, item, src(item.image, 0), i, 0))
  .join("")}
</div></div></section>`
    : "";

  const services = data.sections.service;
  const servicesHtml = services.length
    ? `<section class="section" id="services" style="background:var(--band-bg);color:var(--band-ink);--bg:var(--band-bg);--ink:var(--band-ink);--muted:var(--band-muted);--line:var(--band-line);--edge:var(--band-edge);--accent:var(--band-accent);--on-accent:var(--band-on-accent)"><div class="shell">
<h2 class="big">${esc(data.headings.service)}</h2>
<div class="rows">${services
      .map(
        (service) => `<article class="row"><div>
<h3>${esc(service.title)}</h3>
${service.subtitle ? `<p class="accent" style="margin:.5rem 0 0">${esc(service.subtitle)}</p>` : ""}</div>
<div><p style="margin:0;font-size:1.15rem;line-height:1.65">${esc(service.summary)}</p>
${service.highlights.length ? `<ul class="points">${service.highlights.map((line) => `<li>${esc(line)}</li>`).join("")}</ul>` : ""}
${service.tags.length ? `<p class="tags">${esc(service.tags.join(", "))}</p>` : ""}
${canContact(data) ? `<p style="margin:1.2rem 0 0"><a class="link" href="#contact" data-topic="${esc(service.title)}">Ask about this</a></p>` : ""}
</div></article>`,
      )
      .join("")}</div></div></section>`
    : "";

  const roles = data.sections.experience;
  const experience = roles.length
    ? `<section class="section" id="experience"><div class="shell">
<h2 class="big">${esc(data.headings.experience)}</h2>
<div class="rows">${roles
      .map(
        (role) => `<article class="row three">
<p class="muted" style="margin:0">${esc(role.period)}</p>
<div><h3 style="font-size:1.35rem">${esc(role.title)}</h3>
<p style="margin:.3rem 0 0">${
          href(role.linkUrl)
            ? `<a class="link" href="${href(role.linkUrl)}" rel="noopener">${esc(role.subtitle)}</a>`
            : esc(role.subtitle)
        }</p></div>
<div>${paragraphs(role.summary)
  .map((part) => `<p style="margin:0 0 .6rem;font-size:1.08rem;line-height:1.65">${esc(part)}</p>`)
  .join("")}</div></article>`,
      )
      .join("")}</div></div></section>`
    : "";

  const groups = data.sections.skill;
  const toolkit = groups.length
    ? `<section class="section" id="toolkit" style="background:var(--tint-bg);color:var(--tint-ink);--bg:var(--tint-bg);--ink:var(--tint-ink);--muted:var(--tint-muted);--line:var(--tint-line);--accent:var(--tint-accent)"><div class="shell">
<h2 class="big">${esc(data.headings.skill)}</h2>
<div class="grid tools">${groups
      .map(
        (group) => `<div><h3 class="heading" style="font-size:1.5rem">${esc(group.title)}</h3>
<ul style="list-style:none;margin:1rem 0 0;padding:0;border-bottom:1px solid var(--line)">
${group.tags.map((skill) => `<li style="border-top:1px solid var(--line);padding:.6rem 0;font-size:1.08rem">${esc(skill)}</li>`).join("")}
</ul></div>`,
      )
      .join("")}</div></div></section>`
    : "";

  const credentials = data.sections.credential;
  const credentialHtml = credentials.length
    ? `<section class="section" id="credentials"><div class="shell">
<h2 class="big">${esc(data.headings.credential)}</h2>
<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,20rem),1fr))">
${credentials
  .map(
    (item) => `<article class="card" style="border-top:2px solid var(--ink);padding-top:1.4rem">
${src(item.image, 0) ? `<div class="cover" style="margin-bottom:1.2rem;aspect-ratio:auto"><img src="${esc(src(item.image, 0) ?? "")}" alt="${esc(item.title)}" style="height:auto;object-fit:contain"></div>` : ""}
<h3 style="font-size:1.5rem">${esc(item.title)}</h3>
${itemMeta(item) ? `<p class="muted" style="margin:.4rem 0 0">${itemMeta(item)}</p>` : ""}
${item.summary ? `<p style="margin:.8rem 0 0;font-size:1.08rem;line-height:1.65">${esc(item.summary)}</p>` : ""}
${href(item.linkUrl) ? `<p style="margin:1rem 0 0"><a class="link" href="${href(item.linkUrl)}" rel="noopener">Check this credential</a></p>` : ""}
</article>`,
  )
  .join("")}
</div></div></section>`
    : "";

  const questions = data.sections.faq;
  const faq = questions.length
    ? `<section class="section" id="questions" style="background:var(--tint-bg);color:var(--tint-ink);--bg:var(--tint-bg);--ink:var(--tint-ink);--muted:var(--tint-muted);--line:var(--tint-line)"><div class="shell about">
<h2 class="big">${esc(data.headings.faq)}</h2>
<div class="rows" style="margin-top:0">${questions
      .map(
        (question) => `<article class="row" style="grid-template-columns:1fr;padding:1.6rem 0">
<h3 class="heading" style="font-size:1.3rem">${esc(question.title)}</h3>
<div>${paragraphs(question.body)
  .map((part) => `<p style="margin:.6rem 0 0;font-size:1.08rem;line-height:1.65;max-width:60ch">${esc(part)}</p>`)
  .join("")}</div></article>`,
      )
      .join("")}</div></div></section>`
    : "";

  const contact = canContact(data)
    ? `<section class="section" id="contact" style="background:var(--loud-bg);color:var(--loud-ink);--bg:var(--loud-bg);--ink:var(--loud-ink);--muted:var(--loud-muted);--accent:var(--loud-accent)"><div class="shell contact-wrap">
<div><h2 class="big" style="font-size:clamp(2.5rem,7vw,5rem)">${esc(data.headings.contact)}</h2>
${data.contactEmail ? `<p style="margin:1.6rem 0 0;font-size:1.2rem">${data.contactForm ? "Or write to " : ""}<a class="link" href="mailto:${esc(data.contactEmail)}" style="font-weight:600">${esc(data.contactEmail)}</a></p>` : ""}</div>
${
  data.contactForm
    ? `<form class="contact" action="${esc(options.origin)}/api/contact" method="post">
<input type="hidden" name="handle" value="${esc(data.basePath.slice(1))}">
<div><label for="c-name">Your name</label><input id="c-name" name="name" required maxlength="80" autocomplete="name"></div>
<div><label for="c-email">Your email</label><input id="c-email" name="email" type="email" required maxlength="254" autocomplete="email"></div>
${
  data.sections.service.length
    ? `<div><label for="c-topic">What&rsquo;s it about?</label><select id="c-topic" name="topic">${data.sections.service
        .map((service) => `<option>${esc(service.title)}</option>`)
        .join("")}<option>Something else</option></select></div>`
    : ""
}
<div><label for="c-body">Your message</label><textarea id="c-body" name="body" rows="5" required maxlength="4000"></textarea></div>
<input type="text" name="leave_this_empty" style="position:absolute;left:-9999px" tabindex="-1" autocomplete="off" aria-hidden="true">
<button class="btn" type="submit">Send message</button>
<p style="margin:0;font-size:.9rem;color:var(--base-muted)">Goes to the inbox on ${esc(BRAND.product)} ${esc(BRAND.productWord)}.</p>
</form>`
    : ""
}
</div></section>`
    : "";

  const canonical = `${options.origin}/${data.basePath.slice(1)}/`;
  const liveBase = (options.liveBase ?? canonical).replace(/\/$/, "");
  const photoPath = data.photo ? src(data.photo, 0) : null;
  pages.push({
    path: "index.html",
    content: shell({
      depth: 0,
      title,
      description,
      canonical,
      image: photoPath ? `${liveBase}/${photoPath.replace(/^\.\.\//, "")}` : null,
      schema: pageSchema(data, options.origin),
      body: `${header(0)}<main id="content">${hero}${strip}${about}${work}${servicesHtml}${experience}${toolkit}${credentialHtml}${faq}${contact}</main>${footer}
<script>
// "Ask about this" picks the service in the contact form before jumping to it.
document.querySelectorAll('a[data-topic]').forEach(function (link) {
  link.addEventListener('click', function () {
    var select = document.querySelector('#contact select[name="topic"]');
    if (select) select.value = link.getAttribute('data-topic');
  });
});
</script>`,
    }),
  });

  /* ---- one page per project ---- */
  for (const [index, project] of data.sections.project.entries()) {
    if (!project.slug) continue;
    const facts = [
      { label: "Type", value: project.subtitle },
      { label: "Year", value: project.period },
      { label: "Built with", value: project.tags.join(", ") },
    ].filter((fact) => fact.value);
    const next = data.sections.project[(index + 1) % data.sections.project.length];

    const projectImg = src(project.image, 1);
    pages.push({
      path: `${project.slug}/index.html`,
      content: shell({
        depth: 1,
        title: `${project.title} by ${data.name}`,
        description: metaDescription(project.summary || `${project.title} by ${data.name}`),
        canonical: `${canonical}${project.slug}/`,
        image: projectImg ? `${liveBase}/${projectImg.replace(/^(\.\.\/)+/, "")}` : null,
        schema: projectSchema(data, project, options.origin),
        body: `${header(1)}<main id="content">
<article><header class="shell" style="padding:2.5rem 0">
<a class="link" href="../#work">← All work</a>
<h1 class="display" style="font-size:clamp(2.5rem,8vw,6rem);margin:1.8rem 0 0;overflow-wrap:anywhere">${esc(project.title)}</h1>
<div style="display:grid;gap:1.6rem;margin-top:1.6rem;align-items:end" class="row">
<p style="margin:0;font-size:1.25rem;line-height:1.6">${esc(project.summary)}</p>
<div style="display:flex;flex-wrap:wrap;gap:.75rem">
${href(project.linkUrl) ? `<a class="btn btn-accent" href="${href(project.linkUrl)}" rel="noopener">Open the live version ↗</a>` : ""}
${href(project.sourceUrl) ? `<a class="btn btn-line" href="${href(project.sourceUrl)}" rel="noopener">Source code ↗</a>` : ""}
</div></div></header>
${src(project.image, 1) ? `<div class="shell"><img src="${esc(src(project.image, 1) ?? "")}" alt="${esc(project.title)} cover" style="width:100%;border-radius:.8rem;background:var(--line)"></div>` : ""}
<div class="shell row" style="padding:3rem 0;align-items:start">
${facts.length ? `<dl class="facts">${facts.map((fact) => `<div><dt>${esc(fact.label)}</dt><dd>${esc(fact.value)}</dd></div>`).join("")}</dl>` : "<span></span>"}
<div>${paragraphs(project.body)
  .map((part) => `<p style="margin:0 0 1.1rem;font-size:1.15rem;line-height:1.7">${esc(part)}</p>`)
  .join("")}
${project.highlights.length ? `<ul class="points">${project.highlights.map((line) => `<li style="font-weight:500">${esc(line)}</li>`).join("")}</ul>` : ""}
</div></div></article>
${
  next && next.slug && next.slug !== project.slug
    ? `<a href="../${esc(next.slug)}/" style="display:block;text-decoration:none;background:var(--tint-bg);color:var(--tint-ink)"><div class="shell" style="display:flex;align-items:center;justify-content:space-between;gap:2rem;padding:3rem 0">
<div><p class="muted" style="margin:0">Next project</p><p class="display" style="font-size:clamp(2rem,5vw,3.5rem);margin:.6rem 0 0">${esc(next.title)}</p></div>
<span class="accent" style="font-size:2.5rem">→</span></div></a>`
    : ""
}
</main>${footer}`,
      }),
    });
  }

  /* ---- discovery files, so the GitHub Pages copy is findable on its own ---- */
  const xml = (value: string) =>
    value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const projectUrls = data.sections.project
    .filter((project) => project.slug)
    .map((project) => `${liveBase}/${project.slug}/`);
  const sitemapBody = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${xml(`${liveBase}/`)}</loc>${data.updatedAt ? `<lastmod>${xml(data.updatedAt.slice(0, 10))}</lastmod>` : ""}</url>
${projectUrls.map((url) => `  <url><loc>${xml(url)}</loc></url>`).join("\n")}
</urlset>
`;
  const robotsBody = `User-agent: *
Allow: /

Sitemap: ${liveBase}/sitemap.xml
`;
  const plain = (value: string) => value.replace(/\s+/g, " ").trim();
  const llmsBody = `# ${plain(data.name)}${data.role ? ` — ${plain(data.role)}` : ""}

> ${plain(description)}

${plain(data.about || data.intro || data.statement || "")}

## Pages
- Profile: ${liveBase}/
${projectUrls.map((url) => `- ${url}`).join("\n")}

## Services
${data.sections.service.map((item) => `- ${plain(item.title)}: ${plain(item.summary)}`).join("\n") || "- (none listed)"}

## Contact
${data.contactEmail ? `- ${plain(data.contactEmail)}` : ""}
- Profile on ${BRAND.product} ${BRAND.productWord}: ${canonical}

Generated by ${BRAND.product} ${BRAND.productWord} (developed by ${BRAND.author} — ${BRAND.site}).
`;
  pages.push(
    { path: "sitemap.xml", content: sitemapBody },
    { path: "robots.txt", content: robotsBody },
    { path: "llms.txt", content: llmsBody },
  );

  return [...pages, ...pictureFiles, ...fonts].map((file) => ({
    ...file,
    path: `${prefix}${file.path}`,
  }));
}

function heroActions(data: PageData) {
  const main = data.sections.project.length
    ? { href: "#work", label: "See my work" }
    : data.sections.service.length
      ? { href: "#services", label: "What I offer" }
      : null;
  if (!main && !canContact(data)) return "";
  return `<div class="actions">${
    main ? `<a class="btn btn-accent" href="${main.href}">${main.label} ↓</a>` : ""
  }${canContact(data) ? `<a class="btn ${main ? "btn-line" : "btn-accent"}" href="#contact">Get in touch</a>` : ""}</div>`;
}

function heroLinks(data: PageData, depth: number) {
  if (!data.links.length) return "";
  return `<ul class="links">${data.links
    .map(
      (link) =>
        `<li><a class="link" href="${href(link.url) ?? "#"}" rel="me noopener" style="font-weight:500">${esc(link.label)} ↗</a></li>`,
    )
    .join("")}</ul>`;
}

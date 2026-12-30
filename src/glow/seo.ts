/**
 * Per-view document metadata for the single-page preview.
 *
 * index.html ships indexable defaults (title, description, Open Graph, Twitter,
 * robots). Each view then refines the same tags — the canonical points at the
 * document URL without the hash fragment, because hash routes are one document
 * to a crawler. JSON-LD is added only for content the view actually renders,
 * and removed again when leaving the view so two graphs never pile up.
 */
import { useEffect } from "react";
import { truncate } from "./suggest";

type SeoInput = { title: string; description: string; jsonLd?: unknown; noindex?: boolean };

function upsertMeta(attribute: "name" | "property", key: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attribute, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertCanonical(href: string): void {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", "canonical");
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

const JSONLD_SELECTOR = 'script[data-starlight-jsonld="true"]';

export function useSeo({ title, description, jsonLd, noindex = false }: SeoInput): void {
  const desc = truncate(description, 158);
  const ld = jsonLd ? JSON.stringify(jsonLd) : "";

  useEffect(() => {
    document.title = title;
    const canonical = `${window.location.origin}${window.location.pathname}${window.location.search}`;
    upsertMeta("name", "description", desc);
    upsertMeta("name", "robots", noindex ? "noindex,follow" : "index,follow");
    upsertMeta("property", "og:title", title);
    upsertMeta("property", "og:description", desc);
    upsertMeta("property", "og:site_name", "MyProfile");
    upsertMeta("property", "og:type", "website");
    upsertMeta("property", "og:url", canonical);
    upsertMeta("name", "twitter:card", "summary");
    upsertMeta("name", "twitter:title", title);
    upsertMeta("name", "twitter:description", desc);
    upsertCanonical(canonical);

    document.head.querySelectorAll(JSONLD_SELECTOR).forEach((node) => node.remove());
    if (ld) {
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.setAttribute("data-starlight-jsonld", "true");
      script.textContent = ld;
      document.head.appendChild(script);
    }

    return () => {
      document.head.querySelectorAll(JSONLD_SELECTOR).forEach((node) => node.remove());
    };
  }, [title, desc, ld, noindex]);
}

import { useEffect } from "react";
import { BRAND_NAME, DEFAULT_DESCRIPTION, DEFAULT_OG_IMAGE, DEFAULT_TITLE, absoluteUrl } from "./content";

// Keeps <head> in step with the current page during client-side navigation.
// The server already sends the right tags on the first request (backend
// lib/seo.js); this updates the SAME elements (marked data-seo) instead of
// adding new ones, so there are never duplicates.

function upsert(selector, create) {
  let element = document.head.querySelector(selector);
  if (!element) {
    element = create();
    element.setAttribute("data-seo", "");
    document.head.appendChild(element);
  }
  return element;
}

function setMeta(attr, key, content) {
  const element = upsert(`meta[${attr}="${key}"]`, () => {
    const meta = document.createElement("meta");
    meta.setAttribute(attr, key);
    return meta;
  });
  element.setAttribute("content", content);
}

function setLink(rel, href) {
  const element = upsert(`link[rel="${rel}"]`, () => {
    const link = document.createElement("link");
    link.setAttribute("rel", rel);
    return link;
  });
  element.setAttribute("href", href);
}

export function setJsonLd(data) {
  const existing = document.head.querySelectorAll('script[type="application/ld+json"][data-seo]');
  existing.forEach((node) => node.parentNode.removeChild(node));
  const items = (Array.isArray(data) ? data : [data]).filter(Boolean);
  items.forEach((item) => {
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.setAttribute("data-seo", "");
    script.textContent = JSON.stringify(item);
    document.head.appendChild(script);
  });
}

export default function Seo({
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
  path,
  image = DEFAULT_OG_IMAGE,
  type = "website",
  noindex = false,
  jsonLd,
}) {
  const jsonLdKey = jsonLd ? JSON.stringify(jsonLd) : "";

  useEffect(() => {
    const url = absoluteUrl(path ?? window.location.pathname);
    const imageUrl = absoluteUrl(image || DEFAULT_OG_IMAGE);

    document.title = title;
    setMeta("name", "description", description);
    setMeta("name", "robots", noindex ? "noindex, follow" : "index, follow");
    setLink("canonical", url);
    setMeta("property", "og:site_name", BRAND_NAME);
    setMeta("property", "og:type", type);
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", url);
    setMeta("property", "og:image", imageUrl);
    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", title);
    setMeta("name", "twitter:description", description);
    setMeta("name", "twitter:image", imageUrl);
    setJsonLd(jsonLdKey ? JSON.parse(jsonLdKey) : []);
  }, [title, description, path, image, type, noindex, jsonLdKey]);

  return null;
}

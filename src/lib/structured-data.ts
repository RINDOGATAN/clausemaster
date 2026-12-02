import { brand } from "@/config/brand";

/**
 * Structured data (JSON-LD) for the public pages, built only from words the page already prints or
 * its own meta description (visibility plan of 1 Dec 2026, T8). No price (the landing states
 * none), no rating, no FAQ, nothing a visitor cannot read on the page. Checked against the pages
 * by tests/structured-data.test.ts.
 */

export const SITE = "https://clausemaster.todo.law";

/** Each documentation page's h1, by address. */
export const DOCS_HEADINGS = {
  "/docs": `${brand.name} Documentation`,
  "/docs/guide": "End-to-End Guide",
  "/docs/analysis": "AI Analysis Pipeline",
  "/docs/publisher": "For Lawyers",
  "/docs/internal": "For Admins",
  "/docs/client": "For Startups",
  "/docs/reviews": "Review System",
} as const;

export type DocsPath = keyof typeof DOCS_HEADINGS;

/** The landing (/): the product as the page names it, the site's meta description, its address. */
export function landingJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: brand.name,
    description: brand.description,
    url: `${SITE}/`,
    applicationCategory: "BusinessApplication",
  };
}

/** A documentation page: its h1, its own meta description and its address. */
export function docsPageJsonLd(path: DocsPath, description: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: DOCS_HEADINGS[path],
    description,
    url: `${SITE}${path}`,
    inLanguage: "en",
  };
}

/** The JSON for a <script type="application/ld+json"> block, with "<" escaped so it cannot close the tag. */
export function jsonLdText(data: object): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

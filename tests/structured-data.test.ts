// Structured data (visibility plan of 1 Dec 2026, T8): every value is a word the page already
// prints, its own meta description or its own address; no price, rating, review or FAQ markup.
// The documentation pages are rendered and their JSON-LD compared with their own h1 and metadata.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { brand } from "../src/config/brand";
import { DOCS_HEADINGS, jsonLdText, landingJsonLd, type DocsPath } from "../src/lib/structured-data";
import en from "../src/components/landing/v2/i18n/en.json";

const text = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const blocks = (html: string) =>
  [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));

const PAGES: Record<DocsPath, string> = {
  "/docs": "../src/app/(public)/docs/page",
  "/docs/guide": "../src/app/(public)/docs/guide/page",
  "/docs/analysis": "../src/app/(public)/docs/analysis/page",
  "/docs/publisher": "../src/app/(public)/docs/publisher/page",
  "/docs/internal": "../src/app/(public)/docs/internal/page",
  "/docs/client": "../src/app/(public)/docs/client/page",
  "/docs/reviews": "../src/app/(public)/docs/reviews/page",
};

for (const [path, file] of Object.entries(PAGES) as [DocsPath, string][]) {
  test(`${path}: one WebPage block from the page's own h1, meta description and address`, async () => {
    const mod = (await import(file)) as { default: ComponentType; metadata: { description?: string | null } };
    const html = renderToStaticMarkup(createElement(mod.default));
    const found = blocks(html);
    assert.equal(found.length, 1);
    const [data] = found;
    const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? "";
    assert.equal(data["@type"], "WebPage");
    assert.equal(data.name, text(h1));
    assert.equal(data.name, DOCS_HEADINGS[path]);
    assert.ok(mod.metadata.description);
    assert.equal(data.description, mod.metadata.description);
    assert.equal(data.url, `https://clausemaster.todo.law${path}`);
    assert.doesNotMatch(JSON.stringify(data), /offers|price|aggregateRating|review"|FAQPage|LegalService/i);
  });
}

test("the landing: SoftwareApplication with the printed name and the site's meta description, no price", () => {
  const data = landingJsonLd();
  assert.equal(data["@type"], "SoftwareApplication");
  assert.equal(data.name, brand.name);
  assert.ok(en["value.label"].includes(data.name), "the landing prints the name");
  assert.equal(data.description, brand.description);
  assert.match(readFileSync("src/app/layout.tsx", "utf8"), /description: brand\.description,/);
  assert.equal(data.url, "https://clausemaster.todo.law/");
  assert.equal("offers" in data, false); // the landing states no price
  assert.equal(readFileSync("src/app/page.tsx", "utf8").match(/application\/ld\+json/g)?.length, 1);
});

test("a block cannot close its script tag", () => {
  assert.equal(jsonLdText({ a: "</script>" }), '{"a":"\\u003c/script>"}');
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import LandingFooter, { storefrontUrl } from "../src/components/landing/LandingFooter";

const hrefs = (locale: "en" | "es") =>
  [...renderToStaticMarkup(createElement(LandingFooter, { t: (k: string) => k, locale })).matchAll(/href="([^"]+)"/g)].map(
    (m) => m[1],
  );

test("storefrontUrl puts Spanish pages under /es", () => {
  assert.equal(storefrontUrl("en", "/terms"), "https://www.todo.law/terms");
  assert.equal(storefrontUrl("es", "/terms"), "https://www.todo.law/es/terms");
});

test("the English footer links to the English privacy, terms and marketplace pages", () => {
  const h = hrefs("en");
  for (const url of ["https://www.todo.law/privacy", "https://www.todo.law/terms", "https://www.todo.law/marketplace"]) {
    assert.ok(h.includes(url), url);
  }
  assert.equal(h.filter((u) => u.startsWith("https://www.todo.law/es")).length, 0);
});

test("the Spanish footer links to the Spanish privacy, terms and marketplace pages", () => {
  const h = hrefs("es");
  for (const url of ["https://www.todo.law/es/privacy", "https://www.todo.law/es/terms", "https://www.todo.law/es/marketplace"]) {
    assert.ok(h.includes(url), url);
  }
  for (const url of ["https://www.todo.law/privacy", "https://www.todo.law/terms", "https://www.todo.law/marketplace"]) {
    assert.ok(!h.includes(url), url);
  }
});

test("the landing footer uses the storefront's legal link labels in both languages", async () => {
  const { readFileSync } = await import("node:fs");
  const read = (l: string) =>
    JSON.parse(readFileSync(new URL(`../src/components/landing/i18n/${l}.json`, import.meta.url), "utf8"));
  const en = read("en");
  const es = read("es");
  assert.equal(en["footer.privacy"], "Privacy");
  assert.equal(en["footer.terms"], "Terms");
  assert.equal(es["footer.privacy"], "Protección de datos");
  assert.equal(es["footer.terms"], "Condiciones");
  const v2 = readFileSync(new URL("../src/components/landing/v2/LandingPageV2.tsx", import.meta.url), "utf8");
  assert.ok(v2.includes('"footer.privacy": locale === "es" ? "Protecci\\u00f3n de datos" : "Privacy"'));
  assert.ok(v2.includes('"footer.terms": locale === "es" ? "Condiciones" : "Terms"'));
});

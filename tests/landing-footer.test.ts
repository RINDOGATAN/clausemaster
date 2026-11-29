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
  assert.equal(storefrontUrl("en", "/terms"), "https://todo.law/terms");
  assert.equal(storefrontUrl("es", "/terms"), "https://todo.law/es/terms");
});

test("the English footer links to the English privacy, terms and marketplace pages", () => {
  const h = hrefs("en");
  for (const url of ["https://todo.law/privacy", "https://todo.law/terms", "https://todo.law/marketplace"]) {
    assert.ok(h.includes(url), url);
  }
  assert.equal(h.filter((u) => u.startsWith("https://todo.law/es")).length, 0);
});

test("the Spanish footer links to the Spanish privacy, terms and marketplace pages", () => {
  const h = hrefs("es");
  for (const url of ["https://todo.law/es/privacy", "https://todo.law/es/terms", "https://todo.law/es/marketplace"]) {
    assert.ok(h.includes(url), url);
  }
  for (const url of ["https://todo.law/privacy", "https://todo.law/terms", "https://todo.law/marketplace"]) {
    assert.ok(!h.includes(url), url);
  }
});

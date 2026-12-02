/**
 * The static sitemap's <lastmod> is the date each page's content last changed
 * (src/lib/page-dates.json, kept by scripts/page-dates.mjs; visibility plan of
 * 1 Dec 2026, T7), never a build date. The dates match the committed content,
 * and a change of a page's words without a new date fails here until the date
 * is bumped (`node scripts/page-dates.mjs`, which also rewrites public/sitemap.xml).
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  PAGES,
  SITEMAP,
  bumpDates,
  pageTable,
  readDates,
  readWorktree,
  sitemapPath,
  stalePages,
  withLastmod,
  wordsOf,
} from "../scripts/page-dates.mjs";

type Dates = Record<string, { date: string; hash: string }>;
const xml = readFileSync(SITEMAP, "utf8");
const entries = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => ({
  loc: m[1].match(/<loc>([^<]+)<\/loc>/)?.[1] ?? "",
  lastmod: m[1].match(/<lastmod>([^<]+)<\/lastmod>/)?.[1] ?? null,
}));
const dates = readDates() as Dates;

describe("the sitemap", () => {
  it("gives every address its content date, and lists exactly the dated pages", () => {
    assert.ok(entries.length >= 8);
    for (const e of entries) assert.equal(e.lastmod, dates[sitemapPath(e.loc)]?.date, e.loc);
    assert.equal(withLastmod(xml, dates), xml);
    assert.deepEqual(entries.map((e) => sitemapPath(e.loc)).sort(), Object.keys(PAGES).sort());
  });
});

describe("page dates", () => {
  it("match the committed content (run `node scripts/page-dates.mjs` after a content change)", () => {
    assert.deepEqual(stalePages(dates), { stale: [], extra: [] });
    assert.deepEqual(Object.keys(dates).sort(), Object.keys(pageTable()).sort());
    for (const { date } of Object.values(dates)) assert.match(date, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/);
    assert.ok(new Set(Object.values(dates).map((d) => d.date)).size > 1, "not one build date");
  });

  it("fail on a content edit without a new date, and pass once the date is bumped", () => {
    const edited = (file: string) => {
      const text = readWorktree(file);
      return file === "src/app/(public)/docs/reviews/page.tsx" && text !== null ? text.replace("<h1", "<h1>A deliberate edit</h1><h1") : text;
    };
    assert.deepEqual(stalePages(dates, edited).stale, ["/docs/reviews"]);
    const bumped = bumpDates(dates, "2030-01-01T00:00:00Z", edited) as Dates;
    assert.deepEqual(stalePages(bumped, edited), { stale: [], extra: [] });
    assert.equal(bumped["/docs/reviews"]?.date, "2030-01-01T00:00:00Z");
    assert.deepEqual(bumped["/docs"], dates["/docs"]);
    assert.ok(withLastmod(xml, bumped).includes("<lastmod>2030-01-01T00:00:00Z</lastmod>"));
  });

  it("ignore a change of code that prints nothing", () => {
    const edited = (file: string) => {
      const text = readWorktree(file);
      return file === "src/app/(public)/docs/reviews/page.tsx" && text !== null ? text.replace('className="space-y-16"', 'className="space-y-12"') : text;
    };
    assert.deepEqual(stalePages(dates, edited).stale, []);
  });

  it("count words in code files, not identifiers, imports, classes or comments", () => {
    const a = `import { X } from "@/a";\n// note\nexport const T = () => <p className="text-sm">Hello {name}</p>;\nconst s = "Shown";`;
    const b = `import { Y, Z } from "@/b";\n/* other */\nexport const Page = () => <p className="text-lg">Hello {who}</p>;\nconst label = "Shown";`;
    assert.equal(wordsOf(a), wordsOf(b));
    assert.notEqual(wordsOf(a), wordsOf(a.replace("Hello", "Welcome")));
    assert.notEqual(wordsOf(a), wordsOf(a.replace('"Shown"', '"Seen"')));
  });
});

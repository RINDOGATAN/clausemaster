#!/usr/bin/env node
/**
 * The date each sitemap page's content last changed, for <lastmod> (visibility plan of
 * 1 Dec 2026, work order T7). Same method as the storefront repository's scripts/page-dates.mjs.
 *
 * `src/lib/page-dates.json` holds, per sitemap address (path, with its query for a language twin),
 * the date its content last changed and a
 * hash of that content; this script also writes those dates as <lastmod> into the static
 * public/sitemap.xml.
 * The build time is never used: it is not the date a page changed, and hosted builds have no
 * full git history to compute one, so the dates are committed.
 *
 * A page's content is the set of sources below: its page file, the components and content files it
 * shows (only the block of a shared file that holds its language, where a file holds both), and
 * code files counted by their words (string literals and JSX text), not identifiers, imports,
 * classes or comments. Header, footer and layout primitives are left out (they are on every page).
 *
 *   node scripts/page-dates.mjs            # after a content change: new date (now) for each page whose content changed
 *   node scripts/page-dates.mjs --check    # exit 1 when a page's content changed without its date (also a test)
 *   node scripts/page-dates.mjs --history  # rebuild every date from git history (full clone; done once, 1 Dec 2026)
 *
 * A new sitemap page needs a line in PAGES (the test fails otherwise).
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const OUT = "src/lib/page-dates.json";
export const SITEMAP = "public/sitemap.xml";

const DOCS = "src/app/(public)/docs";
const FLOW = `${DOCS}/components/FlowDiagram.tsx`;
const STEP = `${DOCS}/components/WorkflowStep.tsx`;
/** The product's name, tagline and description (src/config/brand.ts), the words other pages print. */
const BRAND = { file: "src/config/brand.ts", from: "  name:", to: "  company:" };

/** @typedef {string | { file: string, keys: string[] } | { file: string, from: string, to: string }} Source */

/** Sitemap address → sources. @type {Record<string, Source[]>} */
export const PAGES = {
  // The landing (version 2, the default) renders English on the server; the language switch is in the browser.
  "/": [
    "src/components/landing/v2/LandingPageV2.tsx",
    "src/components/landing/v2/LandingContentV2.tsx",
    "src/components/landing/v2/i18n/en.json",
    BRAND,
  ],
  "/docs": [`${DOCS}/page.tsx`, BRAND],
  "/docs/guide": [`${DOCS}/guide/page.tsx`, BRAND],
  "/docs/analysis": [`${DOCS}/analysis/page.tsx`, FLOW],
  "/docs/publisher": [`${DOCS}/publisher/page.tsx`, FLOW, STEP],
  "/docs/internal": [`${DOCS}/internal/page.tsx`, FLOW],
  "/docs/client": [`${DOCS}/client/page.tsx`, FLOW, STEP],
  "/docs/reviews": [`${DOCS}/reviews/page.tsx`, FLOW, STEP],
};

/**
 * Sitemap address → { sources, locale }: a `lang=es` address reads the Spanish files.
 * @returns {Record<string, { locale: string, sources: Source[] }>}
 */
export function pageTable() {
  /** @type {Record<string, { locale: string, sources: Source[] }>} */
  const out = {};
  for (const [path, sources] of Object.entries(PAGES)) out[path] = { locale: /[?&]lang=es\b/.test(path) ? "es" : "en", sources };
  return out;
}

const fileOf = (/** @type {Source} */ s, /** @type {string} */ locale) => (typeof s === "string" ? s : s.file).replace("{L}", locale);

/**
 * Every leaf of a catalog as a dotted key (a flat catalog is returned as it is).
 * @param {unknown} node
 * @param {string} prefix
 * @param {Record<string, unknown>} out
 */
function flatten(node, prefix = "", out = {}) {
  if (node && typeof node === "object" && !Array.isArray(node)) {
    for (const [k, v] of Object.entries(node)) flatten(v, prefix ? `${prefix}.${k}` : k, out);
  } else {
    out[prefix] = node;
  }
  return out;
}

/**
 * The text a source contributes, given a reader (path → text, or null when the file is absent).
 * @param {Source} s
 * @param {string} locale
 * @param {(file: string) => string | null} read
 */
function sourceText(s, locale, read) {
  const file = fileOf(s, locale);
  const text = read(file);
  // An absent catalog gives none of its keys: the same as one that holds none of them, so an
  // overlay file created later without this page's keys does not move the page's date.
  if (typeof s === "object" && "from" in s) {
    // One block of a file: from its first marker to the second (or the end), counted by its words.
    const start = text === null ? -1 : text.indexOf(s.from);
    if (text === null || start < 0) return `${file}[${s.from}]\n<absent>`;
    const end = text.indexOf(s.to, start + s.from.length);
    return `${file}[${s.from}]\n${wordsOf(text.slice(start, end < 0 ? undefined : end))}`;
  }
  if (text === null) return typeof s === "string" ? `${file}\n<absent>` : `${file}#${s.keys.join(",")}\n[]`;
  if (typeof s === "string") return `${file}\n${/\.(tsx?|mjs|js)$/.test(file) ? wordsOf(text) : text}`;
  let data;
  try {
    data = flatten(JSON.parse(text));
  } catch {
    return `${file}\n<unreadable>\n${text}`;
  }
  const picked = Object.keys(data)
    .filter((k) => s.keys.some((p) => k === p || k.startsWith(`${p}.`)))
    .sort()
    .map((k) => [k, data[k]]);
  return `${file}#${s.keys.join(",")}\n${JSON.stringify(picked)}`;
}

/**
 * What a code file can put on the page: its string literals and the text between JSX tags, in
 * order. Comments, imports, identifiers, layout and class names are left out, so a change of
 * code alone (a renamed variable, a new import, a style) does not move the page's date.
 * @param {string} code
 */
export function wordsOf(code) {
  const out = [];
  let rest = "";
  let i = 0;
  const n = code.length;
  while (i < n) {
    const c = code[i];
    const d = code[i + 1];
    if (c === "/" && d === "/") {
      while (i < n && code[i] !== "\n") i++;
      continue;
    }
    if (c === "/" && d === "*") {
      const end = code.indexOf("*/", i + 2);
      i = end < 0 ? n : end + 2;
      continue;
    }
    if (c === '"' || c === "'" || c === "`") {
      let j = i + 1;
      while (j < n && code[j] !== c) j += code[j] === "\\" ? 2 : 1;
      const literal = code.slice(i + 1, j);
      // Class names and import paths are not words on the page.
      const before = code.slice(Math.max(0, i - 12), i);
      if (!/className=\s*$/.test(before) && !/(from|import)\s*$/.test(before)) out.push(literal);
      rest += " ";
      i = j + 1;
      continue;
    }
    rest += c;
    i++;
  }
  // JSX text: words between a closing ">" and the next "<" or "{".
  for (const m of rest.matchAll(/>([^<>{}]*[\p{L}\p{N}][^<>{}]*)(?=[<{])/gu)) {
    const t = m[1].replace(/\s+/g, " ").trim();
    if (t && !/^[\w$.]+\s*(&&|\|\||[=!<>]=?)/.test(t)) out.push(t);
  }
  return out.join("\n");
}

/**
 * sha256 of a page's content.
 * @param {{ locale: string, sources: Source[] }} page
 * @param {(file: string) => string | null} read
 */
export function pageHash(page, read) {
  const h = createHash("sha256");
  for (const s of page.sources) h.update(`${sourceText(s, page.locale, read)}\n\0`);
  return `sha256:${h.digest("hex")}`;
}

/** @param {string} file */
export const readWorktree = (file) => (existsSync(join(ROOT, file)) ? readFileSync(join(ROOT, file), "utf8") : null);

/** @returns {Record<string, { date: string, hash: string }>} */
export function readDates() {
  return JSON.parse(readFileSync(join(ROOT, OUT), "utf8"));
}

/**
 * Pages whose stored hash differs from their content, or that have no entry; and entries with no page.
 * @param {Record<string, { date: string, hash: string }>} dates
 */
export function stalePages(dates, read = readWorktree, table = pageTable()) {
  const stale = Object.keys(table).filter((p) => !dates[p] || dates[p].hash !== pageHash(table[p], read));
  const extra = Object.keys(dates).filter((p) => !table[p]);
  return { stale, extra };
}

/**
 * New dates: `now` for every stale page, the rest kept; entries with no page dropped.
 * @param {Record<string, { date: string, hash: string }>} dates
 * @param {string} now
 */
export function bumpDates(dates, now, read = readWorktree, table = pageTable()) {
  /** @type {Record<string, { date: string, hash: string }>} */
  const out = {};
  for (const p of Object.keys(table).sort()) {
    const hash = pageHash(table[p], read);
    out[p] = dates[p] && dates[p].hash === hash ? dates[p] : { date: now, hash };
  }
  return out;
}

/**
 * The sitemap address of a <loc>: its path ("/" for the bare origin) and query.
 * @param {string} loc
 */
export function sitemapPath(loc) {
  const u = new URL(loc);
  return `${u.pathname || "/"}${u.search}`;
}

/**
 * The static sitemap with each entry's <lastmod> set from the dates (added after <loc>, or
 * replaced); an entry without a date is left without one (the test fails on it).
 * @param {string} xml
 * @param {Record<string, { date: string }>} dates
 */
export function withLastmod(xml, dates) {
  return xml.replace(/<url>([\s\S]*?)<\/url>/g, (_block, /** @type {string} */ body) => {
    const loc = body.match(/<loc>\s*([^<\s]+)\s*<\/loc>/)?.[1];
    const date = loc ? dates[sitemapPath(loc)]?.date : undefined;
    const clean = body.replace(/\n?[ \t]*<lastmod>[^<]*<\/lastmod>/, "");
    if (!date) return `<url>${clean}</url>`;
    return `<url>${clean.replace(/(<loc>[^<]*<\/loc>)(\n?)([ \t]*)/, (_m, l, nl, ind) => `${l}${nl}${ind}<lastmod>${date}</lastmod>${nl}${ind}`)}</url>`;
  });
}

// ── History (one-off): the author date of the newest commit that changed each page's content ──
/** @param {string[]} args */
function git(args) {
  return execFileSync("git", args, { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] });
}

/** @param {Record<string, { locale: string, sources: Source[] }>} table */
function historyDates(table) {
  if (git(["rev-parse", "--is-shallow-repository"]).trim() === "true") throw new Error("page-dates: shallow clone; fetch the full history first");
  /** @type {Map<string, string>} */
  const blobCache = new Map();
  const readerAt = (/** @type {string} */ rev) => {
    /** @type {Map<string, string | null>} */
    const memo = new Map();
    return (/** @type {string} */ file) => {
      if (memo.has(file)) return memo.get(file) ?? null;
      /** @type {string | null} */
      let text = null;
      try {
        // "./" makes the path relative to this application's folder, not the repository root.
        const blob = git(["rev-parse", `${rev}:./${file}`]).trim();
        if (!blobCache.has(blob)) blobCache.set(blob, git(["cat-file", "blob", blob]));
        text = blobCache.get(blob) ?? null;
      } catch {
        text = null;
      }
      memo.set(file, text);
      return text;
    };
  };
  /** @type {Record<string, { date: string, hash: string }>} */
  const out = {};
  for (const p of Object.keys(table).sort()) {
    const page = table[p];
    const files = [...new Set(page.sources.map((s) => fileOf(s, page.locale)))];
    const commits = git(["log", "--no-merges", "--format=%H %P", "--", ...files]).trim().split("\n").filter(Boolean);
    const hash = pageHash(page, readWorktree);
    let date = null;
    for (const line of commits) {
      const [sha, parent] = line.split(" ");
      const after = pageHash(page, readerAt(sha));
      const before = parent ? pageHash(page, readerAt(parent)) : null;
      if (after !== before) {
        date = new Date(git(["show", "-s", "--format=%aI", sha]).trim()).toISOString().replace(".000Z", "Z");
        break;
      }
    }
    if (!date) throw new Error(`page-dates: no commit found for ${p}`);
    out[p] = { date, hash };
  }
  return out;
}

function main() {
  const table = pageTable();
  if (process.argv.includes("--check")) {
    const { stale, extra } = stalePages(readDates(), readWorktree, table);
    if (stale.length || extra.length) {
      console.error(`page-dates: content changed without its date. Run \`node scripts/page-dates.mjs\` and commit ${OUT}.\n  changed: ${stale.join(", ") || "none"}\n  no longer in the sitemap: ${extra.join(", ") || "none"}`);
      process.exit(1);
    }
    console.log(`page-dates: ${Object.keys(table).length} pages match their content`);
    return;
  }
  const dates = process.argv.includes("--history")
    ? historyDates(table)
    : bumpDates(existsSync(join(ROOT, OUT)) ? readDates() : {}, new Date().toISOString().replace(/\.\d{3}Z$/, "Z"), readWorktree, table);
  writeFileSync(join(ROOT, OUT), `${JSON.stringify(dates, null, 2)}\n`);
  writeFileSync(join(ROOT, SITEMAP), withLastmod(readFileSync(join(ROOT, SITEMAP), "utf8"), dates));
  console.log(`page-dates: ${Object.keys(dates).length} pages written to ${OUT} and ${SITEMAP}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main();
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

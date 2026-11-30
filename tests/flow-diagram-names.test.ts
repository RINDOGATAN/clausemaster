import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

// The horizontal flow diagrams scroll and take keyboard focus, so each one is
// named by the visible heading above it (aria-labelledby), with no new words.

const docs = join(__dirname, "..", "src", "app", "(public)", "docs");

function pages(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return pages(p);
    return name === "page.tsx" ? [p] : [];
  });
}

test("every flow diagram names itself by a visible heading on the same page", () => {
  let count = 0;
  for (const file of pages(docs)) {
    const src = readFileSync(file, "utf8");
    for (const m of src.matchAll(/<FlowDiagram\b([^>]*?)\/?>/g)) {
      count++;
      const id = m[1]!.match(/labelledBy="([^"]+)"/)?.[1];
      assert.ok(id, `${file}: diagram without labelledBy`);
      const heading = src.match(new RegExp(`<(h[1-6]) id="${id}"[^>]*>\\s*([^<]+?)\\s*</\\1>`));
      assert.ok(heading, `${file}: no heading with id ${id}`);
      assert.ok(heading[2]!.trim().length > 0, `${file}: heading ${id} is empty`);
      assert.equal(src.split(`id="${id}"`).length - 1, 1, `${file}: id ${id} used twice`);
    }
  }
  assert.equal(count, 7);
});

test("the focusable diagram carries the name", () => {
  const src = readFileSync(join(docs, "components", "FlowDiagram.tsx"), "utf8");
  assert.match(src, /tabIndex=\{0\}\s*role=\{labelledBy \? "group" : undefined\}\s*aria-labelledby=\{labelledBy\}/);
});

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { applyDocumentLang, type LangTarget } from "../src/lib/document-lang";

const SRC = join(__dirname, "..", "src");
// Pages that switch language in the browser.
const LANG_PAGES = ["components/landing/v2/LandingPageV2.tsx"];

function fakeRoot(initial: string | null): LangTarget & { value: string | null } {
  return {
    value: initial,
    getAttribute() { return this.value; },
    setAttribute(_name, v) { this.value = v; },
    removeAttribute() { this.value = null; },
  };
}

describe("the landing's language attribute lasts only while the landing is mounted", () => {
  it("sets the attribute and puts back the server's value on unmount", () => {
    const root = fakeRoot("en");
    const undo = applyDocumentLang(root, "es");
    assert.equal(root.value, "es");
    undo();
    assert.equal(root.value, "en");
  });

  it("after switching en -> es -> en -> es, unmounting restores the original value", () => {
    // React runs the previous effect's clean-up before the next effect.
    const root = fakeRoot("en");
    let undo = applyDocumentLang(root, "en");
    for (const next of ["es", "en", "es"]) {
      undo();
      undo = applyDocumentLang(root, next);
      assert.equal(root.value, next);
    }
    undo();
    assert.equal(root.value, "en");
  });

  it("removes the attribute again if the document had none", () => {
    const root = fakeRoot(null);
    const undo = applyDocumentLang(root, "es");
    assert.equal(root.value, "es");
    undo();
    assert.equal(root.value, null);
  });

  it("the landing uses the hook and does not write the attribute directly", () => {
    for (const file of LANG_PAGES) {
      const src = readFileSync(join(SRC, file), "utf8");
      assert.match(src, /useDocumentLang\(locale\)/, file);
      assert.doesNotMatch(src, /documentElement\.lang\s*=/, file);
    }
  });
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// Public pages read no session in the browser, so a visitor who never signs in
// is not sent the sign-in library's CSRF and callback cookies. Every signed-in
// route folder must be in the provider's list, or its pages would lose the session.

const root = join(__dirname, "..");
const providers = readFileSync(join(root, "src/components/providers.tsx"), "utf8");
const list = providers.slice(providers.indexOf("const SESSION_PREFIXES"), providers.indexOf("];", providers.indexOf("const SESSION_PREFIXES")));

test("every (dashboard) route folder is listed as needing the session", () => {
  const folders = readdirSync(join(root, "src/app/(dashboard)"), { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name);
  assert.ok(folders.length > 0);
  for (const f of folders) assert.ok(list.includes(`"/${f}"`), f);
});

test("public addresses are not in the list", () => {
  for (const p of ["/", "/docs", "/sign-in", "/verify-request", "/auth-error"]) {
    assert.ok(!list.includes(`"${p}"`), p);
  }
  assert.match(providers, /needsSession\(pathname\) \? <SessionProvider>\{tree\}<\/SessionProvider> : tree/);
});

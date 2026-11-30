import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

// Signed-in pages are redirected to /sign-in by src/proxy.ts. Its matcher must
// cover exactly the prefixes whose pages read the session (providers.tsx), and
// no public address.

const root = join(__dirname, "..");
const read = (file: string) => readFileSync(join(root, file), "utf8");

function literalList(source: string, start: string): string[] {
  const from = source.indexOf(start);
  assert.ok(from >= 0, start);
  const body = source.slice(from, source.indexOf("]", from));
  return [...body.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
}

test("the proxy matcher covers every signed-in prefix and nothing else", () => {
  const prefixes = literalList(read("src/components/providers.tsx"), "const SESSION_PREFIXES");
  const matcher = literalList(read("src/proxy.ts"), "matcher:");
  assert.ok(prefixes.length > 0);
  assert.deepEqual(matcher, prefixes.flatMap((p) => [p, `${p}/:path*`]));
});

test("public addresses are not matched", () => {
  const matcher = literalList(read("src/proxy.ts"), "matcher:");
  for (const p of ["/", "/docs", "/sign-in", "/verify-request", "/auth-error", "/api"]) {
    assert.ok(!matcher.some((m) => m === p || m.startsWith(`${p}/`) && p !== "/"), p);
  }
});

test("no cookie is set by the proxy and the former middleware is gone", () => {
  assert.ok(!existsSync(join(root, "middleware.ts")));
  assert.ok(!existsSync(join(root, "src/middleware.ts")));
  const proxy = read("src/proxy.ts");
  assert.doesNotMatch(proxy, /cookies\.set/);
});

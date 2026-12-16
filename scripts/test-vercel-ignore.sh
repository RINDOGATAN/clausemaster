#!/bin/sh
# Test of the ignored-build step, scripts/vercel-ignore.sh (order 075). Runs it in a
# throw-away repository: every branch case, FORCE_BUILD, and on main a change to what is
# built, to documents only, to tests only, to check files only. No network.
# Usage: sh scripts/test-vercel-ignore.sh   (exit 0 when every case passes)
set -u
root=$(cd "$(dirname "$0")/.." && pwd)
fail=0
t=$(mktemp -d)
git -C "$t" init -q -b main
git -C "$t" config user.email t@example.invalid; git -C "$t" config user.name test
mkdir -p "$t/scripts" "$t/.github/workflows" "$t/docs" "$t/e2e" "$t/manual-samples" "$t/prisma" "$t/public" "$t/src/app" "$t/tests"
cp "$root/scripts/vercel-ignore.sh" "$t/scripts/"
for f in src/app/page.tsx prisma/schema.prisma public/a.txt manual-samples/a.md package-lock.json docs/x.md README.md OPEN-ISSUES.md tests/a.test.ts e2e/a.ts playwright.config.ts .github/workflows/ci.yml; do
  echo 0 > "$t/$f"
done
git -C "$t" add -A; git -C "$t" commit -q -m base
base=$(git -C "$t" rev-parse HEAD)

# expect <want 0=skip|1=build> <label> <ref> <prev> [FORCE_BUILD]
expect() {
  got=$(cd "$t" && VERCEL_GIT_COMMIT_REF="$3" VERCEL_GIT_PREVIOUS_SHA="$4" \
    VERCEL_GIT_COMMIT_SHA="$(git rev-parse HEAD)" FORCE_BUILD="${5:-}" sh scripts/vercel-ignore.sh; echo $?)
  if [ "$got" = "$1" ]; then echo "ok   $2"; else echo "FAIL $2 (exit $got, wanted $1)"; fail=1; fi
}
change() { git -C "$t" reset -q --hard "$base"; for f in "$@"; do echo 1 >> "$t/$f"; done; git -C "$t" commit -q -am change; }

change src/app/page.tsx
expect 0 "feature branch skips" "dc/feature" "$base"
expect 0 "dependabot branch skips" "dependabot/npm_and_yarn/x" "$base"
expect 1 "preview/ branch builds" "preview/look" "$base"
expect 1 "FORCE_BUILD builds off main" "dc/feature" "$base" true
expect 1 "FORCE_BUILD builds on main with no change" "main" "$(git -C "$t" rev-parse HEAD)" true
expect 1 "main, code changed, builds" "main" "$base"
expect 1 "main, first deployment (no previous commit), builds" "main" ""
expect 1 "main, redeploy of the same commit, builds" "main" "$(git -C "$t" rev-parse HEAD)"
expect 1 "main, previous commit not in the clone, builds" "main" "0123456789abcdef0123456789abcdef01234567"
change prisma/schema.prisma; expect 1 "main, prisma/schema.prisma builds" "main" "$base"
change public/a.txt; expect 1 "main, public/a.txt builds" "main" "$base"
change manual-samples/a.md; expect 1 "main, manual-samples/a.md builds" "main" "$base"
change package-lock.json; expect 1 "main, package-lock.json builds" "main" "$base"
change docs/x.md README.md OPEN-ISSUES.md; expect 0 "main, documents only, skips" "main" "$base"
change tests/a.test.ts e2e/a.ts playwright.config.ts
expect 0 "main, tests only, skips" "main" "$base"
change .github/workflows/ci.yml; expect 0 "main, check files only, skips" "main" "$base"
change docs/x.md src/app/page.tsx; expect 1 "main, documents and code, builds" "main" "$base"
rm -rf "$t"
[ "$fail" = 0 ] && echo "all cases pass"
exit "$fail"

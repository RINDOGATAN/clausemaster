#!/bin/sh
# Vercel "ignored build step" (vercel.json, ignoreCommand): exit 0 skips the build, exit 1
# builds. Run by Vercel from the repository root. The same rule as DPO Central's (order 075):
# - FORCE_BUILD=true on the project always builds: a settings change (an environment
#   variable) needs a build to take effect even when no file changed. Set it, redeploy,
#   then remove it.
# - Off main nothing is built, except a branch whose name starts with preview/ (for a test address
#   the owner or the Senior Orchestrator must look at). A pull request's own checks run the
#   production build (.github/workflows/ci.yml: "check", Production build), so a broken build is
#   still caught before the merge.
# - On main: builds on a first deployment, on a redeploy of the same commit, and whenever the
#   previous commit is not in Vercel's shallow clone; skips when nothing that is built changed
#   since the last deployment. Not built: the documents (docs/, the *.md files at the top of the
#   repository), the tests (tests/, e2e/, __tests__/, *.test.*, *.spec.*, the vitest and
#   playwright configuration) and the check files (.github/). Everything else builds, the safe
#   side.
if [ "$FORCE_BUILD" = "true" ]; then exit 1; fi
case "$VERCEL_GIT_COMMIT_REF" in
  main) ;;
  preview/*) exit 1 ;;
  *) exit 0 ;;
esac
prev="$VERCEL_GIT_PREVIOUS_SHA"
if [ -z "$prev" ] || [ "$prev" = "$VERCEL_GIT_COMMIT_SHA" ]; then exit 1; fi
git cat-file -e "$prev" 2>/dev/null || exit 1
if git diff --quiet "$prev" HEAD -- . \
  ':(exclude)docs' ':(exclude,glob)*.md' ':(exclude).github' ':(exclude,glob)**/__tests__/**' \
  ':(exclude,glob)**/*.test.*' ':(exclude,glob)**/*.spec.*' ':(exclude,glob)vitest*.config.*' \
  ':(exclude,glob)playwright*.config.*' ':(exclude)tests' ':(exclude)e2e'; then
  exit 0
fi
exit 1

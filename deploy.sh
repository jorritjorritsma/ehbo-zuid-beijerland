#!/usr/bin/env bash
# Deploys dist/ to the gh-pages branch (the branch GitHub Pages serves) and pushes it.
# Usage: ./deploy.sh ["commit message"]
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
MSG="${1:-Deploy dist/ to GitHub Pages}"
WT=/tmp/ghpages-deploy

git -C "$ROOT" worktree prune   # drop stale worktree registrations from interrupted runs
git -C "$ROOT" worktree add "$WT" gh-pages
trap 'git -C "$ROOT" worktree remove --force "$WT" 2>/dev/null || true' EXIT

# Start from the remote gh-pages tip: GitHub adds commits there itself (CNAME
# for the custom domain), and pushing without them gets rejected.
git -C "$WT" fetch origin gh-pages
git -C "$WT" reset --hard origin/gh-pages

cd "$WT"
# Keep CNAME: GitHub Pages stores the custom domain there; wiping it would remove the domain.
find . -mindepth 1 -maxdepth 1 ! -name '.git' ! -name 'CNAME' -exec rm -rf {} +
cp -r "$ROOT/dist/." .
git add -A
if git diff --cached --quiet; then
    echo "No changes in dist/ - nothing to deploy."
else
    git commit -m "$MSG"
    git push origin gh-pages
    echo "Pushed gh-pages. Live at https://jorritjorritsma.github.io/ehbo-zuid-beijerland/"
    echo "Pages build takes ~1 min; CDN edge cache up to 10 min. site.json content is cache-busted and shows on next page load."
fi

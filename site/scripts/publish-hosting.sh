#!/usr/bin/env bash
# Ветка hosting: только готовый сайт из корня последнего коммита, без исходников, макетов и документов.
# Из неё сайт забирает Tuqo. Запуск из любой папки репозитория после коммита: bash site/scripts/publish-hosting.sh
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
export GIT_INDEX_FILE="$(mktemp -u)"
trap 'rm -f "$GIT_INDEX_FILE"' EXIT
git read-tree HEAD
git rm -r -q --cached --ignore-unmatch site design docs book AGENTS.md README.md CNAME
tree=$(git write-tree)
git fetch -q origin '+refs/heads/hosting:refs/remotes/origin/hosting' 2>/dev/null || true
parent=$(git rev-parse -q --verify refs/remotes/origin/hosting || true)
if [ -n "$parent" ] && [ "$(git rev-parse "$parent^{tree}")" = "$tree" ]; then echo "hosting: без изменений"; exit 0; fi
commit=$(git -c user.name=appacc77-dotcom -c user.email=324147793+appacc77-dotcom@users.noreply.github.com \
  commit-tree "$tree" ${parent:+-p "$parent"} -m "Готовый сайт из $(git rev-parse --short HEAD)" -m "Co-authored-by: Perplexity <noreply@perplexity.ai>")
git push -q origin "$commit:refs/heads/hosting"
echo "hosting: $commit"

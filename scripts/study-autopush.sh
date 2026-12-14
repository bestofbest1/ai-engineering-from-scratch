#!/bin/sh
# Stop hook: commit and push study progress (LEARNING.md, lesson screens) to origin/study.
cd "$(git rev-parse --show-toplevel)" || exit 0
[ "$(git branch --show-current)" = study ] || exit 0
git add LEARNING.md && git add -f .lesson-screen/screens
git diff --cached --quiet && exit 0
git commit -qm "study: 진도 자동 저장" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" || exit 0
git push -q origin study 2>&1 || { git pull -q --rebase origin study && git push -q origin study; } \
  && echo '{"systemMessage":"study 진도를 원격에 자동 push했습니다"}'

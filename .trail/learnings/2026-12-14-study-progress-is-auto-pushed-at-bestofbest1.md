---
title: Study progress is auto-pushed at the end of every Claude reply
author: Bestofbest1
date: 2026-12-14
branch: study
cost: { minutes: 5, tokens: 185392 }
id: l-822d5765
scope: repo
status: active
src: agent
touches:
  - CLAUDE.md
  - scripts/study-autopush.sh
  - ".lesson-screen/screens/12-11-02-sc-tot-react.html"
  - LEARNING.md
  - ".lesson-screen/screens/11-11-02-few-shot-cot.html"
  - ".lesson-screen/screens/10-11-02-frame.html"
  - ".lesson-screen/screens/09-11-01-quiz.html"
  - ".lesson-screen/screens/08-11-01-one-model-entry.html"
  - ".lesson-screen/screens/07-11-01-langchain-wrapper.html"
  - ".lesson-screen/screens/06-11-01-use-it.html"
---

## Decided
- A Stop hook commits and pushes study progress (LEARNING.md, lesson screens) to origin/study after every reply. It is a safety net on top of the manual push in CLAUDE.md, because progress is shared between a home computer and a work computer.

## Watch out
- .gitignore ignores .claude/*, so the project settings file had to be force-added. Do the same for any later edit to it.
- When the other computer has pushed first, the push is rejected. The script then runs pull --rebase and pushes again.
- A new project settings file may not take effect until /hooks is opened once or the session is restarted.

In the code: .claude/settings.json (Stop hook), scripts/study-autopush.sh (runs only on the study branch; does nothing when nothing changed)

#!/usr/bin/env python3
"""Token-lean lesson reader for the `learn` tutor skill.

The tutor loads one section or one quiz question at a time instead of whole
files, and never sees an answer key before the learner replies.

  python3 scripts/lesson.py next                     # next lesson from LEARNING.md
  python3 scripts/lesson.py outline 07/01            # sections + sizes, quiz status, code files
  python3 scripts/lesson.py section 07/01 2          # one section's text
  python3 scripts/lesson.py quiz 07/01 [post|pre|check|all|random2]
  python3 scripts/lesson.py check 07/01 3 B          # verdict + explanation for question 3
"""
import json
import random
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PHASES = ROOT / "phases"
LETTERS = "ABCDEFGH"


def die(msg):
    print(msg)
    sys.exit(1)


def lesson_dir(ref):
    """Accept '07/01', '7/1', '07-transformers-deep-dive/01-why-transformers' or a phases/ path."""
    ref = ref.strip("/").removeprefix("phases/")
    m = re.fullmatch(r"(\d+)[^/]*/(\d+)[^/]*", ref)
    if not m:
        die(f"bad lesson ref: {ref} (use NN/MM)")
    hits = sorted(PHASES.glob(f"{int(m[1]):02d}-*/{int(m[2]):02d}-*"))
    if not hits:
        die(f"no lesson matches {ref}")
    return hits[0]


def sections(d):
    """Split docs/en.md on '## ' headings, ignoring headings inside code fences."""
    text = (d / "docs" / "en.md").read_text()
    out, fence = [["(intro)", []]], False
    for line in text.splitlines():
        if line.lstrip().startswith("```"):
            fence = not fence
        if not fence and line.startswith("## "):
            out.append([line[3:].strip(), []])
        else:
            out[-1][1].append(line)
    return [(title, "\n".join(body).strip()) for title, body in out]


def load_quiz(d):
    p = d / "quiz.json"
    if not p.exists():
        return None
    data = json.loads(p.read_text())
    return data if isinstance(data, list) else data.get("questions", [])


def cmd_next():
    state = ROOT / "LEARNING.md"
    if not state.exists():
        die("NO LEARNING.md")
    text = state.read_text()
    # A lesson started but not finished (e.g. on another computer) wins over the plan order.
    wip = re.search(r"^## 진행 중\n- (\d{2}/\d{2}-[a-z0-9-]+)\s*\|\s*(.+)$", text, re.M)
    if wip:
        d = lesson_dir(wip.group(1))
        print(f"NEXT {wip.group(1)}  ({d.relative_to(ROOT)})")
        print(f"RESUME {wip.group(2).strip()}")
        return
    phases =[int(n) for n, status in re.findall(r"^\|\s*(\d+)\s*\|[^|]*\|\s*(Do|Review)\s*\|", text, re.M)]
    logged = set(re.findall(r"\|\s*(\d{2}/\d{2}-[a-z0-9-]+)\s*\|", text))
    # "## 레슨 순서" overrides plan order: "- NN/MM-slug" for one lesson, "- phase NN" for a whole phase.
    order = re.search(r"^## 레슨 순서\n((?:- .*\n?)+)", text, re.M)
    picks = []
    if order:
        for item in re.findall(r"^- (.+)$", order.group(1), re.M):
            m = re.match(r"phase (\d+)", item.strip())
            if m:
                picks += sorted(PHASES.glob(f"{int(m.group(1)):02d}-*/[0-9][0-9]-*"))
            else:
                picks.append(lesson_dir(item.split()[0]))
    for n in phases:
        picks += sorted(PHASES.glob(f"{n:02d}-*/[0-9][0-9]-*"))
    for d in picks:
        key = f"{d.parent.name[:2]}/{d.name}"
        if key not in logged and (d / "docs" / "en.md").exists():
            print(f"NEXT {key}  ({d.relative_to(ROOT)})")
            prev = sorted(logged)[-1] if logged else None
            print(f"PREV {prev}" if prev else "PREV none")
            return
    print("DONE every Do/Review phase is fully logged")


def cmd_outline(ref):
    d = lesson_dir(ref)
    secs = sections(d)
    print(f"# {d.relative_to(ROOT)}")
    for i, (title, body) in enumerate(secs):
        print(f"{i:2d}. {title}  (~{len(body) // 4} tok)")
    quiz = load_quiz(d)
    print(f"quiz: {len(quiz)} questions" if quiz else "quiz: NONE (write 2-3 questions from Exercises / Key Terms)")
    code = sorted(p.name for p in (d / "code").glob("main.*")) if (d / "code").exists() else []
    print("code: " + (", ".join(code) or "none"))


def cmd_section(ref, idx):
    secs = sections(lesson_dir(ref))
    i = int(idx)
    if not 0 <= i < len(secs):
        die(f"section {i} out of range 0-{len(secs) - 1}")
    title, body = secs[i]
    print(f"## {title}\n\n{body}")


def cmd_quiz(ref, stage="post"):
    quiz = load_quiz(lesson_dir(ref))
    if not quiz:
        die("NO QUIZ FILE: write 2-3 questions from the Exercises / Key Terms sections")
    numbered = list(enumerate(quiz, 1))
    if stage == "random2":
        picked = random.sample(numbered, min(2, len(numbered)))
    elif stage == "all":
        picked = numbered
    else:
        picked = [(n, q) for n, q in numbered if q.get("stage") == stage] or numbered
    for n, q in picked:
        print(f"Q{n}. {q['question']}")
        for letter, opt in zip(LETTERS, q["options"]):
            print(f"   {letter}) {opt}")


def cmd_check(ref, num, answer):
    quiz = load_quiz(lesson_dir(ref))
    if not quiz:
        die("NO QUIZ FILE")
    n = int(num)
    if not 1 <= n <= len(quiz):
        die(f"question {n} out of range 1-{len(quiz)}")
    q = quiz[n - 1]
    right = LETTERS[q["correct"]]
    verdict = "CORRECT" if answer.strip().upper()[:1] == right else f"WRONG (answer {right})"
    print(f"{verdict}\n{q.get('explanation', '')}")


COMMANDS = {"next": cmd_next, "outline": cmd_outline, "section": cmd_section, "quiz": cmd_quiz, "check": cmd_check}

if __name__ == "__main__":
    if len(sys.argv) < 2 or sys.argv[1] not in COMMANDS:
        die(__doc__)
    try:
        COMMANDS[sys.argv[1]](*sys.argv[2:])
    except TypeError:
        die(__doc__)

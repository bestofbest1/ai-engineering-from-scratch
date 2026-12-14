#!/bin/sh
# Wait until the learner sends something from the lesson screen (ask box, submit, playground),
# print the events, and exit. The tutor runs this in the background so it wakes on each send.
# Choice clicks alone do not wake the tutor; they are read together with the next submit.
cd "$(git rev-parse --show-toplevel)" || exit 1
CLI="node .claude/skills/lesson-screen/scripts/lesson-screen.mjs"
end=$(( $(date +%s) + ${1:-7200} ))
buf=""
while [ "$(date +%s)" -lt "$end" ]; do
  out=$($CLI events 2>/dev/null)
  case "$out" in
    *'"events":[]'*|'') ;;
    *) buf="$buf$out
" ;;
  esac
  case "$buf" in
    *'"type":"note"'*) printf '%s' "$buf"; exit 0 ;;
  esac
  sleep 2
done
printf '%s' "$buf"
echo '{"type":"timeout"}'

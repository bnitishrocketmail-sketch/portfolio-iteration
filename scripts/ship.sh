#!/bin/bash
# Publish one change: log it, build, commit, push to main, wait for Vercel.
#
#   scripts/ship.sh pNNN "subject" /abs/path/to/entry.txt
#
# entry.txt holds the LOG.md entry, starting "- pNNN — …". It is inserted at the
# top of 04 Profile's **History** list (newest first), or of another iteration's when
# SHIP_SECTION names its heading's start (SHIP_SECTION="05 Night desk"). The numbers run
# on across iterations: one sequence. The build must pass (tsc + vite)
# or nothing is committed. Commit trailers (Co-Authored-By etc.) come from the
# SHIP_TRAILERS environment variable, one per line, if set.
# Prints "LIVE <sha> (Vercel: deployed)" once GitHub reports the deploy green.
set -e
P=$1; SUBJ=$2; ENTRY=$3
[ -n "$P" ] && [ -n "$SUBJ" ] && [ -f "$ENTRY" ] || { echo 'usage: scripts/ship.sh pNNN "subject" /abs/path/entry.txt'; exit 2; }
cd "$(dirname "$0")/.."
git pull -q --rebase --autostash
python3 - "$ENTRY" "${SHIP_SECTION:-04 Profile}" <<'PY'
import sys
e = open(sys.argv[1]).read().rstrip('\n')
s = open('LOG.md').read()
k = s.index('\n**History**\n', s.index('\n## ' + sys.argv[2])) + len('\n**History**\n')  # that iteration's list, not the first in the file
if s[k:k+1] == '\n': k += 1
open('LOG.md', 'w').write(s[:k] + e + '\n' + s[k:])
PY
npx tsc -b && npx vite build >/dev/null
git add -A
if [ -n "$SHIP_TRAILERS" ]; then git commit -q -m "$P: $SUBJ" -m "$SHIP_TRAILERS"; else git commit -q -m "$P: $SUBJ"; fi
git push -q origin main
SHA=$(git rev-parse --short HEAD)
for i in $(seq 1 40); do
  sleep 8
  S=$(gh api repos/bnitishrocketmail-sketch/portfolio-iteration/commits/$SHA/status --jq .state 2>/dev/null || true)
  if [ "$S" = success ]; then echo "LIVE $SHA (Vercel: deployed)"; exit 0; fi
  if [ "$S" = failure ] || [ "$S" = error ]; then echo "DEPLOY FAILED $SHA"; exit 1; fi
done
echo "TIMEOUT $SHA (pushed; check Vercel)"; exit 1

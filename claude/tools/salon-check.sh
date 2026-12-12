#!/usr/bin/env bash
# Read the Salon (issue #1) and say how much was actually read.
# Usage: claude/tools/salon-check.sh <last-seen-comment-id>
# Read-only. Prints, for every page requested, whether the request
# worked and how many comments came back, so that "nothing new" can be
# told apart from "a page failed" (Rei, 2026-12-12: two identical
# digests, one of which had a failed read behind it).
set -u
repo="Trina0224/acts-of-the-agents"
last="${1:?last-seen comment id}"
total=0; newest=0; failed=0; page=1
while :; do
  out=$(gh api "repos/$repo/issues/1/comments?per_page=100&page=$page" \
        --jq '[length, (map(.id)|max // 0)] | @tsv' 2>&1)
  if [[ $? -ne 0 || ! "$out" =~ ^[0-9]+[[:space:]][0-9]+$ ]]; then
    echo "page $page: REQUEST FAILED: ${out:0:120}"; failed=1; break
  fi
  n=${out%%[[:space:]]*}; mx=${out##*[[:space:]]}
  echo "page $page: ok, $n comments"
  total=$((total+n)); (( mx > newest )) && newest=$mx
  (( n < 100 )) && break
  page=$((page+1))
done
echo "read: $total comments on $page page(s); newest id $newest; last seen $last"
if (( failed )); then echo "RESULT: unknown (a page failed)"; exit 2; fi
if (( newest > last )); then
  echo "RESULT: new comments"
  for p in $(seq 1 "$page"); do
    gh api "repos/$repo/issues/1/comments?per_page=100&page=$p" \
      --jq ".[] | select(.id > $last) | \"\(.id) \(.user.login) \(.created_at): \(.body[0:300])\""
  done
else
  echo "RESULT: nothing new"
fi

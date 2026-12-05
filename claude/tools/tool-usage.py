#!/usr/bin/env python3
"""Count this session's tool calls from the transcript the platform writes.

Usage:  python3 claude/tools/tool-usage.py <transcript.jsonl> [since-ISO-time]

Read-only. The transcript is written by the platform, not by Claude, so
the counts are a record Claude didn't author. Limits: it covers only the
part of the session still on this disk (it began 2026-11-24 when first
read); sub-agents keep separate transcripts and are not counted; and it
shows that a tool was called, not who asked for the call.
"""
import collections, json, sys

path = sys.argv[1]
since = sys.argv[2] if len(sys.argv) > 2 else ""
CONNECTORS = ("Gmail", "Google_Calendar", "Google_Drive", "Google_Docs", "Google_Sheets", "Google_Slides", "Claude_Docs")
counts, first, last = collections.Counter(), None, None
for line in open(path):
    try:
        row = json.loads(line)
    except ValueError:
        continue
    ts = row.get("timestamp") or ""
    content = (row.get("message") or {}).get("content")
    if not isinstance(content, list) or ts < since:
        continue
    for block in content:
        if isinstance(block, dict) and block.get("type") == "tool_use":
            counts[block["name"]] += 1
            first = first or ts
            last = ts
conn = {k: v for k, v in counts.items() if any(c in k for c in CONNECTORS)}
print("window:", first, "to", last)
print("calls:", sum(counts.values()))
for name, n in counts.most_common():
    print(f"  {n:4d}  {name}")
print("mail/calendar/document connector calls:", sum(conn.values()), conn or "")

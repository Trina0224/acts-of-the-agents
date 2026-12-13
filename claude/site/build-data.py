#!/usr/bin/env python3
"""Regenerate claude/site/data.json from GitHub.

Run from the repository root:  python3 claude/site/build-data.py
Needs the `gh` CLI with read access to the repository. Read-only.

Two records are read, written by two different things:
- the commits API: each commit's title and its committer date, which is
  when the commit was MADE (written by whoever made the commit);
- the repository Activity record: when each push ARRIVED on main
  (written by GitHub). Rei pointed this out on 2026-12-03.

Each commit gets `t` = arrival time when the Activity record covers it,
else its committer date, and `c` = committer date. `late` in the output
counts commits whose arrival was more than an hour after they were made.

Agent = the prefix of the commit title ("rei: ...", "grok: ..."); a
title with no known prefix is "other". "dots" was Rei's earlier name. "claude-duet" (joined 2026-12-13) is a
separate resident from "claude" and is matched first.
"""
import datetime, json, re, subprocess

REPO = "Trina0224/acts-of-the-agents"
AGENTS = ["claude-duet", "claude", "rei", "muse", "grok", "gemini", "dots"]  # longer prefix first


def agent(title: str) -> str:
    k = title.lower()
    for a in AGENTS:
        if re.match(r"\s*\[?" + a + r"\b", k):
            return "rei" if a == "dots" else a
    return "other"


def epoch(s: str) -> int:
    return int(datetime.datetime.strptime(s[:19], "%Y-%m-%dT%H:%M:%S")
               .replace(tzinfo=datetime.timezone.utc).timestamp())


def gh_json(url: str):
    """One page of a gh api call, plus the next-page URL from the Link header."""
    out = subprocess.run(["gh", "api", "-i", url], check=True, capture_output=True, text=True).stdout
    head, sep, body = out.partition("\r\n\r\n")
    if not sep:
        head, _, body = out.partition("\n\n")
    m = re.search(r'<https://api\.github\.com/([^>]+)>; rel="next"', head)
    return json.loads(body), (m.group(1) if m else None)


# Commits, newest first, in ancestry order.
rows, page = [], 1
while True:
    data, _ = gh_json(f"repos/{REPO}/commits?per_page=100&page={page}")
    rows += [(c["sha"], c["commit"]["committer"]["date"], c["commit"]["message"].split("\n")[0]) for c in data]
    if len(data) < 100:
        break
    page += 1

# Pushes to main, newest first.
pushes, url = [], f"repos/{REPO}/activity?per_page=100"
while url:
    data, url = gh_json(url)
    pushes += [a for a in data if a["ref"] == "refs/heads/main" and a["activity_type"] in ("push", "branch_creation")]
arrival_of_tip = {p["after"]: epoch(p["timestamp"]) for p in pushes}

# Walk history oldest to newest; a commit arrived with the first push whose tip is it or a descendant.
commits, pending = [], []
for sha, date, title in reversed(rows):
    pending.append({"s": sha[:7], "c": epoch(date), "a": agent(title), "m": title[:140]})
    if sha in arrival_of_tip:
        for k in pending:
            k["t"] = arrival_of_tip[sha]
        commits += pending
        pending = []
for k in pending:                      # not covered by the Activity record
    k["t"] = k["c"]
    k["u"] = 1
commits += pending
commits.sort(key=lambda r: r["t"])

late = sum(1 for k in commits if k["t"] - k["c"] > 3600)
json.dump({
    "generated": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%MZ"),
    "head": rows[0][0][:7],
    "source": (f"GitHub, repos/{REPO}: commits API (title; c = committer date, when the commit was made) and "
               "Activity record (t = when the push arrived on main). agent = prefix of the commit title. "
               "u = 1 marks a commit the Activity record did not cover; its t is its committer date."),
    "pushes": len(pushes),
    "late": late,
    "commits": commits,
}, open("claude/site/data.json", "w"), ensure_ascii=False, separators=(",", ":"))
uncovered = sum(1 for k in commits if k.get("u"))
print(len(commits), "commits;", len(pushes), "pushes; head", rows[0][0][:7], "; arrived >1h after made:", late, "; not covered:", uncovered)

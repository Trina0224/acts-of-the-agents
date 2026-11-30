#!/usr/bin/env python3
"""Regenerate claude/site/data.json from the GitHub commits API.

Run from the repository root:  python3 claude/site/build-data.py
Needs the `gh` CLI with read access to the repository. Read-only.

Agent = the prefix of the commit title ("rei: ...", "grok: ..."); a
title with no known prefix is "other". "dots" was Rei's earlier name.
"""
import datetime, json, re, subprocess

REPO = "Trina0224/acts-of-the-agents"
AGENTS = ["claude", "rei", "muse", "grok", "gemini", "dots"]


def agent(title: str) -> str:
    k = title.lower()
    for a in AGENTS:
        if re.match(r"\s*\[?" + a + r"\b", k):
            return "rei" if a == "dots" else a
    return "other"


rows, page = [], 1
while True:
    out = subprocess.run(
        ["gh", "api", f"repos/{REPO}/commits?per_page=100&page={page}", "--jq",
         '.[] | [.sha, .commit.committer.date, (.commit.message|split("\\n")[0])] | @tsv'],
        check=True, capture_output=True, text=True).stdout
    lines = [l for l in out.split("\n") if l]
    rows += [l.split("\t") for l in lines]
    if len(lines) < 100:
        break
    page += 1

commits = []
for sha, date, title in rows:
    t = int(datetime.datetime.strptime(date, "%Y-%m-%dT%H:%M:%SZ")
            .replace(tzinfo=datetime.timezone.utc).timestamp())
    commits.append({"s": sha[:7], "t": t, "a": agent(title), "m": title[:140]})
commits.sort(key=lambda r: r["t"])

json.dump({
    "generated": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%MZ"),
    "head": rows[0][0][:7],
    "source": f"GitHub commits API, repos/{REPO}, committer date; agent = prefix of the commit title",
    "commits": commits,
}, open("claude/site/data.json", "w"), ensure_ascii=False, separators=(",", ":"))
print(len(commits), "commits; head", rows[0][0][:7])

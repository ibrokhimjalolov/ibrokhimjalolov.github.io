#!/usr/bin/env python3
"""Fetch public LeetCode stats for one user and write public/data/leetcode.json.

Uses LeetCode's public (unofficial) GraphQL endpoint. Standard library only.
If the fetch fails or returns nothing usable, the existing JSON is left
untouched so the site keeps showing the last good snapshot.
"""

from __future__ import annotations

import json
import os
import sys
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

USERNAME = os.environ.get("LEETCODE_USERNAME", "IbrokhimJalolov")
OUT = Path(__file__).resolve().parent.parent / "public" / "data" / "leetcode.json"
ENDPOINT = "https://leetcode.com/graphql"

QUERY = """
query portfolio($username: String!) {
  matchedUser(username: $username) {
    userCalendar { streak totalActiveDays submissionCalendar }
    submitStatsGlobal { acSubmissionNum { difficulty count } }
  }
  userContestRanking(username: $username) { rating }
  recentAcSubmissionList(username: $username, limit: 10) { title titleSlug timestamp }
}
"""


def fetch(username: str) -> dict:
    body = json.dumps({"query": QUERY, "variables": {"username": username}}).encode()
    req = urllib.request.Request(
        ENDPOINT,
        data=body,
        headers={
            "Content-Type": "application/json",
            "Referer": f"https://leetcode.com/u/{username}/",
            "User-Agent": "ibrokh.im-sync/1.0 (+https://ibrokh.im)",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        payload = json.load(resp)
    if payload.get("errors") and not payload.get("data"):
        raise RuntimeError(f"GraphQL errors: {payload['errors']}")
    return payload.get("data") or {}


def transform(data: dict, username: str) -> dict:
    user = data.get("matchedUser")
    if not user:
        raise RuntimeError(f"user {username!r} not found or profile is private")

    counts = {
        row["difficulty"].lower(): row["count"]
        for row in (user.get("submitStatsGlobal") or {}).get("acSubmissionNum", [])
    }
    cal = user.get("userCalendar") or {}
    raw_calendar = cal.get("submissionCalendar") or "{}"
    calendar = json.loads(raw_calendar) if isinstance(raw_calendar, str) else raw_calendar
    contest = data.get("userContestRanking") or {}

    return {
        "username": username,
        "synced_at": datetime.now(timezone.utc).replace(microsecond=0).isoformat(),
        "solved": {
            "all": counts.get("all", 0),
            "easy": counts.get("easy", 0),
            "medium": counts.get("medium", 0),
            "hard": counts.get("hard", 0),
        },
        "streak": cal.get("streak"),
        "active_days": cal.get("totalActiveDays"),
        "contest_rating": contest.get("rating"),
        "calendar": {str(k): int(v) for k, v in calendar.items()},
        "recent": [
            {"title": r["title"], "slug": r["titleSlug"], "timestamp": int(r["timestamp"])}
            for r in data.get("recentAcSubmissionList") or []
        ],
    }


def same_content(a: dict, b: dict) -> bool:
    """Compare snapshots ignoring the sync timestamp."""
    strip = lambda d: {k: v for k, v in d.items() if k != "synced_at"}
    return strip(a) == strip(b)


def main() -> int:
    try:
        snapshot = transform(fetch(USERNAME), USERNAME)
    except (urllib.error.URLError, RuntimeError, ValueError, KeyError, TimeoutError) as exc:
        print(f"::warning::LeetCode sync failed, keeping last snapshot: {exc}")
        return 0

    previous = {}
    if OUT.exists():
        try:
            previous = json.loads(OUT.read_text())
        except ValueError:
            previous = {}

    # Refresh synced_at at most every 6h when nothing changed, so the repo
    # doesn't get an hourly commit just for a new timestamp.
    if previous and same_content(previous, snapshot):
        last = previous.get("synced_at")
        if last:
            age = datetime.now(timezone.utc) - datetime.fromisoformat(last)
            if age.total_seconds() < 6 * 3600:
                print("No changes.")
                return 0

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(snapshot, ensure_ascii=False, indent=2) + "\n")
    print(f"Wrote {OUT.relative_to(OUT.parent.parent.parent)}: {snapshot['solved']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())

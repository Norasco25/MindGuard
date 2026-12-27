"""Read validated daily entries as a JSON array and emit dated suggestions."""

import json
import math
import sys
from datetime import date, timedelta


def score(entry):
    survey = sum(entry[key] for key in ("mood", "quality", "energy")) + 2 - entry["stress"]
    sleep = min(1, entry["sleepHours"] / entry["sleepGoal"])
    activity = min(1, entry["steps"] / entry["stepGoal"])
    screen = max(0, 4 - max(0, entry["screenHours"] - 3))
    return math.floor(5 * survey + 10 * sleep + 6 * activity + screen + 0.5)


def short_sleep(entry):
    return entry["sleepHours"] < entry["sleepGoal"] - 1


def pathway(entry, previous, points):
    if entry["unsafe"]:
        return "urgent"
    if entry["stress"] >= 4 and previous and short_sleep(previous) and short_sleep(entry):
        return "professional"
    if points < 40 or entry["mood"] == 1:
        return "professional"
    if points < 65 or entry["stress"] >= 4:
        return "peer"
    return "reset"


def evaluate(entries):
    journal = {date.fromisoformat(e["date"]): e for e in entries}
    if len(journal) != len(entries) or len({e["source"] for e in entries}) > 1:
        raise ValueError("Provide one entry per date from a single source")
    for day, entry in sorted(journal.items()):
        previous = journal.get(day - timedelta(days=1))
        points = score(entry)
        yield {"date": day.isoformat(), "score": points, "path": pathway(entry, previous, points)}


if __name__ == "__main__":
    json.dump(list(evaluate(json.load(sys.stdin))), sys.stdout, indent=2)

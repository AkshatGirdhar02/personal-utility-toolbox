#!/usr/bin/env python3
"""Check public schema and safety; exercise moderator logic without writing real reviews."""
import importlib.util
import json
import datetime
import re
from pathlib import Path

spec = importlib.util.spec_from_file_location("moderator", Path(__file__).with_name("approve-community-review.py"))
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)
data = json.loads(mod.SNAPSHOT.read_text())
assert data["schema"] == 1 and isinstance(data["reviews"], list)
ids = set()
for r in data["reviews"]:
    assert r["utility"] in mod.catalog()
    assert type(r["stars"]) is int and 1 <= r["stars"] <= 5
    assert isinstance(r["text"], str) and len(r["text"]) <= 518
    assert not re.search(r"(?i)https?://|www\.|[\w.+-]+@[\w.-]+|(?:\d[ .()-]*){10,}|[<>]|[\x00-\x1f\x7f]", r["text"])
    datetime.date.fromisoformat(r["date"])
    if "id" in r:
        assert r["id"] == mod.review_id(r["utility"],r["stars"],r["text"],r["date"]) and r["id"] not in ids
        ids.add(r["id"])
    assert set(r) <= {"id","utility","stars","text","date","kind"}
    if r.get("kind") == "developer":
        assert r["text"].startswith("Developer review: ")
# in memory only; no fabricated public entries
demo = {"schema":1,"reviews":[]}
mod.approve(demo, "PDF splitter & merger", "5", "Works", "2027-01-02")
mod.approve(demo, "pdf", "5", "Works", "2027-01-02")
assert len(demo["reviews"]) == 1
for value in ["bad@example.com", "<script>", "https://example.com", "01234567890"]:
    try:
        mod.approve(demo, "pdf", "1", value, "2027-01-02")
    except ValueError:
        pass
    else:
        raise AssertionError("Unsafe review accepted")
mod.remove(demo, demo["reviews"][0]["id"])
assert not demo["reviews"]
mod.approve(demo, "pdf", "5", "Test", "2027-01-02", "developer")
assert demo["reviews"][0]["text"] == "Developer review: Test"
print("PASS public schema, valid approval, duplicate protection, unsafe content rejection, removal and developer disclosure")

for u,d in [("", "2027-01-02"), ("Select a utility (approve only)", "2027-01-02"), ("pdf", "")]:
    try:
        mod.approve(demo, u, "5", "", d)
    except ValueError:
        pass
    else:
        raise AssertionError("Incomplete approval accepted")
print("PASS missing utility/date and dropdown placeholder rejected")

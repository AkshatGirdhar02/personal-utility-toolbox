#!/usr/bin/env python3
"""Owner-approved public snapshot updates. Never pass raw Tally exports or personal data."""
import datetime as dt
from functools import lru_cache
import hashlib
import html
import json
import os
from pathlib import Path
import re
import sys
import unicodedata

ROOT = Path(__file__).resolve().parents[1]
SNAPSHOT = ROOT / "community-reviews.json"

def normalized(s):
    return "".join(c for c in unicodedata.normalize("NFKD", s.casefold()) if not unicodedata.combining(c)).strip()

@lru_cache(maxsize=1)
def catalog():
    page = (ROOT / "index.html").read_text()
    nav = page.split('<nav aria-label="Utilities">', 1)[1].split("</nav>", 1)[0]
    tools = {key: html.unescape(label) for key, label in re.findall(r'<button data-section="([^"]+)"><span class="glyph">.*?</span> (.*?)</button>', nav) if key not in {"home","settings","report","installguide","feedback","store","myutilities","accessibility","workflows","learning","activity","presets","updates","privacycenter","about"}}
    if len(tools) != 66:
        raise ValueError("Catalog mismatch; review the catalog before approving")
    return tools

def review_id(utility, stars, text, date):
    return hashlib.sha256(json.dumps([utility, stars, text, date], ensure_ascii=False, separators=(",", ":")).encode()).hexdigest()[:20]

def approve(data, utility, stars, text, date, kind="community"):
    tools = catalog()
    matches = [key for key, title in tools.items() if normalized(utility) in {normalized(key),normalized(title)}]
    if len(matches) != 1:
        raise ValueError("Select the exact utility title or ID from Toolbox")
    utility = matches[0]
    if not re.fullmatch(r"[1-5]", str(stars)):
        raise ValueError("Rating must be a whole number from 1 to 5")
    stars = int(stars)
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", date):
        raise ValueError("Use date YYYY-MM-DD")
    dt.date.fromisoformat(date)
    text = unicodedata.normalize("NFC", text.strip())
    if len(text) > 500 or re.search(r"(?i)https?://|www\.|[\w.+-]+@[\w.-]+|(?:\d[ .()-]*){10,}|[<>]|[\x00-\x1f\x7f]", text):
        raise ValueError("Review contains possible personal details, a link, markup, control characters or exceeds 500 characters")
    if kind not in {"community","developer"}:
        raise ValueError("Unknown review type")
    if kind == "developer":
        if any(r.get("utility")==utility and r.get("kind")=="developer" for r in data["reviews"]):
            raise ValueError("One disclosed developer rating per utility; remove the previous one first")
        text = "Developer review: " + (text or "Rating only")
    entry = dict(id=review_id(utility, stars, text, date), utility=utility, stars=stars, text=text, date=date, kind=kind)
    if any(r.get("id")==entry["id"] or all(r.get(k)==entry[k] for k in ("utility","stars","text","date")) for r in data["reviews"]):
        return "Already approved; no change"
    data["reviews"].insert(0, entry)
    return "Approved review ID: " + entry["id"]

def remove(data, key):
    if not re.fullmatch(r"[0-9a-f]{20}", key):
        raise ValueError("Use the public review ID from the snapshot")
    old = len(data["reviews"])
    data["reviews"] = [r for r in data["reviews"] if r.get("id") != key]
    if len(data["reviews"]) == old:
        raise ValueError("Review ID not found")
    return "Removed review ID: " + key

def main():
    mode = os.environ["REVIEW_ACTION"]
    if mode not in {"approve","remove"}:
        raise ValueError("Invalid action")
    if os.environ.get("REVIEW_CONFIRMED") != "true":
        raise ValueError("Owner must confirm consent and moderation / removal")
    data = json.loads(SNAPSHOT.read_text())
    if data.get("schema") != 1 or not isinstance(data.get("reviews"),list):
        raise ValueError("Unexpected snapshot schema")
    if mode == "approve":
        result = approve(data, os.environ.get("REVIEW_UTILITY",""), os.environ.get("REVIEW_STARS",""), os.environ.get("REVIEW_TEXT",""), os.environ.get("REVIEW_DATE",""), os.environ.get("REVIEW_KIND","community"))
    else:
        result = remove(data, os.environ.get("REVIEW_ID",""))
    SNAPSHOT.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n")
    print(result)

if __name__ == "__main__":
    try:
        main()
    except (KeyError, ValueError) as exc:
        sys.exit(str(exc))

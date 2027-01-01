"""Print the desired Tally options from the app navigation; no network or credentials."""
from pathlib import Path
from html import unescape
import re, json

root = Path(__file__).resolve().parents[1]
page = (root / "index.html").read_text()
nav = page.split('<nav aria-label="Utilities">', 1)[1].split("</nav>", 1)[0]
tools = [unescape(label) for section, label in re.findall(r'<button data-section="([^"]+)"><span class="glyph">.*?</span> (.*?)</button>', nav) if section not in ("home", "settings", "report", "installguide", "feedback")]
assert len(tools) == len(set(tools)), "Duplicate tool labels"
print(json.dumps(["General / app issue", *tools, "Other / utility not listed"], ensure_ascii=False, indent=2))

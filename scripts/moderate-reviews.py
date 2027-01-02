#!/usr/bin/env python3
"""Publish explicitly approved, anonymized reviews only; run from repository root.
Input must be a PRIVATE JSON array prepared by the moderator from Tally submissions.
Each entry: utility, stars, text, date, approved, consent. Never commit raw submissions.
This is a manual moderation workflow, not an automatic moderation service.
"""
import datetime, json, pathlib, re, sys
ALLOWED = set(['pdf', 'pdfcompress', 'pdforganize', 'pdfannotate', 'imagespdf', 'pdfimages', 'pdfword', 'wordpdf', 'pdfprotect', 'pdfunlock', 'pdfwatermark', 'pdfsign', 'pdfnumbers', 'scan', 'extracttext', 'pptpdf', 'pptword', 'pptimages', 'ppttext', 'pptmedia', 'pptorganize', 'imagesppt', 'pdfppt', 'image', 'imgcompress', 'imgconvert', 'passport', 'background', 'stitch', 'colors', 'heic', 'gif', 'watermark', 'photoredact', 'collage', 'metaclean', 'qr', 'qrscan', 'barcode', 'video43', 'audiotrim', 'audio43', 'speech43', 'subtitle43', 'tvcast', 'crypto43', 'zip43', 'password43', 'disk', 'rename', 'texttools', 'unitconvert', 'datecalc', 'jsonformat', 'percentcalc', 'billsplit', 'csvjson', 'checksum', 'timestamp', 'speakertone', 'screentest', 'touchtest', 'textdiff', 'focustimer', 'randompick', 'resume'])
if len(sys.argv) != 2: raise SystemExit("Usage: python scripts/moderate-reviews.py /private/approved.json")
source=json.loads(pathlib.Path(sys.argv[1]).read_text())
if not isinstance(source,list): raise SystemExit("Expected a list")
approved=[]
seen=set()
for r in source:
    if r.get("approved") is not True or r.get("consent") is not True: continue
    tool,stars,text,date=r.get("utility"),r.get("stars"),r.get("text","").strip(),r.get("date")
    if tool not in ALLOWED or type(stars) is not int or not 1<=stars<=5 or len(text)>500: raise ValueError("Invalid tool, rating or text")
    datetime.date.fromisoformat(date)
    if re.search(r"(?i)https?://|www\.|[\w.+-]+@[\w.-]+|(?:\d[ .()-]*){10,}",text): raise ValueError("Possible personal details or links: review manually")
    key=(tool,stars,text,date)
    if key in seen: continue
    seen.add(key)
    approved.append(dict(utility=tool,stars=stars,text=text,date=date))
pathlib.Path("community-reviews.json").write_text(json.dumps({"schema":1,"reviews":approved},ensure_ascii=False,indent=2)+"\n")
print(f"Published {len(approved)} approved anonymous reviews; inspect diff before committing.")

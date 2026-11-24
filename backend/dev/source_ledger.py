"""G-128 source ledger check.

The ledger is the "Kaynak defteri" table in src/content/docs/izlenebilirlik.md. The check reads it
and the site documents. It only reads files; it changes nothing.

Rules:
- The section line carries the verification date (YYYY-MM-DD).
- Each row has a KD-nn number, a claim, a source, a version and a verification method.
- Each part of the method maps to one of the requirement types: kod okuma, resmi doküman,
  sürüm notu, deney. A user's own note is a separate type ("kullanıcı notu").
- A GitHub link to a moving branch (master, main, develop) is rejected, even beside a SHA link.
- A "(doğrulandı)" mark must cite a known KD row on the same line. Marks older than this check
  are counted in source-ledger-baseline.json. A file may not exceed its count, and the count must
  be lowered when old marks get a citation.

Run: python3 -I backend/dev/source_ledger.py
"""

import json
import re
import sys
from dataclasses import dataclass
from pathlib import Path

DEV = Path(__file__).resolve().parent
REPO = DEV.parents[1]
LEDGER_PAGE = REPO / "src" / "content" / "docs" / "izlenebilirlik.md"
DOCS = REPO / "src" / "content" / "docs"
REQUIREMENTS = REPO / "src" / "data" / "requirements.json"
BASELINE = DEV / "source-ledger-baseline.json"

SECTION = "## Kaynak defteri"
MARK = "(doğrulandı"
NUMBER = re.compile(r"^KD-\d{2,}$")
CITATION = re.compile(r"\bKD-\d{2,}\b")
DATE = re.compile(r"\b(\d{4}-\d{2}-\d{2})\b")
MOVING = ("master", "main", "develop")
MOVING_LINK = re.compile(r"github\.com/[^/\s)]+/[^/\s)]+/(?:blob|tree|raw)/(" + "|".join(MOVING) + r")(?:/|\)|#|$)")

# Each written method name maps to the requirement's verification type.
METHODS = {
    "kod okuma": "kod okuma",
    "kod": "kod okuma",
    "kaynak dosya": "kod okuma",
    "paket manifesti": "kod okuma",
    "resmi doküman": "resmi doküman",
    "doküman": "resmi doküman",
    "resmi rehber": "resmi doküman",
    "resmi wiki revizyonu": "resmi doküman",
    "spesifikasyon": "resmi doküman",
    "danışmanlık": "resmi doküman",
    "sürüm notu": "sürüm notu",
    "sürüm duyurusu": "sürüm notu",
    "deney": "deney",
    "kullanıcı notu": "kullanıcı notu",
}


@dataclass(frozen=True)
class Entry:
    number: str
    claim: str
    source: str
    version: str
    method: str
    date: str


def method_types(method):
    """Map a written method such as "Kod okuma + deney" to the requirement types."""
    parts = [p.strip().lower() for p in re.split(r"\s*(?:\+|,)\s*", method) if p.strip()]
    return {METHODS[p] for p in parts if p in METHODS} if all(p in METHODS for p in parts) else set()


def cells(line):
    inner = line.strip()[1:-1] if line.strip().endswith("|") else line.strip()[1:]
    return [c.strip() for c in re.split(r"(?<!\\)\|", inner)]


def section_lines(text):
    lines = text.splitlines()
    try:
        start = lines.index(SECTION)
    except ValueError:
        return None
    body = []
    for line in lines[start + 1:]:
        if line.startswith("## "):
            break
        body.append(line)
    return body


def check_ledger(text):
    """Return (entries, errors) for the ledger page text."""
    body = section_lines(text)
    if body is None:
        return [], [f"'{SECTION}' bölümü bulunamadı"]
    errors = []
    prose = [line for line in body if line.strip() and not line.lstrip().startswith("|")]
    found = DATE.search(" ".join(prose))
    date = found.group(1) if found else ""
    if not date:
        errors.append("defter bölümünde doğrulama tarihi (YYYY-MM-DD) yok")
    table = [line for line in body if line.lstrip().startswith("|")]
    entries, seen = [], set()
    for line in table[2:]:
        row = cells(line)
        label = row[0] if row else "?"
        if len(row) != 5:
            errors.append(f"{label}: 5 sütun bekleniyor, {len(row)} var")
            continue
        number, claim, source, version, method = row
        if not NUMBER.match(number):
            errors.append(f"{number}: numara KD-nn biçiminde olmalı")
        if number in seen:
            errors.append(f"{number}: numara tekrar ediyor")
        seen.add(number)
        for name, field_text in (("iddia", claim), ("kaynak", source), ("sürüm", version), ("doğrulama türü", method)):
            if not field_text:
                errors.append(f"{number}: {name} boş")
        if method and not method_types(method):
            errors.append(f"{number}: doğrulama türü tanınmıyor: {method}")
        for ref in MOVING_LINK.findall(source):
            errors.append(f"{number}: hareketli dal bağlantısı kanıt sayılmaz: {ref}")
        entries.append(Entry(number, claim, source, version, method, date))
    if not table[2:]:
        errors.append("defter tablosunda satır yok")
    return entries, errors


def count_marks(path):
    """Return (uncited count, list of unknown citations with line numbers)."""
    uncited, cited = 0, []
    for number, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        for _ in range(line.count(MARK)):
            refs = CITATION.findall(line)
            if refs:
                cited.extend((number, ref) for ref in refs)
            else:
                uncited += 1
    return uncited, cited


def check_marks(files, root, known, baseline):
    errors = []
    for path in files:
        name = path.relative_to(root).as_posix()
        uncited, cited = count_marks(path)
        for line, ref in cited:
            if ref not in known:
                errors.append(f"{name}:{line}: {ref} defterde yok")
        allowed = baseline.get(name, 0)
        if uncited > allowed:
            errors.append(
                f"{name}: {uncited} atıfsız (doğrulandı) işareti var, taban {allowed}. "
                "Yeni işaret aynı satırda KD-nn atfı yapmalı."
            )
        elif uncited < allowed:
            errors.append(f"{name}: taban {allowed}, şimdi {uncited}. Taban dosyasını {uncited} yapın.")
    names = {p.relative_to(root).as_posix() for p in files}
    for name in sorted(set(baseline) - names):
        errors.append(f"{name}: taban dosyasında var ama denetlenen dosyalarda yok")
    return errors


def mark_files():
    return sorted(DOCS.glob("*.md")) + [REQUIREMENTS]


def check_repository():
    entries, errors = check_ledger(LEDGER_PAGE.read_text(encoding="utf-8"))
    baseline = json.loads(BASELINE.read_text(encoding="utf-8"))["uncited_marks"]
    known = {e.number for e in entries}
    return errors + check_marks(mark_files(), REPO, known, baseline)


def main():
    errors = check_repository()
    for error in errors:
        print(error, file=sys.stderr)
    if not errors:
        print("source ledger: ok")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())

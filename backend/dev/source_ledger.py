"""G-128 source ledger check.

The ledger is the "Kaynak defteri" table in src/content/docs/izlenebilirlik.md. The check reads it
and the site documents. It only reads files; it changes nothing.

Rules:
- The section line carries the verification date (YYYY-MM-DD). A row may carry its own date at the
  end of the method cell, for example "Kod okuma + deney (2026-11-20)". A row without its own date
  takes the section date. A row verified on another day than the section date must carry its own
  date. Both dates must be real calendar days.
- Each row has a KD-nn number, a claim, a source, a version and a verification method.
- Each part of the method maps to one of the requirement types: kod okuma, resmi doküman,
  sürüm notu, deney. A user's own note is a separate type ("kullanıcı notu").
- A GitHub link is evidence only when it pins a 40-character commit SHA or a version tag
  (v15.2.0, 26.8.0). Every branch name is rejected: main, master, HEAD, refs/heads/..., version-15.
  The rule covers github.com and raw.githubusercontent.com, in any letter case, with or without a
  query, port or percent-encoding. A pinned link beside a moving one does not save the row.
  A path with "." or "..", a backslash, %5c or %2f is rejected. Invisible characters (Unicode
  class Cf and Default_Ignorable_Code_Point) are removed first, after NFC. Only GitHub links are
  checked; GitLab and others are not.
- A "(doğrulandı)" mark must cite a known KD row inside its own parentheses, for example
  "(doğrulandı, KD-01)". A KD number elsewhere on the line belongs to another claim and does not
  count. The search reads NFC text, drops the same invisible characters as the link check, and
  ignores letter case, Turkish dotted and dotless i, and accents, so "(DOĞRULANDI)", "(Doğrulandi)" and "(dogrulandi)" are marks too.
  A .json file is decoded with json.loads first, because the site shows the decoded text, so an
  escape such as \\u0064 cannot hide a mark. Every string and object key is searched. A .json
  file that does not decode is an error, not a skipped file. A .md file is read as the site
  renders it: HTML comments, then HTML tags are removed, then html.unescape decodes character
  references such as &#40; and &shy;. The mark search also skips the Markdown marks * _ ~ `.
  The citation search reads the same cleaned text. Marks older than this check
  are counted in source-ledger-baseline.json. A file may not exceed its count, and the count must
  be lowered when old marks get a citation. The baseline itself may only shrink: BASELINE_CEILING
  holds the 12 files and counts of 24 November 2026 (63 marks). A new file or a higher count fails.

Run: python3 -I backend/dev/source_ledger.py
"""

import html
import json
import re
from datetime import date as calendar_date
import sys
import unicodedata
from dataclasses import dataclass
from pathlib import Path
from urllib.parse import unquote, urlsplit

DEV = Path(__file__).resolve().parent
REPO = DEV.parents[1]
LEDGER_PAGE = REPO / "src" / "content" / "docs" / "izlenebilirlik.md"
DOCS = REPO / "src" / "content" / "docs"
REQUIREMENTS = REPO / "src" / "data" / "requirements.json"
BASELINE = DEV / "source-ledger-baseline.json"

# The baseline on 24 November 2026 (AJA-537). It may only shrink. Do not raise these numbers.
BASELINE_CEILING = {
    "src/content/docs/acik-kararlar.md": 1,
    "src/content/docs/admin-shell.md": 1,
    "src/content/docs/app-cercevesi.md": 1,
    "src/content/docs/gereksinimler.md": 1,
    "src/content/docs/rail-1-press.md": 9,
    "src/content/docs/rail-2-gelistirme.md": 2,
    "src/content/docs/rail-2-yapilandirma.md": 6,
    "src/content/docs/rail-3-frontend.md": 2,
    "src/content/docs/rail-4-keycloak.md": 5,
    "src/content/docs/rail-5-ai.md": 1,
    "src/content/docs/yardim-tur.md": 1,
    "src/data/requirements.json": 33,
}
BASELINE_TOTAL = 63

SECTION = "## Kaynak defteri"
MARK = re.compile(r"\(\s*dogrulandi")
NUMBER = re.compile(r"^KD-\d{2,}$")
CITATION = re.compile(r"\bKD-\d{2,}\b")
DATE = re.compile(r"\b(\d{4}-\d{2}-\d{2})\b")
# Raw HTML the Markdown renderer hides from the reader. A comment and a tag may span lines.
HTML_COMMENT = re.compile(r"<!--.*?-->", re.DOTALL)
HTML_TAG = re.compile(
    r"</?[A-Za-z][A-Za-z0-9-]*(?:\s[^<>]*)?/?>"  # open, close or self-closing tag
    r"|<![A-Za-z][^<>]*>"  # declaration
    r"|<\?.*?\?>",  # processing instruction
    re.DOTALL,
)
# Markdown emphasis and code marks. The mark search skips them, so "(**doğ**rulandı)" is a mark.
MARKUP_CHARS = frozenset("*_~`")
ROW_DATE = re.compile(r"^(.*?)\s*\((\d{4}-\d{2}-\d{2})\)\s*$")
SHA = re.compile(r"^[0-9a-f]{40}$", re.IGNORECASE)
# A version tag: digits with at least one dot, an optional leading v, an optional pre-release.
TAG = re.compile(r"^v?\d+(?:\.\d+)+(?:-[0-9a-z]+(?:\.[0-9a-z]+)*)?$", re.IGNORECASE)
GITHUB_LINK = re.compile(
    r"(?:https?://)?[a-z0-9.-]*(?:github\.com|githubusercontent\.com)(?::\d+)?/[^\s)<>\]|]*",
    re.IGNORECASE,
)
# github.com path kinds whose next segment is a git ref.
REF_KINDS = {"blob", "tree", "raw", "blame", "commit", "commits"}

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


def pinned_ref(segments):
    """True when the ref at the start of segments is a commit SHA or a version tag."""
    if not segments:
        return False
    if segments[0].lower() == "refs":
        return len(segments) > 2 and segments[1].lower() == "tags" and bool(TAG.match(segments[2]))
    return bool(SHA.match(segments[0]) or TAG.match(segments[0]))


# Unicode Default_Ignorable_Code_Point (DerivedCoreProperties.txt). Python's unicodedata does
# not expose this property, so the ranges are listed here. Readers do not see these characters.
DEFAULT_IGNORABLE = (
    (0x00AD, 0x00AD), (0x034F, 0x034F), (0x061C, 0x061C), (0x115F, 0x1160),
    (0x17B4, 0x17B5), (0x180B, 0x180F), (0x200B, 0x200F), (0x202A, 0x202E),
    (0x2060, 0x206F), (0x3164, 0x3164), (0xFE00, 0xFE0F), (0xFEFF, 0xFEFF),
    (0xFFA0, 0xFFA0), (0xFFF0, 0xFFF8), (0x1BCA0, 0x1BCA3), (0x1D173, 0x1D17A),
    (0xE0000, 0xE0FFF),
)


# Tab, line feed and carriage return stay. The check splits lines on them.
KEPT_CONTROLS = frozenset("\t\n\r")


def invisible(char):
    """True for a character the reader does not see inside a word.

    Classes Cf, Zl, Zp and Cc (except tab, LF, CR) and Default_Ignorable_Code_Point.
    A browser shows "(doğ" + U+2028 + "rulandı)" as "(doğrulandı)", so U+2028 is dropped too.
    """
    category = unicodedata.category(char)
    if category in ("Cf", "Zl", "Zp") or (category == "Cc" and char not in KEPT_CONTROLS):
        return True
    code = ord(char)
    return any(low <= code <= high for low, high in DEFAULT_IGNORABLE)


def without_format_chars(text):
    """NFC first, then drop invisible characters. The link check and the mark search share it."""
    return "".join(ch for ch in unicodedata.normalize("NFC", text) if not invisible(ch))


def hidden_separator(path):
    """True when a path hides a separator: a backslash, %5c or %2f, at any encoding depth.

    A browser reads "\\" as "/" in an https address, so ".." can hide behind it. Invisible
    format characters are removed before each search, raw and after each decoding step.
    """
    for _ in range(5):
        path = without_format_chars(path)
        if "\\" in path or "%5c" in path.lower() or "%2f" in path.lower():
            return True
        decoded = unquote(path)
        if decoded == path:
            return False
        path = decoded
    return True


def pinned_github_link(link):
    """True when a GitHub link points to a fixed commit or tag. Every other form is moving."""
    link = without_format_chars(link)
    parts = urlsplit(link if "//" in link else "https://" + link)
    host = (parts.hostname or "").lower()
    if hidden_separator(parts.path):
        return False
    segments = [without_format_chars(unquote(s)) for s in parts.path.split("/") if s]
    if any(s in (".", "..") for s in segments):
        # A browser resolves dot segments, so the reader can land on a moving branch.
        return False
    if host == "raw.githubusercontent.com":
        return len(segments) > 2 and pinned_ref(segments[2:])
    if host not in ("github.com", "www.github.com") or len(segments) < 3:
        return False
    kind, rest = segments[2].lower(), segments[3:]
    if kind in REF_KINDS:
        return pinned_ref(rest)
    if kind == "releases":
        return len(rest) > 1 and rest[0].lower() in ("tag", "download") and bool(TAG.match(rest[1]))
    if kind == "wiki":
        return len(rest) > 1 and bool(SHA.match(rest[-1]))
    if kind == "security":
        return len(rest) > 1 and rest[0].lower() == "advisories" and rest[1].upper().startswith("GHSA-")
    return False


def moving_links(source):
    return [link for link in GITHUB_LINK.findall(source) if not pinned_github_link(link)]


def real_day(text):
    try:
        calendar_date.fromisoformat(text)
    except ValueError:
        return False
    return True


def split_row_date(method):
    """Split "Kod okuma (2026-11-20)" into ("Kod okuma", "2026-11-20"). No date gives ""."""
    found = ROW_DATE.match(method)
    return (found.group(1), found.group(2)) if found else (method, "")


def cells(line):
    inner = line.strip()[1:-1] if line.strip().endswith("|") else line.strip()[1:]
    return [c.strip() for c in re.split(r"(?<!\\)\|", inner)]


def text_lines(text):
    """Split on line ends only: LF, CRLF and a lone CR.

    str.splitlines() also splits on U+2028, U+001D and others. That would cut a mark in two.
    """
    return text.replace("\r\n", "\n").replace("\r", "\n").split("\n")


def section_lines(text):
    lines = text_lines(text)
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
    if date and not real_day(date):
        errors.append(f"defter bölümündeki tarih geçerli bir gün değil: {date}")
        date = ""
    table = [line for line in body if line.lstrip().startswith("|")]
    entries, seen = [], set()
    for line in table[2:]:
        row = cells(line)
        label = row[0] if row else "?"
        if len(row) != 5:
            errors.append(f"{label}: 5 sütun bekleniyor, {len(row)} var")
            continue
        number, claim, source, version, method = row
        method, row_date = split_row_date(method)
        if row_date and not real_day(row_date):
            errors.append(f"{number}: satır tarihi geçerli bir gün değil: {row_date}")
        elif not row_date and not date:
            errors.append(
                f"{number}: doğrulama tarihi yok. Bölüme ya da satırın doğrulama türüne "
                "(YYYY-MM-DD) biçiminde tarih yazın."
            )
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
        for link in moving_links(source):
            errors.append(
                f"{number}: hareketli dal bağlantısı kanıt sayılmaz. "
                f"GitHub bağlantısı 40 haneli commit kodu ya da sürüm etiketi taşımalı: {link}"
            )
        entries.append(Entry(number, claim, source, version, method, row_date or date))
    if not table[2:]:
        errors.append("defter tablosunda satır yok")
    return entries, errors


def fold(text):
    """Fold text for the mark search. Return (folded text, index of each folded char in text).

    The text must already be NFC. Invisible characters are skipped, the same set that
    without_format_chars() drops, so "(do" + soft hyphen + "ğrulandı)" is a mark too.
    The Markdown marks * _ ~ ` are skipped too, so "(**doğ**rulandı)" is a mark.
    Each other character is folded alone: NFKD, accents dropped, Turkish i forms joined, lower case.
    "İ" becomes "i" and "I" becomes "i", so str.lower() surprises with Turkish letters do not
    matter. The index list maps a match back to the original line.
    """
    chars, origin = [], []
    for index, char in enumerate(text):
        if invisible(char) or char in MARKUP_CHARS:
            continue
        base = "".join(c for c in unicodedata.normalize("NFKD", char) if not unicodedata.combining(c))
        for out in base.replace("ı", "i").lower():
            chars.append(out)
            origin.append(index)
    return "".join(chars), origin


def mark_spans(line):
    """Yield the text of each mark, from its "(" to the matching ")" or the line end.

    Invisible characters are dropped from the yielded text, so "KD-" + zero width space + "01"
    is read as the citation the reader sees.
    """
    folded, origin = fold(line)
    for found in MARK.finditer(folded):
        start = origin[found.start()]
        depth, end = 0, len(line)
        for index in range(start, len(line)):
            depth += {"(": 1, ")": -1}.get(line[index], 0)
            if depth == 0:
                end = index + 1
                break
        yield without_format_chars(line[start:end])


def json_strings(value, where="$"):
    """Yield (place, text) for each string in decoded JSON, object keys included."""
    if isinstance(value, str):
        yield where, value
    elif isinstance(value, list):
        for index, item in enumerate(value):
            yield from json_strings(item, f"{where}[{index}]")
    elif isinstance(value, dict):
        for key, item in value.items():
            yield f"{where} anahtarı", key
            yield from json_strings(item, f"{where}.{key}")


def keep_newlines(found):
    """Replace a match with its own line ends, so line numbers stay the same."""
    return "\n" * found.group(0).count("\n")


def rendered_markdown(text):
    """Return the text the reader sees after the site renders Markdown to HTML.

    HTML comments go first, then HTML tags, then character references are decoded with
    html.unescape. "(doğ<!-- -->rulandı)", "(doğ<span></span>rulandı)" and "&#40;doğrulandı)"
    all become "(doğrulandı)". "x < 5" is not a tag and stays. Line ends inside a removed comment
    or tag are kept, so line numbers do not move.
    """
    text = HTML_COMMENT.sub(keep_newlines, text.replace("\r\n", "\n").replace("\r", "\n"))
    text = HTML_TAG.sub(keep_newlines, text)
    return html.unescape(text)


def mark_texts(path):
    """Yield (place, line) pairs the reader sees.

    A .json file is decoded first, because the site shows the decoded text: "\\u0064" is "d".
    A file that does not decode raises ValueError. It is never skipped.
    A .md file is read as rendered text first. See rendered_markdown().
    """
    raw = path.read_text(encoding="utf-8")
    if path.suffix == ".json":
        try:
            data = json.loads(raw)
        except ValueError as error:
            raise ValueError(f"JSON çözülemedi: {error}") from error
        for place, text in json_strings(data):
            for line in text_lines(unicodedata.normalize("NFC", text)):
                yield place, line
        return
    if path.suffix == ".md":
        raw = rendered_markdown(raw)
    text = unicodedata.normalize("NFC", raw)
    yield from enumerate(text_lines(text), 1)


def count_marks(path):
    """Return (uncited count, list of citations inside marks with their places)."""
    uncited, cited = 0, []
    for place, line in mark_texts(path):
        for span in mark_spans(line):
            refs = CITATION.findall(span)
            if refs:
                cited.extend((place, ref) for ref in refs)
            else:
                uncited += 1
    return uncited, cited


def check_marks(files, root, known, baseline):
    errors = []
    for path in files:
        name = path.relative_to(root).as_posix()
        try:
            uncited, cited = count_marks(path)
        except ValueError as error:
            errors.append(f"{name}: {error}")
            continue
        for line, ref in cited:
            if ref not in known:
                errors.append(f"{name}:{line}: {ref} defterde yok")
        allowed = baseline.get(name, 0)
        if uncited > allowed:
            errors.append(
                f"{name}: {uncited} atıfsız (doğrulandı) işareti var, taban {allowed}. "
                "Yeni işaret kendi parantezinde KD-nn atfı yapmalı."
            )
        elif uncited < allowed:
            errors.append(f"{name}: taban {allowed}, şimdi {uncited}. Taban dosyasını {uncited} yapın.")
    names = {p.relative_to(root).as_posix() for p in files}
    for name in sorted(set(baseline) - names):
        errors.append(f"{name}: taban dosyasında var ama denetlenen dosyalarda yok")
    return errors


def check_baseline_ceiling(baseline):
    """The baseline may only shrink: no new file, no higher count, total at most BASELINE_TOTAL."""
    errors = []
    for name, count in sorted(baseline.items()):
        if name not in BASELINE_CEILING:
            errors.append(f"{name}: taban dosyasına yeni dosya eklenemez. Yeni işaret KD-nn atfı yapmalı.")
        elif not isinstance(count, int) or count < 0 or count > BASELINE_CEILING[name]:
            errors.append(f"{name}: taban {count} olamaz. Taban yalnız küçülür, tavan {BASELINE_CEILING[name]}.")
    total = sum(c for c in baseline.values() if isinstance(c, int))
    if total > BASELINE_TOTAL:
        errors.append(f"taban toplamı {total}, en çok {BASELINE_TOTAL} olabilir")
    return errors


def mark_files():
    return sorted(DOCS.glob("*.md")) + [REQUIREMENTS]


def check_repository(baseline_path=BASELINE):
    entries, errors = check_ledger(LEDGER_PAGE.read_text(encoding="utf-8"))
    baseline = json.loads(baseline_path.read_text(encoding="utf-8"))["uncited_marks"]
    known = {e.number for e in entries}
    return errors + check_baseline_ceiling(baseline) + check_marks(mark_files(), REPO, known, baseline)


def main():
    errors = check_repository()
    for error in errors:
        print(error, file=sys.stderr)
    if not errors:
        print("source ledger: ok")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())

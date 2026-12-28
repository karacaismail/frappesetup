"""The site's brand scanner (AJA-5308).

The product name and the brand domain come from one setting file: brand.env.
The site keeps a copy of the file. The source is brand.env on the main branch
of metafrappe/backend. scripts/brand-copy-gate.mjs keeps the copy equal.

No other tracked file may write the two values, except the paths in
brand-exclusions.txt. The test reads the values from brand.env, so this file
never writes them itself. The backend repository scans its own files.

Technical names stay as they are and do not match: the package name uses an
underscore and the command name uses a hyphen, so neither equals the product name.
"""

import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BRAND_ENV = ROOT / "brand.env"
EXCLUSIONS = ROOT / "brand-exclusions.txt"
# The scanned values. The site writes the identity domain in addresses, so it is not scanned.
KEYS = ("PRODUCT_NAME", "BRAND_DOMAIN")
# Keys the setting file may hold. read_brand returns only KEYS.
ALLOWED = KEYS + ("IDENTITY_DOMAIN",)


def read_brand(path):
    """Read KEY=value lines. Values are not quoted and may hold spaces."""
    values = {}
    for number, raw in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        key, sep, value = line.partition("=")
        if not sep:
            raise ValueError(f"{path}:{number}: KEY=value bekleniyor")
        key = key.strip()
        if key not in ALLOWED or key in values:
            raise ValueError(f"{path}:{number}: bilinmeyen ya da tekrarlanan anahtar {key}")
        values[key] = value.strip()
    for key in KEYS:
        if not values.get(key):
            raise ValueError(f"{path}: {key} boş ya da yok")
    return {key: values[key] for key in KEYS}


def read_exclusions(path):
    """Return (path, reason) pairs. Every line must carry a reason."""
    entries = []
    for number, raw in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        entry, sep, reason = line.partition("#")
        entry, reason = entry.strip(), reason.strip()
        if not sep or not reason:
            raise ValueError(f"{path}:{number}: neden yazılmamış: {line}")
        entries.append((entry, reason))
    return entries


def is_excluded(rel, entries):
    for entry, _ in entries:
        if entry.endswith("/"):
            if rel.startswith(entry):
                return True
        elif rel == entry:
            return True
    return False


def patterns(values):
    return [re.compile(re.escape(values[key]), re.IGNORECASE) for key in KEYS]


def json_strings(value, pointer=""):
    """Yield exact JSON pointers and string values, including object keys."""
    if isinstance(value, str):
        yield pointer, value
    elif isinstance(value, dict):
        for key, child in value.items():
            child_pointer = pointer + "/" + key.replace("~", "~0").replace("/", "~1")
            yield child_pointer + " (key)", key
            yield from json_strings(child, child_pointer)
    elif isinstance(value, list):
        for index, child in enumerate(value):
            yield from json_strings(child, pointer + "/" + str(index))


def find_hits(root, files, values, entries):
    """Report matching lines or JSON fields outside the exact exclusions."""
    regexes = patterns(values)
    hits = []
    for rel in files:
        if is_excluded(rel, entries):
            continue
        path = root / rel
        # A symlink points at a tracked file; the target is scanned on its own.
        if path.is_symlink() or not path.is_file():
            continue
        try:
            text = path.read_text(encoding="utf-8")
        except (UnicodeDecodeError, OSError):
            continue
        fields = {entry.split("::", 1)[1] for entry, _ in entries if entry.startswith(rel + "::")}
        if fields:
            # Parse fields so a note never hides adjacent labels, even on one line.
            for pointer, value in json_strings(json.loads(text)):
                if pointer not in fields and any(r.search(value) for r in regexes):
                    hits.append(f"{rel}::{pointer}: {value[:160]}")
            continue
        for number, line in enumerate(text.splitlines(), 1):
            if any(r.search(line) for r in regexes):
                hits.append(f"{rel}:{number}: {line.strip()[:160]}")
    return hits


def missing_exclusions(root, files, entries):
    """Return the exclusion entries that match no tracked file."""
    missing = []
    for entry, _ in entries:
        if "::" in entry:
            rel, pointer = entry.split("::", 1)
            found = rel in files and pointer in dict(json_strings(json.loads(
                (root / rel).read_text(encoding="utf-8")
            )))
        elif entry.endswith("/"):
            found = any(rel.startswith(entry) for rel in files)
        else:
            found = entry in files
        if not found:
            missing.append(entry)
    return missing


def tracked_files():
    out = subprocess.run(
        ["git", "-C", str(ROOT), "ls-files", "-z"],
        check=True, capture_output=True, text=True,
    ).stdout
    return ROOT, [f for f in out.split("\0") if f]

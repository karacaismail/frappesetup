"""Writes the SHA-256 list of the names that customers must not see (white label, AJA-5434).

The clear list stays outside every repository. This script reads it and writes only hashes:

    python3 -I backend/dev/white_label_hashes.py <clear-list.json> \
        backend/apps/platform_core/platform_core/identity/tests/white_label_terms.sha256

The clear list is a JSON object. Every value is a list of names or an object of such lists.
Each name is lowercased. Its spellings with "-", "_", a space or no separator are hashed too.
"""

import hashlib
import json
import re
import sys
from pathlib import Path

SEPARATORS = ("-", "_", " ", "")


def names(value) -> list[str]:
    if isinstance(value, str):
        return [value]
    if isinstance(value, list):
        return [name for item in value for name in names(item)]
    if isinstance(value, dict):
        return [name for item in value.values() for name in names(item)]
    return []


def spellings(name: str) -> set[str]:
    words = [word for word in re.split(r"[\s_-]+", name.strip().lower()) if word]
    return {separator.join(words) for separator in SEPARATORS} if words else set()


def hashes(clear: dict) -> list[str]:
    found = {spelling for name in names(clear) for spelling in spellings(name)}
    return sorted(hashlib.sha256(spelling.encode("utf-8")).hexdigest() for spelling in found)


def main(source: str, target: str) -> None:
    clear = json.loads(Path(source).read_text(encoding="utf-8"))
    Path(target).write_text("\n".join(hashes(clear)) + "\n", encoding="utf-8")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit("usage: white_label_hashes.py <clear-list.json> <output.sha256>")
    main(sys.argv[1], sys.argv[2])

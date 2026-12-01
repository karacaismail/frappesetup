"""Finds names that customers must not see in an address (white label, AJA-5434).

The repository is public, so it keeps no clear list. `white_label_terms.sha256` holds the SHA-256
hashes of the lowercased names and their spellings. `backend/dev/white_label_hashes.py` writes the
file from the clear list, which stays outside the repository.
"""

import hashlib
import re
from functools import lru_cache
from itertools import pairwise
from pathlib import Path
from urllib.parse import unquote

HASH_FILE = Path(__file__).with_name("white_label_terms.sha256")
_WORD = re.compile(r"[a-z0-9]+")
_CHUNK = re.compile(r"[a-z0-9_.-]+")


@lru_cache(maxsize=1)
def banned_hashes() -> frozenset[str]:
	lines = HASH_FILE.read_text(encoding="utf-8").split()
	return frozenset(line for line in lines if re.fullmatch(r"[0-9a-f]{64}", line))


def _digest(text: str) -> str:
	return hashlib.sha256(text.encode("utf-8")).hexdigest()


def candidates(address: str) -> set[str]:
	"""Words of an address, every two neighbouring words joined, and every unbroken chunk."""
	text = unquote(unquote(address)).lower()
	words = _WORD.findall(text)
	found = set(words)
	# Two words are joined only with a separator. Joined without one, "code" and "x" would form a name.
	for first, second in pairwise(words):
		found.update(first + separator + second for separator in ("-", "_", " "))
	for chunk in _CHUNK.findall(text):
		found.add(chunk)
		found.update(part for part in re.split(r"[.]", chunk) if part)
	return found


def banned_words(address: str) -> list[str]:
	banned = banned_hashes()
	return sorted(word for word in candidates(address) if _digest(word) in banned)

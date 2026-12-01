"""White-label check for HTML that a visitor or a crawler gets (owner's order, 1 December 2026).

No name of the software, vendors or hosts the product is built or run on may reach a page.
The names are not stored here. `white_label_hashes.json` holds only SHA-256 hashes of the
lowercase terms, grouped by family. The same data and the same word rules guard the product sites.
This module has no framework import, so a plain unit test can use it as well.
"""

import hashlib
import json
import re
from functools import cache
from html.parser import HTMLParser
from pathlib import Path

HASHES = Path(__file__).with_name("white_label_hashes.json")
LONG_TOKEN = 40
ATTRIBUTION = re.compile(r"\b(built|powered)\s+(on|by|with)\b", re.IGNORECASE)


def sha(text: str) -> str:
	return hashlib.sha256(text.encode("utf-8")).hexdigest()


@cache
def _data():
	data = json.loads(HASHES.read_text(encoding="utf-8"))
	families = {digest: family for family, digests in data["families"].items() for digest in digests}
	phrases = {digest: family for family, digests in data.get("phrases", {}).items() for digest in digests}
	return families, phrases, sorted(set(data["substringLengths"])), frozenset(data["substringFamilies"])


def _words(text: str) -> set[str]:
	"""camelCase and acronyms split, lowercased; compounds joined by - _ . are kept as well."""
	spaced = re.sub(r"([a-z0-9])([A-Z])", r"\1 \2", text)
	spaced = re.sub(r"([A-Z]+)([A-Z][a-z])", r"\1 \2", spaced)
	out = {w for w in re.split(r"[^a-z0-9]+", spaced.lower()) if w}
	out.update(w for w in re.split(r"[^a-z0-9]+", text.lower()) if w)
	for word in re.split(r"[^a-z0-9_.-]+", text.lower()):
		compound = word.strip("._-")
		if compound and re.search(r"[._-]", compound):
			out.add(compound)
	return out


def _phrases(text: str) -> set[str]:
	"""Two- and three-word phrases, for names that are ordinary words on their own."""
	words = [w for w in re.split(r"[\W_]+", text.lower()) if w]
	out = set()
	for i in range(len(words)):
		if i + 1 < len(words):
			out.add(f"{words[i]} {words[i + 1]}")
		if i + 2 < len(words):
			out.add(f"{words[i]} {words[i + 1]} {words[i + 2]}")
	return out


def find_banned(text: str) -> list[tuple[str, str]]:
	"""(family, word) pairs for every banned name in the text."""
	families, phrases, lengths, substring_families = _data()
	hits = [(phrases[sha(p)], p) for p in _phrases(text) if sha(p) in phrases]
	for word in _words(text):
		if sha(word) in families:
			hits.append((families[sha(word)], word))
			continue
		# A name glued into a longer word, a folder name for example. Long tokens are hashes or data.
		if len(word) > LONG_TOKEN:
			continue
		for size in lengths:
			if size >= len(word):
				break
			found = next(
				(
					families[sha(word[i : i + size])]
					for i in range(len(word) - size + 1)
					if families.get(sha(word[i : i + size])) in substring_families
				),
				None,
			)
			if found:
				hits.append((found, word))
				break
	return hits


class _Page(HTMLParser):
	def __init__(self):
		super().__init__(convert_charrefs=True)
		self.generators = 0
		self.scripts = []
		self.links = []
		self.text = []

	def handle_starttag(self, tag, attrs):
		attributes = dict(attrs)
		if tag == "meta" and (attributes.get("name") or "").lower() == "generator":
			self.generators += 1
		if tag == "script" and attributes.get("src"):
			self.scripts.append(attributes["src"])
		if tag == "a":
			self.links.append(attributes.get("href") or "")

	def handle_data(self, data):
		self.text.append(data)

	def handle_comment(self, data):
		self.text.append(data)


def page_problems(html: str) -> list[str]:
	"""Every white-label problem of a rendered page, as short readable lines."""
	page = _Page()
	page.feed(html)
	problems = []
	if page.generators:
		problems.append("generator meta tag")
	for src in page.scripts:
		parts = [p for p in src.split("?")[0].split("/") if p]
		if len(parts) >= 2 and parts[0] == "assets" and find_banned(parts[1]):
			problems.append("script from a banned asset folder")
	if ATTRIBUTION.search(" ".join(page.text)):
		problems.append("built-on or powered-by attribution")
	problems.extend(f"banned name of family {family}" for family, _word in find_banned(html))
	return problems

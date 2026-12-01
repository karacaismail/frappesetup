"""Apply the QA-owned scanner to the site scope without weakening its global gate."""
import importlib.util
import json
from pathlib import Path
import re
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location(
    "brand_scanner", ROOT / "backend/deploy/tests/test_brand_hardcode.py"
)
scanner = importlib.util.module_from_spec(spec)
spec.loader.exec_module(scanner)


class SiteBrandTests(unittest.TestCase):
    def test_task_board_live_labels_are_scanned_with_repository_exclusions(self):
        values = scanner.read_brand(scanner.BRAND_ENV)
        entries = scanner.read_exclusions(scanner.EXCLUSIONS)
        rel = "src/data/task-board.json"
        for key in scanner.KEYS:
            for field in ("title", "rule"):
                with self.subTest(key=key, field=field), tempfile.TemporaryDirectory() as tmp:
                    root = Path(tmp)
                    path = root / rel
                    path.parent.mkdir(parents=True)
                    data = {"epics": [{"title": "Current product"}],
                            "levels": [{"rule": "Current rule"}],
                            "update": {"note": values[key]}}
                    data["epics" if field == "title" else "levels"][0][field] = values[key]
                    # A historical note on the same line must not hide live labels.
                    path.write_text(json.dumps(data), encoding="utf-8")
                    hits = scanner.find_hits(root, [rel], values, entries)
                    self.assertEqual(len(hits), 1)
                    self.assertIn(field, hits[0])

    def test_product_placeholder_has_no_name_dependent_suffix(self):
        root, files = scanner.tracked_files()
        hits = []
        for path in files:
            if not path.startswith("src/") or Path(path).suffix not in (".md", ".json"):
                continue
            for number, line in enumerate((root / path).read_text(encoding="utf-8").splitlines(), 1):
                if re.search(r"\{\{PRODUCT_NAME\}\}['’ʼ]", line):
                    hits.append(f"{path}:{number}")
        self.assertEqual(hits, [], "Use a name-independent phrase such as 'ürününü': " + ", ".join(hits))

    def test_logo_file_is_excluded_and_site_never_writes_the_drawn_name(self):
        """The logo draws its own name, so the file is excluded. Site text names it only through the setting."""
        root, files = scanner.tracked_files()
        rel = "public/brand/idp-pass-logo.svg"
        self.assertIn(rel, files)
        title = re.search(r"<title[^>]*>([^<]+)</title>", (root / rel).read_text(encoding="utf-8"))
        self.assertIsNotNone(title)
        # Scan as if the setting held the name the logo draws.
        values = dict(scanner.read_brand(scanner.BRAND_ENV), PRODUCT_NAME=title.group(1))
        entries = scanner.read_exclusions(scanner.EXCLUSIONS)
        self.assertEqual(scanner.find_hits(root, [rel], values, entries), [])
        site = [path for path in files if path.startswith(("src/", "scripts/", "tests/", "public/"))]
        self.assertEqual(scanner.find_hits(root, site, values, entries), [])

    def test_site_has_no_hardcoded_brand(self):
        root, files = scanner.tracked_files()
        files = [path for path in files if path.startswith(("src/", "scripts/", "tests/"))]
        hits = scanner.find_hits(root, files, scanner.read_brand(scanner.BRAND_ENV),
                                 scanner.read_exclusions(scanner.EXCLUSIONS))
        self.assertEqual(hits, [])

    def test_previous_name_is_gone_outside_history(self):
        # The history files are listed paths. backend/deploy/tests/test_old_brand_name.py
        # checks them. The setting file itself must not keep the old name.
        previous = " ".join(["AtonotA", "Login"])
        root, files = scanner.tracked_files()
        setting = scanner.BRAND_ENV.relative_to(root).as_posix()
        entries = [entry for entry in scanner.read_exclusions(scanner.EXCLUSIONS) if entry[0] != setting]
        hits = scanner.find_hits(root, files, {key: previous for key in scanner.KEYS}, entries)
        self.assertEqual(hits, [], "Eski ad hâlâ geçiyor: " + ", ".join(hits))


if __name__ == "__main__":
    unittest.main()

"""The site's own brand scanner (AJA-5308).

The site keeps its own copy of brand.env and its own exclusion list. The
backend repository (metafrappe/backend) scans its own files with its own copy
of the scanner. scripts/brand-copy-gate.mjs keeps brand.env equal to the
backend file.
"""
import importlib.util
import json
from pathlib import Path
import re
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("brand_scanner", ROOT / "scripts/brand_scanner.py")
scanner = importlib.util.module_from_spec(spec)
spec.loader.exec_module(scanner)


class ScannerTests(unittest.TestCase):
    """The scanner itself, on a small fake tree with fake values."""

    VALUES = {"PRODUCT_NAME": "Ornek Giris", "BRAND_DOMAIN": "ornek.test"}

    def scan(self, files, entries=()):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            for rel, text in files.items():
                (root / rel).parent.mkdir(parents=True, exist_ok=True)
                (root / rel).write_text(text, encoding="utf-8")
            return scanner.find_hits(root, sorted(files), self.VALUES, list(entries))

    def test_product_name_and_domain_outside_setting_fail(self):
        hits = self.scan({"src/a.md": "x\nOrnek Giris\n", "src/b.ts": "HOST=beta.Ornek.Test"})
        self.assertEqual(hits, ["src/a.md:2: Ornek Giris", "src/b.ts:1: HOST=beta.Ornek.Test"])

    def test_technical_names_pass(self):
        self.assertEqual(self.scan({"src/x.py": "import ornek_giris\nrun('ornek-giris')\nornektest\n"}), [])

    def test_excluded_file_and_folder_pass(self):
        files = {"brand.env": "PRODUCT_NAME=Ornek Giris\n", "docs/old/a.md": "Ornek Giris\n"}
        self.assertEqual(self.scan(files, [("brand.env", "kaynak"), ("docs/old/", "tarih")]), [])

    def test_folder_entry_needs_trailing_slash(self):
        self.assertEqual(len(self.scan({"docs/older.md": "Ornek Giris\n"}, [("docs/old/", "tarih")])), 1)

    def test_stale_exclusion_is_reported(self):
        entries = [("a.md", "x"), ("gone.md", "y"), ("dir/", "z"), ("nodir/", "w")]
        self.assertEqual(scanner.missing_exclusions(Path("."), ["a.md", "dir/b.md"], entries), ["gone.md", "nodir/"])

    def test_exclusion_without_reason_is_rejected(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "x.txt"
            path.write_text("a.md\n", encoding="utf-8")
            with self.assertRaises(ValueError):
                scanner.read_exclusions(path)

    def test_brand_file_accepts_identity_domain_and_rejects_unknown_key(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "brand.env"
            path.write_text("PRODUCT_NAME=A B\nBRAND_DOMAIN=a.test\nIDENTITY_DOMAIN=b.test\n", encoding="utf-8")
            self.assertEqual(scanner.read_brand(path), {"PRODUCT_NAME": "A B", "BRAND_DOMAIN": "a.test"})
            path.write_text("PRODUCT_NAME=A B\nBRAND_DOMAIN=a.test\nEXTRA=1\n", encoding="utf-8")
            with self.assertRaises(ValueError):
                scanner.read_brand(path)


class RepositoryTests(unittest.TestCase):
    """The real site: the setting lives in the site's own copy."""

    def test_setting_is_the_site_copy(self):
        self.assertEqual(scanner.BRAND_ENV, ROOT / "brand.env")
        self.assertEqual(scanner.EXCLUSIONS, ROOT / "brand-exclusions.txt")
        self.assertTrue(scanner.is_excluded("brand.env", scanner.read_exclusions(scanner.EXCLUSIONS)))

    def test_every_exclusion_still_exists(self):
        root, files = scanner.tracked_files()
        missing = scanner.missing_exclusions(root, files, scanner.read_exclusions(scanner.EXCLUSIONS))
        self.assertEqual(missing, [], "Listedeki bu yollar artık yok: " + ", ".join(missing))

    def test_repository_has_no_hardcoded_brand(self):
        root, files = scanner.tracked_files()
        hits = scanner.find_hits(root, files, scanner.read_brand(scanner.BRAND_ENV),
                                 scanner.read_exclusions(scanner.EXCLUSIONS))
        self.assertEqual(hits, [], "Değeri brand.env dosyasından okuyun ya da yolu brand-exclusions.txt "
                         "listesine nedeniyle ekleyin.\n" + "\n".join(hits))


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
        # The history files are listed paths. The setting file itself must not keep the old name.
        previous = " ".join(["AtonotA", "Login"])
        root, files = scanner.tracked_files()
        setting = scanner.BRAND_ENV.relative_to(root).as_posix()
        entries = [entry for entry in scanner.read_exclusions(scanner.EXCLUSIONS) if entry[0] != setting]
        hits = scanner.find_hits(root, files, {key: previous for key in scanner.KEYS}, entries)
        self.assertEqual(hits, [], "Eski ad hâlâ geçiyor: " + ", ".join(hits))


if __name__ == "__main__":
    unittest.main()

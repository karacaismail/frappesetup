"""G-128: the source ledger must back every verified claim.

The ledger is the source ledger table in src/content/docs/izlenebilirlik.md. Each row names a
claim, a permanent source, a version and a verification method. The section line gives the date.
A link to a moving branch (master, main, develop) is not evidence. A new verification mark in
the docs must cite a ledger row (KD-nn) on the same line. Marks written before this check are
counted in a baseline file. Their count may fall but must not grow.
"""

import importlib.util
import json
import tempfile
import unittest
from pathlib import Path

DEV = Path(__file__).resolve().parent
SPEC = importlib.util.spec_from_file_location("source_ledger", DEV / "source_ledger.py")
LEDGER = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(LEDGER)

HEAD = "| No | İddia | Kaynak | Sürüm / SHA | Doğrulama türü |\n| --- | --- | --- | --- | --- |\n"
SHA_LINK = "[app.py](https://github.com/frappe/frappe/blob/6b450a166e076dd842e4db7ea0843f62881e62ac/frappe/app.py#L1)"
TAG_LINK = "[LICENSE](https://github.com/frappe/frappe/blob/v16.51.0/LICENSE)"


def page(rows, date_line="Her satır 8 Ekim 2026 tarihinde doğrulandı. Hareketli dal kanıt sayılmaz (G-128)."):
    return f"# Başlık\n\n## Kaynak defteri\n\n{date_line}\n\n{HEAD}{rows}\n## Sonraki bölüm\n\nMetin.\n"


def row(no="KD-01", claim="Frappe MIT", source=TAG_LINK, version="v16.51.0", method="Kaynak dosya"):
    return f"| {no} | {claim} | {source} | {version} | {method} |\n"


class LedgerRows(unittest.TestCase):
    def check(self, text):
        return LEDGER.check_ledger(text)

    def test_valid_ledger_has_no_errors(self):
        rows = row() + row("KD-02", "CORS", SHA_LINK, "`6b450a1`", "Kod okuma + deney")
        entries, errors = self.check(page(rows))
        self.assertEqual(errors, [])
        self.assertEqual([e.number for e in entries], ["KD-01", "KD-02"])
        self.assertEqual(entries[0].date, "2026-10-08")

    def test_section_must_exist(self):
        _, errors = self.check("# Başlık\n\nDefter yok.\n")
        self.assertTrue(any("Kaynak defteri" in e for e in errors), errors)

    def test_section_needs_a_date(self):
        _, errors = self.check(page(row(), date_line="Her satır doğrulandı."))
        self.assertTrue(any("tarih" in e for e in errors), errors)

    def test_moving_branch_link_is_rejected(self):
        for ref in ("master", "main", "develop"):
            with self.subTest(ref=ref):
                link = f"[x](https://github.com/frappe/press/blob/{ref}/press/hooks.py)"
                _, errors = self.check(page(row(source=link)))
                self.assertTrue(any("hareketli dal" in e for e in errors), errors)
        link = "[x](https://github.com/frappe/frappe/tree/develop/frappe)"
        _, errors = self.check(page(row(source=link)))
        self.assertTrue(any("hareketli dal" in e for e in errors), errors)

    def test_moving_branch_beside_a_sha_link_is_still_rejected(self):
        both = SHA_LINK + ", [y](https://github.com/frappe/frappe/blob/develop/x.py)"
        _, errors = self.check(page(row(source=both)))
        self.assertTrue(any("hareketli dal" in e for e in errors), errors)

    def test_review_bypass_links_are_rejected(self):
        # The seven links from the AJA-526 review. Each one was accepted before.
        links = (
            "https://raw.githubusercontent.com/frappe/frappe/main/x.py",
            "https://github.com/frappe/frappe/blob/HEAD/x.py",
            "https://github.com/frappe/frappe/blob/refs/heads/main/x.py",
            "https://github.com/frappe/frappe/blob/main?plain=1",
            "https://github.com/frappe/frappe/blob/Main/x.py",
            "https://GITHUB.com/frappe/frappe/blob/main/x.py",
            "https://github.com/frappe/frappe/blob/version-15/x.py",
            "https://github.com/frappe/frappe/commits/main",
        )
        for link in links:
            with self.subTest(link=link):
                _, errors = self.check(page(row(source=f"[x]({link})")))
                self.assertTrue(any("hareketli dal" in e for e in errors), errors)

    def test_other_branch_names_and_forms_are_rejected(self):
        links = (
            "https://github.com/frappe/frappe/blob/master/x.py",
            "https://github.com/frappe/frappe/tree/version-15-hotfix",
            "https://github.com/frappe/frappe/blob/refs/heads/v15.2.0/x.py",
            "https://github.com/frappe/frappe/blob/%6Dain/x.py",
            "https://github.com:443/frappe/frappe/blob/main/x.py",
            "https://www.github.com/frappe/frappe/blob/develop/x.py",
            "https://RAW.githubusercontent.com/frappe/frappe/refs/heads/main/x.py",
            "https://github.com/frappe/frappe",
            "https://github.com/frappe/frappe/releases/latest",
            "https://github.com/frappe/erpnext/wiki/Supported-Versions",
            "https://codeload.github.com/frappe/frappe/tar.gz/main",
            "github.com/frappe/frappe/blob/main/x.py",
        )
        for link in links:
            with self.subTest(link=link):
                _, errors = self.check(page(row(source=f"[x]({link})")))
                self.assertTrue(any("hareketli dal" in e for e in errors), errors)

    def test_dot_segments_are_rejected(self):
        # The four links from the AJA-547 review, plus single dot forms.
        # A browser resolves "." and ".." so the reader lands on a moving branch.
        sha = "6b450a166e076dd842e4db7ea0843f62881e62ac"
        links = (
            f"https://github.com/f/f/blob/{sha}/../main/x",
            f"https://github.com/f/f/blob/{sha}/%2e%2e/main/x",
            f"https://raw.githubusercontent.com/f/f/{sha}/../main/x",
            "https://github.com/f/f/blob/v15.2.0/../../tree/main",
            f"https://github.com/f/f/blob/{sha}/%2E%2E/main/x",
            f"https://github.com/f/f/blob/{sha}/%2E/x",
            f"https://github.com/f/f/blob/{sha}/./x",
            f"https://github.com/f/f/blob/{sha}/%2e/x",
            f"https://raw.githubusercontent.com/f/f/{sha}/%2E/x",
            f"https://github.com/f/f/blob/./{sha}/x",
            f"https://github.com/f/f/wiki/Page/%2E%2E/{sha}",
        )
        for link in links:
            with self.subTest(link=link):
                _, errors = self.check(page(row(source=f"[x]({link})")))
                self.assertTrue(any("hareketli dal" in e for e in errors), errors)

    def assert_moving(self, links):
        for link in links:
            with self.subTest(link=link):
                _, errors = self.check(page(row(source=f"[x]({link})")))
                self.assertTrue(any("hareketli dal" in e for e in errors), errors)

    def test_backslash_in_path_is_rejected(self):
        # AJA-552, decision 1. A browser reads "\\" as "/" in an https address,
        # so ".." hides behind it and the reader lands on main.
        sha = "6b450a166e076dd842e4db7ea0843f62881e62ac"
        self.assert_moving((
            f"https://github.com/frappe/frappe/blob/{sha}/a\\..\\..\\main/x.py",
            f"https://raw.githubusercontent.com/frappe/frappe/{sha}/a\\..\\..\\main/x.py",
            f"https://github.com/frappe/frappe/blob/{sha}/docs\\x.py",
        ))

    def test_encoded_backslash_in_path_is_rejected(self):
        # AJA-552, decision 2. Both letter cases, and a double encoding.
        sha = "6b450a166e076dd842e4db7ea0843f62881e62ac"
        self.assert_moving((
            f"https://github.com/frappe/frappe/blob/{sha}/a%5c..%5c..%5cmain/x.py",
            f"https://github.com/frappe/frappe/blob/{sha}/a%5C..%5C..%5Cmain/x.py",
            f"https://raw.githubusercontent.com/frappe/frappe/{sha}/a%5C..%5Cmain/x.py",
            f"https://github.com/frappe/frappe/blob/{sha}/a%255c..%255cmain/x.py",
        ))

    def test_encoded_slash_in_path_is_rejected(self):
        # AJA-552, decision 3. Both letter cases, and a double encoding.
        sha = "6b450a166e076dd842e4db7ea0843f62881e62ac"
        self.assert_moving((
            f"https://github.com/frappe/frappe/blob/{sha}/a%2f..%2f..%2fmain/x.py",
            f"https://github.com/frappe/frappe/blob/{sha}/a%2F..%2F..%2Fmain/x.py",
            f"https://raw.githubusercontent.com/frappe/frappe/{sha}/a%2F..%2F..%2Fmain/x.py",
            f"https://github.com/frappe/frappe/blob/{sha}/a%252f..%252fmain/x.py",
        ))

    def test_invisible_format_characters_are_removed_first(self):
        # AJA-552, decision 4. Unicode class Cf, for example zero width space and soft hyphen,
        # raw or percent-encoded, must not hide a dot segment or a backslash.
        sha = "6b450a166e076dd842e4db7ea0843f62881e62ac"
        self.assert_moving((
            f"https://github.com/frappe/frappe/blob/{sha}/.\u200b./main/x.py",
            f"https://github.com/frappe/frappe/blob/{sha}/.\u00ad./main/x.py",
            f"https://github.com/frappe/frappe/blob/{sha}/a\u200b\\..\\main/x.py",
            f"https://github.com/frappe/frappe/blob/{sha}/.%E2%80%8B./main/x.py",
            f"https://github.com/frappe/frappe/blob/{sha}/.%C2%AD./main/x.py",
            f"https://github.com/frappe/frappe/blob/{sha}/a%5\u200bc..%5cmain/x.py",
            f"https://github.com/frappe/frappe/blob/{sha}/a%\u200b2f..%2fmain/x.py",
        ))

    def test_default_ignorable_characters_are_removed_first(self):
        # AJA-555, decision 4. The link check and the mark search drop the same characters:
        # class Cf and Default_Ignorable_Code_Point, for example U+034F and U+FE00 to U+FE0F.
        sha = "6b450a166e076dd842e4db7ea0843f62881e62ac"
        self.assert_moving((
            f"https://github.com/frappe/frappe/blob/{sha}/.\u034f./main/x.py",
            f"https://github.com/frappe/frappe/blob/{sha}/.\ufe0f./main/x.py",
            f"https://github.com/frappe/frappe/blob/{sha}/.%CD%8F./main/x.py",
        ))

    def test_pinned_github_links_are_accepted(self):
        sha = "6b450a166e076dd842e4db7ea0843f62881e62ac"
        links = (
            f"https://github.com/frappe/frappe/blob/{sha}/frappe/app.py#L1",
            f"https://github.com/frappe/frappe/blob/{sha.upper()}/frappe/app.py?plain=1",
            f"https://raw.githubusercontent.com/frappe/frappe/{sha}/x.py",
            f"https://github.com/frappe/frappe/commit/{sha}",
            "https://github.com/frappe/frappe/blob/v15.2.0/x.py",
            "https://github.com/frappe/frappe/tree/v16.0.0-beta.1/frappe",
            "https://github.com/frappe/frappe/blob/refs/tags/v15.2.0/x.py",
            "https://raw.githubusercontent.com/frappe/frappe/v15.2.0/x.py",
            "https://github.com/keycloak/keycloak/releases/tag/26.8.0",
            f"https://github.com/frappe/erpnext/wiki/Supported-Versions/{sha}",
            "https://github.com/keycloak/keycloak/security/advisories/GHSA-xpwp-2pcm-8xq3",
            "https://w3c.github.io/webappsec-referrer-policy/",
        )
        for link in links:
            with self.subTest(link=link):
                _, errors = self.check(page(row(source=f"[x]({link})")))
                self.assertEqual(errors, [])

    def test_row_without_its_own_date_takes_the_section_date(self):
        entries, errors = self.check(page(row()))
        self.assertEqual(errors, [])
        self.assertEqual(entries[0].date, "2026-10-08")
        self.assertEqual(entries[0].method, "Kaynak dosya")

    def test_row_can_carry_its_own_date(self):
        rows = row() + row("KD-02", "CORS", SHA_LINK, "`6b450a1`", "Kod okuma + deney (20 Kasım 2026)")
        entries, errors = self.check(page(rows))
        self.assertEqual(errors, [])
        self.assertEqual([e.date for e in entries], ["2026-10-08", "2026-11-20"])
        self.assertEqual(entries[1].method, "Kod okuma + deney")
        self.assertEqual(LEDGER.method_types(entries[1].method), {"kod okuma", "deney"})

    def test_row_date_must_be_a_real_day(self):
        _, errors = self.check(page(row(method="Kaynak dosya (30 Şubat 2026)")))
        self.assertTrue(any("tarih" in e for e in errors), errors)

    def test_section_date_must_be_a_real_day(self):
        _, errors = self.check(page(row(), date_line="Her satır 31 Nisan 2026 tarihinde doğrulandı."))
        self.assertTrue(any("tarih" in e for e in errors), errors)

    def test_row_with_its_own_date_needs_no_section_date(self):
        entries, errors = self.check(page(row(method="Kaynak dosya (20 Kasım 2026)"), date_line="Satırlar."))
        self.assertEqual(errors, [])
        self.assertEqual(entries[0].date, "2026-11-20")

    def test_row_without_any_date_fails(self):
        rows = row(method="Kaynak dosya (20 Kasım 2026)") + row("KD-02")
        _, errors = self.check(page(rows, date_line="Satırlar."))
        self.assertTrue(any("KD-02" in e and "tarih" in e for e in errors), errors)

    def test_repository_ledger_rows_keep_their_dates(self):
        # The section says external records were verified on 8 October 2026. The backend sources
        # were read on 22 November 2026, so those rows carry their own date.
        entries, errors = LEDGER.check_ledger(LEDGER.LEDGER_PAGE.read_text(encoding="utf-8"))
        self.assertEqual(errors, [])
        self.assertTrue(entries)
        backend_rows = {"KD-05", "KD-06A", "KD-06B", "KD-06C"}
        self.assertTrue(backend_rows <= {e.number for e in entries})
        for entry in entries:
            with self.subTest(row=entry.number):
                self.assertEqual(entry.date, "2026-11-22" if entry.number in backend_rows else "2026-10-08")

    def test_site_date_form_is_read(self):
        for line, day in (
            ("Kayıtlar 8 Ekim 2026 tarihinde doğrulandı.", "2026-10-08"),
            ("Kayıtlar 22 Kasım 2026 Pazar günü okundu.", "2026-11-22"),
            ("Kayıtlar 1 Ocak 2027 Cuma günü okundu.", "2027-01-01"),
        ):
            with self.subTest(line=line):
                entries, errors = self.check(page(row(), date_line=line))
                self.assertEqual(errors, [])
                self.assertEqual(entries[0].date, day)

    def test_first_section_date_is_the_row_default(self):
        line = "Dış kayıtlar 8 Ekim 2026 tarihinde doğrulandı. Backend 22 Kasım 2026 Pazar günü okundu."
        entries, errors = self.check(page(row(), date_line=line))
        self.assertEqual(errors, [])
        self.assertEqual(entries[0].date, "2026-10-08")

    def test_row_date_may_name_the_day(self):
        entries, errors = self.check(page(row(method="Kod okuma (22 Kasım 2026 Pazar)")))
        self.assertEqual(errors, [])
        self.assertEqual(entries[0].date, "2026-11-22")
        self.assertEqual(entries[0].method, "Kod okuma")

    def test_wrong_day_name_is_rejected(self):
        _, errors = self.check(page(row(), date_line="Kayıtlar 22 Kasım 2026 Cuma günü okundu."))
        self.assertTrue(any("gün adı" in e for e in errors), errors)
        _, errors = self.check(page(row(method="Kod okuma (22 Kasım 2026 Salı)")))
        self.assertTrue(any("KD-01" in e and "gün adı" in e for e in errors), errors)

    def test_iso_date_is_rejected_in_site_text(self):
        # The site writes dates as "8 October 2026". A YYYY-MM-DD verification date is refused.
        _, errors = self.check(page(row(), date_line="Her satır 2026-10-08'de doğrulandı."))
        self.assertTrue(any("8 Ekim 2026" in e and "biçim" in e for e in errors), errors)
        _, errors = self.check(page(row(method="Kod okuma (2026-11-20)")))
        self.assertTrue(any("KD-01" in e and "20 Kasım 2026" in e for e in errors), errors)

    def test_empty_fields_are_rejected(self):
        for field in ("claim", "source", "version", "method"):
            with self.subTest(field=field):
                _, errors = self.check(page(row(**{field: ""})))
                self.assertTrue(errors, field)

    def test_unknown_method_is_rejected(self):
        _, errors = self.check(page(row(method="Tahmin")))
        self.assertTrue(any("doğrulama türü" in e for e in errors), errors)

    def test_each_method_part_must_be_known(self):
        _, errors = self.check(page(row(method="Kod okuma + söylenti")))
        self.assertTrue(any("doğrulama türü" in e for e in errors), errors)

    def test_project_documents_are_their_own_type(self):
        # A row backed by this repo's own record, contract or decision notes. Like a user's
        # note, it is not one of the four requirement types and is named as its own type.
        for method in ("Proje kaydı", "Tasarım sözleşmesi", "Karar notları"):
            with self.subTest(method=method):
                self.assertEqual(LEDGER.method_types(method), {"proje belgesi"})
                _, errors = self.check(page(row(method=method)))
                self.assertEqual(errors, [])
        self.assertEqual(LEDGER.method_types("Kod okuma + proje kaydı"), {"kod okuma", "proje belgesi"})

    def test_status_text_is_not_a_method(self):
        _, errors = self.check(page(row(method="Yerel Press yamalarla açıldı. Sunucu kurma akışı açık iş.")))
        self.assertTrue(any("doğrulama türü tanınmıyor" in e for e in errors), errors)

    def test_methods_map_to_the_requirement_types(self):
        self.assertEqual(LEDGER.method_types("Kod okuma + deney"), {"kod okuma", "deney"})
        self.assertEqual(LEDGER.method_types("Sürüm duyurusu, doküman"), {"sürüm notu", "resmi doküman"})
        self.assertEqual(LEDGER.method_types("Paket manifesti"), {"kod okuma"})

    def test_duplicate_and_malformed_numbers_are_rejected(self):
        _, errors = self.check(page(row() + row()))
        self.assertTrue(any("tekrar" in e for e in errors), errors)
        _, errors = self.check(page(row(no="K-1")))
        self.assertTrue(any("KD-" in e for e in errors), errors)
        for bad in ("KD-6A", "KD-06AB", "KD-06a", "KD-06-A"):
            with self.subTest(number=bad):
                _, errors = self.check(page(row(no=bad)))
                self.assertTrue(any("KD-" in e and "biçim" in e for e in errors), errors)

    def test_split_row_number_with_one_letter_is_accepted(self):
        rows = row("KD-06") + row("KD-06A") + row("KD-06B")
        entries, errors = self.check(page(rows))
        self.assertEqual(errors, [])
        self.assertEqual([e.number for e in entries], ["KD-06", "KD-06A", "KD-06B"])
        _, errors = self.check(page(row("KD-06A") + row("KD-06A")))
        self.assertTrue(any("tekrar" in e for e in errors), errors)

    def test_short_rows_are_rejected(self):
        _, errors = self.check(page("| KD-01 | Frappe MIT | x |\n"))
        self.assertTrue(any("sütun" in e for e in errors), errors)


class VerifiedMarks(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        (self.root / "docs").mkdir()

    def tearDown(self):
        self.tmp.cleanup()

    def write(self, name, text):
        (self.root / "docs" / name).write_text(text, encoding="utf-8")

    def marks(self, baseline, known=("KD-01",)):
        files = sorted((self.root / "docs").glob("*.md"))
        return LEDGER.check_marks(files, self.root, set(known), baseline)

    def test_mark_citing_a_ledger_row_passes(self):
        self.write("a.md", "Frappe MIT lisanslıdır (doğrulandı, KD-01).\n")
        self.assertEqual(self.marks({}), [])

    def test_new_mark_without_citation_fails(self):
        self.write("a.md", "Eski iddia (doğrulandı).\nYeni iddia (doğrulandı).\n")
        errors = self.marks({"docs/a.md": 1})
        self.assertEqual(len(errors), 1, errors)
        self.assertIn("docs/a.md", errors[0])

    def test_marks_up_to_the_baseline_pass(self):
        self.write("a.md", "Eski iddia (doğrulandı).\n")
        self.assertEqual(self.marks({"docs/a.md": 1}), [])

    def test_mark_citing_an_unknown_row_fails(self):
        self.write("a.md", "İddia (doğrulandı, KD-99).\n")
        errors = self.marks({})
        self.assertTrue(any("KD-99" in e for e in errors), errors)

    def test_mark_is_found_in_any_letter_case(self):
        import unicodedata
        variants = (
            "(Doğrulandı)",
            "(DOĞRULANDI)",
            "(DOĞRULANDİ)",
            "(doğrulandi)",
            "(Dogrulandi)",
            "( doğrulandı )",
            unicodedata.normalize("NFD", "(doğrulandı)"),
            unicodedata.normalize("NFD", "(DOĞRULANDI)"),
        )
        for mark in variants:
            with self.subTest(mark=mark):
                self.write("a.md", f"Eski iddia (doğrulandı).\nYeni iddia {mark}.\n")
                errors = self.marks({"docs/a.md": 1})
                self.assertEqual(len(errors), 1, errors)
                self.assertIn("atıfsız", errors[0])

    def test_invisible_characters_do_not_hide_a_mark(self):
        # AJA-555. The reader sees each of these as a verification mark.
        variants = (
            "(\u200bdoğrulandı)",
            "(do\u00adğrulandı)",
            "(doğ\u200drulandı)",
            "(\ufeffdoğrulandı)",
            "(d\u2060oğrulandı)",
            "(doğrula\u034fndı)",
            "(doğrulandı\ufe0f)",
            "(do\ufe00ğrulandı)",
        )
        for mark in variants:
            with self.subTest(mark=ascii(mark)):
                self.write("a.md", f"Eski iddia (doğrulandı).\nYeni iddia {mark}.\n")
                errors = self.marks({"docs/a.md": 1})
                self.assertEqual(len(errors), 1, errors)
                self.assertIn("2 atıfsız", errors[0])

    def test_line_separator_characters_do_not_hide_a_mark(self):
        # AJA-562. str.splitlines() also splits on these. The reader sees a verification mark.
        for sep in ("\u2028", "\u2029", "\u001d"):
            mark = f"(doğ{sep}rulandı)"
            with self.subTest(sep=ascii(sep)):
                self.write("a.md", f"Eski iddia (doğrulandı).\nYeni iddia {mark}.\n")
                errors = self.marks({"docs/a.md": 1})
                self.assertEqual(len(errors), 1, errors)
                self.assertIn("2 atıfsız", errors[0])

    def test_markdown_rendering_does_not_hide_a_mark(self):
        # AJA-571. The site renders Markdown to HTML. The reader sees each of these as a verification mark.
        variants = (
            "(do&#287;rulandı)",
            "(&#100;oğrulandı)",
            "&#40;doğrulandı)",
            "(do&shy;ğrulandı)",
            "(doğ<!-- -->rulandı)",
            "(doğ<span></span>rulandı)",
            "(**doğ**rulandı)",
        )
        for mark in variants:
            with self.subTest(mark=mark):
                self.write("a.md", f"Eski iddia (doğrulandı).\nYeni iddia {mark}.\n")
                errors = self.marks({"docs/a.md": 1})
                self.assertEqual(len(errors), 1, errors)
                self.assertIn("2 atıfsız", errors[0])

    def test_markdown_rendering_keeps_the_citation(self):
        self.write(
            "a.md",
            "İddia (do&#287;rulandı, KD-&#48;1).\nİddia (doğ<span></span>rulandı, KD-99).\n",
        )
        errors = self.marks({}, known=("KD-01",))
        self.assertTrue(any("KD-99" in e for e in errors), errors)
        self.assertFalse(any("atıfsız" in e for e in errors), errors)

    def test_markdown_links_and_images_do_not_hide_a_mark(self):
        # AJA-3565. An empty link or image renders as nothing. The reader sees one mark.
        variants = (
            "(doğ[](x)rulandı)",
            "(doğ![](x)rulandı)",
            "(doğ[](x \"başlık\")rulandı)",
            "(doğ![](<x y>)rulandı)",
            "(doğ[](x(y))rulandı)",
            "(doğ[][r]rulandı)",
            "(doğ[rula](x)ndı)",
        )
        for mark in variants:
            with self.subTest(mark=mark):
                self.write("a.md", f"Eski iddia (doğrulandı).\nYeni iddia {mark}.\n\n[r]: x\n")
                errors = self.marks({"docs/a.md": 1})
                self.assertEqual(len(errors), 1, errors)
                self.assertIn("2 atıfsız", errors[0])

    def test_html_attribute_does_not_hide_a_mark(self):
        # AJA-3565. A title or alt text is shown to the reader on hover or by a screen reader.
        variants = (
            '<abbr title="(doğrulandı)">iddia</abbr>',
            "<abbr title='(doğrulandı)'>iddia</abbr>",
            '<span\ntitle="(do&#287;rulandı)">iddia</span>',
            '<img alt="(doğrulandı)" src="x.png">',
            "![(doğrulandı)](x.png)",
            '[iddia](x "(doğrulandı)")',
        )
        for mark in variants:
            with self.subTest(mark=mark):
                self.write("a.md", f"Eski iddia (doğrulandı).\nYeni {mark}.\n")
                errors = self.marks({"docs/a.md": 1})
                self.assertEqual(len(errors), 1, errors)
                self.assertIn("2 atıfsız", errors[0])

    def test_links_and_attributes_keep_the_citation(self):
        self.write(
            "a.md",
            "İddia (doğrulandı, [KD-01](#kd-01)).\n"
            "İddia <abbr title=\"(doğrulandı, KD-01)\">x</abbr>.\n"
            "Satır\n<abbr title=\"(doğrulandı, KD-99)\">x</abbr>.\n",
        )
        errors = self.marks({}, known=("KD-01",))
        self.assertTrue(any("a.md:4" in e and "KD-99" in e for e in errors), errors)
        self.assertFalse(any("atıfsız" in e for e in errors), errors)

    def test_attribute_inside_a_comment_stays_hidden(self):
        self.write("a.md", "Metin <!-- <abbr title=\"(doğrulandı)\">x</abbr> -->.\n")
        self.assertEqual(self.marks({}), [])

    def test_multi_line_comment_keeps_line_numbers(self):
        self.write("a.md", "Giriş <!-- bir\niki\n--> son.\nİddia (doğrulandı, KD-99).\n")
        errors = self.marks({})
        self.assertTrue(any("a.md:4: KD-99" in e for e in errors), errors)

    def test_angle_brackets_that_are_not_tags_keep_the_mark(self):
        # "x < 5" is not an HTML tag. The mark between the brackets stays visible.
        self.write("a.md", "Koşul x < 5 (doğrulandı) ve y > 3.\n")
        errors = self.marks({})
        self.assertEqual(len(errors), 1, errors)
        self.assertIn("1 atıfsız", errors[0])

    def test_crlf_and_cr_still_end_a_line(self):
        self.write("a.md", "Eski iddia (doğrulandı).\r\nİkinci (doğrulandı).\rÜçüncü (doğrulandı).\n")
        self.assertEqual(self.marks({"docs/a.md": 3}), [])

    def test_invisible_characters_keep_the_citation(self):
        self.write("a.md", "İddia (do\u00adğrulandı, KD-\u200b01).\nİddia (doğ\u200drulandı, KD-99).\n")
        errors = self.marks({}, known=("KD-01",))
        self.assertTrue(any("KD-99" in e for e in errors), errors)
        self.assertFalse(any("atıfsız" in e for e in errors), errors)

    def test_lettered_citation_counts_as_that_row(self):
        self.write("a.md", "Kayıt (doğrulandı, KD-06A).\n")
        self.assertEqual(self.marks({}, known=("KD-06A",)), [])
        errors = self.marks({}, known=("KD-06",))
        self.assertTrue(any("KD-06A defterde yok" in e for e in errors), errors)
        self.write("a.md", "Kayıt (doğrulandı, KD-06D).\n")
        errors = self.marks({}, known=("KD-06A",))
        self.assertTrue(any("KD-06D defterde yok" in e for e in errors), errors)

    def test_upper_case_mark_with_citation_passes(self):
        self.write("a.md", "İddia (DOĞRULANDI, KD-01).\nİddia (Doğrulandı: KD-01).\n")
        self.assertEqual(self.marks({}), [])

    def test_unrelated_citation_on_the_line_does_not_count(self):
        self.write("a.md", "Lisans KD-01 satırındadır. Başka iddia (doğrulandı).\n")
        errors = self.marks({})
        self.assertEqual(len(errors), 1, errors)
        self.assertIn("atıfsız", errors[0])

    def test_citation_in_another_mark_does_not_count(self):
        self.write("a.md", "Birinci iddia (doğrulandı, KD-01). İkinci iddia (doğrulandı).\n")
        errors = self.marks({})
        self.assertEqual(len(errors), 1, errors)
        self.assertIn("1 atıfsız", errors[0])

    def test_citation_after_nested_parentheses_counts(self):
        self.write("a.md", "İddia (doğrulandı: `f()` çağrısı, KD-01).\n")
        self.assertEqual(self.marks({}), [])

    def test_unknown_citation_in_upper_case_mark_fails(self):
        self.write("a.md", "İddia (DOĞRULANDI, KD-99).\n")
        errors = self.marks({})
        self.assertTrue(any("KD-99" in e for e in errors), errors)

    def test_baseline_must_shrink_with_the_docs(self):
        self.write("a.md", "Kayıtlı iddia (doğrulandı, KD-01).\n")
        errors = self.marks({"docs/a.md": 2})
        self.assertTrue(any("taban" in e for e in errors), errors)


class SatteriRenderedMarks(unittest.TestCase):
    """AJA-4692: the check reads the text the site's own parser renders (Sätteri + HTML5)."""

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        (self.root / "docs").mkdir()

    def tearDown(self):
        self.tmp.cleanup()

    def uncited(self, text):
        path = self.root / "docs" / "a.md"
        path.write_text(text, encoding="utf-8")
        return LEDGER.count_marks(path)[0]

    def test_each_hiding_input_counts_as_one_mark(self):
        cases = {
            "image inside a link": "(doğ[![](y)](x)rulandı)",
            "nested parentheses, two levels": "(doğ[](x(y(z)))rulandı)",
            "escaped parenthesis in url": "(doğ[](x\\)y)rulandı)",
            "multi-line link title": '(doğ[](x "a\nb")rulandı)',
            "double quoted attribute with >": '(doğ<a title="x>y">rulandı)',
            "single quoted attribute with >": "(doğ<a title='x>y'>rulandı)",
            "tag with a line end": '(doğ<a\ntitle="x">rulandı)',
            "attribute value with <": '(doğ<a title="<">rulandı)',
            "empty comment <!-->": "(doğ<!-->rulandı)",
            "empty comment <!--->": "(doğ<!--->rulandı)",
            "CDATA is a bogus comment": "(doğ<![CDATA[x]]>rulandı)",
        }
        for name, text in cases.items():
            with self.subTest(name):
                self.assertEqual(self.uncited(text + "\n"), 1)

    def test_plain_comment_and_text_stay_correct(self):
        self.assertEqual(self.uncited("Metin <!-- (doğrulandı) --> son.\n"), 0)
        self.assertEqual(self.uncited("Koşul x < 5 (doğrulandı) ve y > 3.\n"), 1)

    def test_citation_inside_a_hidden_form_counts(self):
        path = self.root / "docs" / "a.md"
        path.write_text("(doğ[](x(y(z)))rulandı, KD-01)\n", encoding="utf-8")
        self.assertEqual(LEDGER.check_marks([path], self.root, {"KD-01"}, {}), [])


class JsonMarks(unittest.TestCase):
    """AJA-557. The site decodes requirements.json, so the check must read the decoded text."""

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        self.path = self.root / "requirements.json"

    def tearDown(self):
        self.tmp.cleanup()

    def write(self, raw):
        self.path.write_text(raw, encoding="utf-8")

    def marks(self, baseline, known=("KD-01",)):
        return LEDGER.check_marks([self.path], self.root, set(known), baseline)

    def test_escape_sequences_do_not_hide_a_mark(self):
        # Each raw JSON value below decodes to text the reader sees as a verification mark.
        variants = (
            r'"(\u200bdoğrulandı)"',
            r'"(\u0064oğrulandı)"',
            r'"(do\u011frulandı)"',
        )
        for value in variants:
            with self.subTest(value=value):
                self.write('[{"text": "Eski iddia (doğrulandı)."}, {"text": "Yeni iddia ' + value[1:-1] + '."}]')
                errors = self.marks({"requirements.json": 1})
                self.assertEqual(len(errors), 1, errors)
                self.assertIn("2 atıfsız", errors[0])

    def test_line_separator_characters_do_not_hide_a_mark(self):
        # AJA-562. Raw and escaped forms both decode to a separator inside the word.
        for sep in ("\u2028", "\u2029", "\u001d"):
            values = ["(doğ\\u%04xrulandı)" % ord(sep)]
            if ord(sep) >= 0x20:  # JSON forbids a raw control character inside a string.
                values.append(f"(doğ{sep}rulandı)")
            for value in values:
                with self.subTest(sep=ascii(sep), value=ascii(value)):
                    self.write('[{"text": "Eski iddia (doğrulandı)."}, {"text": "Yeni iddia ' + value + '."}]')
                    errors = self.marks({"requirements.json": 1})
                    self.assertEqual(len(errors), 1, errors)
                    self.assertIn("2 atıfsız", errors[0])

    def test_object_keys_are_searched(self):
        self.write(r'{"(\u0064oğrulandı)": "değer"}')
        errors = self.marks({})
        self.assertEqual(len(errors), 1, errors)
        self.assertIn("1 atıfsız", errors[0])

    def test_escaped_citation_counts(self):
        self.write(r'["İddia (do\u011frulandı, KD-\u0030\u0031).", "İddia (doğrulandı, KD-\u0039\u0039)."]')
        errors = self.marks({}, known=("KD-01",))
        self.assertTrue(any("KD-99" in e for e in errors), errors)
        self.assertFalse(any("atıfsız" in e for e in errors), errors)

    def test_broken_json_fails(self):
        self.write('[{"text": "İddia (doğrulandı)."')
        errors = self.marks({"requirements.json": 1})
        self.assertTrue(any("JSON" in e for e in errors), errors)


# The baseline on 24 November 2026 (AJA-537). It may only shrink. Do not raise these numbers.
FROZEN_BASELINE = {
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
FROZEN_TOTAL = 63


class BaselineOnlyShrinks(unittest.TestCase):
    def check(self, baseline):
        return LEDGER.check_baseline_ceiling(baseline)

    def test_frozen_numbers_agree(self):
        self.assertEqual(sum(FROZEN_BASELINE.values()), FROZEN_TOTAL)
        self.assertEqual(len(FROZEN_BASELINE), 12)
        self.assertEqual(LEDGER.BASELINE_CEILING, FROZEN_BASELINE)
        self.assertEqual(LEDGER.BASELINE_TOTAL, FROZEN_TOTAL)

    def test_todays_baseline_passes(self):
        self.assertEqual(self.check(dict(FROZEN_BASELINE)), [])

    def test_smaller_baseline_passes(self):
        smaller = dict(FROZEN_BASELINE)
        smaller["src/content/docs/rail-1-press.md"] = 4
        del smaller["src/content/docs/admin-shell.md"]
        self.assertEqual(self.check(smaller), [])

    def test_raised_count_fails(self):
        raised = dict(FROZEN_BASELINE)
        raised["src/content/docs/rail-5-ai.md"] = 2
        errors = self.check(raised)
        self.assertTrue(any("rail-5-ai.md" in e for e in errors), errors)

    def test_new_file_fails(self):
        grown = dict(FROZEN_BASELINE)
        grown["src/content/docs/raylar.md"] = 1
        errors = self.check(grown)
        self.assertTrue(any("raylar.md" in e for e in errors), errors)

    def test_new_file_fails_even_when_the_total_falls(self):
        moved = dict(FROZEN_BASELINE)
        moved["src/data/requirements.json"] = 30
        moved["src/content/docs/raylar.md"] = 1
        errors = self.check(moved)
        self.assertTrue(any("raylar.md" in e for e in errors), errors)

    def test_repository_baseline_file_is_within_the_ceiling(self):
        baseline = json.loads(LEDGER.BASELINE.read_text(encoding="utf-8"))["uncited_marks"]
        self.assertLessEqual(set(baseline), set(FROZEN_BASELINE))
        self.assertLessEqual(sum(baseline.values()), FROZEN_TOTAL)
        for name, count in baseline.items():
            with self.subTest(file=name):
                self.assertLessEqual(count, FROZEN_BASELINE[name])

    def test_repository_check_enforces_the_ceiling(self):
        with tempfile.TemporaryDirectory() as tmp:
            grown = Path(tmp) / "baseline.json"
            data = json.loads(LEDGER.BASELINE.read_text(encoding="utf-8"))
            data["uncited_marks"]["src/content/docs/raylar.md"] = 1
            grown.write_text(json.dumps(data), encoding="utf-8")
            errors = LEDGER.check_repository(baseline_path=grown)
        self.assertTrue(any("raylar.md" in e for e in errors), errors)


class RepositoryLedger(unittest.TestCase):
    def test_repository_ledger_and_marks_pass(self):
        self.assertEqual(LEDGER.check_repository(), [])

    def test_baseline_file_is_valid_json_with_counts(self):
        baseline = json.loads(LEDGER.BASELINE.read_text(encoding="utf-8"))
        self.assertIsInstance(baseline["uncited_marks"], dict)
        for name, count in baseline["uncited_marks"].items():
            with self.subTest(file=name):
                self.assertTrue((LEDGER.REPO / name).is_file())
                self.assertIsInstance(count, int)
                self.assertGreater(count, 0)


if __name__ == "__main__":
    unittest.main()

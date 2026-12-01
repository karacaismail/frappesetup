"""The old product name is gone from the historical records (AJA-4857).

The project owner decided on 1 December 2026 that the historical records also
use the new product name. This test searches the records for the old spelling.
The search ignores letter case, so it finds the product name, the short brand
name and the old domain in one pass.

Technical names keep the old word: folder, file, command, setting and
environment variable names do not change. Each such name is listed below with
its path and its reason. An address that the name mapping does not cover also
stays, and its reason says so.

The scope is fixed here and does not come from backend/brand-exclusions.txt,
so a change in that list cannot shrink this test.
"""

import json
import re
import tempfile
import unittest
from pathlib import Path

from test_brand_hardcode import json_strings, tracked_files

# One pattern finds every spelling: the product name, the brand and the domain.
OLD_NAME = re.compile("atonota", re.IGNORECASE)
# The brand scan forbids the plain domain outside the setting file, so it is built here.
OLD_DOMAIN = "atonota" + ".net"
# The site scan forbids the plain old product name outside the records, so it is built too.
OLD_PRODUCT = " ".join(["AtonotA", "Login"])

# A path that ends with "/" is a folder. "::/a/b" selects one JSON text field.
SCOPE = (
    "backend/PROJECT-RECORD.md",
    "docs/standartlar/KARARLAR.md",
    "backend/docs/decisions/",
    "backend/docs/handoff/",
    "src/content/docs/acik-kararlar.md",
    "src/content/docs/karar-katalogu.md",
    "src/content/docs/izlenebilirlik.md",
    "src/data/task-board.json::/audit/note",
    "src/data/task-board.json::/update/note",
)

ADDRESS = (
    "Adres ad eşlemesinde yok. Eşleme yalnız giriş ve geçit adresini yazar. "
    f"Alan adı adresleri değişmez. DNS kaydı ve brand.env henüz {OLD_DOMAIN} gösterir. "
    "PO kararı, 1 Aralık 2026 (AJA-4857)."
)
HANDOFF = "backend/docs/handoff/"
DECISIONS = "backend/docs/decisions/"

# (path, pattern, reason). The pattern is case sensitive and is a regular expression.
# The file name backend/docs/handoff/atonota-login-platforms.md also keeps the old
# word. The test reads file contents, so the file name itself needs no entry.
EXCEPTIONS = (
    ("backend/PROJECT-RECORD.md", r"themes/atonota\b", "Keycloak tema klasörünün adı."),
    ("backend/PROJECT-RECORD.md", r"identity/atonota_login\b", "Ürün paketinin klasör adı."),
    ("backend/PROJECT-RECORD.md", r"bin/atonota-login\b", "Komut dosyasının adı."),
    ("backend/PROJECT-RECORD.md", r"atonota-first-broker-login\b", "Keycloak akışının adı."),
    ("backend/PROJECT-RECORD.md", r"platform_core\.api\.atonota_login\b", "Python modülünün yolu."),
    ("backend/PROJECT-RECORD.md", r"atonota_verification_secret\b", "Site ayarının anahtar adı."),
    ("backend/PROJECT-RECORD.md", r"ATONOTA_ID_HOST\b", "Ortam değişkeninin adı."),
    ("backend/PROJECT-RECORD.md", r"atonota\.net\b", ADDRESS),
    ("docs/standartlar/KARARLAR.md", r"atonota\.net\b", ADDRESS),
    (DECISIONS + "0003-keycloak-extensions.md", r"`atonota`", "Keycloak temasının adı."),
    (DECISIONS + "0003-keycloak-extensions.md", r"atonota-(post-broker|magic-link|browser)\b",
     "Keycloak akışının ve yapılandırmasının adı."),
    (DECISIONS + "0009-naming-history-fix.md", r"fs-keycloak-atonota\b", "Deneme imajının adı."),
    (DECISIONS + "0014-account-deletion-link-provider.md", r"themes/atonota\b",
     "Keycloak tema klasörünün adı."),
    (DECISIONS + "0021-keycloakify-login-screens.md", r"`atonota`", "Keycloak temasının adı."),
    (HANDOFF + "atonota-login-platforms.md", r"/etc/atonota\b", "Sunucudaki ayar klasörünün yolu."),
    (HANDOFF + "atonota-login-platforms.md", r"identity/atonota_login\b", "Ürün paketinin klasör adı."),
    (HANDOFF + "atonota-login-platforms.md", r"\batonota-login (apply|redirects)\b", "Komutun adı."),
    (HANDOFF + "atonota-login-platforms.md", r"ATONOTA_[A-Z0-9_]+\b", "Ortam değişkeninin adı."),
    (HANDOFF + "atonota-login-platforms.md", r"atonota\.net\b", ADDRESS),
    (HANDOFF + "canli-deneme-listesi.md", r"`atonota-(prod|rc)`", "Sunucunun SSH takma adı."),
    (HANDOFF + "canli-deneme-listesi.md", r"--project-name atonota-prod\b", "Compose projesinin adı."),
    (HANDOFF + "canli-deneme-listesi.md", r"/srv/atonota\b", "Sunucudaki kurulum klasörünün yolu."),
    (HANDOFF + "canli-deneme-listesi.md", r"/etc/atonota\b", "Sunucudaki ayar klasörünün yolu."),
    (HANDOFF + "canli-deneme-listesi.md", r"identity/atonota_login\b", "Ürün paketinin klasör adı."),
    (HANDOFF + "canli-deneme-listesi.md", r"bin/atonota-login\b", "Komut dosyasının adı."),
    (HANDOFF + "canli-deneme-listesi.md", r"atonota-login-platforms\.md\b", "Devir belgesinin dosya adı."),
    (HANDOFF + "canli-deneme-listesi.md", r"ATONOTA_[A-Z0-9_]+\b", "Ortam değişkeninin adı."),
    (HANDOFF + "canli-deneme-listesi.md", r"atonota\.net\b", ADDRESS),
    (HANDOFF + "ci-security.md", r"`atonota-web`", "Ekran deposunun adı."),
    (HANDOFF + "jenkins-credentials.md",
     r"atonota-(registry|delivery|release-managers|release|deployers|promote|build"
     r"|deploy-ssh-(alpha|beta|rc|prod))\b",
     "Jenkins kimlik, klasör, iş, grup ve ajan etiketi adı."),
    ("src/content/docs/acik-kararlar.md", r"/frappesetup/atonota-login/", "Site sayfasının adresi."),
    ("src/content/docs/acik-kararlar.md", r"atonota\.net\b", ADDRESS),
    ("src/content/docs/izlenebilirlik.md", r"atonota\.net\b", ADDRESS),
    ("src/data/task-board.json::/update/note", r"\batonota-web\b", "Ekran deposunun adı."),
    ("src/data/task-board.json::/update/note", r"themes/atonota\b", "Keycloak tema klasörünün adı."),
    ("src/data/task-board.json::/update/note", r"identity/atonota_login\b", "Ürün paketinin klasör adı."),
)


def scoped_texts(root, files, scope):
    """Yield (name, text) for every tracked file or JSON field in the scope."""
    for entry in scope:
        if "::" in entry:
            rel, pointer = entry.split("::", 1)
            if rel in files:
                fields = dict(json_strings(json.loads((root / rel).read_text(encoding="utf-8"))))
                if pointer in fields:
                    yield entry, fields[pointer]
        elif entry.endswith("/"):
            for rel in files:
                if rel.startswith(entry):
                    yield rel, (root / rel).read_text(encoding="utf-8")
        elif entry in files:
            yield entry, (root / entry).read_text(encoding="utf-8")


def missing_scope(root, files, scope):
    """Return the scope entries that match no tracked file or field."""
    return [entry for entry in scope if not list(scoped_texts(root, files, (entry,)))]


def find_old_name(root, files, scope, exceptions):
    """Report every line that still holds the old name after the listed technical names."""
    hits = []
    for name, text in scoped_texts(root, files, scope):
        allowed = [re.compile(pattern) for path, pattern, _ in exceptions if path == name]
        for number, line in enumerate(text.splitlines(), 1):
            rest = line
            for regex in allowed:
                rest = regex.sub(" ", rest)
            if OLD_NAME.search(rest):
                hits.append(f"{name}:{number}: {line.strip()[:160]}")
    return hits


def unused_exceptions(root, files, scope, exceptions):
    """Return the exceptions whose pattern no longer matches its path."""
    texts = dict(scoped_texts(root, files, scope))
    return [
        f"{path}: {pattern}" for path, pattern, _ in exceptions
        if not re.search(pattern, texts.get(path, ""))
    ]


class OldNameScannerTests(unittest.TestCase):
    """The scanner itself, on a small fake tree."""

    def scan(self, tree, scope, exceptions=()):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            for rel, text in tree.items():
                (root / rel).parent.mkdir(parents=True, exist_ok=True)
                (root / rel).write_text(text, encoding="utf-8")
            return find_old_name(root, sorted(tree), scope, exceptions)

    def test_every_spelling_is_found(self):
        text = f"{OLD_PRODUCT}\nAtonota markası\nhttps://x.{OLD_DOMAIN}/\nATONOTA\ntemiz satır\n"
        hits = self.scan({"kayit.md": text}, ("kayit.md",))
        self.assertEqual([hit.split(":")[1] for hit in hits], ["1", "2", "3", "4"])

    def test_folder_scope_reads_every_file_below(self):
        tree = {"eski/a.md": "Atonota\n", "eski/alt/b.md": OLD_DOMAIN + "\n", "yeni/c.md": "Atonota\n"}
        hits = self.scan(tree, ("eski/",))
        self.assertEqual(hits, ["eski/a.md:1: Atonota", "eski/alt/b.md:1: " + OLD_DOMAIN])

    def test_technical_name_passes_only_on_its_own_path(self):
        tree = {"a.md": "`bin/atonota-login` komutu\n", "b.md": "`bin/atonota-login` komutu\n"}
        exceptions = (("a.md", r"bin/atonota-login\b", "Komut adı."),)
        self.assertEqual(self.scan(tree, ("a.md", "b.md"), exceptions), ["b.md:1: `bin/atonota-login` komutu"])

    def test_exception_does_not_hide_the_product_name_on_the_same_line(self):
        tree = {"a.md": OLD_PRODUCT + " kodu `identity/atonota_login` klasöründedir.\n"}
        exceptions = (("a.md", r"identity/atonota_login\b", "Klasör adı."),)
        self.assertEqual(len(self.scan(tree, ("a.md",), exceptions)), 1)

    def test_exception_is_case_sensitive(self):
        exceptions = (("a.md", r"ATONOTA_[A-Z_]+\b", "Değişken adı."),)
        self.assertEqual(self.scan({"a.md": "ATONOTA_ROOT\n"}, ("a.md",), exceptions), [])
        self.assertEqual(len(self.scan({"a.md": "Atonota_Root\n"}, ("a.md",), exceptions)), 1)

    def test_json_scope_reads_only_the_named_field(self):
        board = {"update": {"note": OLD_PRODUCT + " okundu"}, "evidence": ["identity/atonota_login/x.py"]}
        hits = self.scan({"board.json": json.dumps(board)}, ("board.json::/update/note",))
        self.assertEqual(hits, ["board.json::/update/note:1: " + OLD_PRODUCT + " okundu"])

    def test_missing_scope_and_unused_exception_are_reported(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "a.md").write_text("`atonota-web` deposu\n", encoding="utf-8")
            scope = ("a.md", "yok.md", "yok/")
            exceptions = (("a.md", r"`atonota-web`", "Depo adı."), ("a.md", r"atonota-eski\b", "Eski ad."))
            self.assertEqual(missing_scope(root, ["a.md"], scope), ["yok.md", "yok/"])
            self.assertEqual(unused_exceptions(root, ["a.md"], scope, exceptions), [r"a.md: atonota-eski\b"])


class RepositoryOldNameTests(unittest.TestCase):
    """The real repository: the historical records use the new name."""

    @classmethod
    def setUpClass(cls):
        cls.root, cls.files = tracked_files()

    def test_scope_paths_exist(self):
        missing = missing_scope(self.root, self.files, SCOPE)
        self.assertEqual(missing, [], "Kapsamdaki bu yollar artık yok: " + ", ".join(missing))

    def test_every_exception_has_a_reason_and_is_in_scope(self):
        names = {name for name, _ in scoped_texts(self.root, self.files, SCOPE)}
        for path, pattern, reason in EXCEPTIONS:
            self.assertTrue(reason.strip(), f"{path}: {pattern} için neden yazılmamış")
            self.assertIn(path, names, f"{path} kapsamda değil")

    def test_every_exception_is_still_used(self):
        unused = unused_exceptions(self.root, self.files, SCOPE, EXCEPTIONS)
        self.assertEqual(unused, [], "Bu istisnalar artık hiçbir satıra uymuyor:\n" + "\n".join(unused))

    def test_no_old_name_in_historical_records(self):
        hits = find_old_name(self.root, self.files, SCOPE, EXCEPTIONS)
        if hits:
            self.fail(
                f"Eski ad tarihsel belgelerde {len(hits)} satırda yazılı. "
                "Ürün adını yeni adla değiştirin. Ad teknik bir adsa yolu ve nedeni "
                "bu testteki EXCEPTIONS listesine ekleyin.\n" + "\n".join(hits)
            )


if __name__ == "__main__":
    unittest.main()

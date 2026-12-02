"""White label (AJA-5434): the edge closes the old internal sign-in addresses of tenant sites.

The sign-in flow now uses neutral paths: /auth/start, /auth/callback and /auth/assets/. The old
paths carry the app and vendor names, so customers get 404 there. The names are read from the app
source here, so this test does not spell them out.
"""

import re
import unittest
from pathlib import Path

BACKEND = Path(__file__).resolve().parents[2]
TEMPLATE = BACKEND / "deploy" / "compose" / "site.caddy.template"


def app_name() -> str:
    return next(
        path.name
        for path in sorted((BACKEND / "apps").iterdir())
        if (path / path.name / "identity" / "helpers.py").is_file()
    )


def callback_method() -> str:
    source = (BACKEND / "apps" / app_name() / app_name() / "api" / "auth.py").read_text(encoding="utf-8")
    return re.search(r"(?m)^def (\w+_callback)\(", source).group(1)


def tenant_block() -> str:
    template = TEMPLATE.read_text(encoding="utf-8")
    return re.search(r"(?ms)^__TENANT_SITES__ \{\n(.*?)^\}", template).group(1)


def refusals(block: str) -> dict[str, re.Pattern]:
    """Matcher name to its expression, for every matcher that the tenant block answers with 404."""
    answered = set(re.findall(r"(?m)^\t+respond (@\w+) 404$", block))
    found = {}
    for name, expression in re.findall(
        r"(?m)^\t(@\w+) (?:path_regexp|vars_regexp \{http\.request\.orig_uri\.path\}) (\S+)$", block
    ):
        if name in answered:
            found[name] = re.compile(expression)
    return found


class OldSignInPaths(unittest.TestCase):
    def setUp(self):
        self.app = app_name()
        self.callback = callback_method()
        self.block = tenant_block()
        self.refusals = refusals(self.block)

    def old_paths(self) -> list[str]:
        app, callback = self.app, self.callback
        return [
            f"/api/method/{app}.api.auth.start_login",
            f"/api/method/{app}.api.auth.{callback}",
            f"/api/method/{app}.api.auth.{callback}/extra",
            f"/api/v1/method/{app}.api.auth.{callback}",
            f"/api/v2/method/{app}.api.auth.start_login",
            f"/API/Method/{app.upper()}.api.auth.start_login",
            f"//api//method/{app}.api.auth.start_login",
            f"/assets/{app}/identity/login.css",
            f"/assets/{app}/identity/fonts/outfit-latin-wght-normal.woff2",
        ]

    def refused(self, path: str) -> bool:
        return any(expression.search(path) for expression in self.refusals.values())

    def test_old_sign_in_paths_get_404(self):
        self.assertTrue(self.refusals, "the tenant block has no 404 matcher for the old sign-in paths")
        for path in self.old_paths():
            with self.subTest(path=path):
                self.assertTrue(self.refused(path))

    def test_old_start_by_cmd_gets_404(self):
        # Frappe runs a "cmd" field before it reads the path, so "?cmd=" reaches the method from any path.
        self.assertRegex(
            self.block,
            rf"(?m)^\t@old_sign_in_cmd query cmd={re.escape(self.app)}\.api\.auth\.start_login "
            rf"cmd={re.escape(self.app)}\.api\.auth\.{self.callback}$",
        )
        self.assertRegex(self.block, r"(?m)^\t+respond @old_sign_in_cmd 404$")

    def test_neutral_and_other_paths_stay_open(self):
        for path in (
            "/auth/start",
            "/auth/callback",
            "/auth/assets/login.css",
            "/login",
            "/panel",
            f"/api/method/{self.app}.api.auth.logout",
            f"/api/method/{self.app}.api.shell.get_bootstrap",
            f"/assets/{self.app}/panel/fonts/outfit-latin-wght-normal.woff2",
        ):
            with self.subTest(path=path):
                self.assertFalse(self.refused(path))

    def test_refusals_come_before_the_tenant_proxy(self):
        proxy = self.block.index("\treverse_proxy __ENV__-tenant:8080")
        for name in (*self.refusals, "@old_sign_in_cmd"):
            with self.subTest(matcher=name):
                self.assertLess(self.block.index(f"\trespond {name} 404"), proxy)


if __name__ == "__main__":
    unittest.main()

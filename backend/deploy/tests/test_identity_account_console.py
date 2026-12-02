"""The identity host keeps the stock account console closed (AJA-5428, white label B2-3).

Decision: backend/docs/decisions/0021-account-console-closed.md.

The identity server ships a stock account console under /realms/<realm>/account. Its page and its
static files under /resources/<version>/account/ come from the vendor's own application and give
the product away. The edge answers 404 for them on the public identity host. Encoded letters,
encoded slashes, dot segments, double slashes and path parameters cannot reach them either.
Sign-in, the sign-in theme files, the token and logout endpoints and the broker return keep working.
The admin console stays closed as before.

Two kinds of tests:
- StaticIdentityBlock reads site.caddy.template and needs only Python.
- EdgeBehaviour runs the pinned edge image from edge.yaml in Docker. A client container sends raw
  HTTP requests from a public address. Without a reachable Docker daemon the class is skipped.
  GitHub's Ubuntu runners have Docker, so CI runs it.

The upstream service name is read from the template, so this file names no vendor.
"""

import re
import shutil
import subprocess
import tempfile
import unittest
import uuid
from pathlib import Path

COMPOSE = Path(__file__).resolve().parents[1] / "compose"


def template() -> str:
    return (COMPOSE / "site.caddy.template").read_text(encoding="utf-8")


def site_block(text: str, name: str) -> str:
    found = re.search(rf"(?ms)^{re.escape(name)} \{{\n(.*?)^\}}", text)
    if not found:
        raise AssertionError(f"site block {name} missing")
    return found.group(1)


def code_lines(block: str) -> list[str]:
    return [line.strip() for line in block.splitlines() if line.strip() and not line.strip().startswith("#")]


def identity_block() -> str:
    return site_block(template(), "__ID_HOST__")


def upstream(block: str) -> str:
    found = re.search(r"(?m)^\s*reverse_proxy\s+(\S+):8080\s*$", block)
    if not found:
        raise AssertionError("identity block has no reverse_proxy to port 8080")
    return found.group(1)


class StaticIdentityBlock(unittest.TestCase):
    def test_account_console_matcher_answers_404(self):
        lines = code_lines(identity_block())
        self.assertIn("respond @account_console 404", lines)
        self.assertTrue(any(line.startswith("@account_console path_regexp ") for line in lines), lines)

    def test_raw_path_tricks_answer_404(self):
        lines = code_lines(identity_block())
        self.assertIn("respond @id_refused_path 404", lines)
        self.assertTrue(
            any(line.startswith("@id_refused_path vars_regexp {http.request.orig_uri.path} ") for line in lines), lines
        )

    def test_admin_console_stays_closed(self):
        lines = code_lines(identity_block())
        self.assertIn("respond @admin 404", lines)

    def test_identity_block_has_no_tailscale_exception_for_the_console(self):
        # The console stays closed for every client. Nobody needs it, not even an operator.
        self.assertNotIn("remote_ip", identity_block())


def docker_ready() -> bool:
    if not shutil.which("docker"):
        return False
    try:
        return subprocess.run(["docker", "info"], capture_output=True, timeout=30).returncode == 0
    except (OSError, subprocess.TimeoutExpired):
        return False


def edge_image() -> str:
    found = re.search(r"(?m)^\s+image:\s*(caddy:\S+)$", (COMPOSE / "edge.yaml").read_text(encoding="utf-8"))
    if not found:
        raise AssertionError("edge image missing in edge.yaml")
    return found.group(1)


def snippet(name: str) -> str:
    text = (COMPOSE / "Caddyfile").read_text(encoding="utf-8")
    found = re.search(rf"(?ms)^\({name}\) \{{\n.*?^\}}\n", text)
    if not found:
        raise AssertionError(f"snippet {name} missing in Caddyfile")
    return found.group(0)


def test_config() -> str:
    """The identity block of the real template, served on plain HTTP, plus a fake identity server."""
    block = identity_block().replace("__ENV__", "t")
    return (
        "{\n\tadmin off\n\tauto_https off\n}\n\n"
        + snippet("security_headers")
        + "\nhttp://id.test {\n" + block + "}\n\n"
        + "http://:8080 {\n\trespond \"application {http.request.orig_uri}\" 200\n}\n"
    )


APPLICATION = "application"
REFUSED = "404"
PUBLIC_CASES = [
    # The stock account console page, its single page routes and its REST API.
    ("/realms/platform/account", REFUSED),
    ("/realms/platform/account/", REFUSED),
    ("/realms/platform/account/credentials", REFUSED),
    ("/realms/platform/account/?referrer=panel", REFUSED),
    ("/realms/other/account", REFUSED),
    ("/realms/platform/ACCOUNT", REFUSED),
    ("/Realms/platform/Account/", REFUSED),
    # The console's static files.
    ("/resources/abc12/account/brand/css/console.css", REFUSED),
    ("/resources/abc12/account/stock/main.js", REFUSED),
    ("/RESOURCES/abc12/ACCOUNT/stock/main.js", REFUSED),
    # Ways around a plain path match.
    ("/realms/platform/%61ccount", REFUSED),
    ("/realms/platform/acc%6Funt/", REFUSED),
    ("/realms/platform/account%2Fcredentials", REFUSED),
    ("/realms/platform%2Faccount", REFUSED),
    ("//realms/platform/account", REFUSED),
    ("/realms//platform/account", REFUSED),
    ("/realms/platform/x/../account", REFUSED),
    ("/realms/platform/x/%2e%2e/account", REFUSED),
    ("/realms/platform/./account", REFUSED),
    ("/realms/platform/account;v=1", REFUSED),
    ("/realms/platform;v=1/account", REFUSED),
    ("/realms/platform/account\\credentials", REFUSED),
    # The admin console stays closed.
    ("/admin", REFUSED),
    ("/admin/master/console/", REFUSED),
    ("/realms/master", REFUSED),
    ("/realms/master/protocol/openid-connect/auth", REFUSED),
    # Sign-in, recovery, deletion re-authentication and the broker keep working.
    ("/realms/platform/protocol/openid-connect/auth?client_id=panel&prompt=login&max_age=0", APPLICATION),
    ("/realms/platform/protocol/openid-connect/token", APPLICATION),
    ("/realms/platform/protocol/openid-connect/certs", APPLICATION),
    ("/realms/platform/protocol/openid-connect/logout", APPLICATION),
    ("/realms/platform/protocol/openid-connect/logout/backchannel-logout", APPLICATION),
    ("/realms/platform/.well-known/openid-configuration", APPLICATION),
    ("/realms/platform/login-actions/authenticate?session_code=x", APPLICATION),
    ("/realms/platform/login-actions/action-token?key=x", APPLICATION),
    ("/realms/platform/login-actions/reset-credentials", APPLICATION),
    ("/realms/platform/broker/partner/endpoint", APPLICATION),
    ("/resources/abc12/login/brand/css/login.css", APPLICATION),
    ("/resources/abc12/common/brand/node_modules/x.js", APPLICATION),
    # Names that only start like the console are not the console.
    ("/realms/platform/accounts", APPLICATION),
    ("/realms/platform/account-help", APPLICATION),
    ("/realms/account", APPLICATION),
    ("/account", APPLICATION),
    ("/", APPLICATION),
]

CLIENT_SCRIPT = r"""
while IFS= read -r target; do
  # The pause keeps the client's sending side open. When it closes at once, the edge treats the
  # request as cancelled and answers an empty 200 before the upstream does.
  answer=$( (printf 'GET %s HTTP/1.1\r\nHost: id.test\r\nConnection: close\r\n\r\n' "$target"; sleep 0.5) | nc -w 5 "$EDGE" 80)
  status=$(printf '%s\n' "$answer" | head -n 1 | cut -d ' ' -f 2)
  kind=none
  case "$answer" in *"application "*) kind=application ;; esac
  printf '%s\t%s\t%s\n' "$target" "$status" "$kind"
done
"""


@unittest.skipUnless(docker_ready(), "no reachable Docker daemon")
class EdgeBehaviour(unittest.TestCase):
    PUBLIC_NET = "203.0.113"

    @classmethod
    def docker(cls, *args, **kwargs):
        run = subprocess.run(["docker", *args], capture_output=True, text=True, timeout=300, **kwargs)
        if run.returncode != 0:
            raise AssertionError(f"docker {args[0]} failed: {run.stderr.strip()}")
        return run

    @classmethod
    def setUpClass(cls):
        tag = uuid.uuid4().hex[:10]
        cls.image = edge_image()
        cls.edge = f"edge-id-test-{tag}"
        cls.net = f"edge-id-test-public-{tag}"
        service = upstream(identity_block()).replace("__ENV__", "t")
        try:
            cls.docker("pull", "--quiet", cls.image)
            cls.docker("network", "create", "--subnet", f"{cls.PUBLIC_NET}.0/24", cls.net)
            cls.docker("create", "--name", cls.edge, "--network", cls.net, "--ip", f"{cls.PUBLIC_NET}.2",
                       "--add-host", f"{service}:127.0.0.1", cls.image,
                       "caddy", "run", "--config", "/etc/caddy/Caddyfile", "--adapter", "caddyfile")
            with tempfile.TemporaryDirectory() as folder:
                config = Path(folder) / "Caddyfile"
                config.write_text(test_config(), encoding="utf-8")
                cls.docker("cp", str(config), f"{cls.edge}:/etc/caddy/Caddyfile")
            cls.docker("start", cls.edge)
            targets = "".join(f"{target}\n" for target, _ in PUBLIC_CASES)
            script = (f"for i in $(seq 1 50); do nc -z {cls.PUBLIC_NET}.2 80 && break; sleep 0.2; done\n"
                      f"EDGE={cls.PUBLIC_NET}.2\n" + CLIENT_SCRIPT)
            run = cls.docker("run", "--rm", "-i", "--network", cls.net, "--ip", f"{cls.PUBLIC_NET}.3",
                             "--entrypoint", "sh", cls.image, "-c", script, input=targets)
            cls.results = {}
            for line in run.stdout.splitlines():
                target, status, kind = line.split("\t")
                cls.results[target] = (status, kind)
        except BaseException:
            cls.tearDownClass()
            raise

    @classmethod
    def tearDownClass(cls):
        subprocess.run(["docker", "rm", "-f", cls.edge], capture_output=True, timeout=120)
        subprocess.run(["docker", "network", "rm", cls.net], capture_output=True, timeout=120)

    def test_public_client_gets_404_for_the_console_and_reaches_sign_in(self):
        for target, expected in PUBLIC_CASES:
            with self.subTest(target=target):
                status, kind = self.results.get(target, ("missing", "none"))
                if expected == REFUSED:
                    self.assertEqual((status, kind), ("404", "none"))
                else:
                    self.assertEqual((status, kind), ("200", "application"))


if __name__ == "__main__":
    unittest.main()

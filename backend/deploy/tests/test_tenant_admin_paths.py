"""Tenant sites open the admin paths only to Tailscale (AJA-5426, white label B2-1).

The admin interface of a tenant site lives under /app and /desk. A customer outside Tailscale gets
404 there, also with upper case, encoded slashes, dot segments and double slashes. The panel and
every other customer path keep working. The application strips spaces and slashes at both ends of
the path, so spaces next to a slash or at an end, control characters, ";" and "#" are refused too.

Two kinds of tests:
- StaticTenantBlock reads site.caddy.template and needs only Python.
- EdgeBehaviour runs the pinned edge image from edge.yaml in Docker. Two client containers send
  raw HTTP requests, one from a public address and one from a Tailscale address. Without a
  reachable Docker daemon the class is skipped. GitHub's Ubuntu runners have Docker, so CI runs it.
"""

import re
import shutil
import subprocess
import tempfile
import unittest
import uuid
from pathlib import Path

COMPOSE = Path(__file__).resolve().parents[1] / "compose"
TAILSCALE_RANGES = "100.64.0.0/10 fd7a:115c:a1e0::/48"


def template() -> str:
    return (COMPOSE / "site.caddy.template").read_text(encoding="utf-8")


def site_block(text: str, name: str) -> str:
    found = re.search(rf"(?ms)^{re.escape(name)} \{{\n(.*?)^\}}", text)
    if not found:
        raise AssertionError(f"site block {name} missing")
    return found.group(1)


def code_lines(block: str) -> list[str]:
    return [line.strip() for line in block.splitlines() if line.strip() and not line.strip().startswith("#")]


class StaticTenantBlock(unittest.TestCase):
    def test_tenant_block_uses_the_same_tailscale_ranges(self):
        lines = code_lines(site_block(template(), "__TENANT_SITES__"))
        self.assertIn(f"@tenant_private remote_ip {TAILSCALE_RANGES}", lines)

    def test_tenant_block_trusts_no_other_private_range(self):
        block = site_block(template(), "__TENANT_SITES__")
        self.assertNotRegex(block, r"private_ranges|0\.0\.0\.0/0|::/0|\b10\.\d|172\.(1[6-9]|2\d|3[01])\.|192\.168\.")

    def test_refusals_come_before_the_public_handler(self):
        block = site_block(template(), "__TENANT_SITES__")
        handles = [name.strip() for name in re.findall(r"(?m)^\thandle( @\w+)? \{", block)]
        self.assertEqual(handles, ["@tenant_private", "@tenant_refused_path", "@tenant_admin", ""])
        self.assertNotRegex(block, r"(?m)^\treverse_proxy", "every proxy sits inside a handle")

    def test_both_open_handles_serve_the_same_routes(self):
        block = site_block(template(), "__TENANT_SITES__")
        bodies = dict(re.findall(r"(?ms)^\thandle( @\w+)? \{\n(.*?)^\t\}", block))
        self.assertEqual(bodies[" @tenant_private"], bodies[""])
        self.assertIn("reverse_proxy __ENV__-tenant:8080", bodies[""])
        self.assertIn("handle_path /panel/assets/*", bodies[""])
        for name in (" @tenant_refused_path", " @tenant_admin"):
            self.assertEqual(bodies[name].strip(), "respond 404")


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
    """The tenant block of the real template, served on plain HTTP, plus a fake application."""
    block = site_block(template(), "__TENANT_SITES__").replace("__ENV__", "t")
    return (
        "{\n\tadmin off\n\tauto_https off\n}\n\n"
        + snippet("security_headers")
        + "\nhttp://tenant.test {\n" + block + "}\n\n"
        + "http://:8080 {\n\trespond \"application {http.request.orig_uri}\" 200\n}\n"
    )


# Each line: the raw request target and what the public client must see.
APPLICATION = "application"
ASSET = "asset"
REFUSED = "404"
PUBLIC_CASES = [
    ("/app", REFUSED),
    ("/desk", REFUSED),
    ("/app/", REFUSED),
    ("/desk/", REFUSED),
    ("/app/todo", REFUSED),
    ("/desk/user/new", REFUSED),
    ("/APP", REFUSED),
    ("/Desk/user", REFUSED),
    ("/app?x=1", REFUSED),
    ("/%2Fapp", REFUSED),
    ("/%2fdesk/user", REFUSED),
    ("/app%2Ftodo", REFUSED),
    ("/%61pp", REFUSED),
    ("/x/../app", REFUSED),
    ("/x/%2e%2e/desk", REFUSED),
    ("/app/%2e%2e/login", REFUSED),
    ("//app", REFUSED),
    ("//desk/user", REFUSED),
    ("/panel//x", REFUSED),
    # The application strips spaces and slashes at both ends of the path, so "/app " is "/app".
    ("/app%20", REFUSED),
    ("/%20app", REFUSED),
    ("/APP%20", REFUSED),
    ("/app/%20", REFUSED),
    ("/app%20/todo", REFUSED),
    ("/%61pp%20", REFUSED),
    ("/app%09", REFUSED),
    ("/%09desk", REFUSED),
    ("/app%00", REFUSED),
    ("/desk%0a", REFUSED),
    ("/app%7f", REFUSED),
    ("/app;x=1", REFUSED),
    ("/desk%3Bx", REFUSED),
    ("/app#x", REFUSED),
    ("/desk%23x", REFUSED),
    # The application drops a trailing ".html", so "/app.html" is "/app".
    ("/app.html", REFUSED),
    ("/desk.html", REFUSED),
    ("/APP.html", REFUSED),
    ("/app.HTML", REFUSED),
    ("/app.html/", REFUSED),
    ("/%61pp.html", REFUSED),
    ("/app.html?x=1", REFUSED),
    ("/desk.html/user", REFUSED),
    # The application drops ".html" only once and then finds the "desk.html" page file itself.
    ("/app.html.html", REFUSED),
    ("/desk.html.html", REFUSED),
    ("/DESK.html.HTML", REFUSED),
    ("/app.html.html.html", REFUSED),
    ("/desk.html.html/", REFUSED),
    ("/%64esk.html.html", REFUSED),
    ("/panel/assets/app.js", ASSET),
    ("/panel", APPLICATION),
    ("/panel/", APPLICATION),
    ("/login", APPLICATION),
    ("/apps", APPLICATION),
    ("/desktop", APPLICATION),
    ("/apps.html", APPLICATION),
    ("/app.htm", APPLICATION),
    ("/apps.html.html", APPLICATION),
    ("/app.html.htm", APPLICATION),
    ("/application/x", APPLICATION),
    ("/api/method/login", APPLICATION),
    ("/files/report%20one.pdf", APPLICATION),
    ("/api/method/login?a=b;c%20d", APPLICATION),
    ("/", APPLICATION),
]
PRIVATE_CASES = [
    ("/app", APPLICATION),
    ("/desk", APPLICATION),
    ("/app/todo", APPLICATION),
    ("/desk/user/new", APPLICATION),
    ("/APP", APPLICATION),
    ("/app%20", APPLICATION),
    ("/%20app", APPLICATION),
    ("/app;x=1", APPLICATION),
    ("/desk%3Bx", APPLICATION),
    ("/app%00", APPLICATION),
    ("/app.html", APPLICATION),
    ("/desk.html", APPLICATION),
    ("/APP.html", APPLICATION),
    ("/app.html.html", APPLICATION),
    ("/desk.html.html", APPLICATION),
    ("/DESK.html.HTML", APPLICATION),
    ("/app.html.html.html", APPLICATION),
    ("/panel/assets/app.js", ASSET),
    ("/panel", APPLICATION),
    ("/api/method/login", APPLICATION),
]

CLIENT_SCRIPT = r"""
while IFS= read -r target; do
  # The client keeps its side open for a second; a closed side cancels the proxied request.
  answer=$( { printf 'GET %s HTTP/1.1\r\nHost: tenant.test\r\nConnection: close\r\n\r\n' "$target"; sleep 1; } | nc -w 5 "$EDGE" 80)
  status=$(printf '%s\n' "$answer" | head -n 1 | cut -d ' ' -f 2)
  kind=none
  case "$answer" in *"application "*) kind=application ;; *asset-body*) kind=asset ;; esac
  printf '%s\t%s\t%s\n' "$target" "$status" "$kind"
done
"""


@unittest.skipUnless(docker_ready(), "no reachable Docker daemon")
class EdgeBehaviour(unittest.TestCase):
    PUBLIC_NET = "198.51.100"
    PRIVATE_NET = "100.100.77"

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
        cls.edge = f"edge-test-{tag}"
        cls.nets = {"public": f"edge-test-public-{tag}", "private": f"edge-test-private-{tag}"}
        try:
            cls.docker("pull", "--quiet", cls.image)
            cls.docker("network", "create", "--subnet", f"{cls.PUBLIC_NET}.0/24", cls.nets["public"])
            cls.docker("network", "create", "--subnet", f"{cls.PRIVATE_NET}.0/24", cls.nets["private"])
            cls.docker("create", "--name", cls.edge, "--network", cls.nets["public"], "--ip", f"{cls.PUBLIC_NET}.2",
                       "--add-host", "t-tenant:127.0.0.1", cls.image,
                       "caddy", "run", "--config", "/etc/caddy/Caddyfile", "--adapter", "caddyfile")
            cls.docker("network", "connect", "--ip", f"{cls.PRIVATE_NET}.2", cls.nets["private"], cls.edge)
            with tempfile.TemporaryDirectory() as folder:
                root = Path(folder)
                (root / "Caddyfile").write_text(test_config(), encoding="utf-8")
                assets = root / "web" / "t" / "current" / "assets"
                assets.mkdir(parents=True)
                (assets / "app.js").write_text("asset-body\n", encoding="utf-8")
                cls.docker("cp", str(root / "Caddyfile"), f"{cls.edge}:/etc/caddy/Caddyfile")
                cls.docker("cp", str(root / "web"), f"{cls.edge}:/srv/web")
            cls.docker("start", cls.edge)
            cls.results = {
                "public": cls.ask("public", PUBLIC_CASES),
                "private": cls.ask("private", PRIVATE_CASES),
            }
        except BaseException:
            cls.tearDownClass()
            raise

    @classmethod
    def ask(cls, net: str, cases) -> dict:
        prefix = cls.PUBLIC_NET if net == "public" else cls.PRIVATE_NET
        targets = "".join(f"{target}\n" for target, _ in cases)
        # Wait until the edge answers, then send every request from one client container.
        script = (f"for i in $(seq 1 50); do nc -z {prefix}.2 80 && break; sleep 0.2; done\n"
                  f"EDGE={prefix}.2\n" + CLIENT_SCRIPT)
        run = cls.docker("run", "--rm", "-i", "--network", cls.nets[net], "--ip", f"{prefix}.3",
                         "--entrypoint", "sh", cls.image, "-c", script, input=targets)
        found = {}
        for line in run.stdout.splitlines():
            target, status, kind = line.split("\t")
            found[target] = (status, kind)
        return found

    @classmethod
    def tearDownClass(cls):
        subprocess.run(["docker", "rm", "-f", cls.edge], capture_output=True, timeout=120)
        for name in cls.nets.values():
            subprocess.run(["docker", "network", "rm", name], capture_output=True, timeout=120)

    def check(self, net: str, cases):
        for target, expected in cases:
            with self.subTest(client=net, target=target):
                status, kind = self.results[net].get(target, ("missing", "none"))
                if expected == REFUSED:
                    self.assertEqual((status, kind), ("404", "none"))
                elif expected == ASSET:
                    self.assertEqual((status, kind), ("200", "asset"))
                else:
                    self.assertEqual((status, kind), ("200", "application"))

    def test_public_client_cannot_reach_the_admin_paths(self):
        self.check("public", PUBLIC_CASES)

    def test_tailscale_client_reaches_the_admin_paths(self):
        self.check("private", PRIVATE_CASES)


if __name__ == "__main__":
    unittest.main()

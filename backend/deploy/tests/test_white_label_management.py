"""White label (AJA-5545): the customer addresses of the tenant management host name no software.

Customers reach five methods of the management app through the edge. They now use neutral paths:

- /auth/start, /auth/callback and /auth/backchannel-logout,
- /account/deletion-request and /account/recovery-request.

The app sends a neutral path to its internal method path at the start of the request. The edge
answers 404 on the old internal paths, on the private network too.

This test does not spell the app or the methods. It reads them from the app source. The banned
names come from the hash list of AJA-5434. The clear list does not hold the folder name of the
management app, so the test adds the hash of that folder name itself.

- The static classes need only Python.
- EdgeBehaviour runs the pinned edge image in Docker with the real management block. One client
  sends raw HTTP requests from a public address and one from a private address. Without a
  reachable Docker daemon the class is skipped. GitHub's Ubuntu runners have Docker.
"""

import ast
import hashlib
import importlib.util
import json
import re
import shutil
import subprocess
import tempfile
import unittest
import uuid
from pathlib import Path

BACKEND = Path(__file__).resolve().parents[2]
COMPOSE = BACKEND / "deploy" / "compose"
TEMPLATE = COMPOSE / "site.caddy.template"
HASHES = BACKEND / "apps" / "platform_core" / "platform_core" / "identity" / "tests" / "white_label.py"
REALM = BACKEND / "identity" / "keycloak" / "realm" / "platform-realm.json"
E2E_CLIENT = BACKEND / "e2e" / "press-session.ts"
NEUTRAL_PATHS = {
    "/auth/start",
    "/auth/callback",
    "/auth/backchannel-logout",
    "/account/deletion-request",
    "/account/recovery-request",
}
ATTRIBUTE = re.compile(r'\b(?:href|src|action)="([^"]*)"')
PLACEHOLDER = re.compile(r"\$\{\w+\}")


def white_label():
    spec = importlib.util.spec_from_file_location("white_label", HASHES)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def app_folder() -> Path:
    """The management app: the only app with the account deletion page."""
    found = [
        path / path.name
        for path in sorted((BACKEND / "apps").iterdir())
        if (path / path.name / "www" / "account_deletion.py").is_file()
    ]
    if len(found) != 1:
        raise AssertionError(f"expected one management app, found {len(found)}")
    return found[0]


def identity_folder() -> Path:
    return next(path.parent for path in app_folder().glob("*/request_policy.py"))


def old_methods() -> set[str]:
    """The methods that customers reach: the guest list and the account method of the app."""
    app = app_folder().name
    source = (identity_folder() / "request_policy.py").read_text(encoding="utf-8")
    admin = re.search(r'(?m)^ADMIN_METHOD = "([^"]+)"$', source).group(1)
    return set(re.findall(rf'"({re.escape(app)}\.api\.[\w.]+)"', source)) - {admin}


def neutral_routes() -> dict[str, str]:
    """Neutral path to method name, read from the app without importing it."""
    path = identity_folder() / "public_routes.py"
    if not path.is_file():
        return {}
    values = {}
    for node in ast.parse(path.read_text(encoding="utf-8")).body:
        if isinstance(node, ast.Assign) and len(node.targets) == 1 and isinstance(node.targets[0], ast.Name):
            try:
                values[node.targets[0].id] = ast.literal_eval(node.value)
            except ValueError:
                names = {name: values[name] for name in values}
                values[node.targets[0].id] = eval(compile(ast.Expression(node.value), str(path), "eval"), {}, names)
    return values.get("METHODS", {})


def management_block() -> str:
    template = TEMPLATE.read_text(encoding="utf-8")
    blocks = [block for block in re.findall(r"(?ms)^__\w+__ \{\n(.*?)^\}", template) if "_customer {" in block]
    if len(blocks) != 1:
        raise AssertionError(f"expected one block with a customer list, found {len(blocks)}")
    return blocks[0]


def customer_paths(block: str) -> set[str]:
    listed = re.search(r"(?m)^\t@\w+_customer \{\n((?:\t\tpath .*\n)+)\t\}", block)
    return {word for line in listed.group(1).splitlines() for word in line.split()[1:]}


class BannedNames:
    """The hash list of AJA-5434 plus the folder name of the management app."""

    def __init__(self):
        self.module = white_label()
        name = app_folder().name.lower()
        words = [word for word in re.split(r"[_-]+", name) if word]
        self.extra = {
            hashlib.sha256(separator.join(words).encode("utf-8")).hexdigest() for separator in ("_", "-", " ", "")
        }

    def found(self, address: str) -> list[str]:
        address = PLACEHOLDER.sub("", address)
        banned = self.module.banned_hashes() | self.extra
        return sorted(
            word
            for word in self.module.candidates(address)
            if hashlib.sha256(word.encode("utf-8")).hexdigest() in banned
        )


class NeutralRoutes(unittest.TestCase):
    def test_every_customer_method_has_one_neutral_path(self):
        routes = neutral_routes()
        self.assertEqual(set(routes), NEUTRAL_PATHS)
        self.assertEqual(set(routes.values()), old_methods())
        self.assertEqual(len(old_methods()), 5)

    def test_edge_opens_every_neutral_path_to_customers(self):
        self.assertLessEqual(NEUTRAL_PATHS, customer_paths(management_block()))

    def test_edge_opens_no_internal_method_path_to_customers(self):
        for path in customer_paths(management_block()):
            with self.subTest(path=path):
                self.assertFalse(path.startswith("/api/"), "customers call a neutral path, not a method path")


class CustomerAddresses(unittest.TestCase):
    """The scan of AJA-5434, for the addresses of the management host."""

    def setUp(self):
        self.banned = BannedNames()

    def assert_clean(self, addresses):
        self.assertTrue(addresses)
        found = {address: words for address in addresses if (words := self.banned.found(address))}
        self.assertEqual(found, {})

    def test_scan_finds_the_old_method_paths(self):
        # The scan must be able to fail: every old path carries a name that customers must not see.
        for method in old_methods():
            with self.subTest(method=hashlib.sha256(method.encode()).hexdigest()[:12]):
                self.assertNotEqual(self.banned.found(f"/api/method/{method}"), [])

    def test_edge_customer_paths_name_no_software(self):
        self.assert_clean(customer_paths(management_block()))

    def test_neutral_paths_name_no_software(self):
        self.assert_clean(set(neutral_routes()) | NEUTRAL_PATHS)

    def test_deletion_page_sends_customers_to_clean_addresses(self):
        www = app_folder() / "www"
        addresses = []
        for page in sorted(www.glob("*.html")):
            addresses += ATTRIBUTE.findall(page.read_text(encoding="utf-8"))
        for script in sorted(www.glob("*.js")):
            addresses += re.findall(r"""["'`](/[^"'`\s]*)["'`]""", script.read_text(encoding="utf-8"))
        self.assert_clean([address for address in addresses if address.startswith(("/", "http"))])

    def test_return_address_is_the_neutral_callback(self):
        source = (identity_folder() / "oidc.py").read_text(encoding="utf-8")
        self.assertFalse("/api/method/" in source, "the return address still names a method path")
        self.assertTrue("CALLBACK_PATH" in source, "the return address does not use the neutral path")

    def test_identity_client_uses_clean_addresses(self):
        realm = json.loads(REALM.read_text(encoding="utf-8"))
        callback = "/auth/callback"
        clients = [
            client
            for client in realm["clients"]
            if any(address.endswith(callback) and "TENANT" not in address for address in client.get("redirectUris", []))
        ]
        self.assertEqual(len(clients), 1, "the management client returns to the neutral callback")
        client = clients[0]
        addresses = [*client["redirectUris"], client["attributes"]["backchannel.logout.url"]]
        self.assertTrue(addresses[-1].endswith("/auth/backchannel-logout"), addresses[-1])
        self.assert_clean(addresses)

    def test_e2e_client_calls_clean_addresses(self):
        source = E2E_CLIENT.read_text(encoding="utf-8")
        addresses = re.findall(r"(?m)^const (?:PRESS_LOGIN|DELETION)_METHOD = '([^']+)';$", source)
        self.assertEqual(len(addresses), 2, source[:400])
        self.assert_clean(addresses)


def refusals(block: str) -> dict[str, re.Pattern]:
    """Matcher name to its expression, for the path matchers that the block answers with 404."""
    answered = set(re.findall(r"(?m)^\thandle (@\w+) \{\n\t\trespond 404\n\t\}", block))
    found = {}
    for name, expression in re.findall(
        r"(?m)^\t(@\w+) (?:path_regexp|vars_regexp \{http\.request\.orig_uri\.path\}) (\S+)$", block
    ):
        if name in answered and "old" in name:
            found[name] = re.compile(expression)
    return found


def old_path_cases(method: str) -> list[str]:
    head, _dot, tail = method.partition(".")
    return [
        f"/api/method/{method}",
        f"/api/method/{method}/",
        f"/api/method/{method}/extra",
        f"/api/v1/method/{method}",
        f"/api/v2/method/{method}",
        f"/API/Method/{head.upper()}.{tail}",
        f"//api//method/{method}",
    ]


class OldMethodPaths(unittest.TestCase):
    def setUp(self):
        self.block = management_block()
        self.refusals = refusals(self.block)

    def refused(self, path: str) -> bool:
        return any(expression.search(path) for expression in self.refusals.values())

    def test_old_method_paths_get_404_for_every_client(self):
        self.assertTrue(self.refusals, "the management block has no 404 matcher for the old method paths")
        for method in sorted(old_methods()):
            for path in old_path_cases(method):
                with self.subTest(path=hashlib.sha256(path.encode()).hexdigest()[:12]):
                    self.assertTrue(self.refused(path))

    def test_old_methods_by_cmd_get_404_for_every_client(self):
        # The framework runs a "cmd" field before it reads the path, so "?cmd=" reaches a method from
        # any path. Outside the private network every "cmd" is refused already.
        line = re.search(r"(?m)^\t(@\w*old\w*) query (.+)$", self.block)
        self.assertIsNotNone(line)
        self.assertEqual(set(line.group(2).split()), {f"cmd={method}" for method in old_methods()})
        self.assertRegex(self.block, rf"(?m)^\thandle {line.group(1)} \{{\n\t\trespond 404\n\t\}}")

    def test_old_path_refusals_come_before_the_private_network(self):
        private = self.block.index("\thandle @press_private {")
        names = [*self.refusals, re.search(r"(?m)^\t(@\w*old\w*) query ", self.block).group(1)]
        self.assertEqual(len(names), 3)
        for name in names:
            with self.subTest(matcher=name):
                self.assertLess(self.block.index(f"\thandle {name} {{"), private)

    def test_neutral_and_admin_paths_are_not_refused_as_old(self):
        app = app_folder().name
        for path in (
            *NEUTRAL_PATHS,
            "/account-deletion",
            "/api/method/ping",
            f"/api/method/{app}.api.identity.list_identities",
            f"/api/method/{app}.api.maintenance.cleanup_expired_sessions",
            f"/assets/{app}/x.css",
            "/app",
        ):
            with self.subTest(path=path):
                self.assertFalse(self.refused(path))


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


def upstream(block: str) -> str:
    return re.search(r"(?m)^\t+reverse_proxy (\S+):8080$", block).group(1).replace("__ENV__", "t")


def edge_config() -> str:
    """The management block of the real template on plain HTTP, plus a fake application."""
    block = management_block().replace("__ENV__", "t")
    return (
        "{\n\tadmin off\n\tauto_https off\n}\n\n"
        + snippet("security_headers")
        + "\nhttp://manage.test {\n" + block + "}\n\n"
        + "http://:8080 {\n\trespond \"application {http.request.orig_uri}\" 200\n}\n"
    )


APPLICATION = ("200", "application")
REFUSED = ("404", "none")

CLIENT_SCRIPT = r"""
while IFS= read -r target; do
  # The pause keeps the client's sending side open. When it closes at once, the edge treats the
  # request as cancelled and answers an empty 200 before the upstream does.
  answer=$( (printf 'GET %s HTTP/1.1\r\nHost: manage.test\r\nConnection: close\r\n\r\n' "$target"; sleep 0.5) | nc -w 5 "$EDGE" 80)
  status=$(printf '%s\n' "$answer" | head -n 1 | cut -d ' ' -f 2)
  kind=none
  case "$answer" in *"application "*) kind=application ;; esac
  printf '%s\t%s\t%s\n' "$target" "$status" "$kind"
done
"""


def edge_cases() -> tuple[dict[str, tuple], dict[str, tuple]]:
    """Request target to the expected answer, for a public and for a private client."""
    app = app_folder().name
    methods = sorted(old_methods())
    public, private = {}, {}
    for path in NEUTRAL_PATHS:
        public[path] = private[path] = APPLICATION
        public[path + "?cmd=ping"] = REFUSED
    public["/auth/callback?state=x&code=y"] = private["/auth/callback?state=x&code=y"] = APPLICATION
    public["/account-deletion"] = private["/account-deletion"] = APPLICATION
    for method in methods:
        for path in old_path_cases(method):
            public[path] = private[path] = REFUSED
        encoded = f"/api/method/%{ord(method[0]):02x}{method[1:]}"
        public[encoded] = private[encoded] = REFUSED
        public[f"/?cmd={method}"] = private[f"/?cmd={method}"] = REFUSED
        private[f"/app?cmd={method}"] = REFUSED
    # Paths that only look neutral stay closed for customers.
    for path in ("/auth", "/auth/", "/auth/other", "/auth/start/extra", "/account", "/account/other"):
        public[path] = REFUSED
    # The private network keeps the admin screens and the other methods. Customers get 404 there.
    for path in ("/app", "/api/method/ping", f"/api/method/{app}.api.identity.list_identities"):
        public[path] = REFUSED
        private[path] = APPLICATION
    return public, private


@unittest.skipUnless(docker_ready(), "no reachable Docker daemon")
class EdgeBehaviour(unittest.TestCase):
    PUBLIC_NET = "203.0.113"
    # Inside the private range of the block (100.64.0.0/10). The network lives only for this test.
    PRIVATE_NET = "100.127.213"

    @classmethod
    def docker(cls, *args, **kwargs):
        run = subprocess.run(["docker", *args], capture_output=True, text=True, timeout=300, **kwargs)
        if run.returncode != 0:
            raise AssertionError(f"docker {args[0]} failed: {run.stderr.strip()}")
        return run

    @classmethod
    def ask(cls, network: str, prefix: str, targets) -> dict[str, tuple]:
        script = (f"for i in $(seq 1 50); do nc -z {prefix}.2 80 && break; sleep 0.2; done\n"
                  f"EDGE={prefix}.2\n" + CLIENT_SCRIPT)
        run = cls.docker("run", "--rm", "-i", "--network", network, "--ip", f"{prefix}.3",
                         "--entrypoint", "sh", cls.image, "-c", script,
                         input="".join(f"{target}\n" for target in targets))
        results = {}
        for line in run.stdout.splitlines():
            target, status, kind = line.split("\t")
            results[target] = (status, kind)
        return results

    @classmethod
    def setUpClass(cls):
        tag = uuid.uuid4().hex[:10]
        cls.image = edge_image()
        cls.edge = f"edge-manage-test-{tag}"
        cls.public_net = f"edge-manage-test-public-{tag}"
        cls.private_net = f"edge-manage-test-private-{tag}"
        cls.public_cases, cls.private_cases = edge_cases()
        try:
            cls.docker("pull", "--quiet", cls.image)
            cls.docker("network", "create", "--subnet", f"{cls.PUBLIC_NET}.0/24", cls.public_net)
            cls.docker("network", "create", "--subnet", f"{cls.PRIVATE_NET}.0/24", cls.private_net)
            cls.docker("create", "--name", cls.edge, "--network", cls.public_net, "--ip", f"{cls.PUBLIC_NET}.2",
                       "--add-host", f"{upstream(management_block())}:127.0.0.1", cls.image,
                       "caddy", "run", "--config", "/etc/caddy/Caddyfile", "--adapter", "caddyfile")
            cls.docker("network", "connect", "--ip", f"{cls.PRIVATE_NET}.2", cls.private_net, cls.edge)
            with tempfile.TemporaryDirectory() as folder:
                config = Path(folder) / "Caddyfile"
                config.write_text(edge_config(), encoding="utf-8")
                cls.docker("cp", str(config), f"{cls.edge}:/etc/caddy/Caddyfile")
            cls.docker("start", cls.edge)
            cls.public = cls.ask(cls.public_net, cls.PUBLIC_NET, cls.public_cases)
            cls.private = cls.ask(cls.private_net, cls.PRIVATE_NET, cls.private_cases)
        except BaseException:
            cls.tearDownClass()
            raise

    @classmethod
    def tearDownClass(cls):
        subprocess.run(["docker", "rm", "-f", cls.edge], capture_output=True, timeout=120)
        for network in (cls.public_net, cls.private_net):
            subprocess.run(["docker", "network", "rm", network], capture_output=True, timeout=120)

    def check(self, cases, results):
        self.assertGreaterEqual(len(cases), 40)
        for target, expected in cases.items():
            with self.subTest(target=hashlib.sha256(target.encode()).hexdigest()[:12], expected=expected[0]):
                self.assertEqual(results.get(target, ("missing", "none")), expected, target)

    def test_customer_reaches_neutral_paths_and_gets_404_on_old_paths(self):
        self.check(self.public_cases, self.public)

    def test_private_network_gets_404_on_old_paths_and_keeps_the_rest(self):
        self.check(self.private_cases, self.private)


if __name__ == "__main__":
    unittest.main()

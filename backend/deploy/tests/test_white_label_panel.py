"""White label (AJA-6409): the panel reaches four framework addresses through neutral names.

The panel bundle is public. Until now it carried four framework names in clear text: the session
check path, the import path, the record search path and the request verification (CSRF) header.
The panel repository lets them pass through a temporary exception list. Its entries are the
SHA-256 digests of the lower case names. This test uses the same digests.

The edge now offers neutral names for them on tenant sites:

- it rewrites each neutral path to its internal path at the start of the request,
- it copies the neutral verification header into the internal header and drops the neutral one.

The application therefore still sees the internal path and the internal header. Every rule that
decides by the address or the header applies unchanged. The old addresses stay open, because the
current panel release still calls them.

This test does not spell the internal names. It reads them from the template and checks them by
digest. The banned names come from the hash list of AJA-5434.

- The static classes need only Python.
- EdgeBehaviour runs the pinned edge image in Docker with the real tenant block. One client sends
  raw HTTP requests from a public address and one from a private address. A fake application
  echoes the path and the two headers it receives. Without a reachable Docker daemon the class is
  skipped. GitHub's Ubuntu runners have Docker.
"""

import hashlib
import importlib.util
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

# The digests of the panel's exception list (corecore-web, scripts/dist-name-exceptions.json).
SESSION_CHECK = "92e5408a398c104f29b483b3fa4b0877cb85b58a0dd851e9490e573fb6508221"
IMPORT_PREFIX = "88563511dd2a0d5b5e2bae36879f5b45dfcaf2e30983b1aed0b1918d29ad498c"
RECORD_SEARCH = "39f695a10492352fb83712f4cfa82ba950cc4354920c032fd0cb7634b06cda74"
VERIFICATION_HEADER = "4f2c9c9c242121cc061ff188aaf9dca8bce75dd01f6c00a814d586dbf3e01024"

# The neutral names. The panel will call these.
NEUTRAL_HEADER = "X-CSRF-Token"
IMPORT_STEPS = ("get_preview_from_template", "form_start_import", "get_import_logs")
NEUTRAL_PATHS = {
    "/api/session/user": SESSION_CHECK,
    "/api/search/link": RECORD_SEARCH,
    **{f"/api/data-import/{step}": IMPORT_PREFIX for step in IMPORT_STEPS},
}


def sha(text: str) -> str:
    return hashlib.sha256(text.lower().encode("utf-8")).hexdigest()


def white_label():
    spec = importlib.util.spec_from_file_location("white_label", HASHES)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def tenant_block() -> str:
    template = TEMPLATE.read_text(encoding="utf-8")
    return re.search(r"(?ms)^__TENANT_SITES__ \{\n(.*?)^\}", template).group(1)


def matchers(block: str) -> dict[str, str]:
    """Matcher name to its single "path" value, for the one line path matchers of the block."""
    return dict(re.findall(r"(?m)^\t(@\w+) path (\S+)$", block))


def rewrites(block: str) -> dict[str, str]:
    """Neutral path to internal path, read from the top level rewrites of the block."""
    paths = matchers(block)
    found = {}
    for name, target in re.findall(r"(?m)^\trewrite (@\w+) (\S+)$", block):
        found[paths[name]] = target
    return found


def header_copy(block: str) -> tuple[str, str]:
    """The neutral and the internal header name of the top level header copy."""
    copy = re.search(
        r"(?m)^\trequest_header (@\w+) ([\w-]+) \{http\.request\.header\.([\w-]+)\}$", block
    )
    if not copy:
        return "", ""
    return copy.group(3), copy.group(2)


def expected_target(neutral: str, target: str) -> bool:
    digest = NEUTRAL_PATHS[neutral]
    if digest != IMPORT_PREFIX:
        return sha(target) == digest
    step = neutral.rsplit("/", 1)[1]
    return target.endswith("." + step) and sha(target[: -len(step) - 1]) == digest


class NeutralNames(unittest.TestCase):
    def setUp(self):
        self.block = tenant_block()
        self.rewrites = rewrites(self.block)

    def test_every_neutral_path_is_rewritten_to_its_internal_path(self):
        self.assertEqual(set(self.rewrites), set(NEUTRAL_PATHS))
        for neutral, target in self.rewrites.items():
            with self.subTest(path=neutral):
                self.assertTrue(expected_target(neutral, target))

    def test_neutral_header_is_copied_into_the_internal_header(self):
        neutral, internal = header_copy(self.block)
        self.assertEqual(neutral, NEUTRAL_HEADER)
        self.assertEqual(sha(internal), VERIFICATION_HEADER)
        name = re.search(r"(?m)^\trequest_header (@\w+) ", self.block).group(1)
        self.assertRegex(self.block, rf"(?m)^\t{name} header {re.escape(NEUTRAL_HEADER)} \*$")
        self.assertRegex(self.block, rf"(?m)^\trequest_header -{re.escape(NEUTRAL_HEADER)}$")

    def test_rewrites_and_header_copy_sit_at_the_top_of_the_block(self):
        # Top level directives run before every "handle", so the private and the open handle both
        # see the internal path, and the refusals inside them read the internal path too.
        first_handle = self.block.index("\thandle ")
        for line in re.findall(r"(?m)^\t(?:rewrite|request_header) .*$", self.block):
            with self.subTest(line=hashlib.sha256(line.encode()).hexdigest()[:12]):
                self.assertLess(self.block.index(line), first_handle)


class NeutralNamesAreClean(unittest.TestCase):
    def setUp(self):
        self.module = white_label()
        self.banned = self.module.banned_hashes()

    def found(self, text: str) -> list[str]:
        return sorted(
            word for word in self.module.candidates(text)
            if hashlib.sha256(word.encode("utf-8")).hexdigest() in self.banned
        )

    def test_scan_finds_the_internal_names(self):
        block = tenant_block()
        targets = rewrites(block).values()
        self.assertTrue(targets)
        for target in targets:
            with self.subTest(target=sha(target)[:12]):
                self.assertTrue(self.found(target))
        self.assertTrue(self.found(header_copy(block)[1]))

    def test_neutral_paths_and_header_name_no_software(self):
        for name in (*NEUTRAL_PATHS, NEUTRAL_HEADER):
            with self.subTest(name=name):
                self.assertEqual(self.found(name), [])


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


def edge_config(internal_header: str) -> str:
    """The tenant block of the real template on plain HTTP, plus a fake application."""
    block = tenant_block().replace("__ENV__", "t")
    echo = (
        "application {http.request.orig_uri}"
        f" internal={{http.request.header.{internal_header}}}"
        f" neutral={{http.request.header.{NEUTRAL_HEADER}}}"
    )
    return (
        "{\n\tadmin off\n\tauto_https off\n}\n\n"
        + snippet("security_headers")
        + "\nhttp://tenant.test {\n" + block + "}\n\n"
        + f'http://:8080 {{\n\trespond "{echo}" 200\n}}\n'
    )


CLIENT_SCRIPT = r"""
while IFS='	' read -r method target header; do
  extra=""
  if [ -n "$header" ]; then extra="$header\r\n"; fi
  # The pause keeps the client's sending side open. When it closes at once, the edge treats the
  # request as cancelled and answers an empty 200 before the upstream does.
  answer=$( (printf "%s %s HTTP/1.1\r\nHost: tenant.test\r\nContent-Length: 0\r\n${extra}Connection: close\r\n\r\n" "$method" "$target"; sleep 0.5) | nc -w 5 "$EDGE" 80)
  status=$(printf '%s\n' "$answer" | head -n 1 | cut -d ' ' -f 2)
  body=$(printf '%s\n' "$answer" | grep '^application ' | head -n 1 | tr -d '\r')
  printf '%s\t%s\t%s\t%s\n' "$method" "$target" "$status" "${body:-none}"
done
"""

REFUSED = ("404", "none")


def application(uri: str, internal: str = "", neutral: str = "") -> tuple[str, str]:
    return ("200", f"application {uri} internal={internal} neutral={neutral}")


def edge_cases(internal_header: str) -> tuple[dict, dict]:
    """(method, target, header line) to the expected answer, for a public and a private client."""
    targets = rewrites(tenant_block())
    app = sign_in_app()
    common, public_only = {}, {}
    for neutral, internal in targets.items():
        common[("GET", neutral, "")] = application(internal)
        # A trailing slash is another path. The application answers it itself.
        common[("GET", neutral + "/", "")] = application(neutral + "/")
        common[("GET", neutral.upper(), "")] = application(internal)
        # The query reaches the application unchanged.
        common[("GET", neutral + "?txt=a&page_length=5", "")] = application(internal + "?txt=a&page_length=5")
        # A write with the neutral header: the application sees only the internal header.
        common[("POST", neutral, f"{NEUTRAL_HEADER}: tok-1")] = application(internal, "tok-1")
        # The same rules as before. Outside Tailscale the raw path is checked, so these stay closed.
        # The private network does not apply these refusals, the same as before.
        public_only[("GET", neutral.replace("/api/", "/api//", 1), "")] = REFUSED
        public_only[("GET", neutral + "/..%2f", "")] = REFUSED
        public_only[("GET", neutral + ";x", "")] = REFUSED
        # The edge reads the raw path only after it decodes it, so an encoded slash reaches the same
        # address. The internal path behaves the same way, so the rewrite opens nothing new.
        public_only[("GET", neutral.replace("/", "%2f", 2).replace("%2f", "/", 1), "")] = application(internal)
        # The old sign-in method stays closed by "cmd", also behind a neutral path.
        common[("GET", f"{neutral}?cmd={app}.api.auth.start_login", "")] = REFUSED
        # The old internal path still reaches the application. The current panel release calls it.
        common[("GET", internal, "")] = application(internal)
    # The neutral header also works on a path that is not rewritten, and it wins over the old one.
    common[("POST", "/api/resource/ToDo", f"{NEUTRAL_HEADER}: tok-2")] = application("/api/resource/ToDo", "tok-2")
    common[("POST", "/api/resource/ToDo", f"{internal_header}: tok-3")] = application("/api/resource/ToDo", "tok-3")
    common[("POST", "/api/resource/ToDo", f"{internal_header}: old\\r\\n{NEUTRAL_HEADER}: tok-4")] = application(
        "/api/resource/ToDo", "tok-4"
    )
    # Paths that only look neutral are not rewritten. The application answers them itself.
    for path in ("/api/session", "/api/session/other", "/api/data-import/other", "/api/search/other"):
        common[("GET", path, "")] = application(path)
    public, private = {**common, **public_only}, dict(common)
    # The admin paths stay closed for customers and open on the private network.
    public[("GET", "/app", "")] = REFUSED
    private[("GET", "/app", "")] = application("/app")
    return public, private


def sign_in_app() -> str:
    return next(
        path.name
        for path in sorted((BACKEND / "apps").iterdir())
        if (path / path.name / "identity" / "helpers.py").is_file()
    )


@unittest.skipUnless(docker_ready(), "no reachable Docker daemon")
class EdgeBehaviour(unittest.TestCase):
    PUBLIC_NET = "203.0.113"
    # Inside the private range of the block (100.64.0.0/10). The network lives only for this test.
    PRIVATE_NET = "100.127.214"

    @classmethod
    def docker(cls, *args, **kwargs):
        run = subprocess.run(["docker", *args], capture_output=True, text=True, timeout=300, **kwargs)
        if run.returncode != 0:
            raise AssertionError(f"docker {args[0]} failed: {run.stderr.strip()}")
        return run

    @classmethod
    def ask(cls, network: str, prefix: str, cases) -> dict:
        script = (f"for i in $(seq 1 50); do nc -z {prefix}.2 80 && break; sleep 0.2; done\n"
                  f"EDGE={prefix}.2\n" + CLIENT_SCRIPT)
        lines = "".join(f"{method}\t{target}\t{header}\n" for method, target, header in cases)
        run = cls.docker("run", "--rm", "-i", "--network", network, "--ip", f"{prefix}.3",
                         "--entrypoint", "sh", cls.image, "-c", script, input=lines)
        results = {}
        for (method, target, header), line in zip(cases, run.stdout.splitlines()):
            got_method, got_target, status, body = line.split("\t")
            if (got_method, got_target) != (method, target):
                raise AssertionError("client answers out of order")
            results[(method, target, header)] = (status, body)
        return results

    @classmethod
    def setUpClass(cls):
        tag = uuid.uuid4().hex[:10]
        cls.image = edge_image()
        cls.internal_header = header_copy(tenant_block())[1]
        if not cls.internal_header:
            raise AssertionError("the tenant block has no header copy")
        cls.edge = f"edge-panel-test-{tag}"
        cls.public_net = f"edge-panel-test-public-{tag}"
        cls.private_net = f"edge-panel-test-private-{tag}"
        cls.public_cases, cls.private_cases = edge_cases(cls.internal_header)
        try:
            cls.docker("pull", "--quiet", cls.image)
            cls.docker("network", "create", "--subnet", f"{cls.PUBLIC_NET}.0/24", cls.public_net)
            cls.docker("network", "create", "--subnet", f"{cls.PRIVATE_NET}.0/24", cls.private_net)
            cls.docker("create", "--name", cls.edge, "--network", cls.public_net, "--ip", f"{cls.PUBLIC_NET}.2",
                       "--add-host", "t-tenant:127.0.0.1", cls.image,
                       "caddy", "run", "--config", "/etc/caddy/Caddyfile", "--adapter", "caddyfile")
            cls.docker("network", "connect", "--ip", f"{cls.PRIVATE_NET}.2", cls.private_net, cls.edge)
            with tempfile.TemporaryDirectory() as folder:
                config = Path(folder) / "Caddyfile"
                config.write_text(edge_config(cls.internal_header), encoding="utf-8")
                cls.docker("cp", str(config), f"{cls.edge}:/etc/caddy/Caddyfile")
            cls.docker("start", cls.edge)
            cls.public = cls.ask(cls.public_net, cls.PUBLIC_NET, list(cls.public_cases))
            cls.private = cls.ask(cls.private_net, cls.PRIVATE_NET, list(cls.private_cases))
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
        for key, expected in cases.items():
            with self.subTest(case=hashlib.sha256(repr(key).encode()).hexdigest()[:12], expected=expected[0]):
                self.assertEqual(results.get(key, ("missing", "none")), expected, key)

    def test_customer_reaches_the_internal_addresses_through_neutral_names(self):
        self.check(self.public_cases, self.public)

    def test_private_network_gets_the_same_rewrites(self):
        self.check(self.private_cases, self.private)


if __name__ == "__main__":
    unittest.main()

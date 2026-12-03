"""White label (AJA-5545): customers call neutral paths, and every request rule still holds there.

A neutral path is sent to its internal method path at the start of the request. So the rules that
decide by the address see the internal path: the "cmd" rule, the guest list, the route list of the
core app, the verb check and the rate limit. The other HTTP tests of this folder call the neutral
paths as well. This file compares the two paths directly and scans the addresses of the flow.

The scan uses the hash list of AJA-5434. `run.sh` copies `white_label.py` and its hash file next
to this test. The list does not hold the folder name of this app, so the scan adds its hash.
"""

import hashlib
import json
import re
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch
from urllib.parse import parse_qs, urlsplit

import white_label
from test_auth_http import PressHttpClient

from press_tr import hooks
from press_tr.press_identity import public_routes, request_policy
from press_tr.press_identity.machine_routes import MACHINE_METHODS
from press_tr.press_identity.service import SERVICE_PARAMETERS

APP = Path(__file__).resolve().parents[1].name
NEUTRAL = {
	"/auth/start": ("POST", "auth.get_login_url"),
	"/auth/callback": ("GET", "auth.keycloak_callback"),
	"/auth/backchannel-logout": ("POST", "keycloak_backchannel_logout"),
	"/account/deletion-request": ("POST", "account.request_deletion"),
	"/account/recovery-request": ("POST", "account.request_recovery"),
}
JSON = {"Content-Type": "application/json"}


def internal(method: str) -> str:
	return f"/api/method/{APP}.api.{method}"


def banned_words(address: str) -> list[str]:
	extra = {
		hashlib.sha256(APP.replace("_", separator).encode()).hexdigest() for separator in ("_", "-", " ", "")
	}
	banned = white_label.banned_hashes() | extra
	return sorted(
		word
		for word in white_label.candidates(address)
		if hashlib.sha256(word.encode()).hexdigest() in banned
	)


class RouteTableTest(unittest.TestCase):
	def test_table_holds_exactly_the_customer_methods(self):
		expected = {path: f"{APP}.api.{method}" for path, (_verb, method) in NEUTRAL.items()}
		self.assertEqual(public_routes.METHODS, expected)
		customer = {*request_policy.GUEST_METHODS, request_policy.ACCOUNT_METHOD} - {"ping"}
		self.assertEqual(set(public_routes.METHODS.values()), customer)

	def test_no_neutral_path_reaches_a_service_machine_or_admin_method(self):
		closed = {*SERVICE_PARAMETERS, *MACHINE_METHODS, request_policy.ADMIN_METHOD}
		self.assertFalse(closed & set(public_routes.METHODS.values()))

	def test_rewrite_runs_before_the_request_policy(self):
		order = hooks.before_request
		rewrite = f"{APP}.press_identity.public_routes.rewrite_method_path"
		policy = f"{APP}.press_identity.request_policy.before_request"
		self.assertLess(order.index(rewrite), order.index(policy))

	def test_scan_finds_the_internal_paths_and_passes_the_neutral_ones(self):
		for path, (_verb, method) in NEUTRAL.items():
			with self.subTest(path=path):
				self.assertEqual(banned_words(path), [])
				self.assertNotEqual(banned_words(internal(method)), [])


class RewriteTest(unittest.TestCase):
	def rewritten(self, path):
		request = SimpleNamespace(path=path, environ={"PATH_INFO": path})
		with patch.object(public_routes, "frappe", SimpleNamespace(local=SimpleNamespace(request=request))):
			public_routes.rewrite_method_path()
		self.assertEqual(request.environ["PATH_INFO"], request.path)
		return request.path

	def test_neutral_path_becomes_the_internal_method_path(self):
		for path, (_verb, method) in NEUTRAL.items():
			with self.subTest(path=path):
				self.assertEqual(self.rewritten(path), internal(method))
				self.assertEqual(self.rewritten(path + "/"), internal(method))

	def test_other_paths_stay_as_they_are(self):
		for path in (
			"/",
			"/auth",
			"/auth/other",
			"/auth/start/extra",
			"/AUTH/START",
			"/account",
			"/account-deletion",
			"/x/auth/start",
			"/api/method/ping",
			internal("auth.get_login_url"),
		):
			with self.subTest(path=path):
				self.assertEqual(self.rewritten(path), path)

	def test_request_without_http_context_is_ignored(self):
		with patch.object(public_routes, "frappe", SimpleNamespace(local=SimpleNamespace())):
			public_routes.rewrite_method_path()


class NeutralPathHttpTest(PressHttpClient, unittest.TestCase):
	def test_start_sends_the_neutral_return_address(self):
		status, _headers, payload = self.exchange("POST", "/auth/start")
		self.assertEqual(status, 200)
		query = parse_qs(urlsplit(json.loads(payload)["message"]["url"]).query)
		return_address = urlsplit(query["redirect_uri"][0])
		self.assertEqual(return_address.path, "/auth/callback")
		self.assertEqual(banned_words(query["redirect_uri"][0]), [])

	def test_wrong_verb_is_refused_on_both_paths(self):
		for path, (verb, method) in NEUTRAL.items():
			wrong = "GET" if verb == "POST" else "POST"
			with self.subTest(path=path):
				self.assertEqual(self.exchange(wrong, path)[0], 403)
				self.assertEqual(self.exchange(wrong, internal(method))[0], 403)

	def test_cmd_field_cannot_call_another_method(self):
		# O-55: a "cmd" must name the method of its own path. The rule reads the internal path.
		for path, (verb, _method) in NEUTRAL.items():
			with self.subTest(path=path):
				self.assertEqual(self.exchange(verb, f"{path}?cmd=frappe.client.get_list")[0], 403)
				self.assertEqual(self.exchange(verb, f"{path}?cmd=press.api.account.signup")[0], 403)
				other = next(name for name in NEUTRAL if name != path)
				self.assertEqual(self.exchange(verb, f"{path}?cmd={APP}.api.{NEUTRAL[other][1]}")[0], 403)
		body = json.dumps({"cmd": "frappe.client.get_list"})
		self.assertEqual(self.exchange("POST", "/auth/start", JSON, body)[0], 403)
		own = f"/auth/start?cmd={APP}.api.auth.get_login_url"
		self.assertEqual(self.exchange("POST", own)[0], 200)

	def test_guest_gets_the_same_answer_on_both_paths(self):
		cases = (
			("/account/deletion-request", JSON, '{"confirm":false}', 403),
			("/account/recovery-request", JSON, '{"email":"customer@example.test","x":1}', 403),
			("/auth/callback?state=unknown&code=unused", None, None, 403),
			(
				"/auth/backchannel-logout",
				{"Content-Type": "application/x-www-form-urlencoded"},
				"logout_token=x",
				403,
			),
		)
		for target, headers, body, expected in cases:
			path, _mark, query = target.partition("?")
			verb, method = NEUTRAL[path]
			with self.subTest(path=path):
				self.assertEqual(self.exchange(verb, target, headers, body)[0], expected)
				old = internal(method) + (f"?{query}" if query else "")
				self.assertEqual(self.exchange(verb, old, headers, body)[0], expected)

	def test_paths_that_only_look_neutral_are_no_methods(self):
		for path in ("/auth", "/auth/other", "/auth/start/extra", "/account", "/account/other"):
			with self.subTest(path=path):
				self.assertEqual(self.exchange("POST", path)[0], 404)

	def test_rate_limit_is_shared_with_the_internal_path(self):
		for _iteration in range(10):
			self.assertEqual(self.exchange("POST", internal("auth.get_login_url"))[0], 200)
		self.assertEqual(self.exchange("POST", "/auth/start")[0], 429)

	def test_page_sends_the_form_to_the_neutral_path(self):
		page = (Path(__file__).resolve().parents[1] / APP / "www" / "account-deletion.html").read_text()
		actions = re.findall(r'\baction="([^"]*)"', page)
		self.assertEqual(actions, ["/account/deletion-request"])
		for address in re.findall(r'\b(?:href|src|action)="(/[^"]*)"', page):
			with self.subTest(address=address):
				self.assertEqual(banned_words(address), [])


if __name__ == "__main__":
	unittest.main()

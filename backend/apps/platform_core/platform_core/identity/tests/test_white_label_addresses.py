"""White label (AJA-5434): the addresses of the sign-in flow name no software and no folder.

The test walks the whole browser flow: the `/login` page, its files, the addresses inside the style
sheet, the start of the sign-in, the return address, the return itself, the switch-account
address and the fresh sign-in address of a sensitive operation. Every address is checked against the hash list in `white_label.py`. The page and its files
reach the browser in full, so their whole text is checked as well.
"""

import re
from html import unescape
from pathlib import Path
from urllib.parse import parse_qs, urlparse

import frappe
from frappe.tests.test_api import FrappeAPITestCase

from platform_core.identity import provider_setup, sign_in, step_up
from platform_core.identity.tests import helpers as h
from platform_core.identity.tests import white_label as wl

ORIGIN = "http://tenant1.localhost:8661"
ATTRIBUTE = re.compile(r'\b(?:href|src|action|data-[\w-]+)="([^"]*)"')
CSS_URL = re.compile(r"url\(\s*['\"]?([^'\")]+)")
BUTTON = re.compile(r'<a class="button button--primary" href="([^"]+)"')
APP = __name__.split(".")[0]
WWW = Path(frappe.get_app_path(APP, "www"))
INTERNAL_START = f"/api/method/{APP}.api.auth.start_login"


def addresses_in(html: str) -> list[str]:
	return [unescape(value) for value in ATTRIBUTE.findall(html) if value.startswith(("/", "http"))]


class TestWhiteLabelAddresses(FrappeAPITestCase):
	@classmethod
	def setUpClass(cls):
		super().setUpClass()
		cls.settings = h.SiteSettings().__enter__()
		cls.addClassCleanup(cls.settings.__exit__, None, None, None)
		provider_setup.ensure_social_login_key()
		h.ensure_user(h.AYSE)
		h.refresh()
		cls.patcher = h.jwks_patch()
		cls.patcher.start()
		cls.addClassCleanup(cls.patcher.stop)

	@classmethod
	def tearDownClass(cls):
		h.clear_links()
		super().tearDownClass()

	def setUp(self):
		super().setUp()
		h.clear_links()
		h.reset_rate_limits()
		self.client = h.new_client()

	def test_hash_list_finds_names_without_naming_them(self):
		self.assertGreater(len(wl.banned_hashes()), 0)
		self.assertEqual(wl.banned_words(ORIGIN + "/auth/callback?code=x&state=y"), [])
		# The internal method path of the app is what the white label removes from the browser.
		self.assertNotEqual(wl.banned_words(INTERNAL_START), [])

	def test_sign_in_flow_addresses_name_no_software(self):
		seen = []
		page = h.request(self.client.get, "/login", headers={"Accept-Language": "en"})
		self.assertEqual(page.status_code, 200, page.data[:300])
		html = page.data.decode()
		page_addresses = addresses_in(html)
		seen += page_addresses
		# The page and its files are sent to the browser in full, so their whole text counts as well.
		texts = {"/login": html}

		# Every file of the page loads from the neutral path. Addresses inside the style sheet count too.
		files = [address for address in page_addresses if urlparse(address).path.endswith((".css", ".js"))]
		self.assertGreaterEqual(len(files), 2, page_addresses)
		for address in files:
			loaded = h.request(self.client.get, urlparse(address).path)
			self.assertEqual(loaded.status_code, 200, address)
			texts[address] = loaded.data.decode()
			if address.endswith(".css"):
				for inner in CSS_URL.findall(loaded.data.decode()):
					seen.append(inner)
					font = h.request(self.client.get, urlparse(inner).path)
					self.assertEqual(font.status_code, 200, inner)

		# The page shows the start address only when local sign-in is on. With the gate on, /login redirects there.
		start = urlparse(unescape(BUTTON.search(html).group(1)))
		with h.SiteSettings({"identity_keycloak_only": 1}):
			gated = h.request(self.client.get, "/login")
		self.assertIn(gated.status_code, (301, 302))
		seen.append(gated.headers["Location"])

		started = h.request(
			self.client.get, start.path, query_string={**parse_qs(start.query), "redirect_to": "/panel"}
		)
		self.assertEqual(started.status_code, 302, started.data[:300])
		location = started.headers["Location"]
		seen.append(location)
		query = {key: value[0] for key, value in parse_qs(urlparse(location).query).items()}
		callback = urlparse(query["redirect_uri"])
		self.assertEqual(f"{callback.scheme}://{callback.netloc}", ORIGIN)

		token = h.id_token(query, h.userinfo("sub-ayse", h.AYSE))
		with h.fake_exchange(token):
			finished = h.request(
				self.client.get, callback.path, query_string={"code": "test-code", "state": query["state"]}
			)
		self.assertEqual(finished.status_code, 302, finished.data[:300])
		seen.append(finished.headers["Location"])
		self.assertEqual(h.logged_user(self.client), h.AYSE)
		seen.append(sign_in.switch_account_url())
		# A sensitive operation sends the browser to a fresh sign-in (G-163).
		seen.append(step_up.reauthentication_url(step_up.Rule("admin")))

		# The refusal page of a missing tenant account loads the same files.
		seen += addresses_in((WWW / "tenant_account_missing.html").read_text(encoding="utf-8"))

		self.assertGreaterEqual(len(seen), 10, seen)
		found = {address: words for address in seen if (words := wl.banned_words(address))}
		self.assertEqual(found, {})
		found = {name: words for name, text in texts.items() if (words := wl.banned_words(text))}
		self.assertEqual(found, {})

	def test_neutral_start_keeps_the_website_user_check(self):
		# A signed-in Website User may not call the starter over the API (website_user_allowed_methods).
		# The neutral path keeps the same answer, so it is no way around that check.
		h.login_with_keycloak(self.client, h.userinfo("sub-ayse", h.AYSE))
		h.reset_rate_limits()
		internal = h.request(self.client.get, INTERNAL_START)
		h.reset_rate_limits()
		neutral = h.request(self.client.get, "/auth/start")
		self.assertEqual(neutral.status_code, internal.status_code, neutral.data[:300])

	def test_neutral_file_path_serves_only_the_sign_in_files(self):
		for path in (
			"/auth/assets/../hooks.py",
			"/auth/assets/hooks.py",
			"/auth/assets/fonts/LICENSE-Outfit-OFL.txt",
			"/auth/assets/",
			"/auth/other",
		):
			with self.subTest(path=path):
				self.assertEqual(h.request(self.client.get, path).status_code, 404)
		style = h.request(self.client.get, "/auth/assets/login.css")
		self.assertEqual(style.status_code, 200)
		self.assertTrue(style.headers["Content-Type"].startswith("text/css"), style.headers)

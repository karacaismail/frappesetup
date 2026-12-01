"""Render the account deletion template with normal and missing page context."""

import importlib.util
import re
import unittest
from pathlib import Path

from jinja2 import DictLoader, Environment, StrictUndefined

APP = Path(__file__).resolve().parents[1]
TEMPLATE = APP / "press_tr" / "www" / "account-deletion.html"
# The white-label check lives in the tenant app. Inside the disposable test bench only this app is copied.
WHITE_LABEL = APP.parent / "platform_core" / "platform_core" / "shell" / "white_label.py"

CSRF_HEADER = re.compile(r"X-[A-Za-z]+-CSRF-Token")


def white_label():
	spec = importlib.util.spec_from_file_location("white_label_check", WHITE_LABEL)
	module = importlib.util.module_from_spec(spec)
	spec.loader.exec_module(module)
	return module


class AccountDeletionTemplateTest(unittest.TestCase):
	def render(self, translate, **context):
		environment = Environment(
			loader=DictLoader(
				# No framework base template: the page must render on its own (AJA-5424).
				{"account-deletion.html": TEMPLATE.read_text(encoding="utf-8")}
			),
			autoescape=False,
			undefined=StrictUndefined,
		)
		context.setdefault("lang", "en")
		context.setdefault("title", "Delete your account")
		context.setdefault("colocated_css", "")
		context.setdefault("colocated_js", "")
		return environment.get_template("account-deletion.html").render(_=translate, **context)

	def test_localized_html_and_form_values_are_escaped(self):
		def translate(_text, *, context):
			self.assertEqual(context, "press_tr")
			return '<em data-test="translation">Example</em>'

		output = self.render(translate, reauthenticated=True, deletion_csrf_token='token"><input>')
		self.assertNotIn('<em data-test="translation">', output)
		self.assertIn("&lt;em", output)
		self.assertIn("token&#34;&gt;&lt;input&gt;", output)

	def test_absent_or_empty_csrf_token_only_offers_a_reload(self):
		for context in ({}, {"deletion_csrf_token": "", "reauthenticated": True}):
			with self.subTest(context=context):
				output = self.render(lambda text, **_options: text, **context)
				self.assertNotIn("<form", output)
				self.assertIn("Reload this page to try again.", output)

	def test_refresh_renders_the_known_deletion_state(self):
		def translate(text, **_options):
			return text

		pending = self.render(translate, deletion_csrf_token="fixture", deletion_status="pending")
		self.assertIn('id="account-deletion-status">Account deletion is in progress.', pending)
		self.assertIn("Last known status.", pending)
		submitted = self.render(translate, deletion_csrf_token="fixture", deletion_status="submitted")
		self.assertIn('role="status">Your deletion request was submitted.', submitted)
		self.assertNotIn("<form", submitted)

	@unittest.skipUnless(WHITE_LABEL.is_file(), "the white-label check needs the whole repository")
	def test_page_is_a_product_page_without_framework_traces(self):
		check = white_label()
		www = TEMPLATE.parent
		files = {
			"colocated_css": (www / "account-deletion.css").read_text(encoding="utf-8"),
			"colocated_js": (www / "account-deletion.js").read_text(encoding="utf-8"),
		}
		form_value = "fixture"
		for context in (
			{},
			{"deletion_csrf_token": form_value},
			{"deletion_csrf_token": form_value, "reauthenticated": True, "deletion_status": "pending"},
		):
			with self.subTest(context=context):
				output = self.render(lambda text, **_options: text, **context, **files)
				self.assertIn("<!DOCTYPE html>", output)
				self.assertIn('data-page="product-page"', output)
				self.assertIn(files["colocated_css"], output)
				self.assertIn(files["colocated_js"], output)
				# Known exception: the deletion endpoint requires the framework's CSRF header by name.
				# Only that one header name is removed before the scan; every other word is checked.
				scanned = CSRF_HEADER.sub("", output)
				self.assertLessEqual(len(CSRF_HEADER.findall(output)), 1)
				self.assertEqual(check.page_problems(scanned), [])

"""A guest sees the product's own 404, 403, 500 and message pages (AJA-5424, white label).

The pages carry no generator tag, no script from the framework's asset folder, no built-on
attribution and no banned name. The names are checked through hashes only, see `white_label`.
"""

import frappe
from frappe.tests.test_api import FrappeAPITestCase
from frappe.utils import set_request
from frappe.website.page_renderers.error_page import ErrorPage
from frappe.website.serve import get_response

from platform_core.shell.white_label import page_problems

PRODUCT_PAGE = 'data-page="product-page"'


class TestErrorPages(FrappeAPITestCase):
	def assert_product_page(self, html: str, status: int, expected_status: int):
		# Failure messages stay constant: the page body is never copied into test output.
		self.assertEqual(status, expected_status, "unexpected status code")
		self.assertIn(PRODUCT_PAGE, html, "product page marker not found")
		self.assertEqual(page_problems(html), [], "white-label problems found on the page")

	def test_guard_finds_the_framework_page(self):
		# A page that still uses the framework's web template shows that the guard sees the leaks
		# without clear names in this file.
		response = self.get("/update-password")
		self.assertEqual(response.status_code, 200)
		problems = page_problems(response.get_data(as_text=True))
		self.assertIn("generator meta tag", problems)
		self.assertIn("script from a banned asset folder", problems)
		self.assertIn("built-on or powered-by attribution", problems)
		self.assertTrue(any(p.startswith("banned name") for p in problems), "banned name not found")

	def test_guest_404_page(self):
		response = self.get("/no-such-page-aja5424")
		self.assert_product_page(response.get_data(as_text=True), response.status_code, 404)

	def test_guest_403_page(self):
		# The account page raises a permission error for a guest.
		response = self.get("/me")
		self.assert_product_page(response.get_data(as_text=True), response.status_code, 403)

	def test_guest_message_page(self):
		response = self.get("/message", query_string={"title": "Title <b>x</b>", "message": "Body text"})
		html = response.get_data(as_text=True)
		self.assert_product_page(html, response.status_code, 200)
		self.assertIn("Body text", html)

	def test_guest_500_page(self):
		frappe.set_user("Guest")
		try:
			set_request(method="GET", path="/broken-aja5424")
			response = ErrorPage(exception=Exception("fixture failure")).render()
		finally:
			frappe.set_user("Administrator")
		html = response.get_data(as_text=True)
		self.assert_product_page(html, response.status_code, 500)
		self.assertNotIn("Traceback", html)

	def test_respond_as_web_page_uses_the_product_page(self):
		frappe.set_user("Guest")
		try:
			set_request(method="GET", path="/message")
			frappe.respond_as_web_page("Closed", "The link has expired.", http_status_code=410)
			response = get_response("message", http_status_code=410)
		finally:
			frappe.set_user("Administrator")
		html = response.get_data(as_text=True)
		self.assert_product_page(html, response.status_code, 410)
		self.assertIn("The link has expired.", html)

"""Neutral browser paths of the tenant sign-in flow (white label, AJA-5434).

Customers must not see the app or vendor names in an address. The flow therefore uses:

- `/auth/start`: the sign-in starter `api.auth.start_login`,
- `/auth/callback`: the return address `api.auth.keycloak_callback`,
- `/auth/assets/<file>`: the style sheet, script and fonts of the sign-in page.

Frappe serves these paths itself, so they also work without the edge, for example in the e2e
stack. The edge closes the old internal paths (deploy/compose/site.caddy.template).

The two method paths are rewritten to their API path right after the development endpoint guard,
before the other request hooks of this app. Every check of the API path therefore applies
unchanged: the Website User allow list, the whitelist and HTTP method check, the rate limit, the
error answer and the database rollback.
"""

from pathlib import Path

import frappe
from werkzeug.wrappers import Response

from platform_core.identity import helpers

METHODS = {
	helpers.START_PATH: "platform_core.api.auth.start_login",
	helpers.CALLBACK_PATH: "platform_core.api.auth.keycloak_callback",
}
ASSET_PREFIX = helpers.ASSETS_PATH.strip("/") + "/"
# Only these files are served. A file path is never built from the request.
ASSETS = {
	"login.css": "text/css",
	"login.js": "text/javascript",
	"fonts/outfit-latin-wght-normal.woff2": "font/woff2",
	"fonts/outfit-latin-ext-wght-normal.woff2": "font/woff2",
}
ASSET_FOLDER = ("public", "identity")
# The file names carry no version, so a browser keeps the files for one hour only.
ASSET_CACHE = "public, max-age=3600"


def rewrite_method_path() -> None:
	"""`before_request` hook: sends a neutral method path to its API path (frappe/app.py dispatch)."""
	request = getattr(frappe.local, "request", None)
	if request is None:
		return
	name = METHODS.get(request.path.rstrip("/"))
	if name is None:
		return
	internal = f"/api/method/{name}"
	request.environ["PATH_INFO"] = internal
	request.path = internal


class PublicRoute:
	"""Website renderer for the files of the sign-in page (`page_renderer` hook,
	frappe/website/path_resolver.py)."""

	def __init__(self, path: str, http_status_code: int | None = None):
		self.path = (path or "").strip("/")
		self.http_status_code = http_status_code

	def can_render(self) -> bool:
		return self.asset_name() is not None

	def render(self) -> Response:
		return serve_asset(self.asset_name())

	def asset_name(self) -> str | None:
		if not self.path.startswith(ASSET_PREFIX):
			return None
		name = self.path[len(ASSET_PREFIX) :]
		return name if name in ASSETS else None


def serve_asset(name: str) -> Response:
	path = Path(frappe.get_app_path("platform_core", *ASSET_FOLDER, *name.split("/")))
	response = Response(path.read_bytes(), mimetype=ASSETS[name])
	response.headers["Cache-Control"] = ASSET_CACHE
	return response

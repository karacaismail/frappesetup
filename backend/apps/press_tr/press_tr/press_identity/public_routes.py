"""Neutral customer paths of this app (white label, AJA-5545).

Customers must not see an app or vendor name in an address. They reach five methods:

- `/auth/start`: starts the sign-in,
- `/auth/callback`: the return address of the sign-in,
- `/auth/backchannel-logout`: the logout notice of the identity server,
- `/account/deletion-request`: the account deletion request,
- `/account/recovery-request`: the account recovery request.

Each path is rewritten to its API path before the request policy runs, the same way as on tenant
sites (AJA-5434). Every rule that decides by the address therefore reads the API path and applies
unchanged: the "cmd" rule, the guest list, the route list of the core app, the HTTP method check,
the rate limit and the error answer.

The edge opens only the neutral paths to customers and answers 404 on the API paths of these
methods (deploy/compose/site.caddy.template).
"""

import frappe

START_PATH = "/auth/start"
CALLBACK_PATH = "/auth/callback"
LOGOUT_NOTICE_PATH = "/auth/backchannel-logout"
DELETION_REQUEST_PATH = "/account/deletion-request"
RECOVERY_REQUEST_PATH = "/account/recovery-request"

METHODS = {
	START_PATH: "press_tr.api.auth.get_login_url",
	CALLBACK_PATH: "press_tr.api.auth.keycloak_callback",
	LOGOUT_NOTICE_PATH: "press_tr.api.keycloak_backchannel_logout",
	DELETION_REQUEST_PATH: "press_tr.api.account.request_deletion",
	RECOVERY_REQUEST_PATH: "press_tr.api.account.request_recovery",
}


def rewrite_method_path() -> None:
	"""`before_request` hook: sends a neutral path to its API path (frappe/app.py dispatch)."""
	request = getattr(frappe.local, "request", None)
	if request is None:
		return
	name = METHODS.get(request.path.rstrip("/"))
	if name is None:
		return
	internal = f"/api/method/{name}"
	request.environ["PATH_INFO"] = internal
	request.path = internal

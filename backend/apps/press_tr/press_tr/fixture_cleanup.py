import json
from pathlib import Path

import frappe

LEGACY_SIGNUP_METHOD = "press.signup_e2e.run_signup_e2e"


def disable_cloud_defaults():
	"""Disable upstream defaults after Press imports its fixtures."""
	fixture = Path(frappe.get_app_path("press", "fixtures", "site_plan.json"))
	plans = [row["name"] for row in json.loads(fixture.read_text(encoding="utf-8"))]

	# Update only fixture flags. Avoid Press document events and keep the import timestamp.
	if plans:
		frappe.db.set_value(
			"Site Plan",
			{"name": ["in", plans], "enabled": 1},
			"enabled",
			0,
			update_modified=False,
		)

	frappe.db.set_value(
		"Scheduled Job Type",
		{"method": LEGACY_SIGNUP_METHOD, "stopped": 0},
		"stopped",
		1,
		update_modified=False,
	)

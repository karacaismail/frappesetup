import importlib
import json
import os
import sys
import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

APP_ROOT = Path(__file__).resolve().parents[1]
SIGNUP_METHOD = "press.signup_e2e.run_signup_e2e"


class FixtureCleanupTest(unittest.TestCase):
	def test_migration_disables_press_fixtures_and_old_signup_job(self):
		fixture_path = os.environ.get("PRESS_SITE_PLAN_FIXTURE")
		if fixture_path:
			fixtures = json.loads(Path(fixture_path).read_text(encoding="utf-8"))
		else:
			fixtures = [{"name": f"fc-plan-{index}"} for index in range(686)]
		fixture_names = {row["name"] for row in fixtures}
		self.assertEqual(len(fixture_names), 686)

		plans = dict.fromkeys(fixture_names | {"local-plan"}, 1)
		jobs = {SIGNUP_METHOD: 0, "press.other_job": 0}
		records = {"Site Plan": plans, "Scheduled Job Type": jobs}

		def set_value(doctype, filters, field, value, *, update_modified):
			self.assertFalse(update_modified)
			if doctype == "Site Plan":
				self.assertEqual(field, "enabled")
				self.assertEqual(filters["name"][0], "in")
				names = filters["name"][1]
			else:
				self.assertEqual(field, "stopped")
				names = [filters["method"]]
			for name in names:
				if records[doctype].get(name) == filters[field]:
					records[doctype][name] = value

		with tempfile.TemporaryDirectory() as directory:
			fixture = Path(directory) / "site_plan.json"
			fixture.write_text(json.dumps(fixtures), encoding="utf-8")

			def get_app_path(*parts):
				self.assertEqual(parts, ("press", "fixtures", "site_plan.json"))
				return str(fixture)

			frappe = SimpleNamespace(
				get_app_path=get_app_path,
				db=SimpleNamespace(set_value=set_value),
			)
			with patch.object(sys, "path", [str(APP_ROOT), *sys.path]):
				with patch.dict(sys.modules, {"frappe": frappe}):
					hooks = importlib.import_module("press_tr.hooks")
					entry = "press_tr.fixture_cleanup.disable_cloud_defaults"
					self.assertEqual(hooks.after_migrate.count(entry), 1)
					# The cleanup joins the existing hook list and keeps the reviewer role step.
					self.assertIn(
						"press_tr.press_identity.recovery.ensure_reviewer_role", hooks.after_migrate
					)
					module, function = entry.rsplit(".", 1)
					cleanup = getattr(importlib.import_module(module), function)
					for repeated_cleanup in (cleanup, cleanup):
						repeated_cleanup()
						self.assertEqual(plans, dict.fromkeys(fixture_names, 0) | {"local-plan": 1})
						self.assertEqual(jobs, {SIGNUP_METHOD: 1, "press.other_job": 0})

					# Fixture import can restore the upstream value during the next migration.
					plans.update(dict.fromkeys(fixture_names, 1))
					cleanup()
					self.assertTrue(all(plans[name] == 0 for name in fixture_names))

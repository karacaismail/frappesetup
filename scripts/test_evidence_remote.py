"""Tests for scripts/evidence_remote.py.

The tests never touch the network. A fake fetcher answers every GitHub API call from a table.
Run: python3 -I -m unittest discover -s scripts -p 'test_evidence_remote.py'
"""

import json
import os
import sys
import tempfile
import unittest
import urllib.error
from unittest import mock

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import evidence_remote as er  # noqa: E402

REPO = "atonota/corecore"
WORK = "1a2b3c4d"
MERGE = "5e6f7a8b"
MERGE_FULL = MERGE + "0" * 32
TEST_PATH = "apps/platform_core/tests/test_ornek.py"


def good_routes():
    """API answers for one correct corecore evidence record."""
    return {
        f"repos/{REPO}/commits/{WORK}": (200, {"sha": WORK + "1" * 32}),
        f"repos/{REPO}/pulls/12": (
            200,
            {"merged": True, "merge_commit_sha": MERGE_FULL, "base": {"ref": "main"}},
        ),
        f"repos/{REPO}/compare/{MERGE}...{WORK}": (200, {"status": "behind"}),
        f"repos/{REPO}/contents/{TEST_PATH}?ref={MERGE}": (200, {"type": "file"}),
    }


class FakeFetch:
    """Answers from a route table. A route may hold a list: one answer per call."""

    def __init__(self, routes):
        self.routes = routes
        self.calls = []

    def __call__(self, path):
        self.calls.append(path)
        answer = self.routes.get(path, (404, {"message": "Not Found"}))
        if isinstance(answer, list):
            answer = answer.pop(0)
        if isinstance(answer, Exception):
            raise answer
        return answer


def board(evidence):
    return {"items": {"G-999": {"status": "done", "evidence": evidence}}}


def corecore_evidence(**changes):
    ev = {
        "repo": REPO,
        "commit": WORK,
        "release": {"pr": 12, "commit": MERGE},
        "tests": [TEST_PATH],
    }
    ev.update(changes)
    return ev


class CheckBoardTests(unittest.TestCase):
    def run_check(self, data, routes):
        fetch = FakeFetch(routes)
        errors = er.check_board(data, er.Client(fetch, sleep=lambda s: None))
        return errors, fetch

    def test_board_without_repo_field_passes_and_makes_no_calls(self):
        data = {
            "items": {
                "G-1": {
                    "status": "done",
                    "evidence": {
                        "commit": "2c21c9f5",
                        "release": {"pr": 42, "commit": "34dbdaeb"},
                        "tests": ["tests/smoke.spec.ts"],
                    },
                },
                "G-2": {"status": "not-started"},
            }
        }
        errors, fetch = self.run_check(data, {})
        self.assertEqual(errors, [])
        self.assertEqual(fetch.calls, [])

    def test_correct_record_passes(self):
        errors, _ = self.run_check(board(corecore_evidence()), good_routes())
        self.assertEqual(errors, [])

    def test_identical_compare_passes(self):
        routes = good_routes()
        routes[f"repos/{REPO}/compare/{MERGE}...{WORK}"] = (200, {"status": "identical"})
        errors, _ = self.run_check(board(corecore_evidence()), routes)
        self.assertEqual(errors, [])

    def test_made_up_commit_fails(self):
        routes = good_routes()
        del routes[f"repos/{REPO}/commits/{WORK}"]
        errors, _ = self.run_check(board(corecore_evidence()), routes)
        self.assertTrue(any("G-999" in e and WORK in e for e in errors), errors)

    def test_unmerged_pr_fails(self):
        routes = good_routes()
        routes[f"repos/{REPO}/pulls/12"] = (200, {"merged": False, "merge_commit_sha": MERGE_FULL})
        errors, _ = self.run_check(board(corecore_evidence()), routes)
        self.assertTrue(any("birleşmemiş" in e for e in errors), errors)

    def test_pr_merged_into_side_branch_fails(self):
        routes = good_routes()
        routes[f"repos/{REPO}/pulls/12"] = (
            200,
            {"merged": True, "merge_commit_sha": MERGE_FULL, "base": {"ref": "develop"}},
        )
        errors, _ = self.run_check(board(corecore_evidence()), routes)
        self.assertTrue(any("main dalına değil" in e and "develop" in e for e in errors), errors)

    def test_pr_without_base_fails(self):
        routes = good_routes()
        routes[f"repos/{REPO}/pulls/12"] = (200, {"merged": True, "merge_commit_sha": MERGE_FULL})
        errors, _ = self.run_check(board(corecore_evidence()), routes)
        self.assertTrue(any("main dalına değil" in e for e in errors), errors)

    def test_merge_commit_mismatch_fails(self):
        routes = good_routes()
        routes[f"repos/{REPO}/pulls/12"] = (
            200,
            {"merged": True, "merge_commit_sha": "f" * 40, "base": {"ref": "main"}},
        )
        errors, _ = self.run_check(board(corecore_evidence()), routes)
        self.assertTrue(any("birleşme commit" in e for e in errors), errors)

    def test_commit_not_in_main_history_fails(self):
        routes = good_routes()
        routes[f"repos/{REPO}/compare/{MERGE}...{WORK}"] = (200, {"status": "diverged"})
        errors, _ = self.run_check(board(corecore_evidence()), routes)
        self.assertTrue(any("diverged" in e for e in errors), errors)

    def test_missing_test_file_fails(self):
        routes = good_routes()
        del routes[f"repos/{REPO}/contents/{TEST_PATH}?ref={MERGE}"]
        errors, _ = self.run_check(board(corecore_evidence()), routes)
        self.assertTrue(any(TEST_PATH in e for e in errors), errors)

    def test_directory_is_not_a_test_file(self):
        routes = good_routes()
        routes[f"repos/{REPO}/contents/{TEST_PATH}?ref={MERGE}"] = (200, [{"type": "file"}])
        errors, _ = self.run_check(board(corecore_evidence()), routes)
        self.assertTrue(any(TEST_PATH in e for e in errors), errors)

    def test_null_release_fails_without_calls(self):
        errors, fetch = self.run_check(board(corecore_evidence(release=None)), good_routes())
        self.assertTrue(any("release" in e for e in errors), errors)
        self.assertEqual(fetch.calls, [])

    def test_bad_values_fail_without_calls(self):
        bad = [
            corecore_evidence(repo="atonota/../x"),
            corecore_evidence(repo="karacaismail/frappesetup"),
            corecore_evidence(commit="xyz"),
            corecore_evidence(release={"pr": "12", "commit": MERGE}),
            corecore_evidence(tests=[]),
            corecore_evidence(tests=["../secret.py"]),
            corecore_evidence(tests=["/abs/test.py"]),
        ]
        for ev in bad:
            with self.subTest(ev=ev):
                errors, fetch = self.run_check(board(ev), good_routes())
                self.assertNotEqual(errors, [])
                self.assertEqual(fetch.calls, [])

    def test_test_path_is_url_quoted(self):
        path = "apps/a b/test_x.py"
        routes = good_routes()
        routes[f"repos/{REPO}/contents/apps/a%20b/test_x.py?ref={MERGE}"] = (200, {"type": "file"})
        errors, _ = self.run_check(board(corecore_evidence(tests=[path])), routes)
        self.assertEqual(errors, [])


class RetryTests(unittest.TestCase):
    def test_network_error_retried_then_succeeds(self):
        fetch = FakeFetch({"x": [er.NetworkError("kopma"), (502, {}), (200, {"ok": 1})]})
        sleeps = []
        client = er.Client(fetch, sleep=sleeps.append)
        self.assertEqual(client.get("x"), (200, {"ok": 1}))
        self.assertEqual(len(fetch.calls), 3)
        self.assertEqual(len(sleeps), 2)

    def test_three_network_errors_raise(self):
        fetch = FakeFetch({"x": [er.NetworkError("a"), er.NetworkError("b"), er.NetworkError("c")]})
        client = er.Client(fetch, sleep=lambda s: None)
        with self.assertRaises(er.NetworkError):
            client.get("x")
        self.assertEqual(len(fetch.calls), 3)

    def test_not_found_is_an_answer_not_retried(self):
        fetch = FakeFetch({})
        client = er.Client(fetch, sleep=lambda s: None)
        self.assertEqual(client.get("x")[0], 404)
        self.assertEqual(len(fetch.calls), 1)

    def test_network_failure_makes_main_fail(self):
        data = board(corecore_evidence())
        routes = {p: [er.NetworkError("x")] * 3 for p in good_routes()}
        with tempfile.TemporaryDirectory() as tmp:
            path = os.path.join(tmp, "task-board.json")
            with open(path, "w", encoding="utf-8") as fh:
                json.dump(data, fh)
            code = er.main([path], fetch=FakeFetch(routes), sleep=lambda s: None)
        self.assertNotEqual(code, 0)


class UrllibFetchTests(unittest.TestCase):
    def test_broken_error_body_is_a_network_error(self):
        class BrokenBody:
            def read(self, *args):
                raise ConnectionResetError("bağlantı koptu")

            def close(self):
                pass

        err = urllib.error.HTTPError(er.API + "x", 502, "Bad Gateway", {}, BrokenBody())
        with mock.patch.object(er.urllib.request, "urlopen", side_effect=err):
            with self.assertRaises(er.NetworkError):
                er.urllib_fetch("x")


class MainTests(unittest.TestCase):
    def write(self, tmp, data):
        path = os.path.join(tmp, "task-board.json")
        with open(path, "w", encoding="utf-8") as fh:
            json.dump(data, fh)
        return path

    def test_main_passes_on_good_board(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = self.write(tmp, board(corecore_evidence()))
            code = er.main([path], fetch=FakeFetch(good_routes()), sleep=lambda s: None)
        self.assertEqual(code, 0)

    def test_main_fails_on_missing_test_file(self):
        routes = good_routes()
        del routes[f"repos/{REPO}/contents/{TEST_PATH}?ref={MERGE}"]
        with tempfile.TemporaryDirectory() as tmp:
            path = self.write(tmp, board(corecore_evidence()))
            code = er.main([path], fetch=FakeFetch(routes), sleep=lambda s: None)
        self.assertEqual(code, 1)

    def test_main_on_real_board_without_repo_records(self):
        root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        real = os.path.join(root, "src", "data", "task-board.json")
        with open(real, encoding="utf-8") as fh:
            data = json.load(fh)
        has_repo = any(
            isinstance(v.get("evidence"), dict) and "repo" in v["evidence"]
            for v in data["items"].values()
        )
        if has_repo:
            self.skipTest("Panoda repo alanlı kayıt var; bu durum diğer testlerde denenir.")
        fetch = FakeFetch({})
        self.assertEqual(er.main([real], fetch=fetch, sleep=lambda s: None), 0)
        self.assertEqual(fetch.calls, [])


if __name__ == "__main__":
    unittest.main()

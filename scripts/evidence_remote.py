"""Check task board evidence that lives in another repository (AJA-5522, AJA-5529).

tests/consistency.spec.ts checks only the shape of an evidence record and stays offline.
This script checks the records that carry `evidence.repo` against GitHub. It only reads.

For each record with `evidence.repo` it checks four things:
1. `evidence.commit` exists in that repository.
2. PR `release.pr` is merged into `main` (`base.ref`) and its merge commit equals `release.commit`.
3. `evidence.commit` is in main history: compare/<release.commit>...<evidence.commit>
   returns `identical` or `behind`.
4. Every test file exists at `release.commit`: contents/<path>?ref=<release.commit> is a file.

Records without `evidence.repo` live in this repository and are skipped; a board with no such
record passes without any network call.

A network error or a 5xx/429 answer is retried; one request is tried at most 3 times. If it
still fails, the script fails. A network error never counts as a pass.

The token is read from GITHUB_TOKEN (or GH_TOKEN) if set. It raises the rate limit; public
repositories need no token. The token is never printed.

Run: python3 -I scripts/evidence_remote.py [src/data/task-board.json]
Test: python3 -I -m unittest discover -s scripts -p 'test_evidence_remote.py'
"""

import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

API = "https://api.github.com/"
ATTEMPTS = 3
TIMEOUT_S = 20
REPO_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9-]*/[A-Za-z0-9._-]+$")
SHA_RE = re.compile(r"^[0-9a-f]{7,40}$")
THIS_REPO = "karacaismail/frappesetup"
DEFAULT_BOARD = os.path.join(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "src", "data", "task-board.json"
)


class NetworkError(Exception):
    """The request did not get a usable answer."""


def urllib_fetch(path):
    """GET one API path. Returns (status, json body). Raises NetworkError on transport errors."""
    req = urllib.request.Request(API + path)
    req.add_header("Accept", "application/vnd.github+json")
    req.add_header("X-GitHub-Api-Version", "2022-11-28")
    req.add_header("User-Agent", "task-board-evidence-check")
    token = os.environ.get("GITHUB_TOKEN") or os.environ.get("GH_TOKEN")
    if token:
        req.add_header("Authorization", "Bearer " + token)
    try:
        with urllib.request.urlopen(req, timeout=TIMEOUT_S) as resp:
            return resp.status, json.loads(resp.read().decode("utf-8") or "null")
    except urllib.error.HTTPError as err:
        try:
            body = json.loads(err.read().decode("utf-8") or "null")
        except ValueError:
            body = None
        except OSError as read_err:
            # The connection broke while reading the error body: retry like any network error.
            raise NetworkError(str(read_err)) from read_err
        return err.code, body
    except (urllib.error.URLError, TimeoutError, OSError, ValueError) as err:
        raise NetworkError(str(err)) from err


def is_retryable(status, body):
    if status >= 500 or status == 429:
        return True
    # GitHub answers 403 with this message when the rate limit is reached.
    message = body.get("message", "") if isinstance(body, dict) else ""
    return status == 403 and "rate limit" in message.lower()


class Client:
    def __init__(self, fetch=urllib_fetch, sleep=time.sleep):
        self.fetch = fetch
        self.sleep = sleep

    def get(self, path):
        last = None
        for attempt in range(ATTEMPTS):
            if attempt:
                self.sleep(2 ** attempt)
            try:
                status, body = self.fetch(path)
            except NetworkError as err:
                last = err
                continue
            if not is_retryable(status, body):
                return status, body
            last = NetworkError(f"HTTP {status}")
        raise NetworkError(f"{path}: {ATTEMPTS} denemede yanıt alınamadı ({last})")


def shape_errors(key, ev):
    """Offline checks. A record that fails here is not sent to the network."""
    errors = []
    repo = ev.get("repo")
    if not isinstance(repo, str) or not REPO_RE.match(repo) or ".." in repo:
        errors.append(f"{key}: repo değeri 'sahip/depo' biçiminde değil: {repo!r}")
    elif repo.lower() == THIS_REPO:
        errors.append(f"{key}: bu deponun kanıtında repo alanı yazılmaz")
    commit = ev.get("commit")
    if not isinstance(commit, str) or not SHA_RE.match(commit):
        errors.append(f"{key}: evidence.commit commit kodu değil: {commit!r}")
    rel = ev.get("release")
    if not isinstance(rel, dict):
        errors.append(f"{key}: başka depo kanıtında release alanı dolu olmalı")
    else:
        if not isinstance(rel.get("pr"), int) or isinstance(rel.get("pr"), bool) or rel["pr"] < 1:
            errors.append(f"{key}: release.pr bir sayı olmalı: {rel.get('pr')!r}")
        if not isinstance(rel.get("commit"), str) or not SHA_RE.match(rel["commit"]):
            errors.append(f"{key}: release.commit commit kodu değil: {rel.get('commit')!r}")
    tests = ev.get("tests")
    if not isinstance(tests, list) or not tests:
        errors.append(f"{key}: tests listesi boş olamaz")
    else:
        for path in tests:
            parts = path.split("/") if isinstance(path, str) else []
            if (
                not parts
                or path.startswith("/")
                or "\\" in path
                or any(p in ("", ".", "..") for p in parts)
            ):
                errors.append(f"{key}: test yolu depo köküne göre düz bir yol değil: {path!r}")
    return errors


def same_sha(short, full):
    return isinstance(full, str) and full.lower().startswith(short.lower())


def base_ref(pull):
    base = pull.get("base")
    return base.get("ref") if isinstance(base, dict) else None


def check_record(key, ev, client):
    errors = shape_errors(key, ev)
    if errors:
        return errors
    repo, commit = ev["repo"], ev["commit"]
    pr, merge = ev["release"]["pr"], ev["release"]["commit"]
    base = f"repos/{repo}/"

    status, _ = client.get(f"{base}commits/{commit}")
    if status != 200:
        errors.append(f"{key}: {repo} deposunda {commit} commit'i yok (HTTP {status})")

    status, body = client.get(f"{base}pulls/{pr}")
    if status != 200 or not isinstance(body, dict):
        errors.append(f"{key}: {repo} deposunda PR #{pr} bulunamadı (HTTP {status})")
    elif body.get("merged") is not True:
        errors.append(f"{key}: {repo} PR #{pr} birleşmemiş")
    elif base_ref(body) != "main":
        errors.append(f"{key}: {repo} PR #{pr} main dalına değil, {base_ref(body)!r} dalına birleşmiş")
    elif not same_sha(merge, body.get("merge_commit_sha")):
        errors.append(
            f"{key}: {repo} PR #{pr} birleşme commit'i {body.get('merge_commit_sha')}, "
            f"release.commit {merge} değil"
        )

    status, body = client.get(f"{base}compare/{merge}...{commit}")
    state = body.get("status") if status == 200 and isinstance(body, dict) else None
    if status != 200 or state not in ("identical", "behind"):
        errors.append(
            f"{key}: {commit}, {repo} main geçmişinde {merge} altında değil "
            f"(HTTP {status}, durum {state})"
        )

    for path in ev["tests"]:
        quoted = urllib.parse.quote(path, safe="/")
        ref = urllib.parse.quote(merge, safe="")
        status, body = client.get(f"{base}contents/{quoted}?ref={ref}")
        if status != 200 or not isinstance(body, dict) or body.get("type") != "file":
            errors.append(f"{key}: {path} dosyası {repo}@{merge} anında yok (HTTP {status})")
    return errors


def check_board(data, client):
    errors = []
    for key, item in (data.get("items") or {}).items():
        ev = item.get("evidence") if isinstance(item, dict) else None
        if isinstance(ev, dict) and "repo" in ev:
            errors.extend(check_record(key, ev, client))
    return errors


def main(argv=None, fetch=urllib_fetch, sleep=time.sleep):
    argv = sys.argv[1:] if argv is None else argv
    path = argv[0] if argv else DEFAULT_BOARD
    with open(path, encoding="utf-8") as fh:
        data = json.load(fh)
    try:
        errors = check_board(data, Client(fetch, sleep))
    except NetworkError as err:
        print(f"Ağ hatası, denetim tamamlanamadı: {err}", file=sys.stderr)
        return 2
    for err in errors:
        print(err, file=sys.stderr)
    count = sum(
        1
        for item in (data.get("items") or {}).values()
        if isinstance(item, dict) and isinstance(item.get("evidence"), dict)
        and "repo" in item["evidence"]
    )
    if errors:
        print(f"Başka depo kanıtı: {len(errors)} hata.", file=sys.stderr)
        return 1
    print(f"Başka depo kanıtı: {count} kayıt ağdan doğrulandı.")
    return 0


if __name__ == "__main__":
    sys.exit(main())

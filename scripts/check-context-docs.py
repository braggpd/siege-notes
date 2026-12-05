#!/usr/bin/env python3
"""Fail a pull request that edits the repo and skips docs/CONTEXT.md.

The check fails when any changed path is outside docs/ and docs/CONTEXT.md
is not part of the change. A docs-only pull request passes. The label
no-context-update skips the check.

Local use, against origin/main:

    python3 scripts/check-context-docs.py

Try a file list without git:

    printf '%s\n' README.md | python3 scripts/check-context-docs.py --stdin
"""

from __future__ import annotations

import json
import os
import subprocess
import sys

CONTEXT = "docs/CONTEXT.md"
SKIP_LABEL = "no-context-update"


def label_names() -> list[str]:
    path = os.environ.get("GITHUB_EVENT_PATH")
    if not path or not os.path.isfile(path):
        return []
    with open(path, encoding="utf-8") as handle:
        event = json.load(handle)
    pull_request = event.get("pull_request") or {}
    labels = pull_request.get("labels") or []
    return [label.get("name", "") for label in labels]


def changed_files(base_ref: str) -> list[str]:
    if "--stdin" in sys.argv:
        return [line.strip() for line in sys.stdin if line.strip()]
    ref = f"origin/{base_ref}"
    result = subprocess.run(
        ["git", "diff", "--name-only", f"{ref}...HEAD"],
        check=True,
        text=True,
        capture_output=True,
    )
    return [line.strip() for line in result.stdout.splitlines() if line.strip()]


def failure_reason(paths: list[str], context_exists: bool) -> str | None:
    outside = [path for path in paths if not path.startswith("docs/")]
    if not outside:
        return None
    if CONTEXT not in paths or not context_exists:
        shown = "\n".join(f"  {path}" for path in outside)
        return (
            "This pull request changes files outside docs/ and does not update "
            f"{CONTEXT}.\n"
            "Add a decision-log line, refresh the backlog, and set the "
            "Last updated line (include this pull request's number).\n"
            f"Or add the label {SKIP_LABEL} for a trivial change.\n"
            f"Files outside docs/:\n{shown}"
        )
    return None


def main() -> int:
    if os.environ.get("CONTEXT_CHECK_SKIP") == "1" or SKIP_LABEL in label_names():
        print(f"Label {SKIP_LABEL} is set. Skipping the context check.")
        return 0

    base_ref = os.environ.get("BASE_REF", "main")
    paths = changed_files(base_ref)
    if not paths:
        print("No changed files. Context check passed.")
        return 0

    print("Changed files:")
    for path in paths:
        print(f"  {path}")

    reason = failure_reason(paths, os.path.isfile(CONTEXT))
    if reason:
        print(reason)
        return 1

    print("Context check passed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())

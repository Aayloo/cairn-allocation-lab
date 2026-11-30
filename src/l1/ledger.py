"""Validation for the curated research decision ledger."""

from __future__ import annotations

from datetime import date
from typing import Any


LEDGER_VERSION = "cairn-ledger-v1"
ENTRY_TYPES = {"policy", "decision", "review"}


def validate_research_ledger(ledger: dict[str, Any]) -> None:
    """Require complete, uniquely identified and auditable decision entries."""
    if ledger.get("schema_version") != LEDGER_VERSION:
        raise ValueError("Unexpected research ledger version.")
    for field in ("generated_on", "policy_version"):
        if not ledger.get(field):
            raise ValueError(f"Research ledger is missing {field}.")
    date.fromisoformat(str(ledger["generated_on"]))

    entries = ledger.get("entries")
    if not isinstance(entries, list) or not entries:
        raise ValueError("Research ledger entries are required.")
    ids = []
    for entry in entries:
        required = {"id", "date", "type", "status", "title", "summary", "evidence", "invalidation"}
        if required - set(entry):
            raise ValueError(f"Research ledger entry is incomplete: {required - set(entry)}")
        if entry["type"] not in ENTRY_TYPES:
            raise ValueError(f"Unknown ledger entry type: {entry['type']}")
        date.fromisoformat(str(entry["date"]))
        if not entry["evidence"] or not entry["invalidation"]:
            raise ValueError("Every ledger entry needs evidence and invalidation conditions.")
        ids.append(entry["id"])
    if len(ids) != len(set(ids)):
        raise ValueError("Research ledger entry identifiers must be unique.")

    versions = ledger.get("versions")
    if not isinstance(versions, list) or not versions:
        raise ValueError("At least one policy version is required.")
    active = [version for version in versions if version.get("status") == "Active"]
    if len(active) != 1:
        raise ValueError("Exactly one policy version must be active.")
    if active[0].get("version") != ledger["policy_version"]:
        raise ValueError("Active policy version does not match policy_version.")

    if not ledger.get("current_falsifiers"):
        raise ValueError("Current falsification conditions are required.")

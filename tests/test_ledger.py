from __future__ import annotations

import json
from copy import deepcopy
from pathlib import Path

import pytest

from l1.ledger import validate_research_ledger


ROOT = Path(__file__).resolve().parents[1]


def ledger_data() -> dict:
    return json.loads(
        (ROOT / "assets" / "data" / "research_ledger.json").read_text(encoding="utf-8")
    )


def test_public_research_ledger_is_valid():
    ledger = ledger_data()
    validate_research_ledger(ledger)
    assert {entry["type"] for entry in ledger["entries"]} == {
        "policy",
        "decision",
        "review",
    }
    assert ledger["policy_version"] == "policy_v1"
    assert sum(version["status"] == "Active" for version in ledger["versions"]) == 1


def test_ledger_requires_unique_entry_ids():
    ledger = ledger_data()
    invalid = deepcopy(ledger)
    invalid["entries"][1]["id"] = invalid["entries"][0]["id"]
    with pytest.raises(ValueError, match="unique"):
        validate_research_ledger(invalid)


def test_ledger_requires_one_active_matching_version():
    ledger = ledger_data()
    invalid = deepcopy(ledger)
    invalid["policy_version"] = "policy_v2"
    with pytest.raises(ValueError, match="match"):
        validate_research_ledger(invalid)

from __future__ import annotations

import json
from copy import deepcopy
from pathlib import Path

import pytest

from l1.explain import BRIEF_VERSION, validate_research_brief


ROOT = Path(__file__).resolve().parents[1]


def brief_data() -> dict:
    return json.loads((ROOT / "assets" / "data" / "brief.json").read_text(encoding="utf-8"))


def test_public_research_brief_is_deterministic_and_complete():
    brief = brief_data()
    validate_research_brief(brief)
    assert brief["schema_version"] == BRIEF_VERSION
    assert brief["narrative_mode"] == "deterministic-template"
    assert {section["id"] for section in brief["sections"]} == {
        "decision",
        "performance",
        "risk",
        "reconciliation",
        "falsifiers",
    }
    assert "5.20%" in brief["markdown"]
    assert "8.43%" in brief["markdown"]


def test_research_brief_rejects_missing_source_metadata():
    invalid = deepcopy(brief_data())
    invalid["sections"][0]["facts"][0]["source"] = ""
    with pytest.raises(ValueError, match="fact"):
        validate_research_brief(invalid)

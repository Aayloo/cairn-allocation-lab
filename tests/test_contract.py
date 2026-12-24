from __future__ import annotations

import json
from pathlib import Path

from l1.contract import CONTRACT_VERSION, artifact_bytes, sha256_file, validate_results


ROOT = Path(__file__).resolve().parents[1]


def test_public_results_satisfy_contract():
    results = json.loads((ROOT / "assets" / "data" / "results.json").read_text(encoding="utf-8"))
    validate_results(results)
    assert results["contract_version"] == CONTRACT_VERSION
    screening = results["proxy_screening"]
    assert screening["version"] == "cairn-proxy-screen-v1"
    assert len(screening["assets"]) == 8
    assert screening["assets"]["SPY"]["score"] == 58.5
    assert screening["assets"]["BIL"]["score"] == 91.4
    assert all(0 <= asset["score"] <= 100 for asset in screening["assets"].values())
    brinson = results["holdings_brinson"]
    assert brinson["version"] == "cairn-brinson-v1"
    assert brinson["months"] == 221
    assert brinson["totals"]["active_return"] == -0.002098
    assert brinson["totals"]["reconciliation_error"] == 0.0
    assert abs(
        brinson["totals"]["allocation"]
        + brinson["totals"]["selection"]
        + brinson["totals"]["interaction"]
        - brinson["totals"]["active_return"]
    ) < 2e-6


def test_contract_hashes_reconcile_to_tracked_artifacts():
    contract = json.loads((ROOT / "assets" / "data" / "contract.json").read_text(encoding="utf-8"))
    assert contract["contract"] == CONTRACT_VERSION
    assert len(contract["artifacts"]) >= 10
    for relative, metadata in contract["artifacts"].items():
        path = ROOT / relative
        assert path.exists(), relative
        assert len(artifact_bytes(path)) == metadata["bytes"], relative
        assert sha256_file(path) == metadata["sha256"], relative


def test_data_manifest_exposes_source_fingerprint():
    manifest = json.loads(
        (ROOT / "assets" / "data" / "data_manifest.json").read_text(encoding="utf-8")
    )
    assert manifest["schema_version"] == "cairn-data-v1"
    assert len(manifest["data_sha256"]) == 64
    assert manifest["raw_redistributed"] is False
    assert manifest["rows"] > 5_000

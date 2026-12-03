from __future__ import annotations

import json
from pathlib import Path
from zipfile import ZipFile

from pypdf import PdfReader

from l1.contract import artifact_bytes, sha256_file


ROOT = Path(__file__).resolve().parents[1]
EXPORTS = ROOT / "assets" / "exports"


def test_export_pack_contains_review_artifacts_and_manifest_hashes():
    manifest = json.loads(
        (ROOT / "assets" / "data" / "export_manifest.json").read_text(encoding="utf-8")
    )
    assert manifest["schema_version"] == "cairn-export-pack-v1"
    expected = {
        "assets/exports/Cairn_Allocation_Review.xlsx",
        "assets/exports/Cairn_Research_Memo.pdf",
        "assets/exports/Cairn_Research_Brief.md",
    }
    assert expected <= set(manifest["downloads"])
    for relative, metadata in manifest["downloads"].items():
        path = ROOT / relative
        assert path.exists(), relative
        assert len(artifact_bytes(path)) == metadata["bytes"]
        assert sha256_file(path) == metadata["sha256"]


def test_excel_export_has_expected_public_sheets():
    path = EXPORTS / "Cairn_Allocation_Review.xlsx"
    with ZipFile(path) as workbook:
        workbook_xml = workbook.read("xl/workbook.xml").decode("utf-8")
    for sheet in ("Summary", "Inputs", "Scenario"):
        assert f'name="{sheet}"' in workbook_xml


def test_pdf_memo_has_two_readable_pages():
    reader = PdfReader(EXPORTS / "Cairn_Research_Memo.pdf")
    assert len(reader.pages) == 2
    text = "\n".join(page.extract_text() or "" for page in reader.pages)
    assert "Multi-asset allocation review" in text
    assert "Attribution reconciliation" in text
    assert "investment recommendation" in text


def test_export_files_are_in_artifact_contract():
    contract = json.loads(
        (ROOT / "assets" / "data" / "contract.json").read_text(encoding="utf-8")
    )
    for relative in (
        "assets/exports/Cairn_Allocation_Review.xlsx",
        "assets/exports/Cairn_Research_Memo.pdf",
        "assets/exports/Cairn_Research_Brief.md",
        "assets/data/export_manifest.json",
    ):
        assert relative in contract["artifacts"]

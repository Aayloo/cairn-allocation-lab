"""Shared public artifact inventory and export manifest."""

from __future__ import annotations

import json
from pathlib import Path

from l1.contract import artifact_bytes, sha256_file


def public_artifact_paths(root: str | Path) -> list[Path]:
    """Return every versioned input, output and downloadable export."""
    project = Path(root)
    data = project / "assets" / "data"
    images = project / "assets" / "img"
    exports = project / "assets" / "exports"
    required = [
        data / "data_manifest.json",
        data / "performance_history.csv",
        data / "latest_weights.csv",
        data / "risk_contributions.csv",
        data / "results.json",
        data / "results.js",
        data / "research_ledger.json",
        data / "brief.json",
        project / "configs" / "policy_v1.json",
        project / "configs" / "results.schema.json",
        project / "configs" / "research_ledger.schema.json",
        project / "configs" / "brief.schema.json",
        images / "performance.png",
        images / "risk-return.png",
        images / "drawdown.png",
        images / "allocation.png",
        images / "allocation-history.png",
        images / "risk-contribution.png",
        images / "return-attribution.png",
    ]
    optional_exports = sorted(
        path
        for path in exports.glob("*")
        if path.is_file() and path.suffix.lower() in {".xlsx", ".pdf", ".md"}
    )
    export_manifest = data / "export_manifest.json"
    optional = [export_manifest] if export_manifest.exists() else []
    return [path for path in [*required, *optional, *optional_exports] if path.exists()]


def write_export_manifest(
    path: str | Path,
    root: str | Path,
) -> Path:
    """Describe downloadable exports and bind each file to a digest."""
    project = Path(root)
    exports = project / "assets" / "exports"
    target = Path(path)
    files = {}
    labels = {
        ".xlsx": "Excel allocation review",
        ".pdf": "PDF research memo",
        ".md": "Markdown research brief",
    }
    for artifact in sorted(
        export
        for export in exports.iterdir()
        if export.is_file() and export.suffix.lower() in {".xlsx", ".pdf", ".md"}
    ):
        relative = artifact.relative_to(project).as_posix()
        files[relative] = {
            "label": labels.get(artifact.suffix.lower(), artifact.stem.replace("_", " ")),
            "format": artifact.suffix.lower().lstrip("."),
            "bytes": len(artifact_bytes(artifact)),
            "sha256": sha256_file(artifact),
        }
    manifest = {
        "schema_version": "cairn-export-pack-v1",
        "downloads": files,
    }
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    return target

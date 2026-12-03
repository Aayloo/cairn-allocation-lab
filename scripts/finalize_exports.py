"""Finalize the downloadable export manifest and artifact contract."""

from __future__ import annotations

import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from l1.contract import write_artifact_contract
from l1.exports import public_artifact_paths, write_export_manifest


def main() -> None:
    write_export_manifest(ROOT / "assets" / "data" / "export_manifest.json", ROOT)
    write_artifact_contract(
        ROOT / "assets" / "data" / "contract.json",
        ROOT,
        public_artifact_paths(ROOT),
    )


if __name__ == "__main__":
    main()

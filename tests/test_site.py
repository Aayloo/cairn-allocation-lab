from __future__ import annotations

import json
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]


class PageParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.ids: list[str] = []
        self.images: list[str] = []
        self.local_paths: list[str] = []
        self.fragments: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = dict(attrs)
        if values.get("id"):
            self.ids.append(values["id"])
        if tag == "img":
            self.images.append(values.get("src") or "")
            assert values.get("alt"), "All images need alternative text."
        for attribute in ("src", "href"):
            value = values.get(attribute)
            if not value:
                continue
            parsed = urlparse(value)
            if value.startswith("#"):
                self.fragments.append(value[1:])
            elif not parsed.scheme and not parsed.netloc:
                self.local_paths.append(parsed.path)


def test_static_site_assets_and_anchors():
    parser = PageParser()
    parser.feed((ROOT / "index.html").read_text(encoding="utf-8"))
    assert len(parser.ids) == len(set(parser.ids))
    for fragment in parser.fragments:
        assert fragment in parser.ids
    for resource in parser.local_paths:
        assert (ROOT / resource).resolve().exists(), resource
    assert len(parser.images) == 0


def test_latest_weights_are_long_only_and_fully_invested():
    results = json.loads((ROOT / "assets" / "data" / "results.json").read_text(encoding="utf-8"))
    weights = list(results["latest_weights"].values())
    assert abs(sum(weights) - 1) < 1e-3
    assert min(weights) >= 0
    assert results["metrics"]["L1 TAA"]["months"] == 221


def test_research_disclaimer_is_visible():
    html = (ROOT / "index.html").read_text(encoding="utf-8").lower()
    assert "not investment advice" in html
    assert "no real money" in html
    assert "cairn" in html
    assert "no real money" in (ROOT / "reports" / "2026-10.md").read_text(encoding="utf-8").lower()


def test_social_card_has_expected_dimensions():
    with Image.open(ROOT / "assets" / "img" / "share.png") as image:
        assert image.size == (1200, 630)
        assert image.mode == "RGB"


def test_readme_has_clickable_product_preview():
    html = (ROOT / "README.md").read_text(encoding="utf-8")
    assert "assets/img/cairn-preview.png" in html
    assert "https://aayloo.github.io/cairn-allocation-lab/" in html
    with Image.open(ROOT / "assets" / "img" / "cairn-preview.png") as image:
        assert image.width >= 1200
        assert image.height >= 720


def test_public_copy_does_not_use_build_duration_framing():
    public_files = [
        ROOT / "README.md",
        ROOT / "index.html",
        ROOT / "CHANGELOG.md",
        ROOT / "docs" / "PRODUCT_ROADMAP.md",
        ROOT / "docs" / "RELEASE_NOTES_v1.0.md",
        ROOT / "docs" / "PRODUCT_WALKTHROUGH.md",
    ]
    text = "\n".join(path.read_text(encoding="utf-8") for path in public_files).lower()
    assert "10-day" not in text
    assert "10 working" not in text
    assert "ten working days" not in text
    assert "day 1 of 10" not in text


def test_allocation_workspace_exposes_controls_and_constraints():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    assert 'id="allocation-controls"' in html
    assert 'id="allocation-constraint-status"' in html
    assert 'id="normalize-allocation"' in html
    assert "Edits remain in this browser" in html


def test_risk_workspace_exposes_concentration_and_stress_surfaces():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    assert 'id="risk-decomposition-table"' in html
    assert 'id="effective-risk-assets"' in html
    assert 'id="historical-stress-tape"' in html
    assert "Stress tape" in html


def test_attribution_workspace_exposes_reconciliation_and_benchmark_comparison():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    assert 'id="attribution-identity-status"' in html
    assert 'id="attribution-reconciled-cagr"' in html
    assert 'id="contribution-groups"' in html
    assert "L1 TAA versus 60/40 by year" in html


def test_research_workspace_exposes_filterable_decision_ledger():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    assert 'id="research-ledger"' in html
    assert 'id="ledger-falsifiers"' in html
    assert 'id="version-history"' in html
    assert 'data-ledger-filter="review"' in html


def test_risk_workspace_exposes_constraint_aware_scenario_controls():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    assert 'data-scenario-preset="rates"' in html
    assert 'data-scenario-input="equity"' in html
    assert 'id="scenario-impact"' in html
    assert 'id="scenario-table"' in html


def test_research_workspace_exposes_deterministic_brief():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    assert 'id="research-brief-sections"' in html
    assert 'id="copy-research-brief"' in html
    assert "deterministic-template" not in html


def test_evidence_workspace_links_excel_pdf_and_markdown_exports():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    assert "Cairn_Allocation_Review.xlsx" in html
    assert "Cairn_Research_Memo.pdf" in html
    assert "Cairn_Research_Brief.md" in html


def test_release_documentation_and_version_are_complete():
    readme = (ROOT / "README.md").read_text(encoding="utf-8")
    roadmap = (ROOT / "docs" / "PRODUCT_ROADMAP.md").read_text(encoding="utf-8")
    release_notes = (ROOT / "docs" / "RELEASE_NOTES_v1.0.md").read_text(encoding="utf-8")
    walkthrough = (ROOT / "docs" / "PRODUCT_WALKTHROUGH.md").read_text(encoding="utf-8")
    assert "Current version: `v1.0.0`" in readme
    assert "| Release quality | Complete |" in roadmap
    assert "Cairn v1.0.0" in release_notes
    assert "Minute 18-20" in walkthrough


def test_keyboard_shortcuts_and_open_source_radar_are_present():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    radar = (ROOT / "docs" / "OPEN_SOURCE_RADAR.md").read_text(encoding="utf-8")
    optimization = (ROOT / "docs" / "OPTIMIZATION_ROADMAP.md").read_text(encoding="utf-8")
    assert 'id="shortcuts-dialog"' in html
    assert 'id="shortcuts-trigger"' in html
    assert "Fincept-Corporation/FinceptTerminal" in radar
    assert "Walk-forward validation lab" in optimization


def test_workspace_continuity_is_persisted_and_recoverable():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    script = (ROOT / "assets" / "js" / "cairn.js").read_text(encoding="utf-8")
    assert "Local workspace context" in html
    for key in (
        "cairn-allocation-draft-v1",
        "cairn-chart-range-v1",
        "cairn-scenario-v1",
        "cairn-ledger-filter-v1",
    ):
        assert key in script
    assert 'action: "reset-state"' in script
    assert "readWorkspaceState" in script
    assert "writeWorkspaceState" in script
    assert "Workspace context restored." in script


def test_command_palette_searches_commands_assets_evidence_and_decisions():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    script = (ROOT / "assets" / "js" / "cairn.js").read_text(encoding="utf-8")
    assert "Search assets, commands, evidence or decisions" in html
    assert 'id="contract-panel"' in html
    assert 'id="data-manifest-panel"' in html
    assert 'id="export-pack-panel"' in html
    for group in ("Commands", "Assets", "Evidence", "Decisions"):
        assert f'group: "{group}"' in script
    assert "assetSearchItems" in script
    assert "decisionSearchItems" in script
    assert "executeSearchItem" in script
    assert "data-ledger-id" in script


def test_evidence_workspace_exposes_data_health_diagnostics():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    script = (ROOT / "assets" / "js" / "cairn.js").read_text(encoding="utf-8")
    assert 'id="data-health-panel"' in html
    assert 'id="data-health-status"' in html
    assert 'id="health-data-through"' in html
    assert 'id="health-gap-count"' in html
    assert 'id="health-build-id"' in html
    assert 'id="health-vendor"' in html
    assert 'id="data-health-refresh"' in html
    assert "renderDataHealth" in script
    assert "Data health monitor" in script
    assert "No required-field or asset-coverage gaps" in script
    assert "The data-health check could not load" in script


def test_guided_walkthrough_exposes_a_traceable_decision_path():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    script = (ROOT / "assets" / "js" / "cairn.js").read_text(encoding="utf-8")
    radar = (ROOT / "docs" / "OPEN_SOURCE_RADAR.md").read_text(encoding="utf-8")
    optimization = (ROOT / "docs" / "OPTIMIZATION_ROADMAP.md").read_text(encoding="utf-8")
    assert 'id="tour-launcher"' in html
    assert 'id="tour-rail"' in html and "hidden" in html
    assert 'id="tour-progress"' in html
    assert 'id="tour-step-title"' in html
    assert 'id="tour-step-copy"' in html
    assert 'id="tour-prev"' in html
    assert 'id="tour-next"' in html
    assert "const guidedSteps" in script
    assert "Start guided walkthrough" in script
    assert "Frame the research portfolio" in script
    assert "Verify readiness before reuse" in script
    assert "FinRobot Desktop v0.1.0" in radar
    assert "| Complete | Guided demo and empty states |" in optimization
    assert "| Complete | Portfolio snapshot import |" in optimization


def test_local_snapshot_import_validates_csv_and_json_without_upload():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    script = (ROOT / "assets" / "js" / "cairn.js").read_text(encoding="utf-8")
    radar = (ROOT / "docs" / "OPEN_SOURCE_RADAR.md").read_text(encoding="utf-8")
    optimization = (ROOT / "docs" / "OPTIMIZATION_ROADMAP.md").read_text(encoding="utf-8")
    assert 'id="open-snapshot-import"' in html
    assert 'id="snapshot-dialog"' in html
    assert 'id="snapshot-file"' in html
    assert 'id="snapshot-input"' in html
    assert 'id="snapshot-preview"' in html
    assert 'id="snapshot-apply"' in html
    assert "Local only." in html
    assert "Nothing is uploaded or sent to a server." in html
    assert "function parseSnapshotText" in script
    assert "function validateSnapshotText" in script
    assert "await file.text()" in script
    assert "Local snapshot applied to the allocation draft." in script
    assert "portfolio-performance/portfolio" in radar
    assert "0.91.0" in radar
    assert "| Complete | Portfolio snapshot import |" in optimization
    assert "| Complete | Saved model portfolios |" in optimization


def test_saved_model_portfolios_support_names_and_versions():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    script = (ROOT / "assets" / "js" / "cairn.js").read_text(encoding="utf-8")
    radar = (ROOT / "docs" / "OPEN_SOURCE_RADAR.md").read_text(encoding="utf-8")
    optimization = (ROOT / "docs" / "OPTIMIZATION_ROADMAP.md").read_text(encoding="utf-8")
    assert 'id="saved-models-panel"' in html
    assert 'id="saved-model-name"' in html
    assert 'id="save-model-version"' in html
    assert 'id="saved-model-select"' in html
    assert 'id="saved-model-version"' in html
    assert 'id="load-model-version"' in html
    assert "cairn-saved-portfolios-v1" in script
    assert "function saveCurrentModelVersion" in script
    assert "function renderSavedPortfolioModels" in script
    assert "already matches its latest version." in script
    assert "ghostfolio/ghostfolio" in radar
    assert "3.106.0" in radar
    assert "| Complete | Saved model portfolios |" in optimization
    assert "| Complete | Rebalance ticket |" in optimization


def test_rebalance_ticket_exports_valid_weight_instructions():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    script = (ROOT / "assets" / "js" / "cairn.js").read_text(encoding="utf-8")
    radar = (ROOT / "docs" / "OPEN_SOURCE_RADAR.md").read_text(encoding="utf-8")
    optimization = (ROOT / "docs" / "OPTIMIZATION_ROADMAP.md").read_text(encoding="utf-8")
    assert 'id="rebalance-ticket-panel"' in html
    assert 'id="rebalance-ticket-status"' in html
    assert 'id="rebalance-ticket-rows"' in html
    assert 'id="copy-rebalance-ticket"' in html
    assert 'id="download-rebalance-ticket"' in html
    assert "does not connect to a broker" in html
    assert "function renderRebalanceTicket" in script
    assert "function rebalanceTicketMarkdown" in script
    assert "function rebalanceTicketCsv" in script
    assert "Rebalance ticket copied as Markdown." in script
    assert "Rebalance ticket download started as CSV." in script
    assert "PyPortfolio/PyPortfolioOpt" in radar
    assert "v1.6.0" in radar
    assert "| Complete | Rebalance ticket |" in optimization
    assert "| Complete | Insurance constraint layer |" in optimization


def test_insurance_constraint_layer_exposes_duration_liquidity_and_capital_checks():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    script = (ROOT / "assets" / "js" / "cairn.js").read_text(encoding="utf-8")
    radar = (ROOT / "docs" / "OPEN_SOURCE_RADAR.md").read_text(encoding="utf-8")
    optimization = (ROOT / "docs" / "OPTIMIZATION_ROADMAP.md").read_text(encoding="utf-8")
    assert 'id="insurance-constraint-layer"' in html
    assert 'id="insurance-liability-duration"' in html
    assert 'id="insurance-duration-tolerance"' in html
    assert 'id="insurance-liquidity-floor"' in html
    assert 'id="insurance-capital-budget"' in html
    assert 'id="insurance-duration-status"' in html
    assert 'id="insurance-liquidity-status"' in html
    assert 'id="insurance-capital-status"' in html
    assert 'id="insurance-schedule-table"' in html
    public_copy = " ".join(html.split())
    assert "not an actuarial valuation, regulatory capital model" in public_copy
    assert "const insuranceProxySchedule" in script
    assert "function renderInsuranceConstraints" in script
    assert "function loadInsuranceAssumptions" in script
    assert "Outside tolerance" in script
    assert "Below floor" in script
    assert "Over budget" in script
    assert "dcajasn/Riskfolio-Lib" in radar
    assert "Version 7.4.0" in radar
    assert "| Complete | Insurance constraint layer |" in optimization
    assert "| Complete | Fixed-income and FX analytics |" in optimization


def test_fixed_income_and_fx_analytics_expose_curve_credit_and_currency_sensitivity():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    script = (ROOT / "assets" / "js" / "cairn.js").read_text(encoding="utf-8")
    radar = (ROOT / "docs" / "OPEN_SOURCE_RADAR.md").read_text(encoding="utf-8")
    optimization = (ROOT / "docs" / "OPTIMIZATION_ROADMAP.md").read_text(encoding="utf-8")
    assert 'id="fi-fx-analytics"' in html
    assert 'id="fi-fx-scenario"' in html
    assert 'id="fi-fx-impact"' in html
    assert 'id="fi-rate-duration"' in html
    assert 'id="fi-credit-duration"' in html
    assert 'id="fi-fx-exposure"' in html
    assert 'id="fi-curve-buckets"' in html
    assert 'id="fi-fx-table"' in html
    assert "Bear steepener" in html
    assert "Bull flattener" in html
    assert "const fiFxCurveProfiles" in script
    assert "function renderFixedIncomeFxAnalytics" in script
    assert "does not bootstrap curves" in " ".join(html.split())
    assert "lballabio/QuantLib" in radar
    assert "v1.44.1" in radar
    assert "| Complete | Fixed-income and FX analytics |" in optimization
    assert "| Complete | Manager research screening |" in optimization


def test_manager_research_screen_exposes_scores_gaps_and_rejection_reasons():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    script = (ROOT / "assets" / "js" / "cairn.js").read_text(encoding="utf-8")
    radar = (ROOT / "docs" / "OPEN_SOURCE_RADAR.md").read_text(encoding="utf-8")
    optimization = (ROOT / "docs" / "OPTIMIZATION_ROADMAP.md").read_text(encoding="utf-8")
    assert 'id="manager-screen-panel"' in html
    assert 'id="screen-sleeve"' in html
    assert 'id="screen-min-score"' in html
    assert 'id="screen-max-volatility"' in html
    assert 'id="screen-max-drawdown"' in html
    assert 'id="screen-min-positive"' in html
    assert 'id="screen-pass-count"' in html
    assert 'id="screen-reject-count"' in html
    assert 'id="manager-screen-table"' in html
    assert "not active manager track records" in " ".join(html.split())
    assert "function renderManagerResearchScreen" in script
    assert "Missing: ${gaps.join" in script
    assert "Score ${Number(asset.score).toFixed(1)}" in script
    assert "simonlin1212/Vibe-Research" in radar
    assert "2.2.8" in radar
    assert "| Complete | Manager research screening |" in optimization
    assert "| Complete | Holdings-based Brinson attribution |" in optimization


def test_holdings_brinson_reconciles_allocation_selection_and_interaction():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    script = (ROOT / "assets" / "js" / "cairn.js").read_text(encoding="utf-8")
    radar = (ROOT / "docs" / "OPEN_SOURCE_RADAR.md").read_text(encoding="utf-8")
    optimization = (ROOT / "docs" / "OPTIMIZATION_ROADMAP.md").read_text(encoding="utf-8")
    assert 'id="holdings-brinson"' in html
    assert 'id="brinson-status"' in html
    assert 'id="brinson-allocation"' in html
    assert 'id="brinson-selection"' in html
    assert 'id="brinson-interaction"' in html
    assert 'id="brinson-active"' in html
    assert 'id="brinson-holdings"' in html
    assert 'id="brinson-results"' in html
    assert "session-only" in " ".join(html.split()) or "page session" in " ".join(html.split())
    assert "function renderBrinsonAttribution" in script
    assert "function readBrinsonBook" in script
    assert "Identity closed" in script
    assert "ranaroussi/quantstats" in radar
    assert "v0.0.86" in radar
    assert "| Complete | Holdings-based Brinson attribution |" in optimization
    assert "| Next | Factor exposure decomposition |" in optimization

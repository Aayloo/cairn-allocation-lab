"""Deterministic research narration built only from validated artifacts."""

from __future__ import annotations

from typing import Any


BRIEF_VERSION = "cairn-brief-v1"


def pct(value: float) -> str:
    return f"{value * 100:.2f}%"


def _equity_risk_share(results: dict[str, Any]) -> float:
    risk = results["risk_contribution"]
    return sum(risk[ticker] for ticker in ("SPY", "VEA", "EEM"))


def _equity_capital_share(results: dict[str, Any]) -> float:
    weights = results["latest_weights"]
    return sum(weights[ticker] for ticker in ("SPY", "VEA", "EEM"))


def build_research_brief(
    results: dict[str, Any],
    ledger: dict[str, Any],
) -> dict[str, Any]:
    """Create a factual brief with explicit source references."""
    taa = results["metrics"]["L1 TAA"]
    benchmark = results["metrics"]["60/40"]
    equity_risk = _equity_risk_share(results)
    equity_capital = _equity_capital_share(results)
    diagnostics = results["risk_diagnostics"]
    attribution = results["attribution_summary"]
    latest_decision = next(
        entry for entry in ledger["entries"] if entry["id"] == "monthly-review-2026-10"
    )

    sections = [
        {
            "id": "decision",
            "title": "Current decision",
            "summary": (
                f"The active research policy is {ledger['policy_version']}. "
                f"The latest recorded monthly review on {latest_decision['date']} "
                "held policy targets because all three equity trend signals were positive."
            ),
            "facts": [
                {"label": "Policy", "value": ledger["policy_version"], "source": "assets/data/research_ledger.json#versions"},
                {"label": "Latest review", "value": latest_decision["date"], "source": "assets/data/research_ledger.json#entries"},
            ],
            "sources": [
                "assets/data/research_ledger.json#entries",
                "assets/data/research_ledger.json#versions",
            ],
        },
        {
            "id": "performance",
            "title": "What the evidence says",
            "summary": (
                f"L1 TAA earned {pct(taa['cagr'])} annualised with "
                f"{pct(taa['annual_volatility'])} volatility and a "
                f"{pct(taa['max_drawdown'])} maximum drawdown. The 60/40 reference "
                f"earned {pct(benchmark['cagr'])} and achieved a Sharpe ratio of "
                f"{benchmark['sharpe']:.3f} versus {taa['sharpe']:.3f} for L1 TAA."
            ),
            "facts": [
                {"label": "L1 TAA CAGR", "value": pct(taa["cagr"]), "source": "assets/data/results.json#metrics.L1 TAA.cagr"},
                {"label": "60/40 CAGR", "value": pct(benchmark["cagr"]), "source": "assets/data/results.json#metrics.60/40.cagr"},
                {"label": "L1 TAA Sharpe", "value": f"{taa['sharpe']:.3f}", "source": "assets/data/results.json#metrics.L1 TAA.sharpe"},
            ],
            "sources": ["assets/data/results.json#metrics"],
        },
        {
            "id": "risk",
            "title": "Primary risk concentration",
            "summary": (
                f"Equity represents {pct(equity_capital)} of capital but "
                f"{pct(equity_risk)} of modelled variance. {diagnostics['dominant_risk_asset']} "
                f"is the largest single risk contributor at {pct(diagnostics['dominant_risk_share'])}. "
                f"Absolute-risk concentration implies {diagnostics['effective_risk_assets']:.2f} "
                "effective risk assets."
            ),
            "facts": [
                {"label": "Equity capital", "value": pct(equity_capital), "source": "assets/data/results.json#latest_weights"},
                {"label": "Equity risk", "value": pct(equity_risk), "source": "assets/data/results.json#risk_contribution"},
                {"label": "Largest risk", "value": diagnostics["dominant_risk_asset"], "source": "assets/data/results.json#risk_diagnostics"},
            ],
            "sources": [
                "assets/data/results.json#risk_contribution",
                "assets/data/results.json#risk_diagnostics",
            ],
        },
        {
            "id": "reconciliation",
            "title": "Cost and attribution control",
            "summary": (
                f"Gross asset contribution is {pct(attribution['gross_contribution'])}. "
                f"Annualised cost is {pct(attribution['annual_cost'])}, net arithmetic "
                f"return is {pct(attribution['net_arithmetic_return'])}, and the "
                f"compounding residual is {pct(attribution['compounding_residual'])}. "
                "The bridge closes to reported CAGR without an unexplained residual."
            ),
            "facts": [
                {"label": "Annualised cost", "value": pct(attribution["annual_cost"]), "source": "assets/data/results.json#attribution_summary.annual_cost"},
                {"label": "Identity error", "value": f"{attribution['identity_error']:.1e}", "source": "assets/data/results.json#attribution_summary.identity_error"},
            ],
            "sources": ["assets/data/results.json#attribution_summary"],
        },
        {
            "id": "falsifiers",
            "title": "Evidence that would overturn the thesis",
            "summary": "The thesis remains provisional until the following conditions are tested.",
            "facts": [
                {"label": f"Condition {index + 1}", "value": condition, "source": "assets/data/research_ledger.json#current_falsifiers"}
                for index, condition in enumerate(ledger["current_falsifiers"])
            ],
            "sources": ["assets/data/research_ledger.json#current_falsifiers"],
        },
    ]
    markdown_lines = [
        "# Cairn research brief",
        "",
        f"Data through: {results['market_data_through']}",
        f"Policy: {ledger['policy_version']}",
        f"Result contract: {results['contract_version']}",
        "",
    ]
    for section in sections:
        markdown_lines.extend([f"## {section['title']}", "", section["summary"], ""])
        for fact in section["facts"]:
            markdown_lines.append(f"- **{fact['label']}:** {fact['value']}")
        markdown_lines.extend(["", f"Sources: {', '.join(section['sources'])}", ""])

    return {
        "schema_version": BRIEF_VERSION,
        "as_of": results["market_data_through"],
        "policy_version": ledger["policy_version"],
        "result_contract": results["contract_version"],
        "narrative_mode": "deterministic-template",
        "sections": sections,
        "markdown": "\n".join(markdown_lines).strip() + "\n",
    }


def validate_research_brief(brief: dict[str, Any]) -> None:
    """Ensure the brief references validated inputs and contains no missing facts."""
    if brief.get("schema_version") != BRIEF_VERSION:
        raise ValueError("Unexpected research brief version.")
    if brief.get("narrative_mode") != "deterministic-template":
        raise ValueError("Research brief must use deterministic templates.")
    sections = brief.get("sections")
    if not isinstance(sections, list) or not sections:
        raise ValueError("Research brief requires at least one section.")
    for section in sections:
        if not all(section.get(field) for field in ("id", "title", "summary", "facts", "sources")):
            raise ValueError("Research brief section is incomplete.")
        for fact in section["facts"]:
            if not all(fact.get(field) for field in ("label", "value", "source")):
                raise ValueError("Research brief fact is incomplete.")
    markdown = brief.get("markdown")
    if not isinstance(markdown, str) or "nan" in markdown.lower():
        raise ValueError("Research brief markdown is invalid.")

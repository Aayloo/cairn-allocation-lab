"""Deterministic linear scenario analysis for the public portfolio."""

from __future__ import annotations

import pandas as pd


SCENARIO_MODEL_VERSION = "cairn-scenario-v1"


def build_scenario_model(tickers: list[str]) -> dict[str, object]:
    """Define explicit, illustrative linear sensitivities for each asset sleeve."""
    specifications = {
        "SPY": {"equity_beta": 1.0, "duration_years": 0.0, "spread_duration": 0.0},
        "VEA": {"equity_beta": 1.0, "duration_years": 0.0, "spread_duration": 0.0},
        "EEM": {"equity_beta": 1.0, "duration_years": 0.0, "spread_duration": 0.0},
        "IEF": {"equity_beta": 0.0, "duration_years": 7.5, "spread_duration": 0.0},
        "LQD": {"equity_beta": 0.0, "duration_years": 7.0, "spread_duration": 6.0},
        "GLD": {"equity_beta": 0.0, "duration_years": 0.0, "spread_duration": 0.0},
        "DBC": {"equity_beta": 0.0, "duration_years": 0.0, "spread_duration": 0.0},
        "BIL": {"equity_beta": 0.0, "duration_years": 0.1, "spread_duration": 0.0},
    }
    assets = {
        ticker: {**specifications[ticker], "fx_exposure": 1.0}
        for ticker in tickers
    }
    return {
        "version": SCENARIO_MODEL_VERSION,
        "assumption_basis": "Illustrative linear sensitivities; not security-level pricing models.",
        "portfolio_weights": "current public paper-portfolio weights",
        "assets": assets,
        "limitations": [
            "Duration and spread sensitivities are fixed assumptions.",
            "No convexity, liquidity, tax, financing or second-order cross-asset effects.",
            "FX exposure is unhedged because every public proxy is USD-denominated.",
        ],
    }


def run_linear_scenario(
    weights: pd.Series,
    model: dict[str, object],
    *,
    equity_shock: float,
    rate_bps: float,
    credit_bps: float,
    fx_shock: float,
) -> dict[str, object]:
    """Apply explicit shocks to current weights and return asset contributions."""
    assumptions = model["assets"]
    rate_shock = rate_bps / 10_000
    credit_shock = credit_bps / 10_000
    contributions = {}
    for ticker, weight in weights.items():
        spec = assumptions[ticker]
        equity_component = float(spec["equity_beta"]) * equity_shock
        rate_component = -float(spec["duration_years"]) * rate_shock
        credit_component = -float(spec["spread_duration"]) * credit_shock
        local_return = equity_component + rate_component + credit_component
        fx_return = fx_shock * float(spec["fx_exposure"])
        total_return = (1 + local_return) * (1 + fx_return) - 1
        contributions[ticker] = {
            "weight": float(weight),
            "local_return": local_return,
            "fx_effect": total_return - local_return,
            "total_return": total_return,
            "contribution": float(weight) * total_return,
            "equity_effect": equity_component,
            "rate_effect": rate_component,
            "credit_effect": credit_component,
        }

    portfolio_return = sum(item["contribution"] for item in contributions.values())
    driver = min(contributions, key=lambda ticker: contributions[ticker]["contribution"])
    return {
        "portfolio_impact": portfolio_return,
        "largest_contributor": driver,
        "assets": contributions,
    }

from __future__ import annotations

import pandas as pd
import pytest

from l1.scenario import build_scenario_model, run_linear_scenario


TICKERS = ["SPY", "VEA", "EEM", "IEF", "LQD", "GLD", "DBC", "BIL"]


def weights() -> pd.Series:
    return pd.Series(
        {
            "SPY": 0.2,
            "VEA": 0.1,
            "EEM": 0.1,
            "IEF": 0.2,
            "LQD": 0.15,
            "GLD": 0.1,
            "DBC": 0.05,
            "BIL": 0.1,
        }
    )


def test_zero_shock_preserves_portfolio_value():
    result = run_linear_scenario(
        weights(),
        build_scenario_model(TICKERS),
        equity_shock=0,
        rate_bps=0,
        credit_bps=0,
        fx_shock=0,
    )
    assert result["portfolio_impact"] == pytest.approx(0)
    assert all(abs(item["total_return"]) < 1e-12 for item in result["assets"].values())


def test_rate_shock_uses_explicit_duration_assumptions():
    result = run_linear_scenario(
        weights(),
        build_scenario_model(TICKERS),
        equity_shock=0,
        rate_bps=100,
        credit_bps=0,
        fx_shock=0,
    )
    assert result["assets"]["IEF"]["rate_effect"] == pytest.approx(-0.075)
    assert result["assets"]["SPY"]["rate_effect"] == 0
    assert result["portfolio_impact"] < 0


def test_credit_and_fx_shocks_apply_to_expected_assets():
    model = build_scenario_model(TICKERS)
    credit = run_linear_scenario(
        weights(),
        model,
        equity_shock=0,
        rate_bps=0,
        credit_bps=150,
        fx_shock=0,
    )
    fx = run_linear_scenario(
        weights(),
        model,
        equity_shock=0,
        rate_bps=0,
        credit_bps=0,
        fx_shock=0.05,
    )
    assert credit["assets"]["LQD"]["credit_effect"] == pytest.approx(-0.09)
    assert credit["assets"]["IEF"]["credit_effect"] == 0
    assert fx["portfolio_impact"] == pytest.approx(0.05)

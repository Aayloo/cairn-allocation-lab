"""Build the reproducible multi-asset shadow-portfolio case."""

from __future__ import annotations

import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from l1.attribution import (
    group_contributions,
    reconcile_attribution,
    yearly_returns_by_strategy,
)
from l1.analytics import (
    PALETTE,
    save_allocation,
    save_allocation_history,
    save_attribution,
    save_drawdown,
    save_performance,
    save_risk_return_map,
    save_risk_contribution,
)
from l1.backtest import build_targets, make_research_frame, simulate, summarize
from l1.contract import CONTRACT_VERSION, validate_results, write_artifact_contract
from l1.data import load_prices, write_data_manifest
from l1.explain import build_research_brief, validate_research_brief
from l1.exports import public_artifact_paths
from l1.ledger import validate_research_ledger
from l1.risk import concentration_summary, risk_to_capital
from l1.scenario import build_scenario_model


def constant_targets(
    weights: dict[str, float],
    index: pd.Index,
) -> pd.DataFrame:
    return pd.DataFrame([weights] * len(index), index=index, dtype=float)


def latest_signals(monthly_prices: pd.DataFrame, lookback: int) -> pd.Series:
    return monthly_prices[["SPY", "VEA", "EEM"]].pct_change(lookback).iloc[-1]


PROXY_SLEEVES = {
    "SPY": "Equity",
    "VEA": "Equity",
    "EEM": "Equity",
    "IEF": "Duration & credit",
    "LQD": "Duration & credit",
    "GLD": "Real assets",
    "DBC": "Real assets",
    "BIL": "Cash",
}


def build_proxy_screening(
    monthly_prices: pd.DataFrame,
    returns: pd.DataFrame,
    tickers: list[str],
) -> dict:
    """Compute transparent per-proxy research metrics from the public sample."""
    assets: dict[str, dict] = {}
    for ticker in tickers:
        series = returns[ticker].dropna()
        nav = (1 + series).cumprod()
        volatility = float(series.std(ddof=0) * np.sqrt(12))
        cagr = float(nav.iloc[-1] ** (12 / len(series)) - 1)
        return_to_volatility = float((series.mean() * 12) / volatility) if volatility else None
        max_drawdown = float((nav / nav.cummax() - 1).min())
        rolling_12m = (nav / nav.shift(12) - 1).dropna()
        positive_12m_rate = float((rolling_12m > 0).mean()) if len(rolling_12m) else None
        latest_10m_trend = float(monthly_prices[ticker].pct_change(10).iloc[-1])
        metrics = {
            "cagr": round(cagr, 4),
            "annual_volatility": round(volatility, 4),
            "return_to_volatility": round(return_to_volatility, 4),
            "max_drawdown": round(max_drawdown, 4),
            "positive_12m_rate": round(positive_12m_rate, 4),
            "latest_10m_trend": round(latest_10m_trend, 4),
        }
        assets[ticker] = {
            "sleeve": PROXY_SLEEVES[ticker],
            "process": "Passive public-market ETF proxy",
            "start": str(series.index.min().date()),
            "end": str(series.index.max().date()),
            "history_months": int(len(series)),
            **metrics,
            "data_gaps": [key for key, value in metrics.items() if value is None],
        }

    return_to_vol = [asset["return_to_volatility"] for asset in assets.values()]
    drawdowns = [asset["max_drawdown"] for asset in assets.values()]
    rtv_span = max(return_to_vol) - min(return_to_vol)
    drawdown_span = max(drawdowns) - min(drawdowns)
    for asset in assets.values():
        risk_percentile = (
            (asset["return_to_volatility"] - min(return_to_vol)) / rtv_span
            if rtv_span
            else 0.0
        )
        drawdown_percentile = (
            (asset["max_drawdown"] - min(drawdowns)) / drawdown_span
            if drawdown_span
            else 0.0
        )
        consistency = asset["positive_12m_rate"] or 0.0
        components = {
            "risk_efficiency_percentile": risk_percentile,
            "drawdown_resilience_percentile": drawdown_percentile,
            "consistency": consistency,
        }
        asset["score_components"] = {
            key: round(value, 4) for key, value in components.items()
        }
        asset["score"] = round(
            100
            * (
                0.35 * risk_percentile
                + 0.35 * drawdown_percentile
                + 0.30 * consistency
            ),
            1,
        )

    return {
        "version": "cairn-proxy-screen-v1",
        "window_start": str(returns.index.min().date()),
        "window_end": str(returns.index.max().date()),
        "months": int(len(returns)),
        "methodology": (
            "Cross-sectional 0-100 score: 35% return-to-volatility percentile, "
            "35% drawdown-resilience percentile and 30% positive rolling 12-month rate."
        ),
        "limitations": [
            "Scores are relative to this eight-proxy public universe, not an absolute manager rating.",
            "The proxies are passive ETFs and cannot establish active manager skill.",
            "CAGR, volatility and drawdown use HKD-translated monthly returns after the evaluation start.",
        ],
        "assets": assets,
    }


BRINSON_GROUPS = {
    "Equity": ["SPY", "VEA", "EEM"],
    "Duration & credit": ["IEF", "LQD"],
    "Real assets": ["GLD", "DBC"],
    "Cash": ["BIL"],
}


def build_holdings_brinson(
    portfolio_weights: dict[str, float],
    benchmark_weights: dict[str, float],
    returns: pd.DataFrame,
    tickers: list[str],
) -> dict:
    """Compute single-period holdings-based Brinson effects on mean monthly returns."""
    asset_returns = {ticker: float(returns[ticker].mean()) for ticker in tickers}
    portfolio = {ticker: float(portfolio_weights.get(ticker, 0.0)) for ticker in tickers}
    benchmark = {ticker: float(benchmark_weights.get(ticker, 0.0)) for ticker in tickers}
    portfolio_return = sum(portfolio[ticker] * asset_returns[ticker] for ticker in tickers)
    benchmark_return = sum(benchmark[ticker] * asset_returns[ticker] for ticker in tickers)
    active_return = portfolio_return - benchmark_return

    rows: dict[str, dict] = {}
    allocation_total = 0.0
    selection_total = 0.0
    interaction_total = 0.0
    for group, members in BRINSON_GROUPS.items():
        portfolio_group_weight = sum(portfolio[ticker] for ticker in members)
        benchmark_group_weight = sum(benchmark[ticker] for ticker in members)
        portfolio_group_return = (
            sum(portfolio[ticker] * asset_returns[ticker] for ticker in members)
            / portfolio_group_weight
            if portfolio_group_weight > 1e-12
            else 0.0
        )
        benchmark_group_return = (
            sum(benchmark[ticker] * asset_returns[ticker] for ticker in members)
            / benchmark_group_weight
            if benchmark_group_weight > 1e-12
            else 0.0
        )
        allocation = (
            (portfolio_group_weight - benchmark_group_weight)
            * (benchmark_group_return - benchmark_return)
        )
        selection = benchmark_group_weight * (
            portfolio_group_return - benchmark_group_return
        )
        interaction = (portfolio_group_weight - benchmark_group_weight) * (
            portfolio_group_return - benchmark_group_return
        )
        total = allocation + selection + interaction
        allocation_total += allocation
        selection_total += selection
        interaction_total += interaction
        rows[group] = {
            "portfolio_weight": round(portfolio_group_weight, 6),
            "benchmark_weight": round(benchmark_group_weight, 6),
            "portfolio_return": round(portfolio_group_return, 6),
            "benchmark_return": round(benchmark_group_return, 6),
            "allocation": round(allocation, 6),
            "selection": round(selection, 6),
            "interaction": round(interaction, 6),
            "total": round(total, 6),
        }

    reconciliation_error = (
        allocation_total + selection_total + interaction_total - active_return
    )
    return {
        "version": "cairn-brinson-v1",
        "basis": "Single-period arithmetic Brinson on full-sample mean monthly returns",
        "start": str(returns.index.min().date()),
        "end": str(returns.index.max().date()),
        "months": int(len(returns)),
        "groups": BRINSON_GROUPS,
        "asset_returns": {
            ticker: round(value, 6) for ticker, value in asset_returns.items()
        },
        "default_portfolio": portfolio,
        "default_benchmark": benchmark,
        "portfolio_return": round(portfolio_return, 6),
        "benchmark_return": round(benchmark_return, 6),
        "active_return": round(active_return, 6),
        "rows": rows,
        "totals": {
            "allocation": round(allocation_total, 6),
            "selection": round(selection_total, 6),
            "interaction": round(interaction_total, 6),
            "active_return": round(active_return, 6),
            "reconciliation_error": round(reconciliation_error, 10),
        },
        "limitations": [
            "Single-period arithmetic decomposition, not a compounded multi-period attribution.",
            "Uses each asset's full-sample average monthly return for illustration.",
            "Edits in the browser are session-only and are not uploaded or saved.",
        ],
    }


def main() -> None:
    config = json.loads((ROOT / "configs" / "policy_v1.json").read_text(encoding="utf-8"))
    ledger = json.loads(
        (ROOT / "assets" / "data" / "research_ledger.json").read_text(encoding="utf-8")
    )
    validate_research_ledger(ledger)
    tickers = list(config["tickers"])
    policy = config["policy_weights"]
    cost_bps = float(config["transaction_cost_bps"])
    scenario_model = build_scenario_model(tickers)

    raw = load_prices(ROOT / "data" / "public_prices.csv")
    monthly, returns = make_research_frame(
        raw,
        tickers,
        evaluation_start=config["evaluation_start"],
    )
    saa_targets, taa_targets = build_targets(
        monthly,
        policy,
        config["equity_sleeves"],
        config["trend_lookback_months"],
        config["tactical_equity_reduction"],
    )

    strategies = {
        "L1 SAA": saa_targets.loc[returns.index],
        "L1 TAA": taa_targets.loc[returns.index],
        "60/40": constant_targets(config["benchmark_weights"], returns.index),
        "Equal weight": constant_targets(
            {ticker: 1 / len(tickers) for ticker in tickers},
            returns.index,
        ),
    }

    histories: dict[str, pd.DataFrame] = {}
    contributions: dict[str, pd.DataFrame] = {}
    metrics: dict[str, dict] = {}
    for name, targets in strategies.items():
        history, attribution = simulate(returns, targets, cost_bps)
        histories[name] = history
        contributions[name] = attribution
        metrics[name] = summarize(history, name)

    taa_history = histories["L1 TAA"]
    taa_contributions = contributions["L1 TAA"]
    latest_weights = (
        taa_history.filter(like="end_")
        .iloc[-1]
        .rename(lambda value: value.removeprefix("end_"))
        .astype(float)
    )

    covariance = returns.tail(36).cov().loc[tickers, tickers]
    portfolio_variance = float(latest_weights @ covariance @ latest_weights)
    risk_contribution = (
        latest_weights * (covariance @ latest_weights) / portfolio_variance
    )
    risk_diagnostics = concentration_summary(latest_weights, risk_contribution)
    risk_diagnostics["risk_to_capital"] = risk_to_capital(latest_weights, risk_contribution)
    annual_contribution = taa_contributions.mean() * 12
    attribution_summary = reconcile_attribution(
        taa_history,
        annual_contribution,
        metrics["L1 TAA"]["cagr"],
    )
    contribution_groups = group_contributions(annual_contribution)
    yearly_strategy_returns = yearly_returns_by_strategy(histories)

    yearly_returns = yearly_strategy_returns["L1 TAA"]
    signals = latest_signals(monthly, int(config["trend_lookback_months"])).round(4)
    proxy_screening = build_proxy_screening(monthly, returns, tickers)
    holdings_brinson = build_holdings_brinson(
        latest_weights.to_dict(),
        config["benchmark_weights"],
        returns,
        tickers,
    )

    image_dir = ROOT / "assets" / "img"
    image_dir.mkdir(parents=True, exist_ok=True)
    save_performance(
        {name: history["nav"] for name, history in histories.items()},
        image_dir / "performance.png",
    )
    save_risk_return_map(metrics, image_dir / "risk-return.png")
    save_drawdown(
        {
            name: histories[name]["nav"] / histories[name]["nav"].cummax() - 1
            for name in ("L1 SAA", "L1 TAA", "60/40")
        },
        image_dir / "drawdown.png",
    )
    save_allocation(
        pd.Series(policy),
        latest_weights,
        image_dir / "allocation.png",
    )
    save_allocation_history(taa_history, image_dir / "allocation-history.png")
    save_risk_contribution(risk_contribution, image_dir / "risk-contribution.png")
    save_attribution(annual_contribution, image_dir / "return-attribution.png")

    data_dir = ROOT / "assets" / "data"
    data_dir.mkdir(parents=True, exist_ok=True)
    taa_history.to_csv(data_dir / "performance_history.csv", index_label="date")
    latest_weights.rename("weight").to_csv(
        data_dir / "latest_weights.csv",
        index_label="ticker",
    )
    risk_contribution.rename("risk_contribution").to_csv(
        data_dir / "risk_contributions.csv",
        index_label="ticker",
    )
    write_data_manifest(ROOT / "assets" / "data" / "data_manifest.json", raw, config)

    results = {
        "contract_version": CONTRACT_VERSION,
        "as_of": str(taa_history.index.max().date()),
        "market_data_through": str(raw.index.max().date()),
        "start": str(taa_history.index.min().date()),
        "version": config["version"],
        "frozen_on": config["frozen_on"],
        "base_currency": config["base_currency"],
        "cost_bps": cost_bps,
        "metrics": metrics,
        "latest_weights": latest_weights.round(4).to_dict(),
        "policy_weights": policy,
        "risk_contribution": risk_contribution.round(4).to_dict(),
        "risk_diagnostics": risk_diagnostics,
        "annual_return_contribution": annual_contribution.round(4).to_dict(),
        "attribution_summary": attribution_summary,
        "contribution_groups": contribution_groups,
        "signals": signals.to_dict(),
        "yearly_returns": yearly_returns,
        "yearly_returns_by_strategy": yearly_strategy_returns,
        "scenario_model": scenario_model,
        "proxy_screening": proxy_screening,
        "holdings_brinson": holdings_brinson,
        "ticker_labels": config["tickers"],
        "notes": {
            "return_basis": "Adjusted-close total return, translated from USD to HKD without hedging.",
            "rebalance": "Monthly rebalance; signals use information through the prior month-end.",
            "cost": f"{cost_bps} bps per unit of one-way turnover.",
            "classification": "Paper research portfolio; no real money or PnL.",
        },
    }
    validate_results(results)
    (data_dir / "results.json").write_text(
        json.dumps(results, indent=2) + "\n",
        encoding="utf-8",
    )
    (data_dir / "results.js").write_text(
        "window.PORTFOLIO_RESULTS = " + json.dumps(results, indent=2) + ";\n",
        encoding="utf-8",
    )
    research_brief = build_research_brief(results, ledger)
    validate_research_brief(research_brief)
    (data_dir / "brief.json").write_text(
        json.dumps(research_brief, indent=2) + "\n",
        encoding="utf-8",
    )
    write_artifact_contract(
        data_dir / "contract.json",
        ROOT,
        public_artifact_paths(ROOT),
    )
    print(json.dumps(results, indent=2))


if __name__ == "__main__":
    main()

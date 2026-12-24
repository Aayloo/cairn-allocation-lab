window.PORTFOLIO_RESULTS = {
  "contract_version": "cairn-results-v4",
  "as_of": "2026-10-31",
  "market_data_through": "2026-10-30",
  "start": "2008-06-30",
  "version": "policy_v1",
  "frozen_on": "2026-10-30",
  "base_currency": "HKD",
  "cost_bps": 10.0,
  "metrics": {
    "L1 SAA": {
      "label": "L1 SAA",
      "start": "2008-06-30",
      "end": "2026-10-31",
      "months": 221,
      "ending_nav": 2.8552,
      "cagr": 0.0586,
      "annual_volatility": 0.0868,
      "sharpe": 0.7019,
      "sortino": 0.9421,
      "max_drawdown": -0.2332,
      "average_turnover": 0.0114,
      "total_cost": 0.0025
    },
    "L1 TAA": {
      "label": "L1 TAA",
      "start": "2008-06-30",
      "end": "2026-10-31",
      "months": 221,
      "ending_nav": 2.5445,
      "cagr": 0.052,
      "annual_volatility": 0.0764,
      "sharpe": 0.7034,
      "sortino": 0.9023,
      "max_drawdown": -0.2332,
      "average_turnover": 0.0305,
      "total_cost": 0.0068
    },
    "60/40": {
      "label": "60/40",
      "start": "2008-06-30",
      "end": "2026-10-31",
      "months": 221,
      "ending_nav": 4.4364,
      "cagr": 0.0843,
      "annual_volatility": 0.096,
      "sharpe": 0.8936,
      "sortino": 1.185,
      "max_drawdown": -0.2556,
      "average_turnover": 0.009,
      "total_cost": 0.002
    },
    "Equal weight": {
      "label": "Equal weight",
      "start": "2008-06-30",
      "end": "2026-10-31",
      "months": 221,
      "ending_nav": 2.5549,
      "cagr": 0.0523,
      "annual_volatility": 0.094,
      "sharpe": 0.5903,
      "sortino": 0.7819,
      "max_drawdown": -0.2787,
      "average_turnover": 0.0124,
      "total_cost": 0.0027
    }
  },
  "latest_weights": {
    "SPY": 0.2011,
    "VEA": 0.0995,
    "EEM": 0.0936,
    "IEF": 0.2043,
    "LQD": 0.1531,
    "GLD": 0.0964,
    "DBC": 0.052,
    "BIL": 0.1
  },
  "policy_weights": {
    "SPY": 0.2,
    "VEA": 0.1,
    "EEM": 0.1,
    "IEF": 0.2,
    "LQD": 0.15,
    "GLD": 0.1,
    "DBC": 0.05,
    "BIL": 0.1
  },
  "risk_contribution": {
    "SPY": 0.2746,
    "VEA": 0.167,
    "EEM": 0.1672,
    "IEF": 0.1309,
    "LQD": 0.1302,
    "GLD": 0.139,
    "DBC": -0.0107,
    "BIL": 0.0019
  },
  "risk_diagnostics": {
    "capital_hhi": 0.1463,
    "effective_capital_assets": 6.84,
    "top3_capital_share": 0.5585,
    "risk_hhi_abs": 0.1771,
    "effective_risk_assets": 5.65,
    "top3_risk_share_abs": 0.5959,
    "dominant_risk_asset": "SPY",
    "dominant_risk_share": 0.2746,
    "negative_risk_assets": [
      "DBC"
    ],
    "risk_to_capital": {
      "SPY": 1.3654,
      "VEA": 1.6789,
      "EEM": 1.7868,
      "IEF": 0.6405,
      "LQD": 0.8502,
      "GLD": 1.4414,
      "DBC": -0.2066,
      "BIL": 0.0193
    }
  },
  "annual_return_contribution": {
    "SPY": 0.0211,
    "VEA": 0.0047,
    "EEM": 0.004,
    "IEF": 0.0059,
    "LQD": 0.0064,
    "GLD": 0.0094,
    "DBC": 0.0009,
    "BIL": 0.0017
  },
  "attribution_summary": {
    "gross_contribution": 0.054138,
    "annual_cost": 0.000367,
    "net_arithmetic_return": 0.053771,
    "compounding_residual": -0.001771,
    "reconciled_cagr": 0.052,
    "identity_error": -0.0
  },
  "contribution_groups": {
    "Equity": 0.029845,
    "Duration & credit": 0.012293,
    "Real assets": 0.010314,
    "Cash": 0.001686
  },
  "signals": {
    "SPY": 0.1465,
    "VEA": 0.1482,
    "EEM": 0.1619
  },
  "yearly_returns": {
    "2008": -0.179047,
    "2009": 0.132056,
    "2010": 0.124781,
    "2011": 0.024794,
    "2012": 0.08731,
    "2013": 0.018768,
    "2014": 0.028959,
    "2015": -0.044558,
    "2016": 0.061628,
    "2017": 0.143291,
    "2018": -0.031391,
    "2019": 0.132292,
    "2020": 0.094058,
    "2021": 0.074531,
    "2022": -0.09704,
    "2023": 0.103116,
    "2024": 0.08099,
    "2025": 0.198794,
    "2026": 0.079775
  },
  "yearly_returns_by_strategy": {
    "L1 SAA": {
      "2008": -0.179047,
      "2009": 0.179596,
      "2010": 0.133394,
      "2011": 0.028646,
      "2012": 0.100014,
      "2013": 0.023562,
      "2014": 0.029093,
      "2015": -0.036994,
      "2016": 0.070199,
      "2017": 0.143291,
      "2018": -0.045229,
      "2019": 0.165461,
      "2020": 0.123978,
      "2021": 0.073167,
      "2022": -0.119221,
      "2023": 0.11755,
      "2024": 0.083134,
      "2025": 0.198794,
      "2026": 0.079775
    },
    "L1 TAA": {
      "2008": -0.179047,
      "2009": 0.132056,
      "2010": 0.124781,
      "2011": 0.024794,
      "2012": 0.08731,
      "2013": 0.018768,
      "2014": 0.028959,
      "2015": -0.044558,
      "2016": 0.061628,
      "2017": 0.143291,
      "2018": -0.031391,
      "2019": 0.132292,
      "2020": 0.094058,
      "2021": 0.074531,
      "2022": -0.09704,
      "2023": 0.103116,
      "2024": 0.08099,
      "2025": 0.198794,
      "2026": 0.079775
    },
    "60/40": {
      "2008": -0.178271,
      "2009": 0.129827,
      "2010": 0.139147,
      "2011": 0.075418,
      "2012": 0.108411,
      "2013": 0.156227,
      "2014": 0.118104,
      "2015": 0.015806,
      "2016": 0.077797,
      "2017": 0.146149,
      "2018": -0.018585,
      "2019": 0.21137,
      "2020": 0.154821,
      "2021": 0.157266,
      "2022": -0.166954,
      "2023": 0.170289,
      "2024": 0.134096,
      "2025": 0.141879,
      "2026": 0.081452
    },
    "Equal weight": {
      "2008": -0.222708,
      "2009": 0.206514,
      "2010": 0.135107,
      "2011": 0.006181,
      "2012": 0.096615,
      "2013": -0.002389,
      "2014": -0.016158,
      "2015": -0.067556,
      "2016": 0.078873,
      "2017": 0.146115,
      "2018": -0.057949,
      "2019": 0.156361,
      "2020": 0.106116,
      "2021": 0.085755,
      "2022": -0.085954,
      "2023": 0.100046,
      "2024": 0.077736,
      "2025": 0.216327,
      "2026": 0.114655
    }
  },
  "scenario_model": {
    "version": "cairn-scenario-v1",
    "assumption_basis": "Illustrative linear sensitivities; not security-level pricing models.",
    "portfolio_weights": "current public paper-portfolio weights",
    "assets": {
      "SPY": {
        "equity_beta": 1.0,
        "duration_years": 0.0,
        "spread_duration": 0.0,
        "fx_exposure": 1.0
      },
      "VEA": {
        "equity_beta": 1.0,
        "duration_years": 0.0,
        "spread_duration": 0.0,
        "fx_exposure": 1.0
      },
      "EEM": {
        "equity_beta": 1.0,
        "duration_years": 0.0,
        "spread_duration": 0.0,
        "fx_exposure": 1.0
      },
      "IEF": {
        "equity_beta": 0.0,
        "duration_years": 7.5,
        "spread_duration": 0.0,
        "fx_exposure": 1.0
      },
      "LQD": {
        "equity_beta": 0.0,
        "duration_years": 7.0,
        "spread_duration": 6.0,
        "fx_exposure": 1.0
      },
      "GLD": {
        "equity_beta": 0.0,
        "duration_years": 0.0,
        "spread_duration": 0.0,
        "fx_exposure": 1.0
      },
      "DBC": {
        "equity_beta": 0.0,
        "duration_years": 0.0,
        "spread_duration": 0.0,
        "fx_exposure": 1.0
      },
      "BIL": {
        "equity_beta": 0.0,
        "duration_years": 0.1,
        "spread_duration": 0.0,
        "fx_exposure": 1.0
      }
    },
    "limitations": [
      "Duration and spread sensitivities are fixed assumptions.",
      "No convexity, liquidity, tax, financing or second-order cross-asset effects.",
      "FX exposure is unhedged because every public proxy is USD-denominated."
    ]
  },
  "proxy_screening": {
    "version": "cairn-proxy-screen-v1",
    "window_start": "2008-06-30",
    "window_end": "2026-10-31",
    "months": 221,
    "methodology": "Cross-sectional 0-100 score: 35% return-to-volatility percentile, 35% drawdown-resilience percentile and 30% positive rolling 12-month rate.",
    "limitations": [
      "Scores are relative to this eight-proxy public universe, not an absolute manager rating.",
      "The proxies are passive ETFs and cannot establish active manager skill.",
      "CAGR, volatility and drawdown use HKD-translated monthly returns after the evaluation start."
    ],
    "assets": {
      "SPY": {
        "sleeve": "Equity",
        "process": "Passive public-market ETF proxy",
        "start": "2008-06-30",
        "end": "2026-10-31",
        "history_months": 221,
        "cagr": 0.1173,
        "annual_volatility": 0.1556,
        "return_to_volatility": 0.7949,
        "max_drawdown": -0.4218,
        "positive_12m_rate": 0.8947,
        "latest_10m_trend": 0.1465,
        "data_gaps": [],
        "score_components": {
          "risk_efficiency_percentile": 0.4647,
          "drawdown_resilience_percentile": 0.4409,
          "consistency": 0.8947
        },
        "score": 58.5
      },
      "VEA": {
        "sleeve": "Equity",
        "process": "Passive public-market ETF proxy",
        "start": "2008-06-30",
        "end": "2026-10-31",
        "history_months": 221,
        "cagr": 0.0538,
        "annual_volatility": 0.1779,
        "return_to_volatility": 0.3856,
        "max_drawdown": -0.4908,
        "positive_12m_rate": 0.6746,
        "latest_10m_trend": 0.1482,
        "data_gaps": [],
        "score_components": {
          "risk_efficiency_percentile": 0.1915,
          "drawdown_resilience_percentile": 0.3473,
          "consistency": 0.6746
        },
        "score": 39.1
      },
      "EEM": {
        "sleeve": "Equity",
        "process": "Passive public-market ETF proxy",
        "start": "2008-06-30",
        "end": "2026-10-31",
        "history_months": 221,
        "cagr": 0.0337,
        "annual_volatility": 0.2081,
        "return_to_volatility": 0.2651,
        "max_drawdown": -0.527,
        "positive_12m_rate": 0.6316,
        "latest_10m_trend": 0.1619,
        "data_gaps": [],
        "score_components": {
          "risk_efficiency_percentile": 0.111,
          "drawdown_resilience_percentile": 0.2983,
          "consistency": 0.6316
        },
        "score": 33.3
      },
      "IEF": {
        "sleeve": "Duration & credit",
        "process": "Passive public-market ETF proxy",
        "start": "2008-06-30",
        "end": "2026-10-31",
        "history_months": 221,
        "cagr": 0.0274,
        "annual_volatility": 0.0668,
        "return_to_volatility": 0.4388,
        "max_drawdown": -0.2245,
        "positive_12m_rate": 0.6316,
        "latest_10m_trend": -0.0142,
        "data_gaps": [],
        "score_components": {
          "risk_efficiency_percentile": 0.227,
          "drawdown_resilience_percentile": 0.7084,
          "consistency": 0.6316
        },
        "score": 51.7
      },
      "LQD": {
        "sleeve": "Duration & credit",
        "process": "Passive public-market ETF proxy",
        "start": "2008-06-30",
        "end": "2026-10-31",
        "history_months": 221,
        "cagr": 0.0401,
        "annual_volatility": 0.0835,
        "return_to_volatility": 0.5138,
        "max_drawdown": -0.2231,
        "positive_12m_rate": 0.799,
        "latest_10m_trend": -0.0121,
        "data_gaps": [],
        "score_components": {
          "risk_efficiency_percentile": 0.2771,
          "drawdown_resilience_percentile": 0.7103,
          "consistency": 0.799
        },
        "score": 58.5
      },
      "GLD": {
        "sleeve": "Real assets",
        "process": "Passive public-market ETF proxy",
        "start": "2008-06-30",
        "end": "2026-10-31",
        "history_months": 221,
        "cagr": 0.0815,
        "annual_volatility": 0.1742,
        "return_to_volatility": 0.5381,
        "max_drawdown": -0.4322,
        "positive_12m_rate": 0.6603,
        "latest_10m_trend": -0.0623,
        "data_gaps": [],
        "score_components": {
          "risk_efficiency_percentile": 0.2933,
          "drawdown_resilience_percentile": 0.4268,
          "consistency": 0.6603
        },
        "score": 45.0
      },
      "DBC": {
        "sleeve": "Real assets",
        "process": "Passive public-market ETF proxy",
        "start": "2008-06-30",
        "end": "2026-10-31",
        "history_months": 221,
        "cagr": 0.0002,
        "annual_volatility": 0.1903,
        "return_to_volatility": 0.0988,
        "max_drawdown": -0.747,
        "positive_12m_rate": 0.5024,
        "latest_10m_trend": 0.5206,
        "data_gaps": [],
        "score_components": {
          "risk_efficiency_percentile": 0.0,
          "drawdown_resilience_percentile": 0.0,
          "consistency": 0.5024
        },
        "score": 15.1
      },
      "BIL": {
        "sleeve": "Cash",
        "process": "Passive public-market ETF proxy",
        "start": "2008-06-30",
        "end": "2026-10-31",
        "history_months": 221,
        "cagr": 0.0132,
        "annual_volatility": 0.0082,
        "return_to_volatility": 1.5967,
        "max_drawdown": -0.0094,
        "positive_12m_rate": 0.7129,
        "latest_10m_trend": 0.0384,
        "data_gaps": [],
        "score_components": {
          "risk_efficiency_percentile": 1.0,
          "drawdown_resilience_percentile": 1.0,
          "consistency": 0.7129
        },
        "score": 91.4
      }
    }
  },
  "holdings_brinson": {
    "version": "cairn-brinson-v1",
    "basis": "Single-period arithmetic Brinson on full-sample mean monthly returns",
    "start": "2008-06-30",
    "end": "2026-10-31",
    "months": 221,
    "groups": {
      "Equity": [
        "SPY",
        "VEA",
        "EEM"
      ],
      "Duration & credit": [
        "IEF",
        "LQD"
      ],
      "Real assets": [
        "GLD",
        "DBC"
      ],
      "Cash": [
        "BIL"
      ]
    },
    "asset_returns": {
      "SPY": 0.010305,
      "VEA": 0.005716,
      "EEM": 0.004596,
      "IEF": 0.002442,
      "LQD": 0.003574,
      "GLD": 0.007812,
      "DBC": 0.001566,
      "BIL": 0.001097
    },
    "default_portfolio": {
      "SPY": 0.20107289540216391,
      "VEA": 0.09945941333077636,
      "EEM": 0.09358417973712993,
      "IEF": 0.2043459622339921,
      "LQD": 0.15312784544305308,
      "GLD": 0.09644623272097946,
      "DBC": 0.051986917521332734,
      "BIL": 0.09997655361057234
    },
    "default_benchmark": {
      "SPY": 0.6,
      "VEA": 0.0,
      "EEM": 0.0,
      "IEF": 0.4,
      "LQD": 0.0,
      "GLD": 0.0,
      "DBC": 0.0,
      "BIL": 0.0
    },
    "portfolio_return": 0.005061,
    "benchmark_return": 0.00716,
    "active_return": -0.002098,
    "rows": {
      "Equity": {
        "portfolio_weight": 0.394116,
        "benchmark_weight": 0.6,
        "portfolio_return": 0.007791,
        "benchmark_return": 0.010305,
        "allocation": -0.000648,
        "selection": -0.001508,
        "interaction": 0.000518,
        "total": -0.001638
      },
      "Duration & credit": {
        "portfolio_weight": 0.357474,
        "benchmark_weight": 0.4,
        "portfolio_return": 0.002927,
        "benchmark_return": 0.002442,
        "allocation": 0.000201,
        "selection": 0.000194,
        "interaction": -2.1e-05,
        "total": 0.000374
      },
      "Real assets": {
        "portfolio_weight": 0.148433,
        "benchmark_weight": 0.0,
        "portfolio_return": 0.005625,
        "benchmark_return": 0.0,
        "allocation": -0.001063,
        "selection": 0.0,
        "interaction": 0.000835,
        "total": -0.000228
      },
      "Cash": {
        "portfolio_weight": 0.099977,
        "benchmark_weight": 0.0,
        "portfolio_return": 0.001097,
        "benchmark_return": 0.0,
        "allocation": -0.000716,
        "selection": 0.0,
        "interaction": 0.00011,
        "total": -0.000606
      }
    },
    "totals": {
      "allocation": -0.002225,
      "selection": -0.001314,
      "interaction": 0.001441,
      "active_return": -0.002098,
      "reconciliation_error": 0.0
    },
    "limitations": [
      "Single-period arithmetic decomposition, not a compounded multi-period attribution.",
      "Uses each asset's full-sample average monthly return for illustration.",
      "Edits in the browser are session-only and are not uploaded or saved."
    ]
  },
  "ticker_labels": {
    "SPY": "US large-cap equity",
    "VEA": "Developed ex-US equity",
    "EEM": "Emerging-market equity",
    "IEF": "US 7-10 year Treasury",
    "LQD": "US investment-grade credit",
    "GLD": "Gold",
    "DBC": "Broad commodities",
    "BIL": "US 1-3 month Treasury bills"
  },
  "notes": {
    "return_basis": "Adjusted-close total return, translated from USD to HKD without hedging.",
    "rebalance": "Monthly rebalance; signals use information through the prior month-end.",
    "cost": "10.0 bps per unit of one-way turnover.",
    "classification": "Paper research portfolio; no real money or PnL."
  }
};

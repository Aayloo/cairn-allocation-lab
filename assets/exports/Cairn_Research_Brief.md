# Cairn research brief

Data through: 2026-10-30
Policy: policy_v1
Result contract: cairn-results-v4

## Current decision

The active research policy is policy_v1. The latest recorded monthly review on 2026-10-30 held policy targets because all three equity trend signals were positive.

- **Policy:** policy_v1
- **Latest review:** 2026-10-30

Sources: assets/data/research_ledger.json#entries, assets/data/research_ledger.json#versions

## What the evidence says

L1 TAA earned 5.20% annualised with 7.64% volatility and a -23.32% maximum drawdown. The 60/40 reference earned 8.43% and achieved a Sharpe ratio of 0.894 versus 0.703 for L1 TAA.

- **L1 TAA CAGR:** 5.20%
- **60/40 CAGR:** 8.43%
- **L1 TAA Sharpe:** 0.703

Sources: assets/data/results.json#metrics

## Primary risk concentration

Equity represents 39.42% of capital but 60.88% of modelled variance. SPY is the largest single risk contributor at 27.46%. Absolute-risk concentration implies 5.65 effective risk assets.

- **Equity capital:** 39.42%
- **Equity risk:** 60.88%
- **Largest risk:** SPY

Sources: assets/data/results.json#risk_contribution, assets/data/results.json#risk_diagnostics

## Cost and attribution control

Gross asset contribution is 5.41%. Annualised cost is 0.04%, net arithmetic return is 5.38%, and the compounding residual is -0.18%. The bridge closes to reported CAGR without an unexplained residual.

- **Annualised cost:** 0.04%
- **Identity error:** -0.0e+00

Sources: assets/data/results.json#attribution_summary

## Evidence that would overturn the thesis

The thesis remains provisional until the following conditions are tested.

- **Condition 1:** Walk-forward results show no drawdown benefit after cost.
- **Condition 2:** The apparent improvement disappears under a different FX or benchmark convention.
- **Condition 3:** The trend rule changes too often to be practical or explainable.
- **Condition 4:** Risk concentration grows beyond the mandate despite lower volatility.

Sources: assets/data/research_ledger.json#current_falsifiers

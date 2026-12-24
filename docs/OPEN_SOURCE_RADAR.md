# Open-source product radar

## Purpose

This log records patterns reviewed from financial and interaction-focused
open-source products. The goal is to improve Cairn's workflow with evidence and
proper boundaries, not to imitate another terminal.

## Review rules

- Inspect a current release, README, issue or visible workflow.
- Record the observed pattern and the reason it matters to a portfolio user.
- Separate product inspiration from code or asset reuse.
- Adopt only patterns that fit Cairn's public-data and paper-portfolio scope.
- Prefer one validated improvement over a batch of copied features.

## 2026-12-09

| Source | Observed pattern | Decision | Cairn application |
| --- | --- | --- | --- |
| `Fincept-Corporation/FinceptTerminal` | Six desk-oriented product groups, dense portfolio workspaces and command-heavy navigation | Adapt | Keep Cairn task-focused, but make its command system discoverable through keyboard help |
| `AI4Finance-Foundation/FinRobot` | Deterministic compute separated from narration, with audit and provenance treated as product infrastructure | Adopt | Continue requiring contracts, source references and system verification for every displayed number |
| `simonlin1212/Vibe-Research` | Task-first home surface, explicit missing-data states and research records tied to source evidence | Adopt principles | Preserve visible limitations and avoid hiding unavailable data behind zero values |
| `OpenBB-finance/OpenBB` | "Connect once, consume everywhere" data architecture across multiple analyst surfaces | Monitor | Cairn already uses one result contract across web, Excel, PDF and Markdown; future imports should reuse the same contract |

### Accepted local change

- Added a keyboard shortcut dialog and command-palette entry.
- Added `/` for quick command search and `?` for shortcut discovery.
- Kept existing `G` workspace chords and visible focus behavior.

### Rejected or deferred

- Rejected a broad multi-desk navigation expansion. Cairn needs depth in its six
  existing workspaces before adding more primary sections.
- Deferred embedded AI chat and node-editor patterns. They do not improve the
  current allocation evidence chain.

No source code or visual assets from these projects were copied.

## 2026-12-10

| Source | Observed pattern | Decision | Cairn application |
| --- | --- | --- | --- |
| `simonlin1212/Vibe-Research` | Current repository presentation at `v2.2.8` (observed 2026-11-28) keeps research status visible across a page refresh and gives users an explicit way to recover or reset the workspace context | Adapt | Restore the last workspace, chart range, scenario shock and research-ledger filter locally, confirm restoration without blocking use, and offer a single command to clear saved state |

### Accepted local change

- Persisted chart range, scenario inputs and research-ledger filter alongside the
  existing allocation draft.
- Restored the last workspace through the URL fragment and disclosed automatic
  local restoration in the shortcut reference.
- Added a command-palette reset that clears Cairn-owned local state before
  reloading.
- Kept all state in the browser: no account, upload or private portfolio data is
  introduced.

### Reuse boundary

This was a pattern-level review. No Vibe-Research source code, data or visual
assets were copied. Any future code reuse would require a separate review of the
upstream license and attribution terms.

## 2026-12-11

| Source | Observed pattern | Decision | Cairn application |
| --- | --- | --- | --- |
| `simonlin1212/Vibe-Research` | `v2.2.8`, released 2026-11-28 under the MIT license, makes research records searchable by context while every retained report keeps source and evidence references; the current release also validates references before accepting a saved calculation | Adapt | Broaden the existing command surface into one keyboard-accessible search across commands, portfolio assets, evidence artifacts and decision records, then navigate directly to the selected object |

### Accepted local change

- Grouped search results by Commands, Assets, Evidence and Decisions.
- Added asset results with current and policy weights that open the matching
  allocation control.
- Added evidence results that open the relevant contract, manifest or export
  panel.
- Added decision results from the public research ledger that open and focus the
  exact ledger record.
- Preserved keyboard selection and Enter-to-open behavior across every result
  type.

### Reuse boundary

The repository is MIT-licensed, but this review used only the public README and
release notes. No source code, data or visual assets were copied into Cairn.

## 2026-12-14

| Source | Observed pattern | Decision | Cairn application |
| --- | --- | --- | --- |
| `OpenBB-finance/OpenBB` | `Open-Data-Platform-v2.0.0`, published 2026-09-30, presents data integrations as shared infrastructure with provider, coverage and accuracy limitations visible to downstream users | Adapt | Add a compact readiness monitor to the Evidence workspace that joins the public manifest and artifact contract, exposing freshness, coverage, missing fields, fingerprint count, vendor state and recovery after a failed check |

### Accepted local change

- Added visible Healthy, Review required, Checking and Unavailable states.
- Reported the latest market-data date, artifact-build lag, asset and column
  coverage, blocking field gaps, build ID and vendor.
- Checked that every listed artifact has a valid SHA-256 digest before marking
  the data surface healthy.
- Added a Recheck action and an explicit failure reason when the manifest or
  contract cannot be loaded.
- Added the monitor to unified search so users can jump directly to its status.

### Reuse boundary

This was a documentation-level review. The current GitHub repository did not
declare a recognized SPDX license through the API, so no source code, data or
visual assets were reused. Cairn implements its own public-data checks.

## 2026-12-15

| Source | Observed pattern | Decision | Cairn application |
| --- | --- | --- | --- |
| `AI4Finance-Foundation/FinRobot` | `FinRobot Desktop v0.1.0`, published 2026-07-07 under Apache-2.0, presents one traceable analyst path from market data through valuation, challenge and synthesis to an investment-committee report, with audit operators and caveats kept beside the output | Adapt | Add a five-step guided rail that moves a new user through one allocation decision across the existing Command, Allocation, Risk, Research and Evidence workspaces while highlighting the relevant control or artifact |

### Accepted local change

- Added a visible “Start guided walkthrough” launcher and a command-palette
  entry.
- Added a persistent, dismissible rail with step progress, plain-language
  context, a concrete task and Back, Next and Finish controls.
- Each step opens the relevant existing workspace and highlights the portfolio
  summary, allocation controls, rate scenario, research brief or data-health
  monitor without fabricating a separate demo dataset.
- Added Escape dismissal and moved focus to the active workspace heading when
  the walkthrough closes.

### Reuse boundary

The repository is Apache-2.0 licensed. This review used only the public README
and release notes; no source code, data or visual assets were copied. Any later
code reuse would require preserving the upstream license and attribution terms.

## 2026-12-16

| Source | Observed pattern | Decision | Cairn application |
| --- | --- | --- | --- |
| `portfolio-performance/portfolio` | Release `0.91.0`, published 2026-12-06 under EPL-1.0, includes clearer multi-file import errors and a CSV column-mapping dialog that keeps the selected mapping field visible instead of applying ambiguous input silently | Adapt | Add a browser-local snapshot importer that parses CSV or JSON text, explains row and total errors, previews every recognized asset against the current draft and requires explicit validation before replacing the allocation draft |

### Accepted local change

- Added a local file picker and editable text surface for CSV, JSON
  ticker/weight arrays and JSON weights maps.
- Added validation for the eight-asset universe, duplicate or unknown tickers,
  numeric bounds and the 100% total.
- Added a preview of snapshot weight, current draft weight and percentage-point
  change before applying.
- Kept reading and parsing inside the browser tab; no upload endpoint or network
  request is involved.
- Added launcher and command-palette entry points, plus policy-example fill for
  discovering the accepted CSV shape.

### Reuse boundary

The source project is EPL-1.0 licensed. This review used only the public README
and release notes; no source code, data or visual assets were copied. Cairn
implements its own import parser, validation rules and preview interface.

## 2026-12-17

| Source | Observed pattern | Decision | Cairn application |
| --- | --- | --- | --- |
| `ghostfolio/ghostfolio` | Release `3.106.0`, published 2026-12-16 under AGPL-3.0, presents multi-account portfolio management and data ownership as first-class features; its public model also distinguishes named holdings and allocation weights | Adapt | Add a browser-local named model library for the working allocation draft, where a new name creates a model, reusing a name appends a numbered version and switching versions explicitly loads that allocation back into the draft |

### Accepted local change

- Added a model-name field, explicit save action and empty-state guidance.
- Kept multiple named models with ordered versions, timestamps and asset-level
  weights in browser storage.
- Added model and version selectors with a detail line for equity, cash and
  largest position before loading.
- Prevented unchanged duplicates from creating a redundant version.
- Loading a saved version changes only the local working draft; frozen policy,
  performance history and exports remain unchanged.
- Included saved models in the explicit local-state reset command.

### Reuse boundary

Ghostfolio is AGPL-3.0 licensed. This was a README and release-level review only;
no source code, data or visual assets were copied. Cairn implements a separate
browser-local model with no account, server or brokerage integration.

## 2026-12-18

| Source | Observed pattern | Decision | Cairn application |
| --- | --- | --- | --- |
| `PyPortfolio/PyPortfolioOpt` | Release `v1.6.0`, published 2026-02-26 under MIT, demonstrates the handoff from continuous portfolio weights to a concrete allocation using latest prices and available capital, including the unallocated remainder | Adapt | Turn a constraint-valid working draft into an inspectable paper rebalance sheet showing current versus target weights, percentage-point changes, direction, turnover and estimated cost, with Markdown copy and CSV download |

### Accepted local change

- Added a live instruction table that recomputes whenever the draft changes.
- Exposed current weight, target weight, change and Increase, Reduce or Hold
  instruction for every asset.
- Blocked copy and download until every displayed allocation constraint passes.
- Added Markdown copy and CSV download with explicit paper-only, no-broker and
  cost-limitation language.
- Added command-palette navigation to the sheet.

### Reuse boundary

The repository is MIT-licensed. This review used only the public README and
release metadata; no source code, data or visual assets were copied. Cairn does
not implement broker execution, share-lot sizing or live quote allocation.

## 2026-12-21

| Source | Observed pattern | Decision | Cairn application |
| --- | --- | --- | --- |
| `dcajasn/Riskfolio-Lib` | Current `master` changelog Version 7.4.0 (repository updated 2026-11-04; no latest GitHub release is published) exposes explicit linear constraints for assets, classes and risk factors, including bounds, turnover and risk-contribution limits | Adapt | Add a transparent insurance-planning constraint layer that evaluates the working draft against editable liability-duration, liquidity-floor and risk-capital budget assumptions while disclosing every public-proxy mapping and limitation |

### Accepted local change

- Added editable liability duration, duration tolerance, liquidity floor and
  risk-capital budget assumptions with local persistence and reset.
- Calculated asset duration from the published scenario sensitivities and showed
  the gap to the liability-duration assumption.
- Calculated weighted one-month liquidity coverage from fixed proxy credits and
  compared it with the chosen floor.
- Calculated an illustrative risk-capital charge from fixed proxy charges and
  compared it with the chosen budget.
- Added Pass or exception labels for each test, an overall summary, an
  inspectable assumption table and command-palette navigation.
- Kept the feature clearly labeled as planning analysis rather than actuarial
  valuation, regulatory capital, an employer mandate or investment advice.

### Reuse boundary

Riskfolio-Lib is BSD-3-Clause licensed. This review used only the public README,
changelog and package metadata; no source code, data or visual assets were
copied. Cairn uses its own deterministic public-proxy schedule and does not run
or redistribute Riskfolio-Lib.

## 2026-12-22

| Source | Observed pattern | Decision | Cairn application |
| --- | --- | --- | --- |
| `lballabio/QuantLib` | Release `v1.44.1`, published 2026-12-17, organizes rate, credit and FX modelling into separate public components—discount, forward and zero-yield curves; hazard-rate and default-density curves; and FX volatility term structures | Adapt | Expose a separate fixed-income and FX lens on the current paper portfolio: rate duration, short/long curve-bucket exposure, credit-spread duration, USD factor exposure and selectable parallel, steepener, flattener, credit and FX shocks with per-asset contributions |

### Accepted local change

- Added a selectable curve and cross-asset scenario view with portfolio impact
  and largest contributor.
- Added always-visible rate duration, credit-spread duration, USD exposure and
  illustrative short/long rate-bucket metrics.
- Added a per-asset table with rate PVBP, credit PVBP, USD exposure and selected
  scenario contribution.
- Disclosed the two-bucket duration split and all linear-sensitivity limits in
  the interface.
- Added command-palette navigation to the Risk-workspace lens.

### Reuse boundary

QuantLib’s GitHub API did not expose a recognised SPDX identifier, while its
public `LICENSE.TXT` includes BSD-style redistribution terms. This review used
only repository structure, README and release metadata; no QuantLib code, data
or visual assets were copied or bundled. Cairn does not imply QuantLib-grade
curve bootstrapping or instrument pricing.

## 2026-12-23

| Source | Observed pattern | Decision | Cairn application |
| --- | --- | --- | --- |
| `simonlin1212/Vibe-Research` | Release `2.2.8`, published 2026-11-28 under MIT, documents a candidate-pool screen that checks each candidate against explicit conditions and records satisfied, not satisfied or missing data with the observed value instead of hiding gaps | Adapt | Add a Research-workspace public-proxy screen with editable sleeve, score, volatility, drawdown and consistency thresholds; show every metric, data gap, relative score and explicit rejection reason without implying active-manager due diligence |

### Accepted local change

- Computed per-proxy CAGR, volatility, return-to-volatility, maximum drawdown,
  positive rolling 12-month rate and latest 10-month trend from the public
  HKD-translated monthly sample.
- Added a transparent cross-sectional 0–100 score built from risk efficiency,
  drawdown resilience and consistency.
- Added editable sleeve and threshold filters with local persistence and reset.
- Added Pass, Rejected and Review outcomes with the exact failed thresholds and
  visible missing-data gaps.
- Labeled the eight passive ETFs as public proxies rather than active-manager
  records.

### Reuse boundary

The repository is MIT-licensed. This review used only the public README and
release notes; no source code, data or visual assets were copied. Cairn’s
scoring method and rejection logic are implemented locally.

## 2026-12-24

| Source | Observed pattern | Decision | Cairn application |
| --- | --- | --- | --- |
| `ranaroussi/quantstats` | Release `v0.0.86`, published 2026-09-27 under Apache-2.0, separates statistics, plots and reports, and its release highlights corrections that changed previously reported cross-column metrics; its README also distinguishes period-based analytics from trade-level records | Adapt | Add a holdings-based Brinson panel with editable portfolio and benchmark holdings, explicit single-period arithmetic basis and a visible reconciliation identity across allocation, selection, interaction and active mean monthly return |

### Accepted local change

- Added a four-sleeve holdings snapshot with editable portfolio and benchmark
  percentage weights for all eight public proxies.
- Computed within-group returns, allocation, selection and interaction effects
  and reconciled their sum to portfolio-minus-benchmark mean monthly return.
- Added weight-total, non-negative and per-input validation with explicit review
  states instead of calculating on incomplete holdings.
- Added a visible sector-level result table, signed effect totals and reset to the
  current public paper portfolio versus the 60/40 proxy.
- Kept edited holdings session-only and labeled the calculation as single-period
  arithmetic rather than a linked multi-period attribution.

### Reuse boundary

QuantStats is Apache-2.0 licensed. This review used only the public README and
release notes; no source code, data or visual assets were copied. Cairn’s
holdings input, Brinson arithmetic and reconciliation UI are implemented locally.

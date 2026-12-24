# Changelog

## 2026-12-24 — Holdings-based Brinson attribution

- Added an editable eight-proxy holdings snapshot for portfolio and benchmark
  weights across four sleeves.
- Added allocation, selection, interaction and active-effect reconciliation
  against full-sample mean monthly proxy returns.
- Added explicit weight-total and non-negative validation plus reset to the
  current public paper portfolio and 60/40 proxy.
- Kept holdings edits session-only and labeled the view as single-period
  arithmetic rather than linked multi-period attribution.
- Reviewed QuantStats’ period definitions and correction-focused release notes
  without copying source, data or visual assets.

## 2026-12-23 — Manager research screening

- Added a Research-workspace screen for the public ETF proxies with CAGR,
  volatility, return-to-volatility, maximum drawdown, positive 12-month rate,
  latest 10-month trend and a transparent relative 0–100 score.
- Added editable sleeve, score, volatility, drawdown and consistency thresholds
  with local persistence and reset.
- Added explicit Pass, Rejected and Review outcomes, failed-threshold reasons and
  missing-data gaps.
- Kept the scope boundary explicit: passive public proxies are not active-manager
  track records and scores are relative to this eight-asset universe.
- Reviewed Vibe-Research’s explicit condition-and-gap screening pattern without
  copying source or data.

## 2026-12-22 — Fixed-income and FX analytics

- Added a Risk-workspace lens with parallel-rate, bear-steepener, bull-flattener,
  credit-spread and USD/HKD shocks for the current paper portfolio.
- Added rate duration, credit-spread duration, USD factor exposure and
  illustrative short/long curve-bucket exposure.
- Added per-asset rate PVBP, credit PVBP, USD exposure and selected-scenario
  contribution with the largest contributor.
- Disclosed the two-bucket duration split and excluded convexity, migration,
  basis risk, interpolation and trade pricing.
- Reviewed QuantLib’s separated yield, credit and FX component structure without
  copying code or data.

## 2026-12-21 — Insurance constraint layer

- Added editable liability-duration, duration-tolerance, liquidity-floor and
  risk-capital budget assumptions to the Allocation workspace.
- Added live asset-duration, liquidity-coverage and risk-capital proxy results
  with explicit Pass or exception states for the working draft.
- Added an inspectable public-proxy schedule covering duration, liquidity credit
  and capital charge for every asset.
- Persisted assumptions locally, included them in workspace reset and labeled the
  lens as planning analysis rather than actuarial, regulatory or employer data.
- Reviewed Riskfolio-Lib’s explicit constraint-budget pattern without copying
  source or visual assets.

## 2026-12-18 — Rebalance ticket

- Added a live paper rebalance sheet comparing current proxy weights with the
  working draft, including target weights, change, direction, turnover and
  estimated cost.
- Blocked ticket export whenever any allocation constraint fails.
- Added Markdown copy and CSV download with explicit paper-only, no-broker and
  implementation-cost limitations.
- Added command-palette navigation and mobile-safe table handling.
- Reviewed PyPortfolioOpt’s continuous-to-concrete allocation handoff without
  copying source or data.

## 2026-12-17 — Saved model portfolios

- Added a local library for multiple named allocation models.
- Reusing a model name appends a numbered version with its timestamp and full
  eight-asset weights; an unchanged draft is not saved as a duplicate version.
- Added model and version selectors with equity, cash and largest-position
  details before explicitly loading a version into the working draft.
- Kept saved models in browser storage and included them in the explicit
  workspace-reset command.
- Reviewed Ghostfolio’s named multi-portfolio data-ownership pattern without
  copying AGPL source or visual assets.

## 2026-12-16 — Local snapshot import

- Added CSV and JSON snapshot import inside the browser with no upload endpoint.
- Added validation for the complete eight-asset universe, duplicates, unknown
  tickers, numeric bounds and weights summing to 100%.
- Added an editable preview that compares the snapshot with the current draft
  before the user explicitly applies it.
- Added file selection, pasted text, a policy CSV example and command-palette
  access.
- Reviewed Portfolio Performance’s explicit column-mapping and import-error
  pattern without copying source or visual assets.

## 2026-12-15 — Guided walkthrough

- Added a five-step guided rail that traces one allocation decision across
  Command, Allocation, Risk, Research and Evidence.
- Highlighted the relevant portfolio summary, allocation controls, rate
  scenario, source-linked brief and data-health monitor on each step.
- Added Back, Next, Finish and Escape dismissal with clear progress and focus
  recovery.
- Added launcher and command-palette entry points without introducing a separate
  demo dataset.
- Reviewed FinRobot’s traceable analyst-workflow pattern without copying source
  or visual assets.

## 2026-12-14 — Data-health monitor

- Added a readiness monitor to the Evidence workspace with Healthy, Review
  required, Checking and Unavailable states.
- Surfaced market-data freshness, asset and column coverage, blocking metadata
  gaps, build ID, vendor and artifact fingerprint count.
- Added a Recheck action plus an explicit recovery message when required
  artifacts cannot be loaded.
- Integrated the monitor into unified search.
- Reviewed OpenBB’s shared data-infrastructure pattern without copying source,
  data or visual assets.

## 2026-12-11 — Unified search

- Expanded the command palette into grouped search across commands, portfolio
  assets, evidence artifacts and research-ledger decisions.
- Added asset results with current and policy weights that open the matching
  allocation control.
- Added evidence results that navigate to the contract, manifest or export pack.
- Added decision results that open and focus the exact ledger record.
- Preserved keyboard selection and Enter-to-open behavior for every result type.
- Reviewed Vibe-Research’s searchable research-record pattern without copying
  source or visual assets.

## 2026-12-10 — Workspace continuity

- Restored the last workspace, chart range, scenario assumptions and research
  ledger filter after a page refresh.
- Added a command-palette reset for all Cairn-owned local workspace state.
- Added storage-failure fallbacks so blocked browser storage does not prevent the
  portfolio cockpit from loading.
- Added browser coverage for persistence across refresh and static coverage for
  every saved workspace key.
- Reviewed the Vibe-Research workspace-record pattern without copying source or
  visual assets.

## 2026-12-09 — v1.1 optimization begins

- Added keyboard shortcut discovery through a visible shortcut button, `?`,
  command-palette command and a dedicated help dialog.
- Added `/` as a quick command-search shortcut.
- Added the v1.1 optimization roadmap and a sourced open-source product radar.
- Reviewed Fincept Terminal, FinRobot, Vibe-Research and OpenBB for applicable
  workflow patterns without copying code or visual assets.

## 2026-12-04 — v1.0.0 release

- Completed public release QA for the browser product, evidence data, export pack
  and accessibility surface.
- Added release notes and a twenty-minute product walkthrough.
- Finalized positioning as a public multi-asset allocation and attribution lab.
- Marked Release quality complete.

## 2026-12-03 — Export pack

- Added a styled Excel workbook with live scenario formulas, current weights,
  portfolio outcomes and public source inputs.
- Added a two-page PDF research memo and Markdown research brief.
- Added an export manifest with file sizes and SHA-256 digests.
- Added direct downloads for the workbook, PDF, Markdown, contract and manifest.
- Added workbook formula, style, scenario-link and PDF layout checks.
- Documented the browser and export accessibility review.
- Marked Export pack complete and moved Release quality to Next.

## 2026-12-02 — Deterministic explain layer

- Added a generated research brief assembled only from validated results and
  research-ledger facts.
- Added section-level evidence chips with source references for every displayed
  fact.
- Added Markdown copy and explicit narrative-mode, policy and contract metadata.
- Added brief schema validation and artifact hashing.
- Marked Explain layer complete and moved Export pack to Next.

## 2026-12-01 — Scenario lab

- Added a deterministic linear scenario engine with explicit equity beta,
  duration, credit-spread and unhedged FX assumptions.
- Added rate, equity, credit, FX and combined scenario presets.
- Added per-asset total shocks, FX effects and portfolio contributions.
- Added the model version, dominant contributor and limitation disclosure to the
  Risk workspace.
- Upgraded the public result contract with scenario-model specifications.
- Marked Scenario lab complete and moved Explain layer to Next.

## 2026-11-30 — Research ledger

- Added a curated, versioned ledger covering policy freeze, monthly decision,
  benchmark review and attribution control.
- Added filterable decision cards with evidence and explicit invalidation
  conditions.
- Added the active policy-version timeline and current falsification checklist.
- Added ledger schema validation and artifact hashing.
- Marked Research ledger complete and moved Scenario lab to Next.

## 2026-11-27 — Attribution reconciliation

- Added an arithmetic-to-geometric attribution bridge from gross asset
  contribution through cost and compounding residual to reported CAGR.
- Added grouped contribution totals for equity, duration and credit, real
  assets and cash.
- Added year-by-year L1 TAA comparisons against the 60/40 reference.
- Added the Sharpe gap alongside the return gap.
- Upgraded the public result contract with attribution and yearly strategy
  comparison fields.
- Marked Attribution complete and moved Research ledger to Next.

## 2026-11-26 — Risk diagnostics

- Added effective asset breadth from capital and absolute-risk HHI measures.
- Added top-three concentration, dominant risk contributor and asset-level
  risk-to-capital diagnostics.
- Added a realised historical stress tape covering loss years and maximum
  drawdown without presenting hypothetical scenarios as history.
- Added risk-diagnostic fields to the versioned public-results contract.
- Marked the risk milestone complete and moved Attribution to Next.

## 2026-11-26 — Allocation studio

- Added an interactive eight-asset allocation draft with synchronized sliders
  and numeric percentage inputs.
- Added local draft persistence, current/policy reset actions and normalization.
- Added live fully-invested, equity-range, cash-range and single-asset checks
  with inline field errors and a constraint summary.
- Added turnover and estimated transaction-cost feedback without mutating the
  frozen policy or published performance history.
- Marked the allocation milestone complete and moved Risk to Next.

## 2026-11-25 — Data contract

- Added a versioned public-results schema and runtime validation for currency,
  numeric metrics, universe alignment and fully invested long-only weights.
- Expanded the data manifest with revision semantics, coverage and a SHA-256
  fingerprint of the canonical input data.
- Added an artifact contract that hashes results, configuration, charts and
  downloadable data outputs.
- Added a live Data Contract panel to the Evidence workspace.
- Marked the data-contract milestone complete and moved Allocation to Next.

## 2026-11-24 — Public positioning

- Removed calendar-duration framing from public product copy.
- Reorganized the roadmap around capability milestones and acceptance evidence.

## 2026-11-24 — Repository rename

- Renamed the GitHub repository from `l1-multi-asset-shadow` to
  `cairn-allocation-lab`.
- Updated canonical, social-preview, sitemap, documentation and repository links.
- Preserved the full Git history and the original research/data pipeline.
- Added a clickable product screenshot and prominent live-demo links to the
  README.

## 2026-11-24 — Initial product foundation

- Introduced the Cairn product identity and capability roadmap.
- Replaced the long-form research page with a responsive research-cockpit shell.
- Added live KPI rendering, workspace navigation and a keyboard command palette.
- Added client-side performance, allocation, risk and attribution views backed by
  versioned JSON and CSV artifacts.
- Added a generated Cairn social card and product documentation.
- Added browser QA for all workspaces, responsive layouts, navigation and the
  command palette.
- Kept the paper-portfolio and no-investment-advice boundaries visible.

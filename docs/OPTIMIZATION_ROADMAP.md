# Cairn optimization roadmap

Cairn v1.0 completed the research cockpit. The optimization program focuses on
professional workflow depth, decision continuity, insurance-aware constraints
and product reliability rather than adding more top-level pages.

## Product rules

- Improve existing workflows before adding another workspace.
- Every new interactive state must support keyboard use and clear recovery.
- Public data remains separate from any employer or internal information.
- A new model output must expose its assumptions and source.
- No visual feature is accepted unless it supports a decision or audit task.

## Capability milestones

| Status | Capability | Product outcome |
| --- | --- | --- |
| Complete | Keyboard command discovery | Discoverable shortcuts for workspaces and research controls |
| Complete | Workspace continuity | Restore the last workspace, chart range, scenario, filter and allocation draft |
| Complete | Unified search and quick actions | Search assets, actions, evidence and decisions from one surface |
| Complete | Data-health monitor | Show freshness, missing fields, vendor status and last successful build |
| Complete | Guided demo and empty states | Explain the portfolio case without hiding failure or missing-data states |
| Complete | Portfolio snapshot import | Validate local CSV/JSON holdings without uploading private data |
| Complete | Saved model portfolios | Keep policy, current and challenger portfolios with versioned names |
| Complete | Rebalance ticket | Turn a valid draft into an inspectable trade instruction sheet |
| Complete | Insurance constraint layer | Add duration gaps, liquidity floors and capital-style constraints |
| Complete | Fixed-income and FX analytics | Expose curve, duration, credit-spread and currency sensitivities |
| Complete | Manager research screening | Compare public fund proxies on process, risk, drawdown and consistency |
| Complete | Holdings-based Brinson attribution | Separate allocation and selection when holdings are available |
| Next | Factor exposure decomposition | Add transparent equity, rates, credit and FX factor lenses |
| Planned | Walk-forward validation lab | Replace one full-sample demonstration with rolling out-of-sample evidence |
| Planned | Evidence-change monitor | Detect source revisions, stale data and broken evidence references |
| Planned | Performance and loading | Budget JavaScript, fonts, chart rendering and interaction latency |
| Planned | Accessibility hardening | Add keyboard, focus, contrast and semantic chart review |
| Planned | Mobile and error recovery | Improve dense-control layout, retries and partial-data behavior |
| Planned | Refreshed case-study pack | Update the workbook, PDF, screenshots and walkthrough after product changes |
| Planned | v1.1 release quality | Final regression, release notes, version tag and live deployment |

## Open-source review protocol

Each accepted optimization step starts with a bounded review of one financial or
interaction-focused open-source project. The review records:

1. The exact repository and reviewed release, README or interaction surface.
2. One observed product pattern, not a list of tools.
3. Whether Cairn should adopt, adapt, monitor or reject it.
4. The local decision, user benefit and regression evidence.
5. License and attribution considerations when code or assets are reused.

Patterns are reviewed in [Open-source product radar](OPEN_SOURCE_RADAR.md).
Cairn does not copy another product's visual assets or proprietary code.

## Acceptance standard

Every step must leave one user-visible improvement, updated tests, browser QA,
a source-radar entry when research informed the change, a changelog update and a
public deployment.

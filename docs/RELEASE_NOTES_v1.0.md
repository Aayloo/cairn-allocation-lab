# Cairn v1.0.0

Released: 2026-12-04

Cairn is a public multi-asset allocation and attribution research cockpit built
around one reproducible HKD paper-portfolio case.

## Included

- Six connected workspaces: Command, Allocation, Risk, Attribution, Research and
  Evidence.
- Interactive allocation drafts with turnover, cost and mandate checks.
- Capital-versus-risk diagnostics with concentration measures and historical
  losses.
- Attribution reconciliation from asset contributions to reported CAGR.
- Deterministic scenario analysis for equity, rates, credit and FX.
- A filterable decision ledger with evidence, invalidation conditions and policy
  version history.
- A sourced deterministic research brief with Markdown copy.
- A styled Excel workbook, two-page PDF memo, Markdown report, CSV data, JSON
  contracts and SHA-256 artifact inventory.
- Responsive browser QA at 390, 768, 1024 and 1440 px.

## Validation

- 37 automated tests cover calculations, schema contracts, static assets,
  exports and public-copy boundaries.
- Browser QA covers every workspace, navigation, filters, command palette,
  allocation validation, risk scenario presets, research disclosures and
  responsive overflow.
- Excel audit covers formulas, style, editable scenario inputs and workbook
  linkage.
- PDF audit covers two A4 pages, extracted text and page-bound content.
- GitHub Actions runs the complete test suite before deploying Pages.

## Boundaries

- Paper portfolio only.
- No real money, broker execution or personal account.
- No employment or internal organizational data.
- Adjusted-close total-return proxies with unhedged HKD translation.
- Flat transaction costs and illustrative scenario sensitivities.
- No claim of statistically significant alpha.

## Known limitations

- The current policy is a public research mandate, not an insurance ALM model.
- Manager selection and holdings-based fund attribution are not included.
- Live market data, order routing and production portfolio ingestion are outside
  this release.
- A formal assistive-technology session with NVDA, JAWS or VoiceOver remains an
  external validation step.

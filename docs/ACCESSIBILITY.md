# Cairn accessibility review

## Browser coverage

- 1440 x 1000 desktop
- 1024 x 900 laptop
- 768 x 900 tablet
- 390 x 844 mobile

## Verified behaviors

- No horizontal page overflow at any tested width.
- Interactive controls have a minimum 44 px target.
- Navigation, filters, disclosures and the command palette are keyboard reachable.
- Focus rings remain visible.
- Filter chips expose `aria-pressed`.
- Live updates use status regions without moving focus.
- Decorative icons are hidden from assistive technology.
- Content-heavy charts include labels or text summaries.
- Reduced-motion preferences disable non-essential transitions.
- Sticky headers and the mobile navigation do not obscure primary content.

## Export audit

- The Excel workbook has three named worksheets and readable 10 pt body text.
- The PDF has two A4 pages, readable extracted text and content inside the page margins.
- CSV and Markdown downloads are plain text and require no special interaction.

## Scope

The automated browser audit covers layout, interaction, labels and keyboard reachability.
A formal screen-reader session with NVDA, JAWS or VoiceOver remains an external review
step rather than an automated claim.

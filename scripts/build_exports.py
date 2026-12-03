"""Build the public Markdown memo and PDF research memo."""

from __future__ import annotations

import json
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import (
    Image,
    KeepTogether,
    PageBreak,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)


ROOT = Path(__file__).resolve().parents[1]
EXPORT_DIR = ROOT / "assets" / "exports"
NAVY = colors.HexColor("#102238")
GOLD = colors.HexColor("#B28B3E")
MUTED = colors.HexColor("#667483")
LINE = colors.HexColor("#D7DEE3")
PALE = colors.HexColor("#F6F1E3")
WHITE = colors.white


def money_percent(value: float) -> str:
    return f"{value * 100:.2f}%"


def footer(canvas, document) -> None:
    canvas.saveState()
    canvas.setStrokeColor(LINE)
    canvas.setLineWidth(0.4)
    canvas.line(20 * mm, 16 * mm, 190 * mm, 16 * mm)
    canvas.setFont("Helvetica", 7.5)
    canvas.setFillColor(MUTED)
    canvas.drawString(20 * mm, 11 * mm, "CAIRN / MONTHLY RESEARCH MEMO")
    canvas.drawRightString(190 * mm, 11 * mm, f"Page {document.page}")
    canvas.restoreState()


def table_style(header: bool = True) -> TableStyle:
    commands = [
        ("FONTNAME", (0, 0), (-1, -1), "Helvetica"),
        ("FONTSIZE", (0, 0), (-1, -1), 8.2),
        ("TEXTCOLOR", (0, 0), (-1, -1), colors.HexColor("#273542")),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("ALIGN", (1, 0), (-1, -1), "RIGHT"),
        ("LEFTPADDING", (0, 0), (-1, -1), 5),
        ("RIGHTPADDING", (0, 0), (-1, -1), 5),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ("LINEBELOW", (0, 0), (-1, -2), 0.35, LINE),
    ]
    if header:
        commands.extend(
            [
                ("BACKGROUND", (0, 0), (-1, 0), NAVY),
                ("TEXTCOLOR", (0, 0), (-1, 0), WHITE),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("ALIGN", (0, 0), (-1, 0), "CENTER"),
            ]
        )
    return TableStyle(commands)


def main() -> None:
    EXPORT_DIR.mkdir(parents=True, exist_ok=True)
    results = json.loads((ROOT / "assets" / "data" / "results.json").read_text(encoding="utf-8"))
    ledger = json.loads(
        (ROOT / "assets" / "data" / "research_ledger.json").read_text(encoding="utf-8")
    )
    brief = json.loads((ROOT / "assets" / "data" / "brief.json").read_text(encoding="utf-8"))

    (EXPORT_DIR / "Cairn_Research_Brief.md").write_text(brief["markdown"], encoding="utf-8")

    output = EXPORT_DIR / "Cairn_Research_Memo.pdf"
    document = SimpleDocTemplate(
        str(output),
        pagesize=A4,
        leftMargin=20 * mm,
        rightMargin=20 * mm,
        topMargin=18 * mm,
        bottomMargin=22 * mm,
        title="Cairn Multi-Asset Allocation Review",
        author="Cairn",
        subject="Public paper-portfolio research memo",
    )
    styles = getSampleStyleSheet()
    styles.add(
        ParagraphStyle(
            name="Eyebrow",
            parent=styles["BodyText"],
            fontName="Helvetica-Bold",
            fontSize=7.5,
            leading=10,
            textColor=GOLD,
            spaceAfter=8,
            alignment=TA_LEFT,
        )
    )
    styles.add(
        ParagraphStyle(
            name="MemoTitle",
            parent=styles["Title"],
            fontName="Helvetica-Bold",
            fontSize=25,
            leading=28,
            textColor=NAVY,
            alignment=TA_LEFT,
            spaceAfter=8,
        )
    )
    styles.add(
        ParagraphStyle(
            name="MemoLede",
            parent=styles["BodyText"],
            fontName="Helvetica",
            fontSize=9.5,
            leading=14,
            textColor=colors.HexColor("#45515C"),
            spaceAfter=12,
        )
    )
    styles.add(
        ParagraphStyle(
            name="Section",
            parent=styles["Heading2"],
            fontName="Helvetica-Bold",
            fontSize=13,
            leading=16,
            textColor=NAVY,
            spaceBefore=8,
            spaceAfter=7,
        )
    )
    styles.add(
        ParagraphStyle(
            name="MemoBody",
            parent=styles["BodyText"],
            fontName="Helvetica",
            fontSize=8.7,
            leading=12.5,
            textColor=colors.HexColor("#34434F"),
            spaceAfter=7,
        )
    )
    styles.add(
        ParagraphStyle(
            name="MemoBullet",
            parent=styles["BodyText"],
            fontName="Helvetica",
            fontSize=8.3,
            leading=12,
            leftIndent=10,
            firstLineIndent=-7,
            textColor=colors.HexColor("#34434F"),
            spaceAfter=4,
        )
    )
    styles.add(
        ParagraphStyle(
            name="Small",
            parent=styles["BodyText"],
            fontName="Helvetica",
            fontSize=7.2,
            leading=10,
            textColor=MUTED,
        )
    )

    story = [
        Paragraph("CAIRN / MONTHLY RESEARCH MEMO", styles["Eyebrow"]),
        Paragraph("Multi-asset allocation review", styles["MemoTitle"]),
        Paragraph(
            "Paper portfolio evidence, portfolio risk, attribution and explicit "
            "scenario assumptions for an HKD investor.",
            styles["MemoLede"],
        ),
    ]

    meta_rows = [
        ["Data through", results["market_data_through"], "Base currency", results["base_currency"]],
        ["Policy", results["version"], "Result contract", results["contract_version"]],
        ["Scenario model", results["scenario_model"]["version"], "Classification", "Paper portfolio"],
    ]
    meta_table = Table(meta_rows, colWidths=[25 * mm, 47 * mm, 29 * mm, 58 * mm])
    meta_table.setStyle(
        TableStyle(
            [
                ("FONTNAME", (0, 0), (-1, -1), "Helvetica"),
                ("FONTSIZE", (0, 0), (-1, -1), 7.7),
                ("TEXTCOLOR", (0, 0), (0, -1), MUTED),
                ("TEXTCOLOR", (2, 0), (2, -1), MUTED),
                ("TEXTCOLOR", (1, 0), (1, -1), NAVY),
                ("TEXTCOLOR", (3, 0), (3, -1), NAVY),
                ("BACKGROUND", (0, 0), (-1, -1), PALE),
                ("GRID", (0, 0), (-1, -1), 0.35, colors.HexColor("#E2D6B8")),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ("TOPPADDING", (0, 0), (-1, -1), 5),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
            ]
        )
    )
    story.extend([meta_table, Spacer(1, 8)])

    story.extend(
        [
            Paragraph("Executive summary", styles["Section"]),
            Paragraph(
                "The full-sample result does not establish an advantage from the "
                "tactical trend overlay. L1 TAA reduced volatility, but the 60/40 "
                "proxy delivered higher return and Sharpe. The research conclusion "
                "remains provisional rather than being rewritten after performance.",
                styles["MemoBody"],
            ),
        ]
    )

    performance_rows = [["Portfolio", "CAGR", "Volatility", "Sharpe", "Max drawdown"]]
    for name in ("L1 SAA", "L1 TAA", "60/40", "Equal weight"):
        metric = results["metrics"][name]
        performance_rows.append(
            [
                name,
                money_percent(metric["cagr"]),
                money_percent(metric["annual_volatility"]),
                f"{metric['sharpe']:.3f}",
                money_percent(metric["max_drawdown"]),
            ]
        )
    performance_table = Table(
        performance_rows,
        colWidths=[42 * mm, 29 * mm, 29 * mm, 29 * mm, 30 * mm],
        repeatRows=1,
    )
    performance_table.setStyle(table_style())
    story.extend([performance_table, Spacer(1, 6)])

    chart_path = ROOT / "assets" / "img" / "performance.png"
    chart = Image(str(chart_path), width=169 * mm, height=82 * mm)
    story.extend([chart, Spacer(1, 3)])
    story.append(
        Paragraph(
            "Source: public ETF adjusted closes and USD/HKD, translated to HKD with 10 bps one-way cost.",
            styles["Small"],
        )
    )
    story.append(PageBreak())

    story.extend(
        [
            Paragraph("Risk and concentration", styles["Section"]),
            Paragraph(
                f"Equity contributes {money_percent(results['risk_contribution']['SPY'] + results['risk_contribution']['VEA'] + results['risk_contribution']['EEM'])} "
                "of modelled variance while representing "
                f"{money_percent(results['latest_weights']['SPY'] + results['latest_weights']['VEA'] + results['latest_weights']['EEM'])} "
                "of capital. The largest single risk is "
                f"{results['risk_diagnostics']['dominant_risk_asset']} at "
                f"{money_percent(results['risk_diagnostics']['dominant_risk_share'])}.",
                styles["MemoBody"],
            ),
        ]
    )
    risk_rows = [["Asset", "Capital", "Risk", "Risk / capital"]]
    for ticker in results["latest_weights"]:
        risk_rows.append(
            [
                f"{results['ticker_labels'][ticker]} ({ticker})",
                money_percent(results["latest_weights"][ticker]),
                money_percent(results["risk_contribution"][ticker]),
                f"{results['risk_diagnostics']['risk_to_capital'][ticker]:.2f}x",
            ]
        )
    risk_table = Table(risk_rows, colWidths=[78 * mm, 30 * mm, 30 * mm, 31 * mm], repeatRows=1)
    risk_table.setStyle(table_style())
    story.extend([risk_table, Spacer(1, 9)])

    story.extend(
        [
            Paragraph("Attribution reconciliation", styles["Section"]),
            Paragraph(
                f"Gross asset contribution of {money_percent(results['attribution_summary']['gross_contribution'])} "
                f"less annualised cost of {money_percent(results['attribution_summary']['annual_cost'])} "
                f"gives a net arithmetic return of {money_percent(results['attribution_summary']['net_arithmetic_return'])}. "
                f"The compounding residual of {money_percent(results['attribution_summary']['compounding_residual'])} "
                f"closes to the reported CAGR of {money_percent(results['attribution_summary']['reconciled_cagr'])}.",
                styles["MemoBody"],
            ),
            Paragraph("Evidence that would overturn the thesis", styles["Section"]),
        ]
    )
    for condition in ledger["current_falsifiers"]:
        story.append(Paragraph(f"- {condition}", styles["MemoBullet"]))

    story.extend([Spacer(1, 8), Paragraph("Scenario assumptions", styles["Section"])])
    for limitation in results["scenario_model"]["limitations"]:
        story.append(Paragraph(f"- {limitation}", styles["MemoBullet"]))

    story.extend(
        [
            Spacer(1, 10),
            Paragraph(
                "This memo is a research artifact. It contains no real money, personal "
                "account, broker execution or investment recommendation.",
                styles["Small"],
            ),
            Paragraph(
                "Artifacts: assets/data/results.json; assets/data/research_ledger.json; "
                "assets/data/brief.json; assets/data/contract.json.",
                styles["Small"],
            ),
        ]
    )

    document.build(story, onFirstPage=footer, onLaterPages=footer)
    print(output)


if __name__ == "__main__":
    main()

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const results = JSON.parse(await fs.readFile(path.join(root, "assets", "data", "results.json"), "utf8"));
const outputDir = path.join(root, "assets", "exports");
const outputPath = path.join(outputDir, "Cairn_Allocation_Review.xlsx");

await fs.mkdir(outputDir, { recursive: true });

const font = "Helvetica Neue";
const navy = "#102238";
const gold = "#D7B46A";
const paleGold = "#F6EFD9";
const lightBlue = "#E8F0F7";
const paleRed = "#FCE8E5";
const inputBlue = "#1F4E79";
const inputFill = "#FFF2CC";
const linkGreen = "#19734E";
const text = "#23313D";
const muted = "#697786";
const border = "#CCD4DA";

function styleBase(sheet, rangeAddress) {
  const range = sheet.getRange(rangeAddress);
  range.format.font = { name: font, size: 10, color: text };
  range.format.verticalAlignment = "center";
  return range;
}

function title(sheet, textValue, lastColumn = "L") {
  sheet.getRange("A:A").format.columnWidth = 2.83;
  sheet.getRange("B2").values = [[textValue]];
  sheet.getRange("B2").format.font = { name: font, size: 14, bold: true, color: navy };
  sheet.getRange(`B2:${lastColumn}2`).format.borders = {
    bottom: { style: "thin", color: "#B9A06A" },
  };
  sheet.getRange("B3").values = [[sheet.name]];
  sheet.getRange("B3").format.font = { name: font, size: 10, color: muted };
  sheet.getRange("B2:4").format.rowHeight = 20;
  sheet.showGridLines = false;
}

function styleHeader(range) {
  range.format.fill = navy;
  range.format.font = { name: font, size: 10, bold: true, color: "#FFFFFF" };
  range.format.horizontalAlignment = "center";
  range.format.verticalAlignment = "center";
  range.format.rowHeight = 14;
  range.format.borders = { preset: "all", style: "thin", color: "#FFFFFF" };
}

function styleTable(range, rows) {
  range.format.borders = {
    top: { style: "thin", color: border },
    bottom: { style: "thin", color: border },
    insideHorizontal: { style: "thin", color: border },
  };
  range.format.rowHeight = rows;
}

const workbook = Workbook.create();
const summary = workbook.worksheets.add("Summary");
const inputs = workbook.worksheets.add("Inputs");
const scenario = workbook.worksheets.add("Scenario");

title(summary, "Cairn multi-asset review", "L");
summary.getRange("B5:C5").values = [["Data through", results.market_data_through]];
summary.getRange("B6:C6").values = [["Base currency", results.base_currency]];
summary.getRange("B7:C7").values = [["Policy", results.version]];
summary.getRange("B8:C8").values = [["Classification", "Paper research portfolio"]];
styleTable(styleBase(summary, "B5:C8"), 14);
summary.getRange("B5:B8").format.font = { name: font, size: 10, bold: true, color: muted };

summary.getRange("B10:F10").values = [["Portfolio outcomes", "", "", "", ""]];
summary.getRange("B10:F10").merge();
summary.getRange("B10:F10").format.fill = paleGold;
summary.getRange("B10:F10").format.font = { name: font, size: 10, bold: true, color: navy };
summary.getRange("B10:F10").format.rowHeight = 14;
summary.getRange("B11:F11").values = [["Portfolio", "CAGR", "Volatility", "Sharpe", "Max drawdown"]];
styleHeader(summary.getRange("B11:F11"));
["L1 SAA", "L1 TAA", "60/40", "Equal weight"].forEach((name, index) => {
  const sourceRow = 20 + index;
  summary.getRange(`B${12 + index}:F${12 + index}`).formulas = [[
    `=Inputs!B${sourceRow}`,
    `=Inputs!C${sourceRow}`,
    `=Inputs!D${sourceRow}`,
    `=Inputs!E${sourceRow}`,
    `=Inputs!F${sourceRow}`,
  ]];
});
styleBase(summary, "B12:F15");
styleTable(summary.getRange("B12:F15"), 14);
summary.getRange("C12:C15").format.numberFormat = '0.0%;(0.0%);0.0%';
summary.getRange("D12:D15").format.numberFormat = '0.0%;(0.0%);0.0%';
summary.getRange("E12:E15").format.numberFormat = '0.000';
summary.getRange("F12:F15").format.numberFormat = '0.0%;(0.0%);0.0%';
summary.getRange("C12:F15").format.font = { name: font, size: 10, color: linkGreen };

summary.getRange("B18:C18").values = [["Scenario portfolio impact", null]];
summary.getRange("C18").formulas = [["=Scenario!J20"]];
summary.getRange("B19:C19").values = [["Largest risk contributor", null]];
summary.getRange("C19").values = [[results.risk_diagnostics.dominant_risk_asset]];
summary.getRange("B20:C20").values = [["Largest risk share", null]];
summary.getRange("C20").values = [[results.risk_diagnostics.dominant_risk_share]];
styleTable(styleBase(summary, "B18:C20"), 14);
summary.getRange("C18").format.numberFormat = '0.0%;(0.0%);0.0%';
summary.getRange("C18").format.font = { name: font, size: 10, bold: true, color: linkGreen };
summary.getRange("C20").format.numberFormat = '0.0%;(0.0%);0.0%';

summary.getRange("B22:E22").values = [["Current allocation", "", "", ""]];
summary.getRange("B22:E22").merge();
summary.getRange("B22:E22").format.fill = paleGold;
summary.getRange("B22:E22").format.font = { name: font, size: 10, bold: true, color: navy };
summary.getRange("B22:E22").format.rowHeight = 14;
summary.getRange("B23:E23").values = [["Asset", "Ticker", "Weight", "Risk contribution"]];
styleHeader(summary.getRange("B23:E23"));
Object.keys(results.latest_weights).forEach((ticker, index) => {
  const row = 24 + index;
  const sourceRow = 8 + index;
  summary.getRange(`B${row}:E${row}`).formulas = [[
    `=Inputs!B${sourceRow}`,
    `=Inputs!C${sourceRow}`,
    `=Inputs!E${sourceRow}`,
    `=Inputs!J${sourceRow}`,
  ]];
});
styleBase(summary, "B24:E31");
styleTable(summary.getRange("B24:E31"), 14);
summary.getRange("D24:D31").format.numberFormat = '0.0%;(0.0%);0.0%';
summary.getRange("E24:E31").format.numberFormat = '0.0%;(0.0%);0.0%';
summary.getRange("B23:E31").format.font = { name: font, size: 10, color: text };
summary.getRange("E24:E31").format.font = { name: font, size: 10, color: linkGreen };
summary.getRange("B33").values = [[
  "Sources: public ETF adjusted closes and USD/HKD; HKD unhedged; monthly returns after 10 bps one-way cost.",
]];
summary.getRange("B33:L33").merge();
summary.getRange("B33").format.font = { name: font, size: 9, italic: true, color: muted };
summary.getRange("B33").format.wrapText = true;
summary.getRange("B33").format.rowHeight = 28;
summary.freezePanes.freezeRows(4);
summary.getRange("B:B").format.columnWidth = 28;
summary.getRange("C:C").format.columnWidth = 16;
summary.getRange("D:F").format.columnWidth = 14;
summary.getRange("G:L").format.columnWidth = 12;

const outcomeChart = summary.charts.add("bar", summary.getRange("B11:C15"));
outcomeChart.title = "Annualised return";
outcomeChart.hasLegend = false;
outcomeChart.titleTextStyle.typeface = font;
outcomeChart.titleTextStyle.fontSize = 11;
outcomeChart.xAxis = { axisType: "textAxis", textStyle: { typeface: font, fontSize: 10 } };
outcomeChart.yAxis = {
  numberFormatCode: "0.0%",
  numberFormatSourceLinked: false,
  textStyle: { typeface: font, fontSize: 10 },
};
outcomeChart.setPosition("G10", "L21");

title(inputs, "Public research inputs", "K");
styleBase(inputs, "B5:K13");
inputs.getRange("B5:K5").values = [[
  "Asset",
  "Ticker",
  "Policy weight",
  "Current weight",
  "Equity beta",
  "Duration years",
  "Spread duration",
  "FX exposure",
  "Risk contribution",
  "Annual return contribution",
]];
styleHeader(inputs.getRange("B5:K5"));
Object.keys(results.latest_weights).forEach((ticker, index) => {
  const row = 6 + index;
  const assumptions = results.scenario_model.assets[ticker];
  inputs.getRange(`B${row}:K${row}`).values = [[
    results.ticker_labels[ticker],
    ticker,
    results.policy_weights[ticker],
    results.latest_weights[ticker],
    assumptions.equity_beta,
    assumptions.duration_years,
    assumptions.spread_duration,
    assumptions.fx_exposure,
    results.risk_contribution[ticker],
    results.annual_return_contribution[ticker],
  ]];
});
styleTable(inputs.getRange("B6:K13"), 14);
inputs.getRange("D6:D13").format.numberFormat = '0.0%;(0.0%);0.0%';
inputs.getRange("E6:F13").format.numberFormat = '0.0%';
inputs.getRange("G6:G13").format.numberFormat = '0.0';
inputs.getRange("H6:H13").format.numberFormat = '0.0';
inputs.getRange("J6:K13").format.numberFormat = '0.0%;(0.0%);0.0%';

inputs.getRange("B16:E16").merge();
inputs.getRange("B16").values = [["Portfolio metrics"]];
inputs.getRange("B16:E16").format.fill = paleGold;
inputs.getRange("B16:E16").format.font = { name: font, size: 10, bold: true, color: navy };
inputs.getRange("B16:E16").format.rowHeight = 14;
styleBase(inputs, "B17:F23");
inputs.getRange("B17:F17").values = [[
  "Portfolio",
  "CAGR",
  "Volatility",
  "Sharpe",
  "Max drawdown",
]];
styleHeader(inputs.getRange("B17:F17"));
["L1 SAA", "L1 TAA", "60/40", "Equal weight"].forEach((name, index) => {
  const row = 20 + index;
  const metric = results.metrics[name];
  inputs.getRange(`B${row}:F${row}`).values = [[
    name,
    metric.cagr,
    metric.annual_volatility,
    metric.sharpe,
    metric.max_drawdown,
  ]];
});
styleTable(inputs.getRange("B20:F23"), 14);
inputs.getRange("C20:C23").format.numberFormat = '0.0%;(0.0%);0.0%';
inputs.getRange("D20:D23").format.numberFormat = '0.0%;(0.0%);0.0%';
inputs.getRange("E20:E23").format.numberFormat = '0.000';
inputs.getRange("F20:F23").format.numberFormat = '0.0%;(0.0%);0.0%';
inputs.getRange("B26:K26").merge();
inputs.getRange("B26").values = [[
  "Source: Yahoo Finance via yfinance. Adjusted closes translated to HKD without hedging. Raw vendor data is not redistributed.",
]];
inputs.getRange("B26").format.font = { name: font, size: 9, italic: true, color: muted };
inputs.getRange("B26").format.wrapText = true;
inputs.getRange("B26").format.rowHeight = 30;
inputs.freezePanes.freezeRows(5);
inputs.getRange("B:C").format.columnWidth = 26;
inputs.getRange("D:K").format.columnWidth = 16;

title(scenario, "Scenario lab", "J");
scenario.getRange("B5:C5").values = [["Equity shock", 0]];
scenario.getRange("B6:C6").values = [["Rate shock (bp)", 0]];
scenario.getRange("B7:C7").values = [["Credit spread shock (bp)", 0]];
scenario.getRange("B8:C8").values = [["USD/HKD shock", 0]];
styleBase(scenario, "B5:C8");
styleTable(scenario.getRange("B5:C8"), 14);
scenario.getRange("B5:B8").format.font = { name: font, size: 10, bold: true, color: muted };
scenario.getRange("C5:C8").format.fill = inputFill;
scenario.getRange("C5:C8").format.font = { name: font, size: 10, bold: true, color: inputBlue };
scenario.getRange("C5,C8").format.numberFormat = '0.0%;(0.0%);0.0%';
scenario.getRange("C6:C7").format.numberFormat = '0;#;(0);@';

styleBase(scenario, "B10:J20");
scenario.getRange("B10:J10").values = [[
  "Asset",
  "Weight",
  "Equity",
  "Rates",
  "Credit",
  "Local return",
  "FX",
  "Total shock",
  "Contribution",
]];
styleHeader(scenario.getRange("B10:J10"));
Object.keys(results.latest_weights).forEach((ticker, index) => {
  const inputRow = 6 + index;
  const row = 11 + index;
  scenario.getRange(`B${row}:J${row}`).formulas = [[
    `=Inputs!B${inputRow}`,
    `=Inputs!E${inputRow}`,
    `=Inputs!F${inputRow}*$C$5`,
    `=-Inputs!G${inputRow}*($C$6/10000)`,
    `=-Inputs!H${inputRow}*($C$7/10000)`,
    `=SUM(D${row}:F${row})`,
    `=$C$8*Inputs!I${inputRow}`,
    `=(1+G${row})*(1+H${row})-1`,
    `=C${row}*I${row}`,
  ]];
});
styleTable(scenario.getRange("B11:J18"), 14);
scenario.getRange("C11:C18").format.numberFormat = '0.0%;(0.0%);0.0%';
scenario.getRange("D11:I18").format.numberFormat = '0.0%;(0.0%);0.0%';
scenario.getRange("J11:J18").format.numberFormat = '0.0%;(0.0%);0.0%';
scenario.getRange("J11:J18").format.font = { name: font, size: 10, bold: true, color: text };
scenario.getRange("C11:J18").format.font = { name: font, size: 10, color: linkGreen };

scenario.getRange("B20:J20").values = [["Portfolio impact", null, null, null, null, null, null, null, null]];
scenario.getRange("C20").formulas = [["=SUM(C11:C18)"]];
scenario.getRange("I20:J20").formulas = [["=SUM(J11:J18)", "=SUM(J11:J18)"]];
scenario.getRange("B20:J20").format.fill = paleGold;
scenario.getRange("B20:J20").format.font = { name: font, size: 10, bold: true, color: navy };
scenario.getRange("B20:J20").format.borders = {
  top: { style: "medium", color: navy },
  bottom: { style: "medium", color: navy },
};
scenario.getRange("B20:J20").format.rowHeight = 14;
scenario.getRange("C20").format.numberFormat = '0.0%;(0.0%);0.0%';
scenario.getRange("I20:J20").format.numberFormat = '0.0%;(0.0%);0.0%';
scenario.getRange("B22:D22").values = [["Weight check", null, null]];
scenario.getRange("C22").formulas = [["=SUM(C11:C18)"]];
scenario.getRange("C22").format.numberFormat = '0.0%;(0.0%);0.0%';
scenario.getRange("B22:C22").format.font = { name: font, size: 10, italic: true, color: muted };
scenario.getRange("B24:J25").merge();
scenario.getRange("B24").values = [[
  "Illustrative linear sensitivities. Duration and credit spreads are fixed assumptions. No convexity, liquidity, tax, financing or second-order cross-asset effects.",
]];
scenario.getRange("B24").format.font = { name: font, size: 9, italic: true, color: muted };
scenario.getRange("B24").format.wrapText = true;
scenario.getRange("B24").format.rowHeight = 34;
scenario.freezePanes.freezeRows(4);
scenario.getRange("B:B").format.columnWidth = 28;
scenario.getRange("C:J").format.columnWidth = 14;

workbook.recalculate();
const errors = await workbook.inspect({
  kind: "match",
  searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A|#NUM!|#NULL!|#SPILL!|#CALC!",
  options: { useRegex: true, maxResults: 100 },
  summary: "scenario workbook formula error scan",
});
if (errors.ndjson && /#REF!|#DIV\/0!|#VALUE!|#NAME\?|#N\/A|#NUM!|#NULL!|#SPILL!|#CALC!/.test(errors.ndjson)) {
  console.error(errors.ndjson);
  process.exitCode = 1;
} else {
  const summaryPreview = await workbook.render({
    sheetName: "Summary",
    autoCrop: "all",
    scale: 1,
    format: "png",
  });
  await fs.writeFile(
    path.join(root, "tmp", "workbook-summary.png"),
    new Uint8Array(await summaryPreview.arrayBuffer()),
  );
  const scenarioPreview = await workbook.render({
    sheetName: "Scenario",
    autoCrop: "all",
    scale: 1,
    format: "png",
  });
  await fs.writeFile(
    path.join(root, "tmp", "workbook-scenario.png"),
    new Uint8Array(await scenarioPreview.arrayBuffer()),
  );
  const output = await SpreadsheetFile.exportXlsx(workbook);
  await output.save(outputPath);
  console.log(outputPath);
}

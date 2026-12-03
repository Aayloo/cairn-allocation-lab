import path from "node:path";
import { fileURLToPath } from "node:url";
import { FileBlob, SpreadsheetFile } from "@oai/artifact-tool";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const workbookPath = path.join(root, "assets", "exports", "Cairn_Allocation_Review.xlsx");
const input = await FileBlob.load(workbookPath);
const workbook = await SpreadsheetFile.importXlsx(input);
const scenario = workbook.worksheets.getItem("Scenario");
const summary = workbook.worksheets.getItem("Summary");

scenario.getRange("C6").values = [[100]];
workbook.recalculate();
const scenarioImpact = Number(scenario.getRange("J20").values[0][0]);
const summaryImpact = Number(summary.getRange("C18").values[0][0]);
if (!(scenarioImpact < 0) || Math.abs(scenarioImpact - summaryImpact) > 1e-10) {
  throw new Error(`Scenario linkage failed: ${scenarioImpact} vs ${summaryImpact}`);
}

scenario.getRange("C6").values = [[0]];
workbook.recalculate();
const restored = Number(scenario.getRange("J20").values[0][0]);
if (Math.abs(restored) > 1e-10) {
  throw new Error(`Scenario input did not restore: ${restored}`);
}

const errors = await workbook.inspect({
  kind: "match",
  searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A|#NUM!|#NULL!|#SPILL!|#CALC!",
  options: { useRegex: true, maxResults: 100 },
  summary: "workbook verification formula error scan",
});
if (errors.ndjson && /#REF!|#DIV\/0!|#VALUE!|#NAME\?|#N\/A|#NUM!|#NULL!|#SPILL!|#CALC!/.test(errors.ndjson)) {
  throw new Error(errors.ndjson);
}

console.log(JSON.stringify({
  rateShockImpact: scenarioImpact,
  summaryLink: summaryImpact,
  restored,
}));

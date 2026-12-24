import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url)) + "\\..";
const url = "http://127.0.0.1:8767/";
const outputDir = path.join(root, "tmp", "qa");
fs.mkdirSync(outputDir, { recursive: true });

const chromePath = [
  process.env.CHROME_PATH,
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((candidate) => candidate && fs.existsSync(candidate));
if (!chromePath) throw new Error("Chrome or Edge was not found.");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function get(target) {
  return new Promise((resolve, reject) => {
    const request = http.get(target, (response) => {
      let data = "";
      response.setEncoding("utf8");
      response.on("data", (chunk) => {
        data += chunk;
      });
      response.on("end", () => resolve({ statusCode: response.statusCode, data }));
    });
    request.setTimeout(2_000, () => request.destroy(new Error("timeout")));
    request.on("error", reject);
  });
}

async function waitFor(target) {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    try {
      const response = await get(target);
      if (response.statusCode >= 200 && response.statusCode < 300) return;
    } catch {
      // Wait for the server or browser to start.
    }
    await sleep(100);
  }
  throw new Error(`Timed out waiting for ${target}`);
}

class Cdp {
  constructor(socket) {
    this.socket = socket;
    this.id = 0;
    this.pending = new Map();
    this.events = new Map();
    socket.addEventListener("message", (event) => {
      const message = JSON.parse(event.data);
      if (message.id && this.pending.has(message.id)) {
        const pending = this.pending.get(message.id);
        this.pending.delete(message.id);
        if (message.error) pending.reject(new Error(message.error.message));
        else pending.resolve(message.result);
        return;
      }
      (this.events.get(message.method) || []).forEach((handler) => handler(message.params));
    });
  }

  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.socket.send(JSON.stringify({ id, method, params }));
    });
  }

  on(event, handler) {
    const handlers = this.events.get(event) || [];
    handlers.push(handler);
    this.events.set(event, handlers);
  }
}

const server = spawn("python", ["-m", "http.server", "8767", "--bind", "127.0.0.1"], {
  cwd: root,
  stdio: "ignore",
  windowsHide: true,
});
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "l1-portfolio-qa-"));
const chrome = spawn(
  chromePath,
  [
    "--headless=new",
    "--disable-gpu",
    "--disable-extensions",
    "--disable-background-networking",
    "--no-first-run",
    "--remote-debugging-port=9225",
    `--user-data-dir=${profile}`,
    url,
  ],
  { stdio: "ignore", windowsHide: true },
);

let socket;
try {
  await waitFor(url);
  await waitFor("http://127.0.0.1:9225/json/version");
  const targets = JSON.parse((await get("http://127.0.0.1:9225/json/list")).data);
  const page = targets.find((target) => target.type === "page");
  socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });

  const cdp = new Cdp(socket);
  const errors = [];
  cdp.on("Runtime.exceptionThrown", (event) => errors.push(event.exceptionDetails.text));
  cdp.on("Log.entryAdded", (event) => {
    if (event.entry.level === "error") errors.push(event.entry.text);
  });
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  await cdp.send("Log.enable");

  const reports = [];
  for (const viewport of [
    { name: "desktop", width: 1440, height: 1000, mobile: false },
    { name: "laptop", width: 1024, height: 900, mobile: false },
    { name: "tablet", width: 768, height: 900, mobile: true },
    { name: "mobile", width: 390, height: 844, mobile: true },
  ]) {
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: viewport.width,
      height: viewport.height,
      deviceScaleFactor: 1,
      mobile: viewport.mobile,
    });
    await cdp.send("Page.navigate", { url });
    await sleep(850);
    const result = await cdp.send("Runtime.evaluate", {
      returnByValue: true,
      expression: `(() => {
        const ids = new Set([...document.querySelectorAll("[id]")].map((node) => node.id));
        return {
          title: document.title,
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
          brokenImages: [...document.images]
            .filter((image) => !image.complete || image.naturalWidth === 0)
            .map((image) => image.getAttribute("src")),
          missingAnchors: [...document.querySelectorAll('a[href^="#"]')]
            .filter((anchor) => anchor.hash && !ids.has(anchor.hash.slice(1)))
            .map((anchor) => anchor.getAttribute("href")),
          missingResults: [...document.querySelectorAll("[data-result], [data-weight], [data-risk], [data-contribution]")]
            .filter((node) => node.textContent.trim() === "—")
            .map((node) => node.dataset.result || node.dataset.weight || node.dataset.risk || node.dataset.contribution),
          h1Count: document.querySelectorAll("h1").length,
          sectionCount: document.querySelectorAll("main section[id]").length,
        };
      })()`,
    });
    const metrics = result.result.value;
    if (metrics.scrollWidth > metrics.clientWidth + 1) throw new Error(`${viewport.name}: horizontal overflow`);
    if (metrics.brokenImages.length) throw new Error(`${viewport.name}: broken images`);
    if (metrics.missingAnchors.length) throw new Error(`${viewport.name}: missing anchors`);
    if (metrics.missingResults.length) {
      throw new Error(`${viewport.name}: unresolved results: ${metrics.missingResults.join(", ")}`);
    }
    if (metrics.h1Count !== 1 || metrics.sectionCount !== 6) throw new Error(`${viewport.name}: bad heading or section count`);

    if (viewport.name === "mobile") {
      const menu = await cdp.send("Runtime.evaluate", {
        returnByValue: true,
        awaitPromise: true,
        expression: `(async () => {
          const button = document.querySelector("#menu-button");
          button.click();
          await new Promise((resolve) => setTimeout(resolve, 280));
          const open = document.body.classList.contains("nav-open");
          button.click();
          await new Promise((resolve) => setTimeout(resolve, 280));
          return { open, closed: !document.body.classList.contains("nav-open") };
        })()`,
      });
      if (!menu.result.value.open || !menu.result.value.closed) throw new Error("mobile navigation failed");
      const mobileSnapshot = await cdp.send("Runtime.evaluate", {
        returnByValue: true,
        awaitPromise: true,
        expression: `(async () => {
          document.querySelector('.mobile-nav [data-view-target="allocation"]').click();
          await new Promise((resolve) => setTimeout(resolve, 60));
          document.querySelector("#open-snapshot-import").click();
          await new Promise((resolve) => setTimeout(resolve, 60));
          const dialog = document.querySelector("#snapshot-dialog");
          const rect = dialog.getBoundingClientRect();
          const result = {
            open: dialog.open,
            fitsWidth: rect.left >= 0 && rect.right <= window.innerWidth + 1,
            fitsHeight: rect.top >= 0 && rect.bottom <= window.innerHeight + 1,
          };
          document.querySelector("#snapshot-close").click();
          return result;
        })()`,
      });
      if (!mobileSnapshot.result.value.open || !mobileSnapshot.result.value.fitsWidth || !mobileSnapshot.result.value.fitsHeight) {
        throw new Error(`mobile snapshot dialog failed: ${JSON.stringify(mobileSnapshot.result.value)}`);
      }
    }

    if (viewport.name === "desktop") {
      const interaction = await cdp.send("Runtime.evaluate", {
        returnByValue: true,
        awaitPromise: true,
        expression: `(async () => {
          const workspaceChecks = [];
          for (const id of ["command", "allocation", "risk", "attribution", "research", "evidence"]) {
            document.querySelector('.sidebar [data-view-target="' + id + '"]').click();
            await new Promise((resolve) => setTimeout(resolve, 60));
            workspaceChecks.push({
              id,
              visible: !document.querySelector("#" + id).hidden,
              overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
              heading: Boolean(document.querySelector("#" + id + " h1, #" + id + " h2")),
            });
          }
          document.querySelector('.sidebar [data-view-target="command"]').click();
          await new Promise((resolve) => setTimeout(resolve, 60));
          document.querySelector('.sidebar [data-view-target="allocation"]').click();
          await new Promise((resolve) => setTimeout(resolve, 60));
          document.querySelector("#use-policy-allocation").click();
          const policyStatus = document.querySelector("#allocation-constraint-status").textContent.trim();
          const spyNumber = document.querySelector('[data-allocation-ticker="SPY"][data-allocation-control-type="number"]');
          spyNumber.value = "50";
          spyNumber.dispatchEvent(new Event("input", { bubbles: true }));
          await new Promise((resolve) => setTimeout(resolve, 60));
          const invalidStatus = document.querySelector("#allocation-constraint-status").textContent.trim();
          const headlineInvalid = spyNumber.getAttribute("aria-invalid");
          const invalidTicketStatus = document.querySelector("#rebalance-ticket-status").textContent.trim();
          const invalidTicketCopyDisabled = document.querySelector("#copy-rebalance-ticket").disabled;
          document.querySelector("#use-policy-allocation").click();
          await new Promise((resolve) => setTimeout(resolve, 60));
          const restoredStatus = document.querySelector("#allocation-constraint-status").textContent.trim();
          document.querySelector("#open-snapshot-import").click();
          await new Promise((resolve) => setTimeout(resolve, 70));
          const snapshotOpened = document.querySelector("#snapshot-dialog").open;
          const snapshotPrivacy = document.querySelector(".snapshot-privacy").textContent.trim();
          document.querySelector("#snapshot-template").click();
          await new Promise((resolve) => setTimeout(resolve, 30));
          const csvSnapshotStatus = document.querySelector("#snapshot-status").textContent.trim();
          const csvSnapshotRows = document.querySelectorAll("#snapshot-preview tbody tr").length;
          const csvSnapshotApplyEnabled = !document.querySelector("#snapshot-apply").disabled;
          const snapshotInput = document.querySelector("#snapshot-input");
          snapshotInput.value = "ticker,weight_percent\\nSPY,120\\nSPY,-20";
          snapshotInput.dispatchEvent(new Event("input", { bubbles: true }));
          document.querySelector("#snapshot-validate").click();
          await new Promise((resolve) => setTimeout(resolve, 30));
          const invalidSnapshotStatus = document.querySelector("#snapshot-status").textContent.trim();
          const invalidSnapshotIssues = document.querySelectorAll("#snapshot-issues li").length;
          const invalidSnapshotApplyDisabled = document.querySelector("#snapshot-apply").disabled;
          snapshotInput.value = JSON.stringify({ weights: window.PORTFOLIO_RESULTS.policy_weights });
          snapshotInput.dispatchEvent(new Event("input", { bubbles: true }));
          document.querySelector("#snapshot-validate").click();
          await new Promise((resolve) => setTimeout(resolve, 30));
          const jsonSnapshotStatus = document.querySelector("#snapshot-status").textContent.trim();
          const jsonSnapshotRows = document.querySelectorAll("#snapshot-preview tbody tr").length;
          const jsonSnapshotApplyEnabled = !document.querySelector("#snapshot-apply").disabled;
          document.querySelector("#snapshot-apply").click();
          await new Promise((resolve) => setTimeout(resolve, 70));
          const snapshotClosed = !document.querySelector("#snapshot-dialog").open;
          const snapshotSpy = document.querySelector('[data-allocation-ticker="SPY"][data-allocation-control-type="number"]').value;
          const snapshotAppliedStatus = document.querySelector("#allocation-constraint-status").textContent.trim();
          const snapshotToast = document.querySelector("#toast").textContent.trim();
          const ticketStatus = document.querySelector("#rebalance-ticket-status").textContent.trim();
          const ticketRows = document.querySelectorAll("#rebalance-ticket-rows tr").length;
          const ticketTurnover = document.querySelector("#ticket-turnover").textContent.trim();
          const ticketCost = document.querySelector("#ticket-cost").textContent.trim();
          const ticketCopyEnabled = !document.querySelector("#copy-rebalance-ticket").disabled;
          const ticketDownloadEnabled = !document.querySelector("#download-rebalance-ticket").disabled;
          Object.defineProperty(navigator, "clipboard", {
            configurable: true,
            value: { writeText: async (text) => { window.__cairnTicketCopy = text; } },
          });
          document.querySelector("#copy-rebalance-ticket").click();
          await new Promise((resolve) => setTimeout(resolve, 40));
          const ticketCopyText = window.__cairnTicketCopy || "";
          const originalCreateObjectUrl = URL.createObjectURL;
          const originalAnchorClick = HTMLAnchorElement.prototype.click;
          URL.createObjectURL = function (blob) {
            window.__cairnTicketBlob = blob;
            return originalCreateObjectUrl.call(URL, blob);
          };
          HTMLAnchorElement.prototype.click = function () {
            window.__cairnTicketDownload = this.download;
          };
          document.querySelector("#download-rebalance-ticket").click();
          await new Promise((resolve) => setTimeout(resolve, 40));
          const ticketCsv = window.__cairnTicketBlob ? await window.__cairnTicketBlob.text() : "";
          const ticketDownload = window.__cairnTicketDownload || "";
          URL.createObjectURL = originalCreateObjectUrl;
          HTMLAnchorElement.prototype.click = originalAnchorClick;
          const insuranceInput = (key, value) => {
            const input = document.querySelector('[data-insurance-key="' + key + '"]');
            input.value = String(value);
            input.dispatchEvent(new Event("input", { bubbles: true }));
          };
          const insuranceDefault = {
            status: document.querySelector("#insurance-overall-status").textContent.trim(),
            duration: document.querySelector("#insurance-asset-duration").textContent.trim(),
            durationStatus: document.querySelector("#insurance-duration-status").textContent.trim(),
            liquidityStatus: document.querySelector("#insurance-liquidity-status").textContent.trim(),
            capitalStatus: document.querySelector("#insurance-capital-status").textContent.trim(),
            liquidity: document.querySelector("#insurance-liquidity-coverage").textContent.trim(),
            capital: document.querySelector("#insurance-capital-charge").textContent.trim(),
            scheduleRows: document.querySelectorAll("#insurance-schedule-table tbody tr").length,
          };
          insuranceInput("liabilityDuration", 3);
          insuranceInput("liquidityFloor", 90);
          insuranceInput("capitalBudget", 1);
          await new Promise((resolve) => setTimeout(resolve, 40));
          const insuranceStressed = {
            status: document.querySelector("#insurance-overall-status").textContent.trim(),
            durationStatus: document.querySelector("#insurance-duration-status").textContent.trim(),
            liquidityStatus: document.querySelector("#insurance-liquidity-status").textContent.trim(),
            capitalStatus: document.querySelector("#insurance-capital-status").textContent.trim(),
            summary: document.querySelector("#insurance-summary").textContent.trim(),
          };
          document.querySelector("#reset-insurance-assumptions").click();
          await new Promise((resolve) => setTimeout(resolve, 30));
          const insuranceReset = {
            liability: document.querySelector("#insurance-liability-duration").value,
            liquidity: document.querySelector("#insurance-liquidity-floor").value,
            budget: document.querySelector("#insurance-capital-budget").value,
            status: document.querySelector("#insurance-overall-status").textContent.trim(),
          };
          insuranceInput("liabilityDuration", 3);
          await new Promise((resolve) => setTimeout(resolve, 30));
          const insuranceAdjusted = {
            status: document.querySelector("#insurance-overall-status").textContent.trim(),
            gap: document.querySelector("#insurance-duration-gap").textContent.trim(),
            liability: document.querySelector("#insurance-liability-duration").value,
          };
          const modelName = document.querySelector("#saved-model-name");
          const modelSelect = document.querySelector("#saved-model-select");
          const modelVersion = document.querySelector("#saved-model-version");
          const saveModel = document.querySelector("#save-model-version");
          const loadModel = document.querySelector("#load-model-version");
          const setAllocationNumber = (ticker, value) => {
            const input = document.querySelector('[data-allocation-ticker="' + ticker + '"][data-allocation-control-type="number"]');
            input.value = String(value);
            input.dispatchEvent(new Event("input", { bubbles: true }));
          };
          modelName.value = "Insurance core";
          saveModel.click();
          await new Promise((resolve) => setTimeout(resolve, 50));
          const modelFirstSave = {
            count: document.querySelector("#saved-model-count").textContent.trim(),
            version: modelVersion.value,
            feedback: document.querySelector("#saved-model-feedback").textContent.trim(),
          };
          setAllocationNumber("SPY", 25);
          setAllocationNumber("VEA", 5);
          await new Promise((resolve) => setTimeout(resolve, 40));
          modelName.value = "insurance core";
          saveModel.click();
          await new Promise((resolve) => setTimeout(resolve, 50));
          const modelSecondVersion = {
            count: document.querySelector("#saved-model-count").textContent.trim(),
            version: modelVersion.value,
          };
          modelName.value = "Insurance core";
          saveModel.click();
          await new Promise((resolve) => setTimeout(resolve, 40));
          const duplicateFeedback = document.querySelector("#saved-model-feedback").textContent.trim();
          modelName.value = "Growth tilt";
          saveModel.click();
          await new Promise((resolve) => setTimeout(resolve, 50));
          const twoModelsCount = document.querySelector("#saved-model-count").textContent.trim();
          const modelOptions = [...modelSelect.options].map((option) => option.textContent.trim());
          const insuranceOption = [...modelSelect.options].find((option) => option.textContent.startsWith("Insurance core"));
          modelSelect.value = insuranceOption.value;
          modelSelect.dispatchEvent(new Event("change", { bubbles: true }));
          await new Promise((resolve) => setTimeout(resolve, 40));
          modelVersion.value = "1";
          modelVersion.dispatchEvent(new Event("change", { bubbles: true }));
          loadModel.click();
          await new Promise((resolve) => setTimeout(resolve, 40));
          const loadedV1Spy = document.querySelector('[data-allocation-ticker="SPY"][data-allocation-control-type="number"]').value;
          modelVersion.value = "2";
          modelVersion.dispatchEvent(new Event("change", { bubbles: true }));
          loadModel.click();
          await new Promise((resolve) => setTimeout(resolve, 40));
          const loadedV2Spy = document.querySelector('[data-allocation-ticker="SPY"][data-allocation-control-type="number"]').value;
          const growthOption = [...modelSelect.options].find((option) => option.textContent.startsWith("Growth tilt"));
          modelSelect.value = growthOption.value;
          modelSelect.dispatchEvent(new Event("change", { bubbles: true }));
          await new Promise((resolve) => setTimeout(resolve, 40));
          loadModel.click();
          await new Promise((resolve) => setTimeout(resolve, 40));
          const loadedGrowthSpy = document.querySelector('[data-allocation-ticker="SPY"][data-allocation-control-type="number"]').value;
          const modelLoadFeedback = document.querySelector("#saved-model-feedback").textContent.trim();
          document.querySelector('.sidebar [data-view-target="risk"]').click();
          await new Promise((resolve) => setTimeout(resolve, 60));
          const riskRows = document.querySelectorAll(".risk-decomposition-row").length;
          const effectiveRiskAssets = document.querySelector("#effective-risk-assets").textContent.trim();
          const stressCards = document.querySelectorAll(".stress-card").length;
          document.querySelector('[data-scenario-preset="rates"]').click();
          await new Promise((resolve) => setTimeout(resolve, 50));
          const rateScenarioImpact = document.querySelector("#scenario-impact").textContent.trim();
          const rateScenarioDriver = document.querySelector("#scenario-driver").textContent.trim();
          const scenarioRows = document.querySelectorAll(".scenario-row").length;
          document.querySelector('[data-scenario-preset="fx"]').click();
          await new Promise((resolve) => setTimeout(resolve, 50));
          const fxScenarioImpact = document.querySelector("#scenario-impact").textContent.trim();
          const fiSelect = document.querySelector("#fi-fx-scenario");
          const readFiFx = () => ({
            label: document.querySelector("#fi-fx-scenario-label").textContent.trim(),
            impact: document.querySelector("#fi-fx-impact").textContent.trim(),
            driver: document.querySelector("#fi-fx-driver").textContent.trim(),
          });
          const fiParallel = {
            ...readFiFx(),
            rateDuration: document.querySelector("#fi-rate-duration").textContent.trim(),
            creditDuration: document.querySelector("#fi-credit-duration").textContent.trim(),
            usdExposure: document.querySelector("#fi-fx-exposure").textContent.trim(),
            curveBuckets: document.querySelector("#fi-curve-buckets").textContent.trim(),
            rows: document.querySelectorAll("#fi-fx-table tr").length,
          };
          fiSelect.value = "steepener";
          fiSelect.dispatchEvent(new Event("change", { bubbles: true }));
          const fiSteepener = readFiFx();
          fiSelect.value = "flattener";
          fiSelect.dispatchEvent(new Event("change", { bubbles: true }));
          const fiFlattener = readFiFx();
          fiSelect.value = "credit";
          fiSelect.dispatchEvent(new Event("change", { bubbles: true }));
          const fiCredit = readFiFx();
          fiSelect.value = "fx";
          fiSelect.dispatchEvent(new Event("change", { bubbles: true }));
          const fiFx = readFiFx();
          fiSelect.value = "parallel";
          fiSelect.dispatchEvent(new Event("change", { bubbles: true }));
          document.querySelector('[data-scenario-preset="baseline"]').click();
          document.querySelector('.sidebar [data-view-target="attribution"]').click();
          await new Promise((resolve) => setTimeout(resolve, 60));
          const attributionStatus = document.querySelector("#attribution-identity-status").textContent.trim();
          const contributionGroups = document.querySelectorAll(".contribution-group").length;
          const yearCells = document.querySelectorAll("#year-heatmap .heat-cell").length;
          const benchmarkComparisons = [...document.querySelectorAll("#year-heatmap small")]
            .filter((node) => node.textContent.includes("vs 60/40")).length;
          const readBrinson = () => ({
            status: document.querySelector("#brinson-status").textContent.trim(),
            allocation: document.querySelector("#brinson-allocation").textContent.trim(),
            selection: document.querySelector("#brinson-selection").textContent.trim(),
            interaction: document.querySelector("#brinson-interaction").textContent.trim(),
            active: document.querySelector("#brinson-active").textContent.trim(),
            message: document.querySelector("#brinson-message").textContent.trim(),
            portfolioTotal: document.querySelector("#brinson-portfolio-total").textContent.trim(),
            benchmarkTotal: document.querySelector("#brinson-benchmark-total").textContent.trim(),
            holdingRows: document.querySelectorAll("#brinson-holdings tr").length,
            resultRows: document.querySelectorAll("#brinson-results tr").length,
          });
          const brinsonDefault = readBrinson();
          const brinsonInput = (book, ticker, value) => {
            const input = document.querySelector('[data-brinson-book="' + book + '"][data-brinson-ticker="' + ticker + '"]');
            input.value = String(value);
            input.dispatchEvent(new Event("input", { bubbles: true }));
          };
          brinsonInput("portfolio", "SPY", 21.11);
          await new Promise((resolve) => setTimeout(resolve, 30));
          const brinsonInvalid = readBrinson();
          document.querySelector("#reset-brinson-holdings").click();
          await new Promise((resolve) => setTimeout(resolve, 30));
          brinsonInput("portfolio", "SPY", 30);
          brinsonInput("portfolio", "IEF", 10.54);
          await new Promise((resolve) => setTimeout(resolve, 30));
          const brinsonModified = readBrinson();
          document.querySelector("#reset-brinson-holdings").click();
          await new Promise((resolve) => setTimeout(resolve, 30));
          const brinsonReset = readBrinson();
          document.querySelector('.sidebar [data-view-target="research"]').click();
          await new Promise((resolve) => setTimeout(resolve, 120));
          const screenDefault = {
            summary: document.querySelector("#manager-screen-summary").textContent.trim(),
            status: document.querySelector("#manager-screen-status").textContent.trim(),
            universe: document.querySelector("#screen-universe-count").textContent.trim(),
            pass: document.querySelector("#screen-pass-count").textContent.trim(),
            reject: document.querySelector("#screen-reject-count").textContent.trim(),
            gaps: document.querySelector("#screen-gap-count").textContent.trim(),
            rows: document.querySelectorAll("#manager-screen-table tr").length,
            firstTicker: document.querySelector("#manager-screen-table tr td strong").textContent.trim(),
            gldReason: [...document.querySelectorAll("#manager-screen-table tr")]
              .find((row) => row.querySelector("td strong")?.textContent.trim() === "GLD")?.textContent.trim() || "",
            dbcReason: [...document.querySelectorAll("#manager-screen-table tr")]
              .find((row) => row.querySelector("td strong")?.textContent.trim() === "DBC")?.textContent.trim() || "",
          };
          const screenMinScore = document.querySelector("#screen-min-score");
          screenMinScore.value = "60";
          screenMinScore.dispatchEvent(new Event("input", { bubbles: true }));
          await new Promise((resolve) => setTimeout(resolve, 30));
          const screenScoreRaised = {
            summary: document.querySelector("#manager-screen-summary").textContent.trim(),
            pass: document.querySelector("#screen-pass-count").textContent.trim(),
            reject: document.querySelector("#screen-reject-count").textContent.trim(),
          };
          const screenSleeve = document.querySelector("#screen-sleeve");
          screenSleeve.value = "Duration & credit";
          screenSleeve.dispatchEvent(new Event("change", { bubbles: true }));
          await new Promise((resolve) => setTimeout(resolve, 30));
          const screenSleeveFiltered = {
            summary: document.querySelector("#manager-screen-summary").textContent.trim(),
            universe: document.querySelector("#screen-universe-count").textContent.trim(),
            rows: document.querySelectorAll("#manager-screen-table tr").length,
            status: document.querySelector("#manager-screen-status").textContent.trim(),
          };
          document.querySelector("#reset-screen-filters").click();
          await new Promise((resolve) => setTimeout(resolve, 30));
          const screenReset = {
            summary: document.querySelector("#manager-screen-summary").textContent.trim(),
            minScore: screenMinScore.value,
            sleeve: screenSleeve.value,
          };
          screenMinScore.value = "60";
          screenMinScore.dispatchEvent(new Event("input", { bubbles: true }));
          await new Promise((resolve) => setTimeout(resolve, 30));
          const ledgerEntries = document.querySelectorAll(".ledger-entry").length;
          const ledgerFalsifiers = document.querySelectorAll("#ledger-falsifiers > div").length;
          const versionItems = document.querySelectorAll(".version-item").length;
          document.querySelector('[data-ledger-filter="review"]').click();
          const reviewEntries = document.querySelectorAll(".ledger-entry").length;
          const reviewPressed = document.querySelector('[data-ledger-filter="review"]').getAttribute("aria-pressed");
          document.querySelector('[data-ledger-filter="all"]').click();
          await new Promise((resolve) => setTimeout(resolve, 120));
          const briefSections = document.querySelectorAll(".brief-section").length;
          const briefStatus = document.querySelector("#brief-status").textContent.trim();
          const briefFacts = document.querySelectorAll(".brief-fact").length;
          const exportLinks = document.querySelectorAll(".download-grid a").length;
          document.querySelector('.sidebar [data-view-target="evidence"]').click();
          await new Promise((resolve) => setTimeout(resolve, 60));
          document.querySelector("#data-health-refresh").click();
          await new Promise((resolve) => setTimeout(resolve, 240));
          const healthStatus = document.querySelector("#data-health-status").textContent.trim();
          const healthDataThrough = document.querySelector("#health-data-through").textContent.trim();
          const healthGapCount = document.querySelector("#health-gap-count").textContent.trim();
          const healthBuild = document.querySelector("#health-build-id").textContent.trim();
          const healthVendor = document.querySelector("#health-vendor").textContent.trim();
          const healthDetail = document.querySelector("#data-health-detail").textContent.trim();
          const healthRefreshEnabled = !document.querySelector("#data-health-refresh").disabled;
          document.querySelector('.sidebar [data-view-target="command"]').click();
          await new Promise((resolve) => setTimeout(resolve, 60));
          document.querySelector("#tour-launcher").click();
          await new Promise((resolve) => setTimeout(resolve, 120));
          const tourSteps = [{
            progress: document.querySelector("#tour-progress").textContent.trim(),
            title: document.querySelector("#tour-step-title").textContent.trim(),
            workspace: document.querySelector("#current-workspace").textContent.trim(),
            highlighted: document.querySelector(".is-search-target")?.matches(".summary-band") || false,
          }];
          for (let step = 0; step < 4; step += 1) {
            document.querySelector("#tour-next").click();
            await new Promise((resolve) => setTimeout(resolve, 120));
            const targetSelectors = ["#allocation-controls", '[data-scenario-preset="rates"]', "#research-brief-sections", "#data-health-panel"];
            tourSteps.push({
              progress: document.querySelector("#tour-progress").textContent.trim(),
              title: document.querySelector("#tour-step-title").textContent.trim(),
              workspace: document.querySelector("#current-workspace").textContent.trim(),
              highlighted: Boolean(document.querySelector(".is-search-target" + targetSelectors[step])),
            });
          }
          const tourFinalLabel = document.querySelector("#tour-next").textContent.trim();
          document.querySelector("#tour-next").click();
          await new Promise((resolve) => setTimeout(resolve, 40));
          const tourResult = {
            steps: tourSteps,
            finalLabel: tourFinalLabel,
            closed: document.querySelector("#tour-rail").hidden,
            toast: document.querySelector("#toast").textContent.trim(),
          };
          document.querySelector('.sidebar [data-view-target="command"]').click();
          await new Promise((resolve) => setTimeout(resolve, 60));
          const trigger = document.querySelector("#command-trigger");
          const searchAndOpen = async (query) => {
            trigger.click();
            await new Promise((resolve) => setTimeout(resolve, 50));
            const input = document.querySelector("#command-input");
            input.value = query;
            input.dispatchEvent(new Event("input", { bubbles: true }));
            await new Promise((resolve) => setTimeout(resolve, 50));
            const result = document.querySelector('[data-search-index="0"]');
            const snapshot = {
              dialogOpen: document.querySelector("#command-dialog").open,
              groups: [...document.querySelectorAll(".command-group-label")].map((node) => node.textContent.trim()),
              text: result?.textContent.trim() || "",
              kind: result?.dataset.searchKind || "",
            };
            result?.click();
            await new Promise((resolve) => setTimeout(resolve, 120));
            return {
              ...snapshot,
              workspace: document.querySelector("#current-workspace").textContent.trim(),
              focusedAsset: document.activeElement?.dataset?.allocationControl || "",
              focusedTarget: document.activeElement?.id || "",
              focusedDecision: document.activeElement?.dataset?.ledgerId || "",
            };
          };
          const commandSearch = await searchAndOpen("Risk");
          const assetSearch = await searchAndOpen("SPY");
          const evidenceSearch = await searchAndOpen("Data contract");
          const decisionSearch = await searchAndOpen("Freeze the initial");
          document.querySelector('.sidebar [data-view-target="command"]').click();
          await new Promise((resolve) => setTimeout(resolve, 60));
          document.querySelector("#shortcuts-trigger").click();
          await new Promise((resolve) => setTimeout(resolve, 50));
          const shortcutsOpened = document.querySelector("#shortcuts-dialog").open;
          document.querySelector("#shortcuts-close").click();
          await new Promise((resolve) => setTimeout(resolve, 50));
          document.dispatchEvent(new KeyboardEvent("keydown", { key: "?", bubbles: true }));
          await new Promise((resolve) => setTimeout(resolve, 50));
          const shortcutsKeyboardOpened = document.querySelector("#shortcuts-dialog").open;
          document.querySelector("#shortcuts-close").click();
          return {
            workspaceChecks,
            commandSearch,
            assetSearch,
            evidenceSearch,
            decisionSearch,
            commandOpened: commandSearch.dialogOpen,
            commandClosed: !document.querySelector("#command-dialog").open,
            shortcutsOpened,
            shortcutsClosed: !document.querySelector("#shortcuts-dialog").open,
            shortcutsKeyboardOpened,
            activeLabel: document.querySelector("#current-workspace").textContent.trim(),
            chartReady: document.querySelector("#performance-chart").width > 200,
            contractStatus: document.querySelector("#contract-status").textContent.trim(),
            policyStatus,
            invalidStatus,
            headlineInvalid,
            invalidTicketStatus,
            invalidTicketCopyDisabled,
            restoredStatus,
            snapshotOpened,
            snapshotPrivacy,
            csvSnapshotStatus,
            csvSnapshotRows,
            csvSnapshotApplyEnabled,
            invalidSnapshotStatus,
            invalidSnapshotIssues,
            invalidSnapshotApplyDisabled,
            jsonSnapshotStatus,
            jsonSnapshotRows,
            jsonSnapshotApplyEnabled,
            snapshotClosed,
            snapshotSpy,
            snapshotAppliedStatus,
            snapshotToast,
            ticketStatus,
            ticketRows,
            ticketTurnover,
            ticketCost,
            ticketCopyEnabled,
            ticketDownloadEnabled,
            ticketCopyText,
            ticketCsv,
            ticketDownload,
            insuranceDefault,
            insuranceStressed,
            insuranceReset,
            insuranceAdjusted,
            modelFirstSave,
            modelSecondVersion,
            duplicateFeedback,
            twoModelsCount,
            modelOptions,
            loadedV1Spy,
            loadedV2Spy,
            loadedGrowthSpy,
            modelLoadFeedback,
            riskRows,
            effectiveRiskAssets,
            stressCards,
            rateScenarioImpact,
            rateScenarioDriver,
            scenarioRows,
            fxScenarioImpact,
            fiParallel,
            fiSteepener,
            fiFlattener,
            fiCredit,
            fiFx,
            attributionStatus,
            contributionGroups,
            yearCells,
            benchmarkComparisons,
            brinsonDefault,
            brinsonInvalid,
            brinsonModified,
            brinsonReset,
            screenDefault,
            screenScoreRaised,
            screenSleeveFiltered,
            screenReset,
            ledgerEntries,
            ledgerFalsifiers,
            versionItems,
            reviewEntries,
            reviewPressed,
            briefSections,
            briefStatus,
            briefFacts,
            exportLinks,
            healthStatus,
            healthDataThrough,
            healthGapCount,
            healthBuild,
            healthVendor,
            healthDetail,
            healthRefreshEnabled,
            tourResult,
          };
        })()`,
      });
      const value = interaction.result.value;
      if (
        !value.commandOpened ||
        !value.commandClosed ||
        value.commandSearch.kind !== "workspace" ||
        !value.commandSearch.text.includes("Review portfolio risk") ||
        value.commandSearch.workspace !== "Risk" ||
        value.assetSearch.kind !== "asset" ||
        !value.assetSearch.groups.includes("Assets") ||
        !value.assetSearch.text.includes("US large-cap equity") ||
        value.assetSearch.workspace !== "Allocation" ||
        value.assetSearch.focusedAsset !== "SPY" ||
        value.evidenceSearch.kind !== "evidence" ||
        !value.evidenceSearch.groups.includes("Evidence") ||
        value.evidenceSearch.workspace !== "Evidence" ||
        value.evidenceSearch.focusedTarget !== "contract-panel" ||
        value.decisionSearch.kind !== "decision" ||
        !value.decisionSearch.groups.includes("Decisions") ||
        value.decisionSearch.workspace !== "Research" ||
        value.decisionSearch.focusedDecision !== "policy-freeze-2026-10-30" ||
        !value.shortcutsOpened ||
        !value.shortcutsClosed ||
        !value.shortcutsKeyboardOpened ||
        value.activeLabel !== "Command" ||
        !value.chartReady ||
        value.contractStatus !== "Verified" ||
        value.policyStatus !== "Pass" ||
        !value.invalidStatus.includes("issue") ||
        value.headlineInvalid !== "true" ||
        value.invalidTicketStatus.includes("0 issue") ||
        !value.invalidTicketCopyDisabled ||
        value.restoredStatus !== "Pass" ||
        !value.snapshotOpened ||
        !value.snapshotPrivacy.includes("Nothing is uploaded or sent to a server.") ||
        value.csvSnapshotStatus !== "Valid snapshot" ||
        value.csvSnapshotRows !== 8 ||
        !value.csvSnapshotApplyEnabled ||
        value.invalidSnapshotStatus !== "Needs correction" ||
        value.invalidSnapshotIssues < 3 ||
        !value.invalidSnapshotApplyDisabled ||
        value.jsonSnapshotStatus !== "Valid snapshot" ||
        value.jsonSnapshotRows !== 8 ||
        !value.jsonSnapshotApplyEnabled ||
        !value.snapshotClosed ||
        value.snapshotSpy !== "20.0" ||
        value.snapshotAppliedStatus !== "Pass" ||
        value.snapshotToast !== "Local snapshot applied to the allocation draft." ||
        value.ticketStatus !== "Ready" ||
        value.ticketRows !== 8 ||
        value.ticketTurnover === "—" ||
        value.ticketCost === "—" ||
        !value.ticketCopyEnabled ||
        !value.ticketDownloadEnabled ||
        !value.ticketCopyText.includes("# Cairn rebalance instruction sheet") ||
        !value.ticketCopyText.includes("No broker connection, order placement or real money.") ||
        !value.ticketCopyText.includes("| SPY |") ||
        !value.ticketCsv.startsWith("ticker,asset,current_weight,target_weight,change_pp,instruction") ||
        !value.ticketCsv.includes("SPY") ||
        value.ticketDownload !== "cairn-rebalance-ticket-2026-10-31.csv" ||
        value.insuranceDefault.status !== "1 issue" ||
        value.insuranceDefault.duration !== "2.56 years" ||
        value.insuranceDefault.durationStatus !== "Outside tolerance" ||
        value.insuranceDefault.liquidityStatus !== "Pass" ||
        value.insuranceDefault.capitalStatus !== "Pass" ||
        value.insuranceDefault.liquidity !== "84.8%" ||
        value.insuranceDefault.capital !== "5.30%" ||
        value.insuranceDefault.scheduleRows !== 8 ||
        value.insuranceStressed.status !== "2 issues" ||
        value.insuranceStressed.durationStatus !== "Pass" ||
        value.insuranceStressed.liquidityStatus !== "Below floor" ||
        value.insuranceStressed.capitalStatus !== "Over budget" ||
        !value.insuranceStressed.summary.includes("Liquidity coverage") ||
        value.insuranceReset.liability !== "6" ||
        value.insuranceReset.liquidity !== "70" ||
        value.insuranceReset.budget !== "5.5" ||
        value.insuranceReset.status !== "1 issue" ||
        value.insuranceAdjusted.status !== "Pass" ||
        !value.insuranceAdjusted.gap.includes("-0.44 years") ||
        value.insuranceAdjusted.liability !== "3" ||
        value.modelFirstSave.count !== "1 model · 1 version" ||
        value.modelFirstSave.version !== "1" ||
        !value.modelFirstSave.feedback.includes("Saved Insurance core as version 1") ||
        value.modelSecondVersion.count !== "1 model · 2 versions" ||
        value.modelSecondVersion.version !== "2" ||
        !value.duplicateFeedback.includes("already matches its latest version") ||
        value.twoModelsCount !== "2 models · 3 versions" ||
        value.modelOptions.length !== 2 ||
        !value.modelOptions.some((option) => option.startsWith("Insurance core")) ||
        !value.modelOptions.some((option) => option.startsWith("Growth tilt")) ||
        value.loadedV1Spy !== "20.0" ||
        value.loadedV2Spy !== "25.0" ||
        value.loadedGrowthSpy !== "25.0" ||
        !value.modelLoadFeedback.includes("Growth tilt v1") ||
        value.riskRows !== 8 ||
        value.effectiveRiskAssets === "—" ||
        value.stressCards !== 5 ||
        !value.rateScenarioImpact.startsWith("-") ||
        !value.rateScenarioDriver.startsWith("IEF") ||
        value.scenarioRows !== 8 ||
        value.fxScenarioImpact !== "+5.0%" ||
        value.fiParallel.label !== "Parallel rates +100 bp" ||
        value.fiParallel.impact !== "-2.61%" ||
        !value.fiParallel.driver.includes("IEF · -1.53%") ||
        value.fiParallel.rateDuration !== "2.61 years" ||
        value.fiParallel.creditDuration !== "0.92 years" ||
        value.fiParallel.usdExposure !== "100.0%" ||
        value.fiParallel.curveBuckets !== "0.54 / 2.08 years" ||
        value.fiParallel.rows !== 8 ||
        value.fiSteepener.impact !== "-2.34%" ||
        !value.fiSteepener.driver.includes("IEF · -1.46%") ||
        value.fiFlattener.impact !== "+1.58%" ||
        !value.fiFlattener.driver.includes("IEF · +0.84%") ||
        value.fiCredit.impact !== "-0.92%" ||
        !value.fiCredit.driver.includes("LQD · -0.92%") ||
        value.fiFx.impact !== "+5.00%" ||
        !value.fiFx.driver.includes("IEF · +1.02%") ||
        value.attributionStatus !== "Identity closed" ||
        value.contributionGroups !== 4 ||
        value.yearCells !== 19 ||
        value.benchmarkComparisons !== 19 ||
        value.brinsonDefault.status !== "Identity closed" ||
        value.brinsonDefault.allocation !== "-0.22%" ||
        value.brinsonDefault.selection !== "-0.13%" ||
        value.brinsonDefault.interaction !== "+0.14%" ||
        value.brinsonDefault.active !== "-0.21%" ||
        !value.brinsonDefault.message.includes("Identity error 0.000000%") ||
        value.brinsonDefault.portfolioTotal !== "100.00%" ||
        value.brinsonDefault.benchmarkTotal !== "100.00%" ||
        value.brinsonDefault.holdingRows !== 8 ||
        value.brinsonDefault.resultRows !== 4 ||
        value.brinsonInvalid.status !== "Review holdings" ||
        value.brinsonInvalid.active !== "—" ||
        !value.brinsonInvalid.message.includes("portfolio 101.00%") ||
        value.brinsonModified.status !== "Identity closed" ||
        value.brinsonModified.active === value.brinsonDefault.active ||
        !value.brinsonModified.message.includes("Identity error 0.000000%") ||
        value.brinsonModified.portfolioTotal !== "100.00%" ||
        value.brinsonModified.resultRows !== 4 ||
        value.brinsonReset.status !== "Identity closed" ||
        value.brinsonReset.active !== "-0.21%" ||
        value.screenDefault.summary !== "4 pass · 4 rejected" ||
        !value.screenDefault.status.startsWith("4 of 8 public proxies pass") ||
        value.screenDefault.universe !== "8" ||
        value.screenDefault.pass !== "4" ||
        value.screenDefault.reject !== "4" ||
        value.screenDefault.gaps !== "0" ||
        value.screenDefault.rows !== 8 ||
        value.screenDefault.firstTicker !== "BIL" ||
        !value.screenDefault.gldReason.includes("Score 45.0 < 50") ||
        !value.screenDefault.dbcReason.includes("Drawdown 74.7% > 45.0%") ||
        !value.screenDefault.dbcReason.includes("12m positive 50.2% < 60.0%") ||
        value.screenScoreRaised.summary !== "1 pass · 7 rejected" ||
        value.screenScoreRaised.pass !== "1" ||
        value.screenScoreRaised.reject !== "7" ||
        value.screenSleeveFiltered.summary !== "0 pass · 2 rejected" ||
        value.screenSleeveFiltered.universe !== "2" ||
        value.screenSleeveFiltered.rows !== 2 ||
        !value.screenSleeveFiltered.status.startsWith("0 of 2 public proxies pass") ||
        value.screenReset.summary !== "4 pass · 4 rejected" ||
        value.screenReset.minScore !== "50" ||
        value.screenReset.sleeve !== "all" ||
        value.ledgerEntries !== 4 ||
        value.ledgerFalsifiers !== 4 ||
        value.versionItems !== 1 ||
        value.reviewEntries !== 2 ||
        value.reviewPressed !== "true" ||
        value.briefSections !== 5 ||
        value.briefStatus !== "Verified sources" ||
        value.briefFacts < 10 ||
        value.exportLinks !== 9 ||
        value.healthStatus !== "Healthy" ||
        value.healthDataThrough !== "2026-10-30" ||
        value.healthGapCount !== "0 blocking gaps" ||
        value.healthBuild.length !== 16 ||
        !value.healthVendor.includes("Yahoo Finance") ||
        !value.healthDetail.startsWith("Healthy:") ||
        !value.healthRefreshEnabled ||
        value.tourResult.steps.length !== 5 ||
        value.tourResult.steps[0].progress !== "1 / 5" ||
        value.tourResult.steps[0].workspace !== "Command" ||
        !value.tourResult.steps[0].highlighted ||
        value.tourResult.steps[1].workspace !== "Allocation" ||
        !value.tourResult.steps[1].highlighted ||
        value.tourResult.steps[2].workspace !== "Risk" ||
        !value.tourResult.steps[2].highlighted ||
        value.tourResult.steps[3].workspace !== "Research" ||
        !value.tourResult.steps[3].highlighted ||
        value.tourResult.steps[4].progress !== "5 / 5" ||
        value.tourResult.steps[4].workspace !== "Evidence" ||
        !value.tourResult.steps[4].highlighted ||
        value.tourResult.finalLabel !== "Finish walkthrough" ||
        !value.tourResult.closed ||
        value.tourResult.toast !== "Guided walkthrough complete." ||
        value.workspaceChecks.some((check) => !check.visible || check.overflow || !check.heading)
      ) {
        throw new Error(`desktop interaction failed: ${JSON.stringify(value)}`);
      }

      await cdp.send("Runtime.evaluate", {
        returnByValue: true,
        awaitPromise: true,
        expression: `(async () => {
          document.querySelector('.sidebar [data-view-target="command"]').click();
          document.querySelector('[data-range="1Y"]').click();
          document.querySelector('.sidebar [data-view-target="risk"]').click();
          document.querySelector('[data-scenario-preset="rates"]').click();
          document.querySelector('.sidebar [data-view-target="research"]').click();
          await new Promise((resolve) => setTimeout(resolve, 160));
          document.querySelector('[data-ledger-filter="review"]').click();
          await new Promise((resolve) => setTimeout(resolve, 60));
        })()`,
      });
      await cdp.send("Page.reload", { ignoreCache: true });
      await sleep(1_100);
      const restored = await cdp.send("Runtime.evaluate", {
        returnByValue: true,
        expression: `(() => ({
          activeWorkspace: document.querySelector("#current-workspace").textContent.trim(),
          researchVisible: !document.querySelector("#research").hidden,
          range: document.querySelector('[data-range="1Y"]').classList.contains("is-active"),
          scenarioRate: document.querySelector('[data-scenario-input="rate"]').value,
          scenarioImpact: document.querySelector("#scenario-impact").textContent.trim(),
          reviewPressed: document.querySelector('[data-ledger-filter="review"]').getAttribute("aria-pressed"),
          reviewEntries: document.querySelectorAll(".ledger-entry").length,
          savedModelCount: document.querySelector("#saved-model-count").textContent.trim(),
          insuranceLiability: document.querySelector("#insurance-liability-duration").value,
          insuranceStatus: document.querySelector("#insurance-overall-status").textContent.trim(),
          screenMinScore: document.querySelector("#screen-min-score").value,
          screenSummary: document.querySelector("#manager-screen-summary").textContent.trim(),
          restoredToast: document.querySelector("#toast").textContent.trim(),
        }))()`,
      });
      const restoredValue = restored.result.value;
      if (
        restoredValue.activeWorkspace !== "Research" ||
        !restoredValue.researchVisible ||
        !restoredValue.range ||
        restoredValue.scenarioRate !== "100" ||
        !restoredValue.scenarioImpact.startsWith("-") ||
        restoredValue.reviewPressed !== "true" ||
        restoredValue.reviewEntries !== 2 ||
        restoredValue.savedModelCount !== "2 models · 3 versions" ||
        restoredValue.insuranceLiability !== "3" ||
        restoredValue.insuranceStatus !== "Pass" ||
        restoredValue.screenMinScore !== "60" ||
        restoredValue.screenSummary !== "1 pass · 7 rejected" ||
        restoredValue.restoredToast !== "Workspace context restored."
      ) {
        throw new Error(`workspace continuity failed: ${JSON.stringify(restoredValue)}`);
      }
    }

    const screenshot = await cdp.send("Page.captureScreenshot", {
      format: "png",
      captureBeyondViewport: false,
    });
    const screenshotPath = path.join(outputDir, `${viewport.name}.png`);
    fs.writeFileSync(screenshotPath, Buffer.from(screenshot.data, "base64"));
    reports.push({ viewport, metrics, screenshotPath });
  }

  if (errors.length) throw new Error(`Browser errors: ${errors.join(" | ")}`);
  console.log(JSON.stringify(reports, null, 2));
} finally {
  socket?.close();
  chrome.kill();
  server.kill();
}

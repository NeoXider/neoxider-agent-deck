// Isolated Electron regression for the reply speed and API estimate.
const { app, BrowserWindow, ipcMain } = require("electron");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const { messagesFromHistory } = require("../src/history-model.cjs");
const root = path.resolve(__dirname, "..");
require("../src/user-data-migration.cjs").configureProductUserData({ app, env: { WIDGET_SCREENSHOT_PATH: "metrics" } });
app.disableHardwareAcceleration();
const deadline = setTimeout(() => app.exit(1), 30000);

app.whenReady().then(async () => {
  for (const [channel, value] of Object.entries({
    "get-preferences": {}, "app-info": { version: require("../package.json").version },
    "get-update-state": {}, "set-compact-status": {}, "set-last-selected-session": null,
    "get-harness-runtime": {}, "get-pending-questions": [], "agent-presets": [],
    "get-harness-target": {}, "release-window-surface": null, "get-harness-supervisor-state": {},
  })) ipcMain.handle(channel, () => value);
  const win = new BrowserWindow({ show: false, width: 424, height: 600, webPreferences: {
    preload: path.join(root, "src/preload.cjs"), sandbox: true, contextIsolation: true,
    offscreen: true, backgroundThrottling: false,
  } });
  await win.loadFile(path.join(root, "src/renderer/index.html"), { query: { screenshotFixture: "manual", screenshotStatic: "1" } });
  const event = (type, time, data) => ({ event: { type, time, seq: time, data } });
  const messages = messagesFromHistory([
    event("user/message", 1, { content: [{ type: "text", text: "How did the checks go?" }] }),
    event("step/start", 1000, {}),
    event("assistant/message", 8200, {
      message: { content: [{ type: "text", text: "All checks passed. The report is ready." }] },
      usage: { inputTokens: 300, outputTokens: 480 },
      stream: [{ time: 2000, chunk: { type: "block-start" } }, { type: "text-chunks" }, { time: 8000, chunk: { type: "finish" } }],
    }),
  ]);
  const report = await win.webContents.executeJavaScript(`(async () => {
    const model = { provider: "openai-platform", model: "gpt-6.2-sol" };
    const session = { sessionId: "example", title: "Test results", running: false, projections: { values: {
      modelSelection: { lastUsed: model }, tokenUsage: { uncachedInputTokens: 1000000, outputTokens: 100000 },
      contextPressure: { contextWindow: 262144, projectedTokens: 32768 },
    } } };
    state.dashboard = { harness: true, sessions: [session] };
    state.selectedSessionId = session.sessionId;
    state.pendingSelection = model;
    state.modelCatalog = { current: model, groups: [{ id: model.provider, models: [{ id: model.model, name: "GPT-6.2 Sol" }] }] };
    state.modelLoadState = "ready";
    state.showThinking = true;
    renderModels(); renderContext(); renderMessages(${JSON.stringify(messages)});
    session.running = true;
    session.runningSince = Date.now() - 150000;
    session.subagents = Array.from({ length: 2 }, () => ({ kind: "child", activity: "running" }));
    setActivity({ active: true, kind: "thinking", label: "Thinking", text: "Planning next steps" });
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const rate = document.querySelector(".response-speed");
    const badge = document.querySelector("#sessionSpend");
    const live = document.querySelector(".activity-meta");
    const observer = new MutationObserver(() => {});
    observer.observe(live, { attributes: true, childList: true, characterData: true, subtree: true });
    for (let n = 0; n < 8; n++) renderActivityMeta(true);
    const mutations = observer.takeRecords().length;
    observer.disconnect();
    return { rate: rate?.textContent, first: rate?.title, amount: badge.textContent,
      speedRemoved: !document.querySelector("#activitySpeed") && !live.textContent.includes("ch/s"),
      elapsed: document.querySelector("#activityTime").textContent,
      tasks: document.querySelector("#activityBackground b").textContent,
      mutations,
      visible: [rate, badge, live].every(el => el?.offsetWidth && el.offsetHeight && el.getBoundingClientRect().right <= innerWidth),
      stats: sessionStatsCard().textContent };
  })()`);
  console.log(report);
  assert.equal(report.rate, "80.0 tok/s");
  assert.match(report.first, /first block after 1\.00 s/);
  assert.ok(report.speedRemoved);
  assert.match(report.elapsed, /^2m/);
  assert.equal(report.tasks, "2");
  assert.equal(report.mutations, 0);
  assert.equal(report.amount, "~$3.00");
  assert.match(report.stats, /80\.0 tok\/s/);
  assert.equal(report.visible, true);
  fs.mkdirSync(path.join(root, "tmp"), { recursive: true });
  fs.writeFileSync(path.join(root, "tmp/response-metrics.png"), (await win.webContents.capturePage()).toPNG());
  clearTimeout(deadline);
  win.destroy();
  app.exit(0);
}).catch(error => { console.error(error); app.exit(1); });

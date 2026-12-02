// Physical-input regression for compact-mode and draggable-header gestures:
//   1. a click on the brand avatar must collapse the widget to the orb;
//   2. the Update button beside the draggable brand must install exactly once;
//   3. releasing the edge handle after a drag must NOT restore the full widget.
// These are driven with real sendInputEvent mouse events, because the bugs live in
// the pointer-capture / click ordering that synthetic click() calls cannot reproduce.
const path = require("node:path");
const { app, BrowserWindow, ipcMain } = require("electron");
const { renderMarkdown } = require("../src/markdown.cjs");

const root = path.resolve(__dirname, "..");
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Minimal stand-ins for the main process, so the renderer runs its real code path
// instead of silently failing on a missing handler.
let currentMode = "full";
const sentPayloads = [];
const commandPayloads = [];
const selectedModelPayloads = [];
const attachmentReadRequests = [];
const openedSessionIds = [];
const harnessOpenedSessionIds = [];
const modeRequests = [];
const compactStatusPayloads = [];
const compactModeEchoes = [];
const modeResponseDelays = new Map();
const compactDragEvents = [];
const fullDragEvents = [];
let dashboardValue = { harness: true, sessions: [
  { sessionId: "demo-build", title: "Build review", updatedAt: 3, running: false, preview: "Windows package passed." },
  { sessionId: "demo-unity", title: "Unity gameplay", updatedAt: 2, running: false, preview: "Play Mode passed." },
  { sessionId: "demo-mcp", title: "Capability Hub", updatedAt: 1, running: false, preview: "Dynamic routing passed." },
] };
const deferredSessionRequests = { history: new Map(), models: new Map(), commands: new Map() };
let deferredSend = null;
let deferredCommand = null;
let deferredQueueUpdate = null;
let deferredDashboard = null;
let deferredCancel = null;
let createdSessionId = "created-session";
let dashboardCalls = 0;
let startHarnessCalls = 0;
const modelReadCalls = [];
const copiedTexts = [];
const sessionMenuCalls = [];
let startHarnessError = "";
let installUpdateCalls = 0;
let showThinkingPreference = true;
let lastSelectedSessionPreference = null;
const persistedSessionIds = [];
let queueSnapshotValue = [];
let updateState = { status: "idle", currentVersion: "0.0.0", installMode: "manual" };
let nativeCompactStatus = { active: false, expanded: false };
let echoOrbModeOnCompactResize = false;
function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((done, fail) => { resolve = done; reject = fail; });
  return { promise, reject, resolve };
}
function within(promise, label, milliseconds = 5000) {
  let timer;
  return Promise.race([
    promise,
    new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(`${label} exceeded ${milliseconds}ms`)), milliseconds); }),
  ]).finally(() => clearTimeout(timer));
}
async function waitForSubmitted(sessionId, text) {
  await within((async () => {
    while (sentPayloads.at(-1)?.sessionId !== sessionId || sentPayloads.at(-1)?.text !== text) await wait(10);
  })(), `Waiting for ${sessionId} send IPC`);
}
function registerStubs() {
  ipcMain.handle("render-markdown", (_event, text) => renderMarkdown(text));
  ipcMain.handle("set-window-mode", (_event, mode) => {
    modeRequests.push(mode);
    currentMode = mode;
    const delay = modeResponseDelays.get(mode) || 0;
    return delay ? wait(delay).then(() => mode) : mode;
  });
  ipcMain.handle("end-compact-drag", () => {
    compactDragEvents.push("end");
    return { side: "right" };
  });
  ipcMain.handle("end-full-drag", () => {
    fullDragEvents.push("end");
    return null;
  });
  ipcMain.handle("app-info", () => ({ version: "0.0.0-test" }));
  ipcMain.handle("get-update-state", () => updateState);
  ipcMain.handle("check-for-updates", () => null);
  ipcMain.handle("download-update", () => null);
  ipcMain.handle("install-update", () => {
    installUpdateCalls += 1;
    return { status: "ready", currentVersion: "0.6.2", latestVersion: "0.6.3", progress: 100, installMode: "portable-replace" };
  });
  ipcMain.handle("set-compact-status", (event, payload) => {
    compactStatusPayloads.push(payload);
    const changed = nativeCompactStatus.active !== Boolean(payload?.active)
      || nativeCompactStatus.expanded !== Boolean(payload?.expanded);
    nativeCompactStatus = { active: Boolean(payload?.active), expanded: Boolean(payload?.expanded) };
    // Match the production handler: changing expanded Orb status resizes the
    // native window by reapplying Orb and publishes its authoritative mode.
    if (echoOrbModeOnCompactResize && currentMode === "orb" && changed) {
      compactModeEchoes.push("orb");
      event.sender.send("window-mode", "orb");
    }
    return payload;
  });
  ipcMain.handle("get-preferences", () => ({ showThinking: showThinkingPreference, lastSelectedSessionId: lastSelectedSessionPreference, appearance: { theme: "graphite", motion: "subtle", inputBorder: true, windowBorder: false } }));
  ipcMain.handle("set-last-selected-session", (_event, sessionId) => {
    persistedSessionIds.push(sessionId);
    lastSelectedSessionPreference = sessionId;
    return sessionId;
  });
  ipcMain.handle("set-show-thinking", (_event, value) => {
    showThinkingPreference = Boolean(value);
    return showThinkingPreference;
  });
  ipcMain.handle("send", (_event, payload) => {
    sentPayloads.push(payload);
    return deferredSend?.promise || { sessionId: payload.sessionId };
  });
  ipcMain.handle("select-model", (_event, payload) => {
    selectedModelPayloads.push(payload);
    return {};
  });
  ipcMain.handle("execute-command", (_event, payload) => {
    commandPayloads.push(payload);
    return deferredCommand?.promise || ({ result: { kind: "text", text: payload.line } });
  });
  ipcMain.handle("update-queue", () => deferredQueueUpdate?.promise || ({ ok: true }));
  ipcMain.handle("read-attachment", (_event, payload) => {
    attachmentReadRequests.push(payload);
    return { mediaType:'image/png',name:'fixture.png',data:require('node:fs').readFileSync(path.join(root,'src/renderer/assets/neoxider-github.png')).toString('base64') };
  });
  ipcMain.handle("cancel", () => deferredCancel?.promise || ({ accepted: true }));
  ipcMain.handle("dashboard", () => {
    dashboardCalls += 1;
    return deferredDashboard?.promise || dashboardValue;
  });
  ipcMain.handle("start-harness", () => {
    startHarnessCalls += 1;
    if (startHarnessError) throw new Error(startHarnessError);
    return { ok: true, started: true };
  });
  ipcMain.handle("create-session", () => ({ sessionId: createdSessionId }));
  ipcMain.handle("history", (_event, sessionId) => {
    openedSessionIds.push(sessionId);
    const request = deferredSessionRequests.history.get(sessionId);
    return request?.take?.() || request?.promise || { messages: [], activity: null };
  });
  ipcMain.handle("models", (_event, sessionId) => {
    modelReadCalls.push(sessionId);
    return deferredSessionRequests.models.get(sessionId)?.promise || ({ current: null, groups: [] });
  });
  ipcMain.handle("commands", (_event, sessionId) => deferredSessionRequests.commands.get(sessionId)?.promise || []);
  ipcMain.handle("workspaces", () => []);
  ipcMain.handle("open-harness-session", (_event, sessionId) => { harnessOpenedSessionIds.push(sessionId); return { ok: true }; });
  ipcMain.handle("get-queue", () => queueSnapshotValue);
  ipcMain.handle("copy-text", (_event, text) => { copiedTexts.push(String(text)); return true; });
  // Like Harness, the next dashboard reflects an archive or a rename.
  ipcMain.handle("archive-session", (_event, sessionId, options) => {
    sessionMenuCalls.push(["archive", sessionId, Boolean(options?.stopActivity)]);
    dashboardValue = { ...dashboardValue, archivedSessionIds: [...(dashboardValue.archivedSessionIds || []), sessionId] };
    return { archivedSessionIds: dashboardValue.archivedSessionIds };
  });
  ipcMain.handle("unarchive-session", (_event, sessionId) => { sessionMenuCalls.push(["unarchive", sessionId]); return { archivedSessionIds: [] }; });
  ipcMain.handle("rename-session", (_event, sessionId, title) => {
    sessionMenuCalls.push(["rename", sessionId, title]);
    dashboardValue = { ...dashboardValue, sessions: (dashboardValue.sessions || []).map((session) => session.sessionId === sessionId ? { ...session, title } : session) };
    return { title };
  });
  ipcMain.handle("pin-session", (_event, sessionId, pinned) => { sessionMenuCalls.push(["pin", sessionId, pinned]); return { pinnedSessionIds: pinned ? [sessionId] : [] }; });
  for (const channel of ["begin-compact-drag", "move-compact-drag", "begin-full-drag", "move-full-drag", "set-edge-pointer-active", "agent-complete"]) {
    ipcMain.on(channel, () => {
      if (channel === "begin-compact-drag") compactDragEvents.push("begin");
      if (channel === "move-compact-drag") compactDragEvents.push("move");
      if (channel === "begin-full-drag") fullDragEvents.push("begin");
      if (channel === "move-full-drag") fullDragEvents.push("move");
    });
  }
}

async function mode(contents) {
  return contents.executeJavaScript("document.body.className");
}

function click(contents, x, y) {
  contents.sendInputEvent({ type: "mouseDown", x, y, button: "left", clickCount: 1 });
  contents.sendInputEvent({ type: "mouseUp", x, y, button: "left", clickCount: 1 });
}

async function centerOf(contents, selector) {
  return contents.executeJavaScript(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
  })()`);
}

async function hitAt(contents, point) {
  return contents.executeJavaScript(`(() => {
    const point = ${JSON.stringify(point)};
    const target = document.elementFromPoint(point.x, point.y);
    return {
      target: target?.className?.baseVal || target?.className || target?.tagName || null,
      body: document.body.className,
      active: document.activeElement?.id || document.activeElement?.className || document.activeElement?.tagName || null,
    };
  })()`);
}

async function main() {
  await app.whenReady();
  registerStubs();
  const win = new BrowserWindow({
    width: 420,
    height: 640,
    show: false,
    webPreferences: {
      // Hidden regression windows still need animation frames to settle UI work.
      backgroundThrottling: false,
      preload: path.join(root, "src", "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  const contents = win.webContents;
  await win.loadFile(path.join(root, "src", "renderer", "index.html"), {
    query: { screenshotFixture: "chat", screenshotStatic: "1" },
  });
  await wait(1200);

  const failures = [];
  const layoutScrollRegression = await contents.executeJavaScript(`(async () => {
    state.selectedSessionId = 'layout-follow'; state.historyLoadedSessionId = 'layout-follow';
    const history = Array.from({length:100}, (_,seq) => ({role:seq%2?'assistant':'user',text:'Message '+seq,seq:seq+1}));
    renderMessages(history); jumpToLatestTranscript();
    await new Promise(r => setTimeout(r, 350));
    transcriptUserScrollIntentUntil = 0; transcriptUserPointerActive = false;
    const log = document.querySelector('#messages');
    const growth = document.createElement('div'); growth.style.height='400px'; log.lastElementChild.append(growth);
    log.dispatchEvent(new Event('scroll'));
    await new Promise(r => setTimeout(r, 40));
    const followsLayout = state.messagesStickToBottom && messagesNearBottom();
    renderMessages([...history,{role:'assistant',text:'LATEST ANSWER',seq:101}]);
    const latestVisible = transcriptAtLatest() && document.querySelector('#messages').textContent.includes('LATEST ANSWER');
    log.dispatchEvent(new WheelEvent('wheel',{deltaY:-100}));
    log.scrollTop = Math.max(0,log.scrollTop-100); log.dispatchEvent(new Event('scroll'));
    const respectsHand = !state.messagesStickToBottom;
    return {followsLayout,latestVisible,respectsHand};
  })()`);
  if (Object.values(layoutScrollRegression).some(v => !v)) failures.push('Layout-only scroll regression: '+JSON.stringify(layoutScrollRegression));
  await contents.executeJavaScript('state.selectedSessionId="demo-chat"; renderMessages([{role:"user",text:"Which suites ran in the last verification pass?"},{role:"assistant",text:"Unit, visual and packaged-launch — all three passed."}]);jumpToLatestTranscript();');
  const speakerChecks = await contents.executeJavaScript(`(() => {
    const original = document.body.dataset.design;
    const results = [];
    for (const theme of ['aurora', 'graphite', 'midnight', 'cyberpunk', 'cave']) {
      document.body.dataset.design = theme;
      const user = document.querySelector('.bubble.user');
      const assistant = document.querySelector('.bubble.assistant');
      const u = getComputedStyle(user), a = getComputedStyle(assistant);
      const log = document.querySelector('#messages'), l = getComputedStyle(log);
      const available = log.clientWidth - parseFloat(l.paddingLeft) - parseFloat(l.paddingRight);
      const rail = document.querySelector('.message-marks');
      const railBox = rail?.getBoundingClientRect();
      const rightLimit = railBox?.width ? railBox.left - 2 : log.getBoundingClientRect().left + log.clientWidth - 2;
      results.push({ theme, outline: parseFloat(u.borderTopWidth) >= .5 && u.borderTopStyle === 'solid',
        distinct: u.backgroundImage !== a.backgroundImage,
        clearOfRail: user.getBoundingClientRect().right + 6 <= rightLimit && assistant.getBoundingClientRect().right <= rightLimit,
        // Your own message is a bubble hugging the right edge, leaving its action gutter on
        // the left; the assistant's prose takes the whole measure.
        rightAligned: rightLimit - user.getBoundingClientRect().right <= 16,
        userWidth: user.getBoundingClientRect().width / available,
        assistantWidth: assistant.getBoundingClientRect().width / available });
    }
    document.body.dataset.design = original;
    return results;
  })()`);
  if (speakerChecks.some(r => !r.outline || !r.distinct || !r.clearOfRail || !r.rightAligned || r.userWidth > .9 || r.assistantWidth < .99)) {
    failures.push('Speaker contrast/width failed: ' + JSON.stringify(speakerChecks));
  }
  const restoredAppearance = await contents.executeJavaScript(`({ theme: document.body.dataset.design, motion: document.body.dataset.motion })`);
  if (restoredAppearance.theme !== 'graphite' || restoredAppearance.motion !== 'subtle') failures.push(`saved appearance was overwritten during startup: ${JSON.stringify(restoredAppearance)}`);

  // --- 0. first entry begins only after the native show acknowledgement ---
  //
  // The invariant under test is the WAIT: the window must not animate itself in before
  // the native show, or the first frame jumps. Whether an animation then plays is a
  // separate, deliberately conditional behaviour — playFirstVisibleEntry honours
  // prefers-reduced-motion and returns without adding the class.
  //
  // Asserting `animating` unconditionally passed locally and failed on the CI runner,
  // which reports reduced motion. That was the check calling correct behaviour a bug, so
  // the reduced-motion state is now read from the same page and the animation assertion
  // applies only where an animation is actually meant to happen.
  const entryBeforeShow = await contents.executeJavaScript(`({
    pending: document.body.classList.contains("pre-native-visible"),
    animating: document.body.classList.contains("first-visible-entry"),
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  })`);
  contents.send("first-visible-entry");
  await wait(30);
  const entryAfterShow = await contents.executeJavaScript(`({
    pending: document.body.classList.contains("pre-native-visible"),
    animating: document.body.classList.contains("first-visible-entry"),
  })`);
  const waitedForNativeShow =
    entryBeforeShow.pending && !entryBeforeShow.animating && !entryAfterShow.pending;
  const animatedAsExpected = entryBeforeShow.reducedMotion ? !entryAfterShow.animating : entryAfterShow.animating;
  if (!waitedForNativeShow || !animatedAsExpected) {
    failures.push(`first-visible animation did not wait for the native acknowledgement: ${JSON.stringify({ entryBeforeShow, entryAfterShow })}`);
  }

  // --- 1. avatar click must collapse to orb -------------------------------
  const avatar = await centerOf(contents, "#avatarButton");
  if (!avatar) throw new Error("avatarButton not found");
  currentMode = "full";
  click(contents, avatar.x, avatar.y);
  await wait(500);
  if (currentMode !== "orb") {
    failures.push(`avatar click did not collapse to orb (mode stayed "${currentMode}")`);
  }

  // --- 1b. a short click on the orb must restore Full --------------------
  const orb = await centerOf(contents, "#orbRestore");
  if (!orb) throw new Error("orbRestore not found");
  click(contents, orb.x, orb.y);
  await wait(600);
  if (currentMode !== "full") {
    failures.push(`orb click did not restore full (mode stayed "${currentMode}")`);
  }

  // --- 1c. Update remains clickable and never begins a full drag -----------
  updateState = { status: "ready", currentVersion: "0.6.2", latestVersion: "0.6.3", progress: 100, installMode: "portable-replace" };
  await win.loadFile(path.join(root, "src", "renderer", "index.html"), {
    query: { screenshotFixture: "update-ready", screenshotStatic: "1" },
  });
  win.showInactive();
  win.focus();
  await wait(1200);
  await contents.executeJavaScript('setSettingsOpen(false, { restoreFocus: false }); renderUpdateState({ status: "ready", currentVersion: "0.6.2", latestVersion: "0.6.3", progress: 100, installMode: "portable-replace" })');
  await wait(100);
  installUpdateCalls = 0;
  const headerUpdateState = await contents.executeJavaScript(`(() => {
    const button = document.querySelector('#headerUpdateButton');
    const rect = button.getBoundingClientRect();
    return { hidden: button.hidden, display: getComputedStyle(button).display, rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height } };
  })()`);
  const headerUpdate = await centerOf(contents, "#headerUpdateButton");
  if (!headerUpdate) throw new Error("headerUpdateButton not found");
  const headerUpdateHit = await hitAt(contents, headerUpdate);
  fullDragEvents.length = 0;
  click(contents, headerUpdate.x, headerUpdate.y);
  await wait(400);
  if (installUpdateCalls !== 1) {
    failures.push(`header Update invoked install ${installUpdateCalls} times instead of once; state=${JSON.stringify(headerUpdateState)}, hit=${JSON.stringify(headerUpdateHit)}`);
  }
  if (fullDragEvents.length) failures.push(`header Update began a full drag: ${JSON.stringify(fullDragEvents)}`);

  // --- 1d. Brand movement uses the custom full-drag path ------------------
  const dragStart = await centerOf(contents, "#projectLink");
  if (!dragStart) throw new Error("brand drag target not found");
  const dragStartHit = await hitAt(contents, dragStart);
  const dragBounds = win.getBounds();
  fullDragEvents.length = 0;
  contents.sendInputEvent({ type: "mouseDown", x: dragStart.x, y: dragStart.y, globalX: dragBounds.x + dragStart.x, globalY: dragBounds.y + dragStart.y, button: "left", clickCount: 1 });
  for (let step = 1; step <= 3; step += 1) {
    contents.sendInputEvent({ type: "mouseMove", x: dragStart.x + step * 5, y: dragStart.y + step * 2, globalX: dragBounds.x + dragStart.x + step * 5, globalY: dragBounds.y + dragStart.y + step * 2, button: "left" });
    await wait(25);
  }
  contents.sendInputEvent({ type: "mouseUp", x: dragStart.x + 15, y: dragStart.y + 6, globalX: dragBounds.x + dragStart.x + 15, globalY: dragBounds.y + dragStart.y + 6, button: "left", clickCount: 1 });
  await wait(200);
  if (!fullDragEvents.includes("begin") || !fullDragEvents.includes("move") || !fullDragEvents.includes("end")) {
    failures.push(`brand movement did not use the complete custom full-drag path: ${JSON.stringify({ events: fullDragEvents, hit: dragStartHit })}`);
  }
  updateState = { status: "idle", currentVersion: "0.0.0", installMode: "manual" };

  // The upper grip has two actions: a click collapses, movement only drags.
  const grip = await centerOf(contents, '#collapseHandle');
  if (!grip) throw new Error('collapseHandle not found');
  currentMode = 'full'; fullDragEvents.length = 0;
  // The widget folds into the edge for MODE_FOLD_DURATION (290 ms) before the window changes.
  click(contents, grip.x, grip.y); await wait(450);
  if (currentMode !== 'edge') failures.push('Upper grip click did not collapse');
  await contents.executeJavaScript('document.body.className = "mode-full"');
  currentMode = 'full'; fullDragEvents.length = 0;
  const gripBounds = win.getBounds();
  contents.sendInputEvent({ type: 'mouseDown', x: grip.x, y: grip.y, globalX: gripBounds.x + grip.x, globalY: gripBounds.y + grip.y, button: 'left', clickCount: 1 });
  for (let step = 1; step <= 3; step++) {
    contents.sendInputEvent({ type: 'mouseMove', x: grip.x + step * 6, y: grip.y + step * 2, globalX: gripBounds.x + grip.x + step * 6, globalY: gripBounds.y + grip.y + step * 2, button: 'left' });
    await wait(25);
  }
  contents.sendInputEvent({ type: 'mouseUp', x: grip.x + 18, y: grip.y + 6, globalX: gripBounds.x + grip.x + 18, globalY: gripBounds.y + grip.y + 6, button: 'left', clickCount: 1 });
  await wait(200);
  if (currentMode !== 'full' || !['begin', 'move', 'end'].every(e => fullDragEvents.includes(e))) failures.push('Upper grip drag collapsed or did not move: ' + JSON.stringify(fullDragEvents));

  // Back to full for the next case.
  await contents.executeJavaScript('document.body.className = "mode-full"');
  await wait(200);

  // --- 2. dragging the edge handle must not restore the widget ------------
  await contents.executeJavaScript('document.body.className = "mode-edge side-right"');
  currentMode = "edge";
  modeRequests.length = 0;
  compactDragEvents.length = 0;
  await wait(300);
  const line = await centerOf(contents, "#edgeMode .edge-line");
  if (!line) throw new Error("edge line not found");
  const windowBounds = win.getBounds();
  contents.sendInputEvent({ type: "mouseDown", x: line.x, y: line.y, globalX: windowBounds.x + line.x, globalY: windowBounds.y + line.y, button: "left", clickCount: 1 });
  for (let step = 1; step <= 6; step += 1) {
    contents.sendInputEvent({ type: "mouseMove", x: line.x, y: line.y + step * 9, globalX: windowBounds.x + line.x, globalY: windowBounds.y + line.y + step * 9, button: "left" });
    await wait(30);
  }
  contents.sendInputEvent({ type: "mouseUp", x: line.x, y: line.y + 54, globalX: windowBounds.x + line.x, globalY: windowBounds.y + line.y + 54, button: "left", clickCount: 1 });
  await wait(600);
  if (currentMode === "full") {
    failures.push(`releasing the edge handle after a drag restored the widget; drag=${JSON.stringify(compactDragEvents)}, modes=${JSON.stringify(modeRequests)}`);
  }
  if (!compactDragEvents.includes("begin") || !compactDragEvents.includes("end")) {
    failures.push(`edge drag did not cross the native movement threshold: ${JSON.stringify(compactDragEvents)}`);
  }

  // --- 3. clicking a recent chat addresses the panel's message box to it --
  await win.loadFile(path.join(root, "src", "renderer", "index.html"), {
    query: { screenshotFixture: "orb-recent-three", screenshotStatic: "1" },
  });
  win.showInactive();
  win.focus();
  await wait(1200);
  await contents.executeJavaScript(`(() => {
    document.body.classList.remove("mode-full", "mode-edge", "side-left");
    document.body.classList.add("mode-orb", "side-right");
  })()`);
  currentMode = "orb";
  const reply = await centerOf(contents, ".orb-session-row:first-child .orb-session-pick");
  if (!reply) throw new Error("quick reply button not found");
  const replyHit = await hitAt(contents, reply);
  click(contents, reply.x, reply.y);
  await wait(350);
  const quickReplyState = await contents.executeJavaScript(`(() => {
    const input = document.querySelector('#orbReplyInput');
    const rect = input.getBoundingClientRect();
    return { visible: rect.width > 0 && rect.height > 0, focused: document.activeElement === input };
  })()`);
  if (currentMode !== "orb") failures.push("quick reply restored the full widget");
  if (!quickReplyState.visible || !quickReplyState.focused) failures.push(`quick reply input was not visible and focused; hit=${JSON.stringify(replyHit)}`);
  // insertText is a promise: unawaited, a slow runner delivered Enter to an empty box first.
  await contents.insertText("Reply from the pet");
  contents.sendInputEvent({ type: "keyDown", keyCode: "ENTER" });
  contents.sendInputEvent({ type: "keyUp", keyCode: "ENTER" });
  await waitForSubmitted("demo-build", "Reply from the pet").catch(() => {});
  if (sentPayloads.length !== 1 || sentPayloads[0]?.sessionId !== "demo-build" || sentPayloads[0]?.text !== "Reply from the pet") {
    const left = await contents.executeJavaScript(`({ value: document.querySelector('#orbReplyInput')?.value, error: state.compactReplyError })`);
    failures.push(`quick reply routed incorrectly: ${JSON.stringify(sentPayloads)} ${JSON.stringify(left)}`);
  }

  // --- 4. a recent chat's open arrow opens that exact session ---
  await win.loadFile(path.join(root, "src", "renderer", "index.html"), {
    query: { screenshotFixture: "orb-recent-three", screenshotStatic: "1" },
  });
  win.focus();
  await wait(1200);
  await contents.executeJavaScript('applyWindowMode("orb")');
  currentMode = "orb";
  echoOrbModeOnCompactResize = true;
  compactModeEchoes.length = 0;
  modeRequests.length = 0;
  openedSessionIds.length = 0;
  const compactStatusBeforeOpen = { ...nativeCompactStatus };
  const preview = await centerOf(contents, ".orb-session-row:nth-child(2) .orb-session-open");
  if (!preview) throw new Error("recent session preview not found");
  const previewHit = await hitAt(contents, preview);
  click(contents, preview.x, preview.y);
  await wait(600);
  echoOrbModeOnCompactResize = false;
  if (currentMode !== "full") failures.push(`recent session preview did not restore the full widget; hit=${JSON.stringify(previewHit)}`);
  if (!openedSessionIds.includes("demo-unity")) failures.push(`recent session opened the wrong id: ${JSON.stringify(openedSessionIds)}`);
  if (!compactStatusBeforeOpen.expanded || modeRequests.join(",") !== "full" || compactModeEchoes.length) {
    failures.push(`recent session did not restore before collapsing native Orb status: ${JSON.stringify({ compactStatusBeforeOpen, modeRequests, compactModeEchoes })}`);
  }

  // Load a fresh renderer so the timing regression cannot perturb the physical
  // pointer sequences above (Electron retains pointer state across navigation).
  await win.loadFile(path.join(root, "src", "renderer", "index.html"), {
    query: { screenshotFixture: "chat", screenshotStatic: "1" },
  });
  win.focus();
  win.showInactive();
  win.focus();
  await wait(1200);

  // --- 5. a stale delayed reply cannot override a newer mode intent -------
  modeRequests.length = 0;
  modeResponseDelays.set("orb", 260);
  modeResponseDelays.set("full", 5);
  const rapidMode = await contents.executeJavaScript(`(async () => {
    const first = setWindowMode("orb");
    // Past the 290 ms fold, so the Orb request is in flight when Full supersedes it.
    await new Promise((resolve) => setTimeout(resolve, 340));
    const second = setWindowMode("full");
    await Promise.all([first, second]);
    return { stateMode: state.windowMode, bodyMode: document.body.className };
  })()`);
  modeResponseDelays.clear();
  if (currentMode !== "full" || rapidMode.stateMode !== "full" || !rapidMode.bodyMode.includes("mode-full")) {
    failures.push(`rapid mode requests did not keep the last Full intent: main=${currentMode}, renderer=${JSON.stringify(rapidMode)}`);
  }
  if (modeRequests.join(",") !== "orb,full") {
    failures.push(`rapid mode requests did not exercise both IPC replies: ${JSON.stringify(modeRequests)}`);
  }

  modeResponseDelays.set("edge", 260);
  const edgeTransitionStart = await contents.executeJavaScript(`(() => {
    const sessionId = state.selectedSessionId || state.dashboard?.sessions?.[0]?.sessionId;
    state.currentActivity = null;
    state.compactErrorUnread = false;
    state.harnessOffline = false;
    setCommandFeedback(sessionId, {
      id: "viewed-command-error",
      avatarMode: "error",
      avatarLabel: "command error",
      activity: { active: true, kind: "error", label: "Command failed", text: "viewed error" },
    });
    setAvatar("error", "stale error");
    window.__edgeNoFlash = setWindowMode("edge");
    return { avatar: state.avatarMode, body: document.body.className, commandFeedback: Boolean(commandFeedbackFor(sessionId)) };
  })()`);
  await wait(180);
  const edgeTransitionPending = await contents.executeJavaScript(`({ avatar: state.avatarMode, body: document.body.className, commandFeedback: Boolean(commandFeedbackFor()) })`);
  await contents.executeJavaScript(`window.__edgeNoFlash`);
  modeResponseDelays.delete("edge");
  if (edgeTransitionStart.avatar === "error" || edgeTransitionPending.avatar === "error" || edgeTransitionPending.body.includes("state-error") || edgeTransitionStart.commandFeedback || edgeTransitionPending.commandFeedback) {
    failures.push(`edge transition exposed a stale red error state: ${JSON.stringify({ edgeTransitionStart, edgeTransitionPending })}`);
  }
  await contents.executeJavaScript(`setWindowMode("full")`);

  // --- 6. unchanged dashboard renders preserve nodes, focus, and scroll ---
  const stableRender = await contents.executeJavaScript(`(() => {
    setTab("agents");
    const changing = state.dashboard.sessions[0];
    changing.projections = { values: { contextPressure: { projectedTokens: 1000, contextWindow: 10000 } } };
    renderSessions();
    const list = document.querySelector("#sessions");
    const card = list.querySelector(".session-card");
    list.style.height = "18px";
    list.scrollTop = 9;
    const scrollTop = list.scrollTop;
    changing.projections.values.contextPressure.projectedTokens = 1100;
    renderSessions();
    const sameCard = card === list.querySelector(".session-card");
    const scrollPreserved = list.scrollTop === scrollTop;
    list.style.height = "";
    setTab("chat");
    setTab("agents");
    card.focus();
    const focusedBefore = document.activeElement === card;
    changing.projections.values.contextPressure.projectedTokens = 1200;
    renderSessions();
    const result = {
      sameCard,
      cardFocused: focusedBefore && document.activeElement === card,
      scrollPreserved,
    };
    setTab("chat");
    return result;
  })()`);
  if (!Object.values(stableRender).every(Boolean)) {
    failures.push(`unchanged dashboard rebuilt interactive DOM: ${JSON.stringify(stableRender)}`);
  }

  const emptyContext = await contents.executeJavaScript(`(() => {
    const selected = state.selectedSessionId;
    state.selectedSessionId = null;
    renderContext();
    const result = {
      value: document.querySelector("#contextValue").textContent,
      unavailable: document.querySelector("#contextMeter").classList.contains("unavailable"),
    };
    state.selectedSessionId = selected;
    renderContext();
    return result;
  })()`);
  if (emptyContext.value !== "0%" || !emptyContext.unavailable) {
    failures.push(`empty context meter was not retained at 0%: ${JSON.stringify(emptyContext)}`);
  }

  const stableLiveBubble = await contents.executeJavaScript(`(() => {
    state.selectedSessionId = "demo-build";
    state.currentMessages = [{ role: "user", text: "Stream the answer." }];
    state.historySignature = "";
    state.liveStreamsBySession.set("demo-build", { text: "First", reasoning: "", lastSeq: 1 });
    renderMessages(state.currentMessages);
    const first = document.querySelector(".live-assistant");
    state.liveStreamsBySession.set("demo-build", { text: "First and second", reasoning: "", lastSeq: 2 });
    renderMessages(state.currentMessages);
    const second = document.querySelector(".live-assistant");
    return { sameNode: first === second, text: second?.textContent || "", seq: second?.dataset.liveSeq || "" };
  })()`);
  if (!stableLiveBubble.sameNode || stableLiveBubble.text !== "First and second" || stableLiveBubble.seq !== "2") {
    failures.push(`streaming rebuilt or failed to update the live bubble: ${JSON.stringify(stableLiveBubble)}`);
  }

  await contents.executeJavaScript(`(async () => {
    clearInterval(state.pollTimer);
    state.pollTimer = null;
    state.selectedSessionId = "stream-burst";
    state.dashboard = { harness: true, sessions: [] };
    state.currentMessages = Array.from({ length: 80 }, (_, index) => ({ role: index % 2 ? "assistant" : "user", text: "history-" + index + "-" + "x".repeat(512) }));
    state.historySignature = "";
    state.liveStreamsBySession.delete("stream-burst");
    renderMessages(state.currentMessages);
    await handleLiveEvent({ sessionId: "stream-burst", event: { type: "turn/start", seq: 1000 } });
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  })()`);
  compactStatusPayloads.length = 0;
  const streamBurst = await contents.executeJavaScript(`(async () => {
    const originalPaintLiveAssistant = paintLiveAssistant;
    const originalRenderMessages = renderMessages;
    let livePaints = 0;
    let historyRenders = 0;
    paintLiveAssistant = (...args) => {
      livePaints += 1;
      return originalPaintLiveAssistant(...args);
    };
    renderMessages = (...args) => {
      historyRenders += 1;
      return originalRenderMessages(...args);
    };
    try {
      for (let index = 1; index <= 500; index += 1) {
        handleLiveEvent({ sessionId: "stream-burst", event: { type: "assistant/chunk", seq: 1000 + index, data: { chunk: { type: "text-delta", text: "z" } } } });
      }
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const bubble = document.querySelector(".live-assistant");
      return {
        historyRenders,
        livePaints,
        textLength: bubble?.textContent.trimEnd().length || 0,
        seq: bubble?.dataset.liveSeq || "",
      };
    } finally {
      paintLiveAssistant = originalPaintLiveAssistant;
      renderMessages = originalRenderMessages;
      schedulePolling();
    }
  })()`);
  await wait(40);
  const compactStatusSends = compactStatusPayloads.length;
  if (streamBurst.historyRenders !== 0 || streamBurst.livePaints !== 1 || streamBurst.textLength !== 500 || streamBurst.seq !== "1500" || compactStatusSends !== 1) {
    failures.push(`500 streaming deltas were not coalesced into one bounded paint/status send: ${JSON.stringify({ ...streamBurst, compactStatusSends })}`);
  } else {
    console.log(`PASS 500 stream deltas -> ${streamBurst.livePaints} live paint, ${streamBurst.historyRenders} history renders, ${compactStatusSends} compact-status send`);
  }

  selectedModelPayloads.length = 0;
  const automaticModel = await contents.executeJavaScript(`(() => {
    state.selectedSessionId = "auto-model";
    state.modelCatalog = {
      current: { provider: "test", model: "manual-model" },
      groups: [{ id: "test", name: "Test", models: [{ id: "manual-model", name: "Manual model" }] }],
    };
    state.pendingSelection = state.modelCatalog.current;
    state.automaticModelRoute = false;
    state.modelLoadState = "ready";
    renderModels();
    [...document.querySelectorAll("#modelOptions .picker-option")]
      .find((button) => button.textContent.includes("Automatic route"))?.click();
    return new Promise((resolve) => setTimeout(() => resolve({
      label: document.querySelector("#reasoningButton")?.dataset.modelLabel || "",
      summary: document.querySelector("#reasoningModelName")?.textContent || "",
      automatic: state.automaticModelRoute,
    }), 40));
  })()`);
  const automaticPayload = selectedModelPayloads.at(-1);
  if (!automaticModel.automatic || automaticModel.label !== "Automatic route" || automaticModel.summary !== "Auto"
      || automaticPayload?.sessionId !== "auto-model" || Object.hasOwn(automaticPayload || {}, "selection")) {
    failures.push(`Automatic route was not applied as an empty Harness selection: ${JSON.stringify({ automaticModel, automaticPayload })}`);
  }

  for (const kind of Object.keys(deferredSessionRequests)) deferredSessionRequests[kind].set("clear-target", deferred());
  const providerDisclosure = await contents.executeJavaScript(`(async () => {
    localStorage.removeItem('deck.modelProviders.expanded'); expandedModelProviders = null;
    state.modelCatalog = { groups: [
      { id:'vision-test', name:'Vision endpoint', models:[{id:'vision',name:'👁 Vision model'}] },
      { id:'text-test', name:'Text endpoint', models:[{id:'text',name:'Text model'}] }
    ] };
    renderModelOptions('');
    const initiallyClosed = [...document.querySelectorAll('.model-provider-group')].every(d => !d.open);
    document.querySelector('[data-provider="text-test"]').open = true;
    await new Promise(r => setTimeout(r, 30));
    const beforeSearch = localStorage.getItem('deck.modelProviders.expanded');
    renderModelOptions('Vision'); await new Promise(r => setTimeout(r, 30));
    const searchExpanded = [...document.querySelectorAll('.model-provider-group')].every(d => d.open);
    const searchPreserved = localStorage.getItem('deck.modelProviders.expanded') === beforeSearch;
    expandedModelProviders = null; renderModelOptions('');
    const persisted = document.querySelector('[data-provider="text-test"]').open && !document.querySelector('[data-provider="vision-test"]').open;
    const vision = document.querySelector('[data-vision="true"]');
    return { initiallyClosed, searchExpanded, searchPreserved, persisted, highlighted: Boolean(vision && getComputedStyle(vision).boxShadow !== 'none') };
  })()`);
  if (Object.values(providerDisclosure).some(v => !v)) failures.push('Provider disclosure/vision highlight failed: ' + JSON.stringify(providerDisclosure));

  // --- Your own message's Copy/Reuse sit left of the bubble. Moving the pointer there used to
  // cross a 6px gap that dropped the bubble's hover and hid the buttons before they could be
  // clicked. Driven with real mouse moves: through the gutter, and via a detour outside.
  const bubbleGeometry = await contents.executeJavaScript(`(async () => {
    state.windowMode = "full";
    renderMessages([{ role: "user", text: "COPY ME" }, { role: "assistant", text: "Answer" }]);
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    const bubble = document.querySelector('#messages .bubble.user');
    const copy = bubble?.querySelector('.bubble-action.copy');
    if (!bubble || !copy) return null;
    bubble.scrollIntoView({ block: 'center' });
    await new Promise(r => requestAnimationFrame(r));
    const b = bubble.getBoundingClientRect(), c = copy.getBoundingClientRect();
    const reuse = bubble.querySelector('.bubble-action.reuse').getBoundingClientRect();
    return { bubble: { x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2), left: b.left },
      copy: { x: Math.round(c.left + c.width / 2), y: Math.round(c.top + c.height / 2) },
      gap: { x: Math.round((reuse.right + b.left) / 2), y: Math.round(c.top + c.height / 2) } };
  })()`);
  const actionsState = (point) => contents.executeJavaScript(`(() => {
    const actions = document.querySelector('#messages .bubble.user .bubble-actions');
    const hit = document.elementFromPoint(${point.x}, ${point.y});
    return { visible: getComputedStyle(actions).visibility === 'visible' && Number(getComputedStyle(actions).opacity) > .5, onCopy: Boolean(hit?.closest?.('.bubble-action.copy')) };
  })()`);
  const move = (point) => contents.sendInputEvent({ type: "mouseMove", x: point.x, y: point.y });
  if (!bubbleGeometry) failures.push("bubble action regression could not find the user bubble's Copy button");
  else {
    move({ x: bubbleGeometry.bubble.x, y: bubbleGeometry.bubble.y }); await wait(260);
    move(bubbleGeometry.gap); await wait(120);
    move(bubbleGeometry.copy); await wait(260);
    const throughGutter = await actionsState(bubbleGeometry.copy);
    click(contents, bubbleGeometry.copy.x, bubbleGeometry.copy.y); await wait(120);
    const copiedThroughGutter = copiedTexts.at(-1) === "COPY ME";
    move({ x: bubbleGeometry.bubble.x, y: bubbleGeometry.bubble.y }); await wait(260);
    move({ x: bubbleGeometry.copy.x, y: Math.max(2, bubbleGeometry.copy.y - 60) }); await wait(150);
    move(bubbleGeometry.copy); await wait(60);
    const afterDetour = await actionsState(bubbleGeometry.copy);
    // A clicked button keeps its row up through :focus-within; leaving for real means blurred.
    await contents.executeJavaScript("document.activeElement?.blur()");
    move({ x: bubbleGeometry.copy.x, y: Math.max(2, bubbleGeometry.copy.y - 60) }); await wait(900);
    const afterLeaving = await actionsState(bubbleGeometry.copy);
    if (!throughGutter.visible || !throughGutter.onCopy || !copiedThroughGutter || !afterDetour.visible || !afterDetour.onCopy || afterLeaving.visible) {
      failures.push(`user bubble actions vanished before they could be clicked: ${JSON.stringify({ throughGutter, copiedThroughGutter, afterDetour, afterLeaving, copiedTexts })}`);
    }
  }

  const immediateClear = await contents.executeJavaScript(`(() => {
    state.windowMode = "full";
    state.dashboard = { harness: true, sessions: [
      { sessionId: "clear-source", title: "Source", running: false, state: "idle", projections: { values: {} }, subagents: [] },
      { sessionId: "clear-target", title: "Target", running: false, state: "idle", projections: { values: {} }, subagents: [] },
    ] };
    state.selectedSessionId = "clear-source";
    renderMessages([{ role: "assistant", text: "OLD CONVERSATION" }]);
    setActivity({ active: true, kind: "thinking", label: "Old", text: "OLD ACTIVITY" });
    window.__immediateClear = selectSession("clear-target", true);
    return {
      selected: state.selectedSessionId,
      messages: state.currentMessages.length,
      text: document.querySelector("#messages")?.textContent || "",
      activity: state.currentActivity,
    };
  })()`);
  if (immediateClear.selected !== "clear-target" || immediateClear.messages !== 0 || immediateClear.text.includes("OLD CONVERSATION") || immediateClear.activity !== null) {
    failures.push(`session switch retained the previous presentation while history was pending: ${JSON.stringify(immediateClear)}`);
  }
  deferredSessionRequests.history.get("clear-target").resolve({ messages: [{ role: "assistant", text: "TARGET CONVERSATION" }], activity: null });
  deferredSessionRequests.models.get("clear-target").resolve({ current: null, groups: [] });
  deferredSessionRequests.commands.get("clear-target").resolve([]);
  await contents.executeJavaScript("window.__immediateClear");

  for (const kind of Object.keys(deferredSessionRequests)) deferredSessionRequests[kind].set("compact-target", deferred());
  currentMode = "orb";
  const compactClear = await contents.executeJavaScript(`(() => {
    state.windowMode = "orb";
    state.dashboard = { harness: true, sessions: [
      { sessionId: "compact-source", title: "Source", running: false, state: "idle", projections: { values: {} }, subagents: [] },
      { sessionId: "compact-target", title: "Target", running: false, state: "idle", projections: { values: {} }, subagents: [] },
    ] };
    state.selectedSessionId = "compact-source";
    renderMessages([{ role: "assistant", text: "OLD COMPACT CONVERSATION" }]);
    setActivity({ active: true, kind: "thinking", label: "Old", text: "OLD COMPACT ACTIVITY" });
    window.__compactClear = openCompactSession("compact-target");
    return {
      selected: state.selectedSessionId,
      messages: state.currentMessages.length,
      text: document.querySelector("#messages")?.textContent || "",
      activity: state.currentActivity,
    };
  })()`);
  await wait(240);
  const compactClearedAfterRestore = await contents.executeJavaScript(`({
    selected: state.selectedSessionId,
    messages: state.currentMessages.length,
    text: document.querySelector("#messages")?.textContent || "",
    activity: state.currentActivity,
  })`);
  if (compactClear.selected !== "compact-source" || compactClearedAfterRestore.selected !== "compact-target"
      || compactClearedAfterRestore.messages !== 0 || compactClearedAfterRestore.text.includes("OLD COMPACT CONVERSATION")
      || compactClearedAfterRestore.activity !== null) {
    failures.push(`compact exact-session open did not clear after the restore transition: ${JSON.stringify({ compactClear, compactClearedAfterRestore })}`);
  }
  deferredSessionRequests.history.get("compact-target").reject(new Error("history unavailable"));
  deferredSessionRequests.models.get("compact-target").resolve({ current: null, groups: [] });
  deferredSessionRequests.commands.get("compact-target").resolve([]);
  const compactAfterFailure = await contents.executeJavaScript(`(async () => {
    await window.__compactClear;
    return { selected: state.selectedSessionId, messages: state.currentMessages.length, text: document.querySelector("#messages")?.textContent || "" };
  })()`);
  if (compactAfterFailure.selected !== "compact-target" || compactAfterFailure.messages !== 0 || compactAfterFailure.text.includes("OLD COMPACT CONVERSATION")) {
    failures.push(`failed compact history restored the previous presentation: ${JSON.stringify(compactAfterFailure)}`);
  }

  for (const kind of Object.keys(deferredSessionRequests)) {
    deferredSessionRequests[kind].set("race-a", deferred());
    deferredSessionRequests[kind].set("race-b", deferred());
  }
  const sessionRacePromise = contents.executeJavaScript(`(async () => {
    state.dashboard = { harness: true, sessions: [
      { sessionId: "race-a", title: "Race A", running: false, projections: { values: {} }, subagents: [] },
      { sessionId: "race-b", title: "Race B", running: false, projections: { values: {} }, subagents: [] },
    ] };
    const first = selectSession("race-a", true);
    await new Promise((resolve) => setTimeout(resolve, 20));
    const second = selectSession("race-b", true);
    await Promise.all([first, second]);
    return {
      selected: state.selectedSessionId,
      text: document.querySelector("#messages")?.textContent || "",
      model: state.modelCatalog?.current?.model || "",
      commands: state.commandCatalog.map((command) => command.name),
    };
  })()`);
  await wait(80);
  deferredSessionRequests.history.get("race-a").resolve({ messages: [{ role: "assistant", text: "History A" }], activity: null });
  deferredSessionRequests.models.get("race-a").resolve({ current: { provider: "test", model: "model-a" }, groups: [{ id: "test", name: "Test", models: [{ id: "model-a", name: "Model A" }] }] });
  deferredSessionRequests.commands.get("race-a").resolve([{ name: "command-a", description: "A" }]);
  await wait(40);
  deferredSessionRequests.history.get("race-b").resolve({ messages: [{ role: "assistant", text: "History B" }], activity: null });
  deferredSessionRequests.models.get("race-b").resolve({ current: { provider: "test", model: "model-b" }, groups: [{ id: "test", name: "Test", models: [{ id: "model-b", name: "Model B" }] }] });
  deferredSessionRequests.commands.get("race-b").resolve([{ name: "command-b", description: "B" }]);
  const sessionRace = await sessionRacePromise;
  if (sessionRace.selected !== "race-b" || !sessionRace.text.includes("History B") || sessionRace.text.includes("History A") || sessionRace.model !== "model-b" || sessionRace.commands.join() !== "command-b") {
    failures.push(`stale session requests replaced the selected session UI: ${JSON.stringify(sessionRace)}`);
  }

  deferredSessionRequests.models.set("slow-model-chat", deferred());
  const modelReadsBefore = modelReadCalls.length;
  await contents.executeJavaScript(`(() => {
    state.dashboard = { harness: true, sessions: [] };
    state.selectedSessionId = "slow-model-chat";
    state.modelCatalog = null;
    window.__modelWaits = Promise.all([loadModels(), loadModels(), loadModels({ force: true })]);
  })()`);
  await wait(40);
  if (modelReadCalls.length - modelReadsBefore !== 1) failures.push("model retry/poll duplicated a pending provider read");
  deferredSessionRequests.models.get("slow-model-chat").resolve({ current: { provider: "test", model: "ready" }, groups: [{ id: "test", models: [{ id: "ready", name: "Ready model" }] }] });
  const coalesced = await contents.executeJavaScript(`(async () => {
    await window.__modelWaits;
    return { busy: state.modelsBusy, load: state.modelLoadState, label: document.querySelector("#reasoningModelName").textContent };
  })()`);
  if (coalesced.busy || coalesced.load !== "ready" || coalesced.label !== "Ready model") failures.push(`coalesced model read stayed loading: ${JSON.stringify(coalesced)}`);

  deferredSessionRequests.models.set("model-timeout", deferred());
  const timedOut = await contents.executeJavaScript(`(async () => {
    state.selectedSessionId = "model-timeout";
    state.modelCatalog = null;
    await loadModels({ timeoutMs: 30 });
    return { busy: state.modelsBusy, load: state.modelLoadState, label: document.querySelector("#reasoningModelName").textContent };
  })()`);
  if (timedOut.busy || timedOut.load !== "error" || timedOut.label.includes("Loading")) failures.push(`provider timeout left an endless model loader: ${JSON.stringify(timedOut)}`);
  deferredSessionRequests.models.get("model-timeout").resolve({ current: null, groups: [] });

  deferredSessionRequests.history.set("bad-log", { promise: Promise.reject(new Error("SessionFormatError: tool/ptc-dispatch is outside an open turn")) });
  // Consume the rejection here until IPC takes ownership of this fixture below.
  deferredSessionRequests.history.get("bad-log").promise.catch(() => {});
  const corruptReadsBefore = openedSessionIds.length;
  const failedHistory = await contents.executeJavaScript(`(async () => {
    state.selectedSessionId = "bad-log";
    state.harnessOffline = false;
    state.currentMessages = [{ role: "assistant", text: "Last readable text is retained" }];
    renderMessages(state.currentMessages);
    await refreshHistory({ force: true });
    const blocked = await refreshHistory();
    return { visible: !document.querySelector("#historyLoadError").hidden, label: document.querySelector("#historyLoadErrorLabel").textContent,
      details: document.querySelector("#historyLoadErrorText").textContent, retained: document.querySelector("#messages").textContent.includes("Last readable text"), blocked };
  })()`);
  if (!failedHistory.visible || !failedHistory.label.includes("recovery") || !failedHistory.details.includes("ptc-dispatch") || !failedHistory.retained || failedHistory.blocked !== "blocked" || openedSessionIds.length - corruptReadsBefore !== 1) failures.push(`corrupt history was hidden, erased or repeatedly polled: ${JSON.stringify(failedHistory)}`);
  deferredSessionRequests.history.set("bad-log", { promise: Promise.resolve({ messages: [{ role: "assistant", text: "Recovered readable history" }], activity: null }) });
  const recovered = await contents.executeJavaScript(`(async () => {
    await retrySelectedHistory();
    return { hidden: document.querySelector("#historyLoadError").hidden, text: document.querySelector("#messages").textContent };
  })()`);
  if (!recovered.hidden || !recovered.text.includes("Recovered readable history")) failures.push(`manual retry did not recover the history surface: ${JSON.stringify(recovered)}`);
  console.log("PASS exact corrupt-session diagnostics, readable history retention, manual retry, coalesced models and bounded loading");

  deferredSend = deferred();
  deferredSessionRequests.history.set("cutoff-action", deferred());
  const cutoffSendsBefore = sentPayloads.length;
  const liveCutoff = await contents.executeJavaScript(`(async () => {
    state.selectedSessionId = "cutoff-action";
    state.dashboard = { harness: true, sessions: [{ sessionId: "cutoff-action", running: true, state: "working" }] };
    state.currentMessages = [{ role: "assistant", text: "Partial output stays" }];
    document.querySelector("#messageInput").value = "Unsent draft stays";
    state.pendingAttachments = [{ name: "Unsent attachment stays" }];
    await handleLiveEvent({ sessionId: "cutoff-action", event: { type: "turn/end", seq: 9001, data: { reason: { kind: "max-tokens" } } } });
    const button = document.querySelector(".bubble.warning button");
    button.click(); button.click();
    return { warning: document.querySelector(".bubble.warning")?.textContent, running: state.dashboard.sessions[0].running,
      draft: document.querySelector("#messageInput").value, attachments: state.pendingAttachments.length, partial: document.querySelector("#messages").textContent.includes("Partial output stays") };
  })()`);
  await wait(40);
  if (!liveCutoff.warning?.includes("Output token limit reached") || liveCutoff.running || !liveCutoff.partial || liveCutoff.draft !== "Unsent draft stays" || liveCutoff.attachments !== 1 || sentPayloads.length - cutoffSendsBefore !== 1 || sentPayloads.at(-1)?.sessionId !== "cutoff-action") failures.push(`live cutoff or draft-preserving continuation failed: ${JSON.stringify(liveCutoff)}`);
  dashboardValue = { harness: true, sessions: [{ sessionId: "cutoff-action", running: false, state: "error" }] };
  deferredSend.resolve({ sessionId: "cutoff-action" });
  deferredSend = null;
  deferredSessionRequests.history.get("cutoff-action").resolve({ messages: [{ role: "assistant", text: "Partial output stays" }, { role: "warning", seq: 9001, code: "output-token-limit", title: "Output token limit reached", text: "The reply was cut off." }], activity: null });
  await wait(180);
  await contents.executeJavaScript(`(() => { state.pendingAttachments = []; document.querySelector("#messageInput").value = ""; })()`);
  console.log("PASS live output cutoff is immediate, partial output survives, and Continue sends once without consuming the draft or attachments");

  dashboardValue = { harness: true, sessions: [
    { sessionId: "error-a", title: "Selected", running: false, state: "idle", projections: { values: {} }, subagents: [] },
    { sessionId: "error-b", title: "Background failure", running: false, state: "error", updatedAt: Date.now() - 60000, preview: "Needs attention", projections: { values: {} }, subagents: [] },
    // A failure from yesterday is history: it must not make the avatar sulk on startup.
    { sessionId: "error-old", title: "Old failure", running: false, state: "error", updatedAt: Date.now() - 24 * 3600 * 1000, preview: "Failed long ago", projections: { values: {} }, subagents: [] },
  ] };
  const initialBackgroundError = await contents.executeJavaScript(`(async () => {
    state.windowMode = "orb";
    state.dashboardInitialized = false;
    state.selectedSessionId = "error-a";
    state.runningSessionIds.clear();
    state.errorSignalSessionIds.clear();
    state.unacknowledgedErrorSessionIds.clear();
    await refresh();
    return {
      pending: [...state.unacknowledgedErrorSessionIds],
      unread: state.compactErrorUnread,
      avatar: state.avatarMode,
      target: state.compactNotification?.sessionId || null,
      title: state.compactNotification?.title || "",
    };
  })()`);
  if (initialBackgroundError.pending.join() !== "error-b" || !initialBackgroundError.unread || initialBackgroundError.avatar !== "error" || initialBackgroundError.target !== "error-b" || initialBackgroundError.title !== "Background failure") {
    failures.push(`initial compact error snapshot was not surfaced: ${JSON.stringify(initialBackgroundError)}`);
  }

  currentMode = "edge";
  await contents.executeJavaScript(`(() => {
    applyWindowMode("edge");
    document.querySelector("#edgeMode").click();
  })()`);
  await wait(620);
  const edgeErrorTarget = await contents.executeJavaScript(`({ selected: state.selectedSessionId, mode: state.windowMode, notification: state.compactNotification, pending: [...state.unacknowledgedErrorSessionIds], unread: state.compactErrorUnread })`);
  // Opening the widget is the look the failure asked for: it stays on the selected chat, and
  // every pending failure is acknowledged, so the next collapse is not angry about it again.
  if (currentMode !== "full" || edgeErrorTarget.mode !== "full" || edgeErrorTarget.selected !== "error-a" || edgeErrorTarget.notification || edgeErrorTarget.pending.length || edgeErrorTarget.unread) {
    failures.push(`edge restore switched away from the selected chat or left a failure unacknowledged: ${JSON.stringify({ currentMode, edgeErrorTarget })}`);
  }

  dashboardValue = { harness: true, sessions: [dashboardValue.sessions[0]] };
  const prunedBackgroundError = await contents.executeJavaScript(`(async () => {
    await refresh();
    return { pending: [...state.unacknowledgedErrorSessionIds], unread: state.compactErrorUnread };
  })()`);
  if (prunedBackgroundError.pending.length || prunedBackgroundError.unread) {
    failures.push(`removed session left a permanent compact error: ${JSON.stringify(prunedBackgroundError)}`);
  }

  dashboardValue = { harness: true, sessions: [
    { sessionId: "done-a", title: "Selected idle", running: false, state: "idle", projections: { values: {} }, subagents: [] },
    { sessionId: "done-b", title: "Finished background", running: false, state: "idle", preview: "Finished exactly here", projections: { values: {} }, subagents: [] },
  ] };
  currentMode = "edge";
  const edgeCompletionTarget = await contents.executeJavaScript(`(() => {
    state.dashboard = ${JSON.stringify(dashboardValue)};
    state.selectedSessionId = "done-a";
    state.completedSignalSessionIds.clear();
    applyWindowMode("edge");
    notifyCompletion(state.dashboard.sessions[1]);
    const target = state.compactNotification?.sessionId || null;
    document.querySelector("#edgeMode").click();
    return target;
  })()`);
  await wait(620);
  const openedCompletion = await contents.executeJavaScript(`({ selected: state.selectedSessionId, mode: state.windowMode })`);
  if (edgeCompletionTarget !== "done-b" || currentMode !== "full" || openedCompletion.mode !== "full" || openedCompletion.selected !== "done-a") {
    failures.push(`edge restore switched the selected chat to a background completion: ${JSON.stringify({ edgeCompletionTarget, currentMode, openedCompletion })}`);
  }
  await contents.executeJavaScript(`clearCompletionSignal()`);

  dashboardValue = { harness: true, sessions: [
    { sessionId: "background-a", title: "Selected idle", running: false, state: "idle", projections: { values: {} }, subagents: [] },
    { sessionId: "background-b", title: "Background running", running: true, state: "working", activity: { active: true, kind: "thinking", label: "Thinking", text: "Background work" }, projections: { values: {} }, subagents: [] },
  ] };
  const backgroundGlow = await contents.executeJavaScript(`(async () => {
    state.windowMode = "full";
    state.selectedSessionId = "background-a";
    state.dashboardInitialized = true;
    state.runningSessionIds = new Set(["background-b"]);
    setAvatar("idle");
    setActivity(null);
    await refresh();
    return { avatar: state.avatarMode, activity: state.currentActivity, classes: document.body.className };
  })()`);
  if (backgroundGlow.avatar === "working" || backgroundGlow.activity?.active || /activity-(?:thinking|writing|tool)/.test(backgroundGlow.classes)) {
    failures.push(`background work leaked glow into the selected idle chat: ${JSON.stringify(backgroundGlow)}`);
  }

  const streamHistory = deferred();
  deferredSessionRequests.history.set("stream-owner", streamHistory);
  const streamLifecycle = await contents.executeJavaScript(`(async () => {
    clearInterval(state.pollTimer);
    state.pollTimer = null;
    state.selectedSessionId = "stream-owner";
    state.dashboard = { harness: true, sessions: [{ sessionId: "stream-owner", title: "Stream", running: true, state: "working", projections: { values: {} }, subagents: [] }] };
    state.currentMessages = [{ role: "user", text: "Show the stream." }];
    state.historySignature = "";
    state.liveStreamsBySession.delete("stream-owner");
    renderMessages(state.currentMessages);
    await handleLiveEvent({ sessionId: "stream-owner", event: { type: "turn/start", seq: 10 } });
    await handleLiveEvent({ sessionId: "stream-owner", event: { type: "assistant/chunk", seq: 11, data: { chunk: { type: "reasoning-delta", text: "Inspect" } } } });
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const reasoning = { kind: state.currentActivity?.kind || "", text: state.currentActivity?.text || "" };

    await handleLiveEvent({ sessionId: "stream-owner", event: { type: "assistant/chunk", seq: 12, data: { chunk: { type: "text-delta", text: "Answer" } } } });
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const writing = { kind: state.currentActivity?.kind || "", text: document.querySelector(".live-assistant")?.textContent || "" };

    await handleLiveEvent({ sessionId: "stream-owner", event: { type: "assistant/chunk", seq: 13, data: { chunk: { type: "text-delta", text: " final" } } } });
    await handleLiveEvent({ sessionId: "stream-owner", event: { type: "turn/end", seq: 14, data: {} } });
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    await new Promise((resolve) => setTimeout(resolve, 130));
    const completed = {
      kind: state.currentActivity?.kind || "",
      text: document.querySelector(".live-assistant")?.textContent || "",
      retained: state.liveStreamsBySession.get("stream-owner")?.text || "",
    };

    await handleLiveEvent({ sessionId: "stream-owner", event: { type: "turn/start", seq: 15 } });
    await handleLiveEvent({ sessionId: "stream-owner", event: { type: "assistant/chunk", seq: 16, data: { chunk: { type: "text-delta", text: "next" } } } });
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    return { reasoning, writing, completed, nextBeforeHistory: state.liveStreamsBySession.get("stream-owner")?.text || "" };
  })()`);
  if (streamLifecycle.reasoning.kind !== "thinking" || streamLifecycle.reasoning.text !== "Inspect"
      || streamLifecycle.writing.kind !== "writing" || streamLifecycle.writing.text.trimEnd() !== "Answer"
      || streamLifecycle.completed.kind !== "done" || streamLifecycle.completed.text.trimEnd() !== "Answer final"
      || streamLifecycle.completed.retained !== "Answer final" || streamLifecycle.nextBeforeHistory !== "next") {
    failures.push(`reasoning/text/end stream lifecycle regressed: ${JSON.stringify(streamLifecycle)}`);
  }
  streamHistory.resolve({ messages: [{ role: "assistant", text: "Authoritative first turn" }], activity: null });
  await wait(160);
  const streamAfterHistory = await contents.executeJavaScript(`(() => ({
    live: state.liveStreamsBySession.get("stream-owner")?.text || "",
    bubble: document.querySelector(".live-assistant")?.textContent || "",
    history: state.currentMessages.map((message) => message.text || ""),
  }))()`);
  deferredSessionRequests.history.delete("stream-owner");
  if (streamAfterHistory.live !== "next" || streamAfterHistory.bubble.trimEnd() !== "next" || !streamAfterHistory.history.includes("Authoritative first turn")) {
    failures.push(`first turn history cleanup deleted or replaced the subsequent stream: ${JSON.stringify(streamAfterHistory)}`);
  }

  const thinkingPreference = await contents.executeJavaScript(`(async () => {
    state.selectedSessionId = "thinking-preference";
    state.liveStreamsBySession.delete("thinking-preference");
    state.messagesStickToBottom = true;
    setActivity(null);
    renderMessages(Array.from({ length: 60 }, (_, index) => ({ role: index % 2 ? "assistant" : "user", text: "Viewport anchor " + index })));
    const messages = document.querySelector("#messages");
    messages.scrollTop = Math.max(1, Math.floor((messages.scrollHeight - messages.clientHeight) / 2));
    state.messagesStickToBottom = false;
    updateScrollLatestButton();
    const snapshot = () => {
      const card = document.querySelector("#activityCard");
      const visible = card.classList.contains("has-activity");
      return { top: messages.scrollTop, height: messages.clientHeight, visible,
        clear: !visible || card.getBoundingClientRect().bottom <= document.querySelector(".messages-wrap").getBoundingClientRect().top + 1 };
    };
    const baseline = snapshot();

    setActivity({ active: true, kind: "thinking", label: "Thinking", text: "First reasoning delta" });
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const appeared = snapshot();
    setActivity({ active: true, kind: "thinking", label: "Thinking", text: "First reasoning delta and a longer streamed continuation" });
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const streamed = snapshot();
    setActivity(null);
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const disappeared = snapshot();

    const toggle = document.querySelector("#showThinkingToggle");
    toggle.checked = false;
    toggle.dispatchEvent(new Event("change", { bubbles: true }));
    await new Promise((resolve) => setTimeout(resolve, 30));
    setActivity({ active: true, kind: "thinking", label: "Thinking", text: "Hidden reasoning" });
    const hidden = snapshot();
    const showThinkingWhileOff = state.showThinking;
    // The preference governs the whole live-status strip. Gating "thinking" alone was the
    // reported bug: every tool result clears the activity and the "working" fallback took
    // its place, so the card the user had just switched off came back a second later.
    const probe = (kind, label, text) => {
      setActivity({ active: true, kind, label, text });
      return { visible: document.querySelector("#activityCard").classList.contains("has-activity"), label: document.querySelector("#activityLabel").textContent };
    };
    const tool = probe("tool", "Using tool", "read");
    const writing = probe("writing", "Writing", "Composing");
    const working = probe("working", "Working", "Agent is processing the current turn…");
    // An outcome is not live agent internals, so it is still announced.
    const done = probe("done", "Done", "Agent finished the current task.");
    setActivity(null);

    toggle.checked = true;
    toggle.dispatchEvent(new Event("change", { bubbles: true }));
    await new Promise((resolve) => setTimeout(resolve, 30));
    const shownAgain = {
      thinking: probe("thinking", "Thinking", "Visible again"),
      tool: probe("tool", "Using tool", "read"),
      working: probe("working", "Working", "Agent is processing the current turn…"),
    };
    shownAgain.kept = document.querySelector("#activityPreview").textContent;
    shownAgain.paused = document.querySelector("#activityCard").classList.contains("thinking-paused");
    setActivity(null);
    shownAgain.ended = document.querySelector("#activityCard").classList.contains("has-activity");
    shownAgain.endedLabel = document.querySelector("#activityLabel").textContent;
    shownAgain.endedResting = document.querySelector("#activityCard").classList.contains("resting");
    // A turn that opens with a tool call has no thought to show yet: the row holds its place
    // and says so, and never passes the last turn's thought off as this one's.
    shownAgain.toolFirst = probe("tool", "Using tool", "read");
    shownAgain.toolFirstPreview = document.querySelector("#activityPreview").textContent;
    setActivity(null);
    return { baseline, appeared, streamed, disappeared, hidden, tool, writing, working, done, shownAgain, showThinking: showThinkingWhileOff, restored: state.showThinking };
  })()`);
  const stableThinkingViewport = [thinkingPreference.appeared, thinkingPreference.streamed, thinkingPreference.disappeared, thinkingPreference.hidden]
    .every((snapshot) => snapshot.top === thinkingPreference.baseline.top && snapshot.height > 0 && snapshot.clear);
  const liveHiddenWhenOff = [thinkingPreference.hidden, thinkingPreference.tool, thinkingPreference.writing, thinkingPreference.working]
    .every((snapshot) => snapshot.visible === false);
  // Switched on, the card shows reasoning and nothing else of the turn, and keeps the latest
  // thought up while the model acts on it instead of coming and going. The turn's end no
  // longer takes the row away (the log under it used to jump): it rests on the last thought.
  const { shownAgain } = thinkingPreference;
  const liveShownWhenOn = shownAgain.thinking.visible === true
    && shownAgain.tool.visible === true && shownAgain.tool.label === "Thinking"
    && shownAgain.working.visible === true && shownAgain.working.label === "Thinking"
    && shownAgain.kept.includes("Visible again") && shownAgain.paused === true
    && shownAgain.ended === true && shownAgain.endedLabel === "Last thought" && shownAgain.endedResting === true
    && shownAgain.toolFirst.visible === true && shownAgain.toolFirst.label === "Working" && !shownAgain.toolFirstPreview.includes("Visible again");
  if (!thinkingPreference.appeared.visible || !stableThinkingViewport || thinkingPreference.showThinking
      || !liveHiddenWhenOff
      || !thinkingPreference.done.visible || thinkingPreference.done.label !== "Done"
      || !liveShownWhenOn || thinkingPreference.restored !== true
      // The preference has to round-trip through the main process both ways, not just live
      // in renderer state: it was left at true here and the toggle looked like it worked.
      || showThinkingPreference !== true) {
    failures.push(`live Think visibility or viewport stability regressed: ${JSON.stringify({ thinkingPreference, showThinkingPreference })}`);
  }

  const thinkGeometrySnapshot = () => contents.executeJavaScript(`(() => {
    const card = document.querySelector("#activityCard");
    const messages = document.querySelector("#messages");
    const wrap = document.querySelector(".messages-wrap");
    const cardRect = card.getBoundingClientRect();
    const wrapRect = wrap.getBoundingClientRect();
    return {
      aligned: cardRect.bottom <= wrapRect.top + 1,
      parent: card.parentElement?.className || "",
      scrollTop: messages.scrollTop,
      height: messages.clientHeight,
    };
  })()`);
  const thinkGeometryBaseline = await contents.executeJavaScript(`(async () => {
    applyShowThinking(true);
    state.selectedSessionId = "thinking-geometry";
    state.messagesStickToBottom = false;
    renderMessages(Array.from({ length: 60 }, (_, index) => ({ role: index % 2 ? "assistant" : "user", text: "Think anchor " + index })));
    const messages = document.querySelector("#messages");
    messages.scrollTop = Math.max(1, Math.floor((messages.scrollHeight - messages.clientHeight) / 2));
    setActivity({ active: true, kind: "thinking", label: "Thinking", text: "Unchanged live reasoning" });
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    return { scrollTop: messages.scrollTop, height: messages.clientHeight };
  })()`);
  const thinkGeometryClosed = await thinkGeometrySnapshot();
  await contents.executeJavaScript(`openModelPicker()`);
  // Opening the model dialog must not move the transcript or thinking overlay.
  await wait(280);
  const thinkGeometryOpen = await thinkGeometrySnapshot();
  await contents.executeJavaScript(`closePickers()`);
  await wait(280);
  const thinkGeometryReclosed = await thinkGeometrySnapshot();
  win.setSize(400, 640);
  await wait(100);
  const thinkGeometryResized = await thinkGeometrySnapshot();
  win.setSize(420, 640);
  await wait(100);
  const thinkGeometryRestored = await thinkGeometrySnapshot();
  await contents.executeJavaScript(`setActivity(null); applyShowThinking(false)`);
  const thinkSnapshots = [thinkGeometryClosed, thinkGeometryOpen, thinkGeometryReclosed, thinkGeometryResized, thinkGeometryRestored];
  if (!thinkSnapshots.every((snapshot) => snapshot.aligned && snapshot.scrollTop === thinkGeometryBaseline.scrollTop)
      || thinkGeometryReclosed.height !== thinkGeometryBaseline.height
      || thinkGeometryRestored.height !== thinkGeometryBaseline.height) {
    failures.push(`unchanged live Think lost its message anchor or viewport across model selection and resize: ${JSON.stringify({ thinkGeometryBaseline, thinkSnapshots })}`);
  }

  const toolLiveHistories = [
    { messages: [{ role: "user", text: "Use two tools." }, { role: "assistant", text: "Before tool" }, { role: "tool", callId: "read-live", name: "read", status: "running", arguments: "README.md" }], activity: { active: true, kind: "tool", label: "Using tool", text: "read" } },
    { messages: [{ role: "user", text: "Use two tools." }, { role: "assistant", text: "Before tool" }, { role: "tool", callId: "read-live", name: "read", status: "done", result: "ok", isError: false }], activity: null },
    { messages: [{ role: "user", text: "Use two tools." }, { role: "assistant", text: "Before tool" }, { role: "tool", callId: "read-live", name: "read", status: "done", result: "ok", isError: false }, { role: "tool", callId: "grep-live", name: "grep", status: "running", arguments: "NeoXider" }], activity: { active: true, kind: "tool", label: "Using tool", text: "grep" } },
    { messages: [{ role: "user", text: "Use two tools." }, { role: "assistant", text: "Before tool" }, { role: "tool", callId: "read-live", name: "read", status: "done", result: "ok", isError: false }, { role: "tool", callId: "grep-live", name: "grep", status: "done", result: "found", isError: false }], activity: null },
    { messages: [{ role: "user", text: "Use two tools." }, { role: "assistant", text: "Before tool" }, { role: "tool", callId: "read-live", name: "read", status: "done", result: "ok", isError: false }, { role: "tool", callId: "grep-live", name: "grep", status: "done", result: "found", isError: false }, { role: "assistant", text: "After tools" }], activity: null },
  ];
  let toolLiveHistoryIndex = 0;
  deferredSessionRequests.history.set("tool-live", {
    take: () => Promise.resolve(toolLiveHistories[Math.min(toolLiveHistoryIndex++, toolLiveHistories.length - 1)]),
  });
  const liveToolSequence = await contents.executeJavaScript(`(async () => {
    state.selectedSessionId = "tool-live";
    state.dashboard = { harness: true, sessions: [{ sessionId: "tool-live", title: "Live tools", running: true, state: "working", projections: { values: {} }, subagents: [] }] };
    state.currentMessages = [{ role: "user", text: "Use two tools." }];
    state.historySignature = "";
    state.liveStreamsBySession.delete("tool-live");
    renderMessages(state.currentMessages);
    await handleLiveEvent({ sessionId: "tool-live", event: { type: "turn/start", seq: 20, data: {} } });
    await handleLiveEvent({ sessionId: "tool-live", event: { type: "assistant/chunk", seq: 21, data: { chunk: { type: "text-delta", text: "Before tool" } } } });
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    await handleLiveEvent({ sessionId: "tool-live", event: { type: "tool/call", seq: 22, data: { name: "read", callId: "read-live" } } });
    const first = {
      cards: [...document.querySelectorAll(".tool-call .tool-identity b")].map((node) => node.textContent),
      live: document.querySelector(".live-assistant")?.textContent || "",
    };
    await handleLiveEvent({ sessionId: "tool-live", event: { type: "tool/result", seq: 23, data: { callId: "read-live", isError: false } } });
    await handleLiveEvent({ sessionId: "tool-live", event: { type: "tool/call", seq: 24, data: { name: "grep", callId: "grep-live" } } });
    const second = {
      cards: [...document.querySelectorAll(".tool-call .tool-identity b")].map((node) => node.textContent),
      running: [...document.querySelectorAll(".tool-call .tool-identity small")].filter((node) => node.textContent === "running").length,
      live: document.querySelector(".live-assistant")?.textContent || "",
    };
    await handleLiveEvent({ sessionId: "tool-live", event: { type: "tool/result", seq: 25, data: { callId: "grep-live", isError: false } } });
    await handleLiveEvent({ sessionId: "tool-live", event: { type: "assistant/chunk", seq: 26, data: { chunk: { type: "text-delta", text: "After tools" } } } });
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const writing = document.querySelector(".live-assistant")?.textContent || "";
    await handleLiveEvent({ sessionId: "tool-live", event: { type: "turn/end", seq: 27, data: {} } });
    await new Promise((resolve) => setTimeout(resolve, 180));
    return {
      first,
      second,
      writing,
      finalCards: [...document.querySelectorAll(".tool-call .tool-identity b")].map((node) => node.textContent),
      finalLive: document.querySelector(".live-assistant")?.textContent || "",
      finalText: document.querySelector("#messages")?.textContent || "",
      activity: state.currentActivity?.kind || "",
    };
  })()`);
  deferredSessionRequests.history.delete("tool-live");
  if (liveToolSequence.first.cards.join() !== "read" || liveToolSequence.first.live
      || liveToolSequence.second.cards.join() !== "read,grep" || liveToolSequence.second.running !== 1 || liveToolSequence.second.live
      || liveToolSequence.writing.trimEnd() !== "After tools" || liveToolSequence.finalCards.join() !== "read,grep"
      || liveToolSequence.finalLive || !liveToolSequence.finalText.includes("After tools") || liveToolSequence.activity) {
    failures.push(`live multi-tool turn did not split bubbles into named cards: ${JSON.stringify(liveToolSequence)}`);
  }
  await contents.executeJavaScript(`clearCompletionSignal(); schedulePolling()`);

  const switchedError = await contents.executeJavaScript(`(async () => {
    state.windowMode = "full";
    state.harnessOffline = false;
    state.dashboard = { harness: true, sessions: [
      { sessionId: "status-error", title: "Failed", running: false, state: "error", projections: { values: {} }, subagents: [] },
      { sessionId: "status-idle", title: "Healthy", running: false, state: "idle", projections: { values: {} }, subagents: [] },
    ] };
    state.selectedSessionId = "status-error";
    setActivity({ active: true, kind: "error", label: "Turn failed", text: "failed" });
    setAvatar("error", "model error");
    await selectSession("status-idle", true);
    return { selected: state.selectedSessionId, avatar: state.avatarMode, activity: state.currentActivity };
  })()`);
  if (switchedError.selected !== "status-idle" || switchedError.avatar === "error" || switchedError.activity?.kind === "error") {
    failures.push(`error presentation leaked into a healthy selected session: ${JSON.stringify(switchedError)}`);
  }

  const transientError = await contents.executeJavaScript(`(() => {
    state.selectedSessionId = "status-idle";
    renderMessages([{ role: "assistant", text: "history stays" }]);
    showError(new Error("attachment failed"));
    return { messages: state.currentMessages.map((item) => item.text), text: document.querySelector("#messages")?.textContent || "", activity: state.currentActivity };
  })()`);
  if (transientError.messages.join() !== "history stays" || !transientError.text.includes("history stays") || transientError.activity?.kind !== "error") {
    failures.push(`auxiliary error replaced chat history: ${JSON.stringify(transientError)}`);
  }

  const fastPollError = await contents.executeJavaScript(`(() => {
    const previousMode = state.windowMode;
    state.dashboardInitialized = true;
    state.windowMode = "orb";
    state.runningSessionIds.clear();
    state.errorSignalSessionIds.clear();
    state.unacknowledgedErrorSessionIds.clear();
    state.sessionSnapshotsById = new Map([["fast-error", { running: false, state: "idle", updatedAt: 1, preview: "before" }]]);
    detectCompletedSessions([{ sessionId: "fast-error", title: "Tiny model", running: false, state: "error", updatedAt: 2, preview: "failed", projections: { values: {} }, subagents: [] }]);
    // This fixture changes the logical mode solely to test a background error.
    // Restore it before later real scrolling checks use the still-visible full UI.
    state.windowMode = previousMode;
    return { signaled: state.errorSignalSessionIds.has("fast-error"), unread: state.unacknowledgedErrorSessionIds.has("fast-error") };
  })()`);
  if (!fastPollError.signaled || !fastPollError.unread) failures.push(`fast polling error transition was missed: ${JSON.stringify(fastPollError)}`);

  deferredQueueUpdate = deferred();
  await contents.executeJavaScript(`(() => {
    state.selectedSessionId = "queue-a";
    state.queuedPromptsBySession.set("queue-a", [{ id: "same-id", text: "A" }]);
    state.queuedPromptsBySession.set("queue-b", [{ id: "same-id", text: "B" }]);
    window.__queueRace = updateQueuedPrompt({ id: "same-id", text: "A" }, { kind: "remove" });
    state.selectedSessionId = "queue-b";
  })()`);
  deferredQueueUpdate.resolve({ ok: true });
  const queueRace = await contents.executeJavaScript(`(async () => {
    await window.__queueRace;
    return { a: queuedPromptsFor("queue-a").map((item) => item.text), b: queuedPromptsFor("queue-b").map((item) => item.text) };
  })()`);
  deferredQueueUpdate = null;
  if (queueRace.a.length || queueRace.b.join() !== "B") failures.push(`queue completion mutated the newly selected session: ${JSON.stringify(queueRace)}`);

  deferredQueueUpdate = deferred();
  const editStarted = await contents.executeJavaScript(`(() => {
    state.selectedSessionId = "queue-edit-race";
    state.queuedPromptsBySession.set("queue-edit-race", [{ id: "edit-item", text: "before", preview: "before" }]);
    state.steeringPromptsBySession.set("queue-edit-race", []);
    state.queueSnapshotRevisions.set("queue-edit-race", 0);
    state.queueEditingId = "edit-item";
    state.queueEditingSessionId = "queue-edit-race";
    state.queueSignature = "";
    renderQueuedPrompts();
    const input = document.querySelector("#queueList .queue-edit-input");
    input.value = "saved text";
    document.querySelector('#queueList [aria-label="Save queued message"]').click();
    return { editing: state.queueEditingId, editingSession: state.queueEditingSessionId, busy: state.queueBusyId };
  })()`);
  contents.send("queue-update", {
    sessionId: "queue-edit-race",
    revision: 1,
    items: [{ id: "edit-item", text: "saved text", preview: "saved text", placement: "queued" }],
  });
  await wait(40);
  const editDuringSnapshot = await contents.executeJavaScript(`({
    editing: state.queueEditingId,
    editingSession: state.queueEditingSessionId,
    hasInput: Boolean(document.querySelector("#queueList .queue-edit-input")),
    revision: queueSnapshotRevision("queue-edit-race"),
  })`);
  deferredQueueUpdate.resolve({ ok: true });
  await wait(100);
  const editCompleted = await contents.executeJavaScript(`({
    editing: state.queueEditingId,
    editingSession: state.queueEditingSessionId,
    busy: state.queueBusyId,
    hasInput: Boolean(document.querySelector("#queueList .queue-edit-input")),
    preview: document.querySelector("#queueList .queue-preview")?.textContent || "",
    rows: document.querySelectorAll("#queueList .queue-row").length,
  })`);
  deferredQueueUpdate = null;
  if (editStarted.editing !== "edit-item" || editStarted.editingSession !== "queue-edit-race" || editStarted.busy !== "edit-item"
      || editDuringSnapshot.editing !== "edit-item" || editDuringSnapshot.editingSession !== "queue-edit-race" || !editDuringSnapshot.hasInput || editDuringSnapshot.revision !== 1
      || editCompleted.editing !== null || editCompleted.editingSession !== null || editCompleted.busy !== null || editCompleted.hasInput
      || editCompleted.preview !== "saved text" || editCompleted.rows !== 1) {
    failures.push(`successful queued edit did not leave edit mode after an authoritative snapshot race: ${JSON.stringify({ editStarted, editDuringSnapshot, editCompleted })}`);
  }

  const editSessionIsolation = await contents.executeJavaScript(`(() => {
    state.queueEditingId = "shared-item";
    state.queueEditingSessionId = "queue-origin";
    state.selectedSessionId = "queue-other";
    state.queuedPromptsBySession.set("queue-other", [{ id: "shared-item", text: "other", preview: "other" }]);
    state.queueSignature = "";
    renderQueuedPrompts();
    const result = {
      hasInput: Boolean(document.querySelector("#queueList .queue-edit-input")),
      hasEditAction: Boolean(document.querySelector('#queueList [aria-label="Edit queued message"]')),
    };
    state.queueEditingId = null;
    state.queueEditingSessionId = null;
    return result;
  })()`);
  if (editSessionIsolation.hasInput || !editSessionIsolation.hasEditAction) {
    failures.push(`queued edit leaked into another session with the same item id: ${JSON.stringify(editSessionIsolation)}`);
  }

  deferredSend = deferred();
  dashboardValue = { harness: true, sessions: [{ sessionId: "queue-submit", title: "Queued work", running: true, state: "working", activity: { active: true, kind: "thinking", label: "Thinking", text: "Current turn" }, projections: { values: {} }, subagents: [] }] };
  await contents.executeJavaScript(`(() => {
    state.dashboard = ${JSON.stringify(dashboardValue)};
    state.selectedSessionId = "queue-submit";
    state.runningSessionIds = new Set(["queue-submit"]);
    state.queuedPromptsBySession.set("queue-submit", []);
    state.queueSnapshotRevisions.set("queue-submit", 0);
    state.pendingAttachments = [];
    const input = document.querySelector("#messageInput");
    input.value = "one queued request";
    document.querySelector("#chatForm").requestSubmit();
  })()`);
  await wait(40);
  contents.send("queue-update", { sessionId: "queue-submit", items: [{ id: "server-1", text: "one queued request", preview: "one queued request" }] });
  await wait(40);
  const beforeQueueAck = await contents.executeJavaScript(`({ rows: document.querySelectorAll("#queueList .queue-row").length, pending: document.querySelectorAll("#messages .pending-send").length })`);
  if (beforeQueueAck.rows !== 1 || beforeQueueAck.pending !== 0) {
    failures.push(`queue-before-ack displayed a second transcript copy: ${JSON.stringify(beforeQueueAck)}`);
  }
  deferredSend.resolve({ sessionId: "queue-submit" });
  await wait(240);
  const queueSubmitRace = await contents.executeJavaScript(`(() => {
    const items = queuedPromptsFor("queue-submit");
    return { ids: items.map((item) => item.id), optimistic: items.filter((item) => item.optimistic).length, rows: document.querySelectorAll("#queueList .queue-row").length, pending: pendingSendsFor("queue-submit").length, pendingBubbles: document.querySelectorAll("#messages .pending-send").length };
  })()`);
  deferredSend = null;
  if (queueSubmitRace.ids.join() !== "server-1" || queueSubmitRace.optimistic || queueSubmitRace.rows !== 1 || queueSubmitRace.pending || queueSubmitRace.pendingBubbles) {
    failures.push(`authoritative queue snapshot raced into a duplicate optimistic row: ${JSON.stringify(queueSubmitRace)}`);
  }
  contents.send("queue-update", { sessionId: "queue-submit", items: [
    { id: "server-2", text: "same", preview: "same" },
    { id: "server-3", text: "same", preview: "same" },
  ] });
  await wait(60);
  const identicalQueueItems = await contents.executeJavaScript(`queuedPromptsFor("queue-submit").map((item) => item.id)`);
  if (identicalQueueItems.join() !== "server-2,server-3") failures.push(`legitimate identical queue submissions were deduplicated: ${JSON.stringify(identicalQueueItems)}`);

  contents.send("queue-update", { sessionId: "queue-submit", items: [{ id: "server-2", text: "edited queued request", preview: "edited queued request", placement: "steering" }] });
  await wait(60);
  const queueSteerOwnership = await contents.executeJavaScript(`({ steering: document.querySelectorAll("#messages .steering-message").length, pending: document.querySelectorAll("#messages .pending-send").length, oldText: document.querySelector("#messages").textContent.includes("one queued request") })`);
  if (queueSteerOwnership.steering !== 1 || queueSteerOwnership.pending || queueSteerOwnership.oldText) failures.push(`steering resurrected the old queued preview: ${JSON.stringify(queueSteerOwnership)}`);
  contents.send("queue-update", { sessionId: "queue-submit", items: [] });
  await wait(60);
  const deletedQueueOwnership = await contents.executeJavaScript(`({ rows: document.querySelectorAll("#queueList .queue-row").length, pending: pendingSendsFor("queue-submit").length, steering: document.querySelectorAll("#messages .steering-message").length })`);
  if (deletedQueueOwnership.rows || deletedQueueOwnership.pending || deletedQueueOwnership.steering) failures.push(`queue deletion left a ghost transcript message: ${JSON.stringify(deletedQueueOwnership)}`);

  queueSnapshotValue = { revision: 7, items: [{ id: "server-recovered", text: "recovered", preview: "recovered", placement: "queued" }] };
  const recoveredQueue = await contents.executeJavaScript(`(async () => {
    state.selectedSessionId = "queue-recovery";
    state.queueSnapshotRevisions.set("queue-recovery", 7);
    state.queuedPromptsBySession.set("queue-recovery", [{ id: "local-stuck", text: "recovered", preview: "recovered", optimistic: true }]);
    state.steeringPromptsBySession.set("queue-recovery", []);
    await recoverOptimisticQueue("queue-recovery", [0]);
    const items = queuedPromptsFor("queue-recovery");
    return { ids: items.map((item) => item.id), optimistic: items.some((item) => item.optimistic) };
  })()`);
  queueSnapshotValue = [];
  if (recoveredQueue.ids.join() !== "server-recovered" || recoveredQueue.optimistic) {
    failures.push(`bounded authoritative queue refresh did not replace same-revision optimism: ${JSON.stringify(recoveredQueue)}`);
  }

  const todoPresentation = await contents.executeJavaScript(`(async () => {
    state.dashboard = { harness: true, sessions: [{ sessionId: "todo-session", title: "Plan", running: true, state: "working", projections: { values: { todos: [
      { content: "Inspect project", status: "completed" },
      { content: "Fix renderer", status: "in_progress" },
      { content: "Verify release", status: "pending" },
    ] } }, subagents: [] }] };
    state.selectedSessionId = "todo-session";
    state.todoSignature = "";
    renderTodos();
    const collapsed = { hidden: document.querySelector("#todoDock").hidden, rows: document.querySelectorAll("#todoList .todo-row").length, counts: document.querySelector("#todoCounts").textContent, expanded: document.querySelector("#todoToggle").getAttribute("aria-expanded") };
    document.querySelector("#todoToggle").click();
    const open = { hidden: document.querySelector("#todoList").hidden, active: document.querySelectorAll("#todoList .in_progress").length };
    await handleLiveEvent({ sessionId: "todo-session", event: { type: "todo/write", seq: 80, data: { todos: [{ content: "Live updated plan", status: "in_progress" }] } } });
    const live = document.querySelector("#todoList").textContent;
    await handleLiveEvent({ sessionId: "todo-session", event: { type: "turn/start", seq: 81, data: {} } });
    return { collapsed, open, live, cleared: document.querySelector("#todoDock").hidden };
  })()`);
  if (todoPresentation.collapsed.hidden || todoPresentation.collapsed.rows !== 3 || todoPresentation.collapsed.counts !== "1/3 done · 1 active" || todoPresentation.collapsed.expanded !== "false" || todoPresentation.open.hidden || todoPresentation.open.active !== 1 || !todoPresentation.live.includes("Live updated plan") || !todoPresentation.cleared) {
    failures.push(`Harness TODO projection did not render and update compactly: ${JSON.stringify(todoPresentation)}`);
  }

  const staleLiveDashboard = deferred();
  deferredDashboard = staleLiveDashboard;
  const liveDashboardRacePromise = contents.executeJavaScript(`(async () => {
    clearInterval(state.pollTimer);
    state.pollTimer = null;
    state.dashboard = { harness: true, sessions: [{ sessionId: "live-race", title: "Live race", running: true, state: "working", activity: { active: true, kind: "thinking", label: "Thinking", text: "Before" }, projections: { values: { todos: [{ content: "Old plan", status: "pending" }] } }, subagents: [] }] };
    state.selectedSessionId = "live-race";
    state.runningSessionIds = new Set(["live-race"]);
    state.liveSessionRevisions.delete("live-race");
    syncRunningControls(true);
    const pending = performRefresh();
    await new Promise((resolve) => setTimeout(resolve, 20));
    await handleLiveEvent({ sessionId: "live-race", event: { type: "todo/write", seq: 200, data: { todos: [{ content: "Fresh live plan", status: "in_progress" }] } } });
    await handleLiveEvent({ sessionId: "live-race", event: { type: "turn/end", seq: 201, data: {} } });
    await pending;
    const session = state.dashboard.sessions.find((item) => item.sessionId === "live-race");
    return {
      running: session.running,
      todos: todosFor("live-race").map((item) => item.content),
      stopHidden: document.querySelector("#cancelButton").hidden,
    };
  })()`);
  await wait(60);
  staleLiveDashboard.resolve({ harness: true, sessions: [{ sessionId: "live-race", title: "Live race", running: true, state: "working", activity: { active: true, kind: "thinking", label: "Thinking", text: "Stale" }, projections: { values: { todos: [{ content: "Old plan", status: "pending" }] } }, subagents: [] }] });
  const liveDashboardRace = await liveDashboardRacePromise;
  deferredDashboard = null;
  if (liveDashboardRace.running || liveDashboardRace.todos.length || !liveDashboardRace.stopHidden) {
    failures.push(`turn end did not clear the live TODO or a stale dashboard resurrected Stop: ${JSON.stringify(liveDashboardRace)}`);
  }
  dashboardValue = { harness: true, sessions: [{ sessionId: "live-race", title: "Live race", running: false, state: "idle", activity: null, projections: { values: { contextPressure: { projectedTokens: 8192, contextWindow: 32768 }, todos: [{ content: "Old plan", status: "pending" }] } }, subagents: [] }] };
  const staleTodoNextPoll = await contents.executeJavaScript(`(async () => {
    await performRefresh();
    const session = state.dashboard.sessions.find((item) => item.sessionId === "live-race");
    return {
      todos: todosFor("live-race").map((item) => item.content),
      projectedTokens: session.projections?.values?.contextPressure?.projectedTokens,
      overlay: state.liveTodosBySession.has("live-race"),
    };
  })()`);
  dashboardValue = { harness: true, sessions: [{ sessionId: "live-race", title: "Live race", running: false, state: "idle", activity: null, projections: { values: { contextPressure: { projectedTokens: 16384, contextWindow: 32768 }, todos: [] } }, subagents: [] }] };
  const acknowledgedTodo = await contents.executeJavaScript(`(async () => {
    await performRefresh();
    const session = state.dashboard.sessions.find((item) => item.sessionId === "live-race");
    return {
      todos: todosFor("live-race").map((item) => item.content),
      projectedTokens: session.projections?.values?.contextPressure?.projectedTokens,
      overlay: state.liveTodosBySession.has("live-race"),
    };
  })()`);
  if (staleTodoNextPoll.todos.length || staleTodoNextPoll.projectedTokens !== 8192 || !staleTodoNextPoll.overlay
      || acknowledgedTodo.todos.length || acknowledgedTodo.projectedTokens !== 16384 || acknowledgedTodo.overlay) {
    failures.push(`cleared live TODO tombstone was not field-level, durable, or acknowledged: ${JSON.stringify({ staleTodoNextPoll, acknowledgedTodo })}`);
  }
  await contents.executeJavaScript(`schedulePolling()`);

  const mixedTools = await contents.executeJavaScript(`(() => {
    state.selectedSessionId = "tool-mix";
    renderMessages([
      { role: "tool", callId: "ok", name: "read", status: "completed", result: "ok", isError: false },
      { role: "tool", callId: "bad", name: "write", status: "completed", result: "denied", isError: true },
    ]);
    const group = document.querySelector("#messages .tool-group");
    return { className: group?.className || "", meta: group?.querySelector(".tool-group-identity small")?.textContent || "", failedRows: group?.querySelectorAll(".tool-call.failed").length || 0 };
  })()`);
  if (!mixedTools.className.includes("partial-failure") || mixedTools.className.includes("tool-group failed") || mixedTools.meta !== "read · write · 1 completed · 1 failed" || mixedTools.failedRows !== 1) {
    failures.push(`one failed tool painted the whole group as failed: ${JSON.stringify(mixedTools)}`);
  }

  const questionHandoff = await contents.executeJavaScript(`(() => {
    state.selectedSessionId = "question-owner";
    const card = createActivityRun([{ role: "tool", name: "ask_user_question", callId: "question-call", status: "running" }]);
    document.querySelector("#messages").replaceChildren(card);
    const label = card.querySelector(".tool-identity small").textContent;
    state.selectedSessionId = "not-the-question-owner";
    card.querySelector(".question-handoff-button").click();
    return { label, opened: card.open, completedHasAction: Boolean(createToolCard({ name: "ask_user_question", status: "completed" }).querySelector(".question-handoff-button")), ordinaryHasAction: Boolean(createToolCard({ name: "read", status: "running" }).querySelector(".question-handoff-button")) };
  })()`);
  await wait(30);
  if (questionHandoff.label !== "waiting for your answer" || questionHandoff.opened || questionHandoff.completedHasAction || questionHandoff.ordinaryHasAction || harnessOpenedSessionIds.at(-1) !== "question-owner") failures.push(`question action did not preserve its exact session or tool state: ${JSON.stringify(questionHandoff)}`);

  const steerPresentation = await contents.executeJavaScript(`(async () => {
    state.dashboard = { harness: true, sessions: [{ sessionId: "steer-session", title: "Steer", running: true, state: "working", projections: { values: {} }, subagents: [] }] };
    state.selectedSessionId = "steer-session";
    state.runningSessionIds = new Set(["steer-session"]);
    state.currentMessages = [];
    state.historySignature = "";
    state.liveStreamsBySession.set("steer-session", { text: "old unfinished answer", reasoning: "", lastSeq: 90, active: true, activity: { active: true, kind: "writing", label: "Writing", text: "old unfinished answer" } });
    setActivity({ active: true, kind: "writing", label: "Writing", text: "old unfinished answer" });
    renderMessages([]);
    state.queuedPromptsBySession.set("steer-session", [{ id: "steer-item", text: "new direction" }]);
    await updateQueuedPrompt({ id: "steer-item", text: "new direction" }, { kind: "steer" });
    const interrupted = { live: document.querySelector("#messages .live-assistant")?.textContent || "", steering: document.querySelector("#messages .steering-message")?.textContent || "", activity: state.currentActivity?.kind, stopHidden: document.querySelector("#cancelButton").hidden };
    await handleLiveEvent({ sessionId: "steer-session", event: { type: "assistant/reset", data: { text: "", reasoning: "" } } });
    await handleLiveEvent({ sessionId: "steer-session", event: { type: "assistant/chunk", seq: 91, data: { chunk: { type: "text-delta", text: "new answer" } } } });
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const next = document.querySelector("#messages .live-assistant")?.textContent || "";
    await handleLiveEvent({ sessionId: "steer-session", event: { type: "turn/end", seq: 92, data: { reason: { kind: "stop" } } } });
    return { interrupted, next, stopHiddenAfterEnd: document.querySelector("#cancelButton").hidden };
  })()`);
  if (!steerPresentation.interrupted.live.includes("old unfinished answer") || !steerPresentation.interrupted.steering.includes("new direction") || steerPresentation.interrupted.activity !== "writing" || steerPresentation.interrupted.stopHidden || steerPresentation.next.trimEnd() !== "new answer" || !steerPresentation.stopHiddenAfterEnd) {
    failures.push(`Send now lost the in-flight response or failed to reset at the next attempt: ${JSON.stringify(steerPresentation)}`);
  }

  await within(contents.executeJavaScript(`(async () => {
    clearInterval(state.pollTimer);
    state.pollTimer = null;
    if (state.refreshPromise) await state.refreshPromise;
    return true;
  })()`), "poll quiescence before steer race");
  deferredQueueUpdate = deferred();
  const staleSteerHistory = deferred();
  const prioritySteerHistory = deferred();
  const firstSteerHistoryStarted = deferred();
  const secondSteerHistoryStarted = deferred();
  let steerHistoryCalls = 0;
  deferredSessionRequests.history.set("steer-late", { take: () => {
    steerHistoryCalls += 1;
    if (steerHistoryCalls === 1) {
      firstSteerHistoryStarted.resolve();
      return staleSteerHistory.promise;
    }
    if (steerHistoryCalls === 2) {
      secondSteerHistoryStarted.resolve();
      return prioritySteerHistory.promise;
    }
    return Promise.resolve({ messages: [{ role: "user", text: "durable direction" }], activity: null });
  } });
  await contents.executeJavaScript(`(() => {
    state.dashboard = { harness: true, sessions: [{ sessionId: "steer-late", title: "Late steer", running: true, state: "working", projections: { values: {} }, subagents: [] }] };
    state.selectedSessionId = "steer-late";
    state.runningSessionIds = new Set(["steer-late"]);
    state.currentMessages = [];
    state.liveStreamsBySession.set("steer-late", { text: "old answer", reasoning: "", lastSeq: 300, active: true, activity: { active: true, kind: "writing", label: "Writing", text: "old answer" } });
    state.queuedPromptsBySession.set("steer-late", [{ id: "late-item", text: "durable direction" }]);
    state.steeringPromptsBySession.set("steer-late", []);
    state.queueSnapshotRevisions.set("steer-late", 10);
    window.__lateSteer = updateQueuedPrompt({ id: "late-item", text: "durable direction" }, { kind: "steer" });
    window.__staleSteerHistory = refreshHistory();
  })()`);
  await within(firstSteerHistoryStarted.promise, "stale steer history rendezvous");
  await contents.executeJavaScript(`(() => {
    applyQueueSnapshot("steer-late", [{ id: "late-item", text: "durable direction", placement: "steering" }], 11);
    applyQueueSnapshot("steer-late", [], 12);
    window.__lateSteerMessage = handleLiveEvent({ sessionId: "steer-late", event: { type: "user/message", seq: 301, data: { messageId: "late-item", sourceKind: "user", text: "durable direction" } } });
    return true;
  })()`);
  await within(secondSteerHistoryStarted.promise, "priority steer history rendezvous");
  const blockedHistory = await within(contents.executeJavaScript(`refreshHistory()`), "blocked poll refresh");
  staleSteerHistory.resolve({ messages: [], activity: null });
  const staleHistory = await within(contents.executeJavaScript(`window.__staleSteerHistory`), "stale history settlement");
  prioritySteerHistory.resolve({ messages: [{ role: "user", text: "durable direction" }], activity: null });
  const lateSteerBeforeRpc = await within(contents.executeJavaScript(`(async () => {
    await window.__lateSteerMessage;
    return {
      steering: steeringPromptsFor("steer-late").length,
      live: document.querySelector("#messages .live-assistant")?.textContent || "",
      durable: document.querySelectorAll("#messages .bubble.user").length,
    };
  })()`), "priority steer history settlement");
  deferredQueueUpdate.resolve({ ok: true });
  const lateSteerAfterRpc = await contents.executeJavaScript(`(async () => {
    await window.__lateSteer;
    return {
      steering: steeringPromptsFor("steer-late").length,
      live: document.querySelector("#messages .live-assistant")?.textContent || "",
      durable: document.querySelectorAll("#messages .bubble.user").length,
    };
  })()`);
  deferredQueueUpdate = null;
  deferredSessionRequests.history.delete("steer-late");
  if (blockedHistory !== "deferred" || staleHistory !== "superseded" || steerHistoryCalls < 2
      || lateSteerBeforeRpc.steering || lateSteerBeforeRpc.live || lateSteerBeforeRpc.durable !== 1
      || lateSteerAfterRpc.steering || lateSteerAfterRpc.live || lateSteerAfterRpc.durable !== 1) {
    failures.push(`durable steering handoff duplicated or resurrected after late updateQueue: ${JSON.stringify({ blockedHistory, staleHistory, steerHistoryCalls, lateSteerBeforeRpc, lateSteerAfterRpc })}`);
  }

  deferredCancel = deferred();
  await contents.executeJavaScript(`(() => {
    state.dashboard = { harness: true, sessions: [{ sessionId: "cancel-race", title: "Cancel race", running: true, state: "working", activity: { active: true, kind: "writing", label: "Writing", text: "old turn" }, projections: { values: {} }, subagents: [] }] };
    state.selectedSessionId = "cancel-race";
    state.runningSessionIds = new Set(["cancel-race"]);
    state.turnGenerationsBySession.set("cancel-race", 4);
    state.cancelPendingSessionIds.delete("cancel-race");
    syncRunningControls(true);
    window.__lateCancel = stopCurrentTurn();
  })()`);
  await wait(30);
  await contents.executeJavaScript(`handleLiveEvent({ sessionId: "cancel-race", event: { type: "turn/start", seq: 400, data: {} } })`);
  deferredCancel.resolve({ accepted: true });
  const lateCancel = await contents.executeJavaScript(`(async () => {
    await window.__lateCancel;
    const session = state.dashboard.sessions.find((item) => item.sessionId === "cancel-race");
    return {
      generation: state.turnGenerationsBySession.get("cancel-race"),
      running: session.running,
      live: state.liveStreamsBySession.get("cancel-race")?.active,
      cancelPending: state.cancelPendingSessionIds.has("cancel-race"),
      stopHidden: document.querySelector("#cancelButton").hidden,
    };
  })()`);
  deferredCancel = null;
  if (lateCancel.generation !== 5 || !lateCancel.running || !lateCancel.live || lateCancel.cancelPending || lateCancel.stopHidden) {
    failures.push(`late Stop completion idled a newer turn: ${JSON.stringify(lateCancel)}`);
  }

  const stopRefreshFailure = await contents.executeJavaScript(`(async () => {
    state.dashboard = { harness: true, sessions: [{ sessionId: "stop-refresh-failure", title: "Stop refresh failure", running: true, state: "working", activity: { active: true, kind: "thinking", label: "Thinking", text: "working" }, projections: { values: { todos: [{ content: "stale plan", status: "in_progress" }] } }, subagents: [] }] };
    state.selectedSessionId = "stop-refresh-failure";
    state.runningSessionIds = new Set(["stop-refresh-failure"]);
    state.liveTodosBySession.set("stop-refresh-failure", [{ content: "stale plan", status: "in_progress" }]);
    state.turnGenerationsBySession.set("stop-refresh-failure", 1);
    syncRunningControls(true);
    const originalRefresh = refresh;
    refresh = async () => { throw new Error("dashboard unavailable after accepted cancel"); };
    try {
      const result = await stopCurrentTurn();
      return {
        result,
        avatar: state.avatarMode,
        activity: state.currentActivity?.kind || null,
        todos: todosFor("stop-refresh-failure").length,
        running: state.dashboard.sessions[0].running,
      };
    } finally {
      refresh = originalRefresh;
    }
  })()`);
  if (!stopRefreshFailure.result || stopRefreshFailure.avatar === "error" || stopRefreshFailure.activity === "error"
      || stopRefreshFailure.todos || stopRefreshFailure.running) {
    failures.push(`accepted Stop became a failure when only its follow-up refresh failed: ${JSON.stringify(stopRefreshFailure)}`);
  }

  await contents.executeJavaScript(`(() => { clearCompletionSignal(); return true; })()`);
  const stableMessages = Array.from({ length: 24 }, (_, index) => ({ role: index % 2 ? "assistant" : "user", text: `Stable message ${index + 1}` }));
  dashboardValue = { harness: true, sessions: [{ sessionId: "stable-poll", title: "Stable polling", updatedAt: 42, running: false, state: "idle", preview: "Stable message 24", projections: { values: { contextPressure: { projectedTokens: 2048, contextWindow: 32768 }, todos: [] } }, subagents: [] }] };
  deferredSessionRequests.history.set("stable-poll", { promise: Promise.resolve({ messages: stableMessages, activity: null }) });
  const compactBeforeStablePoll = compactStatusPayloads.length;
  const boundsBeforeStablePoll = win.getBounds();
  const stablePolling = await contents.executeJavaScript(`(async () => {
    state.dashboardInitialized = false;
    state.dashboard = ${JSON.stringify(dashboardValue)};
    state.selectedSessionId = "stable-poll";
    state.modelCatalog = { current: null, groups: [] };
    state.modelLoadState = "ready";
    state.commandsLoadedSessionId = "stable-poll";
    state.commandCatalog = [];
    state.workspacesLoaded = true;
    state.workspaces = [];
    state.queuedPromptsBySession.set("stable-poll", []);
    state.queueSnapshotRevisions.set("stable-poll", 1);
    state.currentActivity = null;
    state.activityCardSignature = "";
    state.historySignature = "";
    await performRefresh();
    const root = document.querySelector(".widget-shell");
    const messages = document.querySelector("#messages");
    messages.scrollTop = Math.max(0, Math.floor((messages.scrollHeight - messages.clientHeight) / 2));
    state.messagesStickToBottom = false;
    state.unseenMessages = 0;
    updateScrollLatestButton();
    document.querySelector("#messageInput").focus();
    const firstBubble = messages.querySelector(".bubble");
    const firstSession = document.querySelector("#sessions .session-card");
    const queueList = document.querySelector("#queueList");
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const before = {
      shell: [...[root.getBoundingClientRect()].map((r) => [r.x, r.y, r.width, r.height])][0],
      composer: [...[document.querySelector("#chatForm").getBoundingClientRect()].map((r) => [r.x, r.y, r.width, r.height])][0],
      messages: [...[messages.getBoundingClientRect()].map((r) => [r.x, r.y, r.width, r.height])][0],
      scrollTop: messages.scrollTop,
      active: document.activeElement?.id || "",
      scrollLatestVisible: !document.querySelector("#scrollLatestButton").hidden,
    };
    const mutations = [];
    const observer = new MutationObserver((records) => mutations.push(...records.map((record) => record.type + ":" + (record.attributeName || "") + ":" + (record.target.id || record.target.className || record.target.nodeName))));
    observer.observe(root, { subtree: true, childList: true, attributes: true, characterData: true });
    for (let index = 0; index < 8; index += 1) await performRefresh();
    observer.disconnect();
    const after = {
      shell: [...[root.getBoundingClientRect()].map((r) => [r.x, r.y, r.width, r.height])][0],
      composer: [...[document.querySelector("#chatForm").getBoundingClientRect()].map((r) => [r.x, r.y, r.width, r.height])][0],
      messages: [...[messages.getBoundingClientRect()].map((r) => [r.x, r.y, r.width, r.height])][0],
      scrollTop: messages.scrollTop,
      active: document.activeElement?.id || "",
      scrollLatestVisible: !document.querySelector("#scrollLatestButton").hidden,
    };
    return {
      before,
      after,
      mutations,
      sameBubble: firstBubble === messages.querySelector(".bubble"),
      sameSession: firstSession === document.querySelector("#sessions .session-card"),
      sameQueue: queueList === document.querySelector("#queueList"),
    };
  })()`);
  deferredSessionRequests.history.delete("stable-poll");
  const compactAfterStablePoll = compactStatusPayloads.length;
  const boundsAfterStablePoll = win.getBounds();
  if (stablePolling.mutations.length || JSON.stringify(stablePolling.before) !== JSON.stringify(stablePolling.after) || !stablePolling.sameBubble || !stablePolling.sameSession || !stablePolling.sameQueue || compactAfterStablePoll !== compactBeforeStablePoll || JSON.stringify(boundsBeforeStablePoll) !== JSON.stringify(boundsAfterStablePoll)) {
    failures.push(`eight unchanged 2.5s refresh passes mutated or moved the widget: ${JSON.stringify({ stablePolling, compactIpc: [compactBeforeStablePoll, compactAfterStablePoll], bounds: [boundsBeforeStablePoll, boundsAfterStablePoll] })}`);
  }

  const longHistoryScroll = await contents.executeJavaScript(`(async () => {
    state.messagesStickToBottom = true;
    renderMessages(Array.from({ length: 160 }, (_, index) => ({
      role: index % 2 ? "assistant" : "user",
      text: "Long history message " + (index + 1),
    })));
    const messages = document.querySelector("#messages");
    const latestWindowFirst = messages.querySelector(".bubble")?.textContent;
    messages.dispatchEvent(new WheelEvent("wheel", { deltaY: -100, bubbles: true }));
    messages.scrollTop = 0;
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    await new Promise((resolve) => setTimeout(resolve, 60));
    // Scrolling to the top grows the window above the reading position instead of
    // swapping pages: the viewport keeps what it showed, now with older rows above.
    const keptTop = messages.scrollTop;
    const loadedFirst = messages.querySelector(".bubble")?.textContent || "";
    messages.dispatchEvent(new WheelEvent("wheel", { deltaY: -100, bubbles: true }));
    messages.scrollTop = 0;
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    state.messagesStickToBottom = messagesNearBottom(messages);
    const first = messages.querySelector(".bubble");
    const viewport = messages.getBoundingClientRect();
    const firstBounds = first?.getBoundingClientRect();
    return {
      firstText: first?.textContent || "",
      latestWindowFirst,
      loadedFirst,
      bubbles: messages.querySelectorAll(".bubble").length,
      firstVisible: Boolean(firstBounds && firstBounds.top >= viewport.top - 1 && firstBounds.bottom <= viewport.bottom + 1),
      scrollable: messages.scrollHeight > messages.clientHeight,
      keptPosition: keptTop > 0,
    };
  })()`);
  if (longHistoryScroll.latestWindowFirst !== "Long history message 81" || longHistoryScroll.loadedFirst !== "Long history message 1" || longHistoryScroll.firstText !== "Long history message 1" || !longHistoryScroll.firstVisible || !longHistoryScroll.scrollable || !longHistoryScroll.keptPosition || longHistoryScroll.bubbles > 330) {
    failures.push(`long history cannot scroll to its first message: ${JSON.stringify(longHistoryScroll)}`);
  }

  const composerLayout = await contents.executeJavaScript(`(() => {
    setTab("chat");
    const messages = document.querySelector("#messages");
    const input = document.querySelector("#messageInput");
    input.value = "short";
    resizeMessageInput({ immediate: true });
    const normalPadding = [getComputedStyle(input).paddingTop, getComputedStyle(input).paddingBottom];
    messages.scrollTop = Math.max(1, Math.floor((messages.scrollHeight - messages.clientHeight) / 2));
    state.messagesStickToBottom = false;
    state.unseenMessages = 0;
    updateScrollLatestButton();
    const unpinnedTop = messages.scrollTop;
    input.value = Array.from({ length: 80 }, (_, index) => "line " + index).join("\\n");
    resizeMessageInput({ immediate: true });
    const longPadding = [getComputedStyle(input).paddingTop, getComputedStyle(input).paddingBottom];
    const unpinnedAfter = {
      scrollTop: messages.scrollTop,
      latestVisible: !document.querySelector("#scrollLatestButton").hidden,
      scrollable: input.classList.contains("is-scrollable"),
    };
    messages.scrollTop = messages.scrollHeight;
    state.messagesStickToBottom = true;
    input.value = "short";
    resizeMessageInput({ immediate: true });
    state.pendingAttachments = [{ kind: "file", name: "layout.txt", path: "C:\\\\layout.txt" }];
    renderAttachments();
    const pinnedAfterAttachment = state.messagesStickToBottom
      && Math.abs(messages.scrollHeight - messages.clientHeight - messages.scrollTop) <= 1;
    state.pendingAttachments = [];
    renderAttachments();
    input.value = "";
    resizeMessageInput({ immediate: true });
    return { normalPadding, longPadding, unpinnedTop, unpinnedAfter, pinnedAfterAttachment };
  })()`);
  if (JSON.stringify(composerLayout.normalPadding) !== JSON.stringify(composerLayout.longPadding)
      || !composerLayout.unpinnedAfter.scrollable
      || Math.abs(composerLayout.unpinnedTop - composerLayout.unpinnedAfter.scrollTop) > 1
      || !composerLayout.unpinnedAfter.latestVisible
      || !composerLayout.pinnedAfterAttachment) {
    failures.push(`composer or attachment reflow lost the message viewport: ${JSON.stringify(composerLayout)}`);
  }

  const latestAutoScroll = await contents.executeJavaScript(`(() => {
    const messages = document.querySelector("#messages");
    renderMessages(Array.from({ length: 80 }, (_, index) => ({ role: index % 2 ? "assistant" : "user", text: "Latest guard " + index })));
    messages.scrollTop = 0;
    state.messagesStickToBottom = true;
    state.scrollLatestAutoScrolling = true;
    updateScrollLatestButton();
    messages.dispatchEvent(new Event("scroll"));
    const during = { hidden: document.querySelector("#scrollLatestButton").hidden, pinned: state.messagesStickToBottom };
    // The glide ends short of the foot here, as when rows formatted or arrived during the
    // flight. No hand interrupted it (that cancels the glide before it finishes), so it
    // lands on the newest message and keeps following instead of offering the pill again.
    finishScrollLatestAutoScroll();
    return { during, afterHidden: document.querySelector("#scrollLatestButton").hidden,
      landed: messagesNearBottom(messages) && state.messagesStickToBottom };
  })()`);
  if (!latestAutoScroll.during.hidden || !latestAutoScroll.during.pinned || !latestAutoScroll.afterHidden || !latestAutoScroll.landed) {
    failures.push(`Latest button flickered during its own smooth scroll or the glide did not land: ${JSON.stringify(latestAutoScroll)}`);
  }

  const sentBeforePaste = sentPayloads.length;
  const clipboardPaste = await contents.executeJavaScript(`(async () => {
    state.pendingAttachments = [];
    renderAttachments();
    const input = document.querySelector("#messageInput");
    input.value = "draft remains";
    const transfer = new DataTransfer();
    transfer.items.add(new File([Uint8Array.from([137, 80, 78, 71])], "pasted.png", { type: "image/png", lastModified: 7 }));
    const first = new ClipboardEvent("paste", { clipboardData: transfer, bubbles: true, cancelable: true });
    input.dispatchEvent(first);
    await new Promise((resolve) => setTimeout(resolve, 80));
    const second = new ClipboardEvent("paste", { clipboardData: transfer, bubbles: true, cancelable: true });
    input.dispatchEvent(second);
    await new Promise((resolve) => setTimeout(resolve, 80));
    const result = {
      prevented: first.defaultPrevented && second.defaultPrevented,
      draft: input.value,
      attachments: state.pendingAttachments.map((attachment) => ({ kind: attachment.kind, name: attachment.name, path: attachment.path })),
      previews: document.querySelectorAll("#attachmentList .attachment-preview img").length,
    };
    state.pendingAttachments = [];
    renderAttachments();
    input.value = "";
    return result;
  })()`);
  if (!clipboardPaste.prevented || clipboardPaste.draft !== "draft remains" || clipboardPaste.attachments.length !== 1
      || clipboardPaste.attachments[0]?.kind !== "image" || clipboardPaste.attachments[0]?.name !== "pasted.png"
      || !clipboardPaste.attachments[0]?.path.startsWith("clipboard:") || clipboardPaste.previews !== 1
      || sentPayloads.length !== sentBeforePaste) {
    failures.push(`Ctrl+V image did not enter the reviewed, deduplicated attachment flow: ${JSON.stringify(clipboardPaste)}`);
  }

  dashboardValue = { harness: true, sessions: [
    { sessionId: "paste-submit", title: "Paste submit", running: false, state: "idle", projections: { values: {} }, subagents: [] },
    { sessionId: "paste-other", title: "Paste other", running: false, state: "idle", projections: { values: {} }, subagents: [] },
  ] };
  for (const switchDuringPreparation of [false, true]) {
    const pasteSubmitBefore = sentPayloads.length;
    const pasteSubmitStarted = await contents.executeJavaScript(`(async () => {
      state.dashboard = ${JSON.stringify(dashboardValue)};
      state.selectedSessionId = "paste-submit";
      state.runningSessionIds = new Set();
      state.pendingAttachments = [];
      renderAttachments();
      const input = document.querySelector("#messageInput");
      input.value = "inspect the pasted image";
      const originalPrepare = window.clipboardAttachments.prepareClipboard;
      let release;
      const gate = new Promise((resolve) => { release = resolve; });
      window.__releasePastePreparation = release;
      window.__restorePastePreparation = () => { window.clipboardAttachments.prepareClipboard = originalPrepare; };
      window.clipboardAttachments.prepareClipboard = async (...args) => {
        await gate;
        return originalPrepare(...args);
      };
      const transfer = new DataTransfer();
      transfer.items.add(new File([Uint8Array.from([137, 80, 78, 71])], "race.png", { type: "image/png", lastModified: 9 }));
      const paste = new ClipboardEvent("paste", { clipboardData: transfer, bubbles: true, cancelable: true });
      input.dispatchEvent(paste);
      await new Promise((resolve) => setTimeout(resolve, 30));
      const beforeSubmit = { prevented: paste.defaultPrevented, attachments: state.pendingAttachments.length, sending: composerSubmitInFlight };
      document.querySelector("#chatForm").requestSubmit();
      return beforeSubmit;
    })()`);
    await wait(80);
    const pasteSubmitBlocked = sentPayloads.length === pasteSubmitBefore;
    if (switchDuringPreparation) await contents.executeJavaScript(`(async () => {
      await selectSession("paste-other", true);
      document.querySelector("#messageInput").value = "other session draft";
    })()`);
    await contents.executeJavaScript(`window.__releasePastePreparation()`);
    await wait(220);
    const pasteSubmitCompleted = await contents.executeJavaScript(`(() => {
      window.__restorePastePreparation();
      return { sessionId: state.selectedSessionId, attachments: state.pendingAttachments.length, attachmentChips: document.querySelectorAll("#attachmentBar .attachment-chip").length, sending: composerSubmitInFlight, draft: document.querySelector("#messageInput").value };
    })()`);
    const pasteSubmitPayload = sentPayloads.at(-1);
    if (switchDuringPreparation) {
      if (!pasteSubmitBlocked || sentPayloads.length !== pasteSubmitBefore || pasteSubmitCompleted.sending
          || pasteSubmitCompleted.sessionId !== "paste-other" || pasteSubmitCompleted.draft !== "other session draft"
          || pasteSubmitCompleted.attachments !== 0 || pasteSubmitCompleted.attachmentChips !== 0) {
        failures.push(`switching during clipboard preparation leaked a send/attachment or lost the current draft: ${JSON.stringify(pasteSubmitCompleted)}`);
      }
      continue;
    }
    if (!pasteSubmitStarted.prevented || pasteSubmitStarted.attachments !== 0 || pasteSubmitStarted.sending
        || !pasteSubmitBlocked || sentPayloads.length !== pasteSubmitBefore + 1
        || pasteSubmitPayload?.sessionId !== "paste-submit"
        || pasteSubmitPayload?.text !== "inspect the pasted image"
        || pasteSubmitPayload?.attachments?.length !== 1 || pasteSubmitPayload.attachments[0]?.name !== "race.png"
        || pasteSubmitCompleted.attachments !== 0 || pasteSubmitCompleted.sending || pasteSubmitCompleted.draft) {
      failures.push(`submit did not wait atomically for in-flight clipboard preparation: ${JSON.stringify({ pasteSubmitStarted, pasteSubmitBlocked, pasteSubmitPayload, pasteSubmitCompleted })}`);
    }
  }

  const boundedHistoryPreviews = await contents.executeJavaScript(`(() => {
    const data = "A".repeat(819200);
    renderMessages([1, 2].map((seq) => ({ role: "user", text: "", attachments: [{
      kind: "image", mediaType: "image/png", data, name: seq + ".png",
    }] })));
    const result = {
      retained: visibleMessagePreviews(state.currentMessages, 0, state.currentMessages.length).map((message) => message.attachments[0].data?.length || 0),
      images: document.querySelectorAll("#messages .message-attachment-preview img").length,
      attachments: document.querySelectorAll("#messages .message-attachment").length,
    };
    renderMessages([]);
    return result;
  })()`);
  if (boundedHistoryPreviews.retained[0] !== 0 || boundedHistoryPreviews.retained[1] !== 819200
      || boundedHistoryPreviews.images !== 1 || boundedHistoryPreviews.attachments !== 2) {
    failures.push(`history preview budget retained or decoded an unbounded aggregate: ${JSON.stringify(boundedHistoryPreviews)}`);
  }
  const thumbnailReadsBefore = attachmentReadRequests.length;
  await contents.executeJavaScript(`(() => {
    state.selectedSessionId='thumbnail-test'; state.historyLoadedSessionId='thumbnail-test';
    renderMessages([{role:'user',text:'',attachments:[{kind:'image',mediaType:'image/png',name:'fixture.png',attachmentId:'thumb-reference'}]}]);jumpToLatestTranscript();
  })()`);
  await wait(500);
  const thumbnailReady = await contents.executeJavaScript(`Boolean(document.querySelector('.message-attachment-preview img[data-thumbnail]'))`);
  await contents.executeJavaScript(`document.querySelector('.message-attachment').click()`); await wait(120);
  const fullImageReady = await contents.executeJavaScript(`(() => {
    const image=document.querySelector('.message-image-dialog img');
    const result=Boolean(image?.src.startsWith('data:image/png;base64,'));
    document.querySelector('.message-image-close')?.click();return result;
  })()`);
  if(!thumbnailReady || !fullImageReady || attachmentReadRequests.length < thumbnailReadsBefore+2) failures.push('Referenced image thumbnail/full-original separation failed');

  dashboardValue = { harness: true, sessions: [{ sessionId: "slash-session", title: "Slash", running: false, state: "idle", projections: { values: {} }, subagents: [] }] };
  deferredSessionRequests.commands.set("slash-session", { promise: Promise.resolve([
    { name: "feedback", description: "Feedback" },
    { name: "goal", description: "Set or inspect the active goal", input: { hint: "[objective]", images: true } },
    { name: "compact", description: "Compact context" },
    { name: "plan", description: "Plan mode", input: { hint: "[on|off]", images: true } },
    { name: "permission", description: "Permission", input: { hint: "<mode>" } },
  ]) });
  deferredSessionRequests.history.set("slash-session", { promise: Promise.resolve({ messages: [
    { role: "user", text: "/goal create ship it" },
    { role: "command", text: "Status: active\nObjective: Ship it safely\nRounds: 2/4\nActivation: manual" },
  ], activity: null }) });
  const sentBeforeSlash = sentPayloads.length;
  const commandsBeforeSlash = commandPayloads.length;
  deferredCommand = deferred();
  const slashStart = await contents.executeJavaScript(`(async () => {
    state.dashboard = ${JSON.stringify(dashboardValue)};
    state.harnessOffline = false;
    await selectSession("slash-session", true);
    state.pendingAttachments = [
      { kind: "image", mediaType: "image/png", data: "AA==", name: "goal.png", path: "C:\\\\goal.png" },
      { kind: "file", name: "goal.png", path: "C:\\\\keep.txt" },
    ];
    renderAttachments();
    const input = document.querySelector("#messageInput");
    input.value = "/GoAl create ship it";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await new Promise((resolve) => setTimeout(resolve, 30));
    const hint = document.querySelector("#commandHintBar")?.textContent || "";
    document.querySelector("#chatForm").requestSubmit();
    return { hint };
  })()`);
  await wait(50);
  deferredCommand.resolve({ result: { kind: "success", text: "Status: active\nObjective: Ship it safely\nRounds: 2/4\nActivation: manual" } });
  await wait(220);
  deferredCommand = null;
  const slashResult = await contents.executeJavaScript(`({
    goalCard: document.querySelector("#messages .goal-result")?.textContent || "",
    attachments: state.pendingAttachments.length,
    attachmentPaths: state.pendingAttachments.map((item) => item.path),
    firstCommands: [...document.querySelectorAll("#commandMenu .command-name")].slice(0, 4).map((item) => item.textContent),
  })`);
  const goalPayload = commandPayloads.at(-1);
  if (!slashStart.hint.includes("<objective>") || sentPayloads.length !== sentBeforeSlash || commandPayloads.length !== commandsBeforeSlash + 1
      || goalPayload?.line !== "/GoAl create ship it" || goalPayload?.images?.[0]?.name !== "goal.png"
      || slashResult.attachments !== 1 || slashResult.attachmentPaths.join() !== "C:\\keep.txt" || !slashResult.goalCard.includes("Ship it safely")
      || slashResult.firstCommands.join() !== "/goal,/compact,/plan,/permission") {
    failures.push(`slash /goal lost command routing, guidance, image, or structured result: ${JSON.stringify({ slashStart, slashResult, goalPayload })}`);
  }

  const commandsBeforePlanImage = commandPayloads.length;
  await contents.executeJavaScript(`(() => {
    state.pendingAttachments.push({ kind: "image", mediaType: "image/png", data: "BB==", name: "plan.png", path: "C:\\\\plan.png" });
    renderAttachments();
    const input = document.querySelector("#messageInput");
    input.value = "/PlAn review this";
    document.querySelector("#chatForm").requestSubmit();
  })()`);
  await wait(180);
  const planImageResult = await contents.executeJavaScript(`({
    attachments: state.pendingAttachments.map((item) => item.path),
    input: document.querySelector("#messageInput").value,
  })`);
  const planImagePayload = commandPayloads.at(-1);
  if (commandPayloads.length !== commandsBeforePlanImage + 1 || planImagePayload?.line !== "/PlAn review this"
      || planImagePayload?.images?.[0]?.name !== "plan.png" || planImageResult.attachments.join() !== "C:\\keep.txt") {
    failures.push(`commandCatalog input.images was ignored or removed an unsent attachment: ${JSON.stringify({ planImagePayload, planImageResult })}`);
  }

  const sentBeforeUnknown = sentPayloads.length;
  const commandsBeforeUnknown = commandPayloads.length;
  const unknownSlash = await contents.executeJavaScript(`(async () => {
    const input = document.querySelector("#messageInput");
    input.value = "/NotACommand";
    document.querySelector("#chatForm").requestSubmit();
    await new Promise((resolve) => setTimeout(resolve, 80));
    return { value: input.value, activity: document.querySelector("#composerError")?.textContent || "" };
  })()`);
  if (sentPayloads.length !== sentBeforeUnknown || commandPayloads.length !== commandsBeforeUnknown || unknownSlash.value !== "/NotACommand" || !/unavailable in this session/i.test(unknownSlash.activity)) {
    failures.push(`unknown slash command leaked to the model prompt path: ${JSON.stringify(unknownSlash)}`);
  }
  deferredSessionRequests.commands.delete("slash-session");
  deferredSessionRequests.history.delete("slash-session");

  deferredCommand = deferred();
  await contents.executeJavaScript(`(() => {
    state.selectedSessionId = "command-a";
    window.__commandRace = executeHarnessCommand("/test", "command-a");
    state.selectedSessionId = "command-b";
    renderMessages([{ role: "assistant", text: "History B remains" }]);
  })()`);
  deferredCommand.resolve({ result: { kind: "text", text: "Command A result" } });
  const commandRace = await contents.executeJavaScript(`(async () => {
    await window.__commandRace;
    return { selected: state.selectedSessionId, messages: state.currentMessages.map((item) => item.text), text: document.querySelector("#messages")?.textContent || "" };
  })()`);
  deferredCommand = null;
  if (commandRace.selected !== "command-b" || commandRace.messages.join() !== "History B remains" || commandRace.text.includes("Command A result")) {
    failures.push(`command completion rendered into the newly selected session: ${JSON.stringify(commandRace)}`);
  }

  deferredSend = deferred();
  dashboardValue = { harness: true, sessions: [
    { sessionId: "send-a", title: "Send A", running: false, state: "idle", projections: { values: {} }, subagents: [] },
    { sessionId: "send-b", title: "Send B", running: false, state: "idle", projections: { values: {} }, subagents: [] },
  ] };
  deferredSessionRequests.history.set("send-b", { promise: Promise.resolve({ messages: [{ role: "assistant", text: "Selected B" }], activity: null }) });
  await contents.executeJavaScript(`(async () => {
    state.dashboard = { harness: true, sessions: [
      { sessionId: "send-a", title: "Send A", running: false, state: "idle", projections: { values: {} }, subagents: [] },
      { sessionId: "send-b", title: "Send B", running: false, state: "idle", projections: { values: {} }, subagents: [] },
    ] };
    state.selectedSessionId = "send-a";
    state.pendingAttachments = [];
    const input = document.querySelector("#messageInput");
    input.value = "message for A";
    document.querySelector("#chatForm").requestSubmit();
  })()`);
  await waitForSubmitted("send-a", "message for A");
  const immediateReceipt = await contents.executeJavaScript(`(() => {
    const bubble = document.querySelector('.pending-send[data-send-status="sending"]');
    return Boolean(bubble && bubble.textContent.includes('message for A') && bubble.getBoundingClientRect().height > 0);
  })()`);
  if (!immediateReceipt) failures.push('Outgoing message was not visible while the send request was still awaiting acknowledgement');
  await contents.executeJavaScript(`(async () => {
    await selectSession("send-b", true);
    renderMessages([{ role: "assistant", text: "Selected B" }]);
  })()`);
  await wait(40);
  const sendRaceBeforeResolve = await contents.executeJavaScript(`({ selected: state.selectedSessionId, text: document.querySelector("#messages")?.textContent || "" })`);
  deferredSend.resolve({ sessionId: "send-a" });
  await wait(180);
  const sendRace = await contents.executeJavaScript(`({ selected: state.selectedSessionId, text: document.querySelector("#messages")?.textContent || "" })`);
  deferredSend = null;
  deferredSessionRequests.history.delete("send-b");
  if (sendRace.selected !== "send-b" || !sendRace.text.includes("Selected B")) {
    failures.push(`send completion forced the UI back to its original session: ${JSON.stringify({ before: sendRaceBeforeResolve, after: sendRace })}`);
  }

  deferredSend = deferred();
  dashboardValue = { harness: true, sessions: [
    { sessionId: "failed-send-a", title: "Failed send A", running: false, state: "idle", projections: { values: {} }, subagents: [] },
    { sessionId: "failed-send-b", title: "Failed send B", running: false, state: "idle", projections: { values: {} }, subagents: [] },
  ] };
  deferredSessionRequests.history.set("failed-send-b", { promise: Promise.resolve({ messages: [], activity: null }) });
  await contents.executeJavaScript(`(async () => {
    state.dashboard = { harness: true, sessions: [
      { sessionId: "failed-send-a", title: "Failed send A", running: false, state: "idle", projections: { values: {} }, subagents: [] },
      { sessionId: "failed-send-b", title: "Failed send B", running: false, state: "idle", projections: { values: {} }, subagents: [] },
    ] };
    state.selectedSessionId = "failed-send-a";
    state.pendingAttachments = [];
    const input = document.querySelector("#messageInput");
    input.value = "message that belongs to A";
    document.querySelector("#chatForm").requestSubmit();
  })()`);
  await waitForSubmitted("failed-send-a", "message that belongs to A");
  await contents.executeJavaScript(`(async () => {
    await selectSession("failed-send-b", true);
    document.querySelector("#messageInput").value = "draft for B";
  })()`);
  await wait(40);
  deferredSend.reject(new Error("A failed"));
  await wait(180);
  const failedSendRace = await contents.executeJavaScript(`({ selected: state.selectedSessionId, draft: document.querySelector("#messageInput").value, active: document.activeElement?.id || "" })`);
  deferredSend = null;
  deferredSessionRequests.history.delete("failed-send-b");
  if (failedSendRace.selected !== "failed-send-b" || failedSendRace.draft !== "draft for B") {
    failures.push(`a failed send restored its text into another session composer: ${JSON.stringify(failedSendRace)}`);
  }

  const sessionPresentation = await contents.executeJavaScript(`(async () => {
    state.harnessOffline = false;
    state.dashboard = { harness: true, sessions: [
      { sessionId: "presentation-a", title: "Working plan", running: true, state: "working", activity: { active: true, kind: "writing", label: "Writing", text: "A is writing" }, projections: { values: {} }, subagents: [] },
      { sessionId: "presentation-b", title: "Idle agent", running: false, state: "idle", projections: { values: {} }, subagents: [] },
    ] };
    state.selectedSessionId = "presentation-a";
    setSessionAgentMode("presentation-a", "plan");
    setActivity(state.dashboard.sessions[0].activity);
    setAvatar("working", "writing");
    await selectSession("presentation-b", true);
    const idle = { avatar: state.avatarMode, activity: state.currentActivity, mode: state.currentMode };
    await selectSession("presentation-a", true);
    const restored = { mode: state.currentMode };
    return { idle, restored };
  })()`);
  if (sessionPresentation.idle.avatar !== "idle" || sessionPresentation.idle.activity !== null || sessionPresentation.idle.mode !== "agent" || sessionPresentation.restored.mode !== "plan") {
    failures.push(`session-owned activity or Agent/Plan mode leaked across selection: ${JSON.stringify(sessionPresentation)}`);
  }

  deferredSessionRequests.history.set("history-plan", { promise: Promise.resolve({ messages: [{ role: "user", text: "/plan" }], activity: null }) });
  const historyMode = await contents.executeJavaScript(`(async () => {
    state.dashboard = { harness: true, sessions: [{ sessionId: "history-plan", title: "Existing plan", running: false, state: "idle", projections: { values: {} }, subagents: [] }] };
    state.agentModesBySessionId.delete("history-plan");
    await selectSession("history-plan", true);
    return state.currentMode;
  })()`);
  deferredSessionRequests.history.delete("history-plan");
  if (historyMode !== "plan") failures.push(`existing session Plan mode was not restored from history: ${JSON.stringify(historyMode)}`);

  dashboardValue = { harness: true, sessions: [{ sessionId: "old-session", title: "Old", running: false, state: "idle", projections: { values: {} }, subagents: [] }] };
  createdSessionId = "created-during-refresh";
  const staleDashboard = deferred();
  deferredDashboard = staleDashboard;
  const creationCallsBefore = dashboardCalls;
  await contents.executeJavaScript(`(() => {
    state.selectedSessionId = "old-session";
    window.__staleRefresh = refresh();
    window.__creationRace = createNewSession({ restore: false });
  })()`);
  await wait(60);
  dashboardValue = { harness: true, sessions: [{ sessionId: "created-during-refresh", title: "Created", running: false, state: "idle", projections: { values: {} }, subagents: [] }] };
  deferredDashboard = null;
  staleDashboard.resolve({ harness: true, sessions: [{ sessionId: "old-session", title: "Old", running: false, state: "idle", projections: { values: {} }, subagents: [] }] });
  const creationRace = await contents.executeJavaScript(`(async () => {
    await window.__creationRace;
    return { selected: state.selectedSessionId, sessions: state.dashboard.sessions.map((session) => session.sessionId) };
  })()`);
  if (dashboardCalls - creationCallsBefore < 2 || creationRace.selected !== "created-during-refresh" || creationRace.sessions.join() !== "created-during-refresh") {
    failures.push(`session creation did not receive a fresh trailing dashboard: ${JSON.stringify({ calls: dashboardCalls - creationCallsBefore, creationRace })}`);
  }

  const offlineDashboard = deferred();
  deferredDashboard = offlineDashboard;
  const startCallsBefore = dashboardCalls;
  const startsBefore = startHarnessCalls;
  await contents.executeJavaScript(`(() => {
    state.dashboard = { harness: false, sessions: [] };
    state.harnessOffline = true;
    state.selectedSessionId = null;
    window.__offlineRefresh = refresh();
    window.__startRace = startHarnessFromBanner();
  })()`);
  await wait(60);
  dashboardValue = { harness: true, sessions: [] };
  deferredDashboard = null;
  offlineDashboard.resolve({ harness: false, sessions: [] });
  const startRace = await contents.executeJavaScript(`(async () => {
    await window.__startRace;
    return {
      harness: state.dashboard?.harness,
      label: document.querySelector("#offlineBannerText").textContent,
      button: document.querySelector("#startHarnessButton").textContent,
      visible: document.querySelector("#offlineBanner").classList.contains("show"),
    };
  })()`);
  if (dashboardCalls - startCallsBefore < 2 || startHarnessCalls - startsBefore !== 1 || !startRace.harness || startRace.button === "Retry" || startRace.visible) {
    failures.push(`Start Harness reused a stale in-flight offline snapshot: ${JSON.stringify({ calls: dashboardCalls - startCallsBefore, starts: startHarnessCalls - startsBefore, startRace })}`);
  }

  dashboardValue = { ok: false, harness: true, degraded: true, reachable: true, sessions: [] };
  const degraded = await contents.executeJavaScript(`(async () => {
    state.dashboard = { harness: true, sessions: [{ sessionId: "kept-chat", title: "Kept chat", running: false }] };
    state.selectedSessionId = "kept-chat";
    state.currentMessages = [{ role: "user", text: "Keep this transcript during a slow poll" }];
    renderMessages(state.currentMessages);
    const bubble = document.querySelector("#messages .message");
    await refresh();
    return {
      selected: state.selectedSessionId, sessions: state.dashboard.sessions.length,
      sameBubble: bubble === document.querySelector("#messages .message"),
      label: document.querySelector("#offlineBannerText").textContent,
      button: document.querySelector("#startHarnessButton").textContent,
      offline: document.body.classList.contains("harness-offline"),
    };
  })()`);
  if (degraded.selected !== "kept-chat" || degraded.sessions !== 1 || !degraded.sameBubble || degraded.offline || !degraded.label.includes("responding slowly") || degraded.button !== "Retry") {
    failures.push(`slow dashboard destroyed the chat or pretended the host stopped: ${JSON.stringify(degraded)}`);
  }
  const degradedStartsBefore = startHarnessCalls;
  await contents.executeJavaScript(`startHarnessFromBanner()`);
  if (startHarnessCalls !== degradedStartsBefore) failures.push("Retry on a slow host spawned Harness instead of retrying the dashboard");

  dashboardValue = { ok: false, harness: false, sessions: [] };
  startHarnessError = "Test startup failure";
  const startupFailure = await contents.executeJavaScript(`(async () => {
    await refresh();
    await startHarnessFromBanner();
    await refresh();
    return { label: document.querySelector("#offlineBannerText").textContent, button: document.querySelector("#startHarnessButton").textContent };
  })()`);
  startHarnessError = "";
  if (!startupFailure.label.includes("Test startup failure") || startupFailure.button !== "Retry") failures.push(`startup failure disappeared on the next poll: ${JSON.stringify(startupFailure)}`);
  dashboardValue = { harness: true, sessions: [] };
  await contents.executeJavaScript(`refresh()`);
  console.log("PASS slow dashboard preserves chat, Retry does not spawn, and startup errors survive polling");

  win.setContentSize(360, 360);
  await win.loadFile(path.join(root, "src", "renderer", "index.html"), {
    query: { screenshotFixture: "crowded-chat", screenshotStatic: "1" },
  });
  await wait(1200);
  const crowdedLayout = await contents.executeJavaScript(`(() => {
    const panel = document.querySelector("#chatPanel").getBoundingClientRect();
    const messages = document.querySelector("#messages");
    const first = messages.querySelector(".bubble").getBoundingClientRect();
    const viewport = messages.getBoundingClientRect();
    const surfaces = ["#activityCard:not([hidden])", "#todoDock:not([hidden])", "#queueDock.has-items", "#attachmentBar.has-items", "#chatForm"]
      .map((selector) => document.querySelector(selector)?.getBoundingClientRect()).filter(Boolean);
    return {
      crowded: document.body.classList.contains("chat-crowded"),
      viewportHeight: Math.round(viewport.height),
      scrollable: messages.scrollHeight > messages.clientHeight + 1,
      shortVisible: first.top >= viewport.top - 1 && first.bottom <= viewport.bottom + 1,
      surfacesWithinPanel: surfaces.every((rect) => rect.top >= panel.top - 1 && rect.bottom <= panel.bottom + 1),
      todoRows: document.querySelectorAll(".todo-row").length,
      queueRows: document.querySelectorAll(".queue-row").length,
      attachments: document.querySelectorAll(".attachment-chip").length,
    };
  })()`);
  if (!crowdedLayout.crowded || crowdedLayout.viewportHeight < 62 || !crowdedLayout.scrollable || !crowdedLayout.shortVisible
    || !crowdedLayout.surfacesWithinPanel || crowdedLayout.todoRows !== 3 || crowdedLayout.queueRows !== 2 || crowdedLayout.attachments !== 1) {
    failures.push(`combined 360x360 chat budget regressed: ${JSON.stringify(crowdedLayout)}`);
  }

  // Real renderer boot and reload, with the preference held by the main process:
  // choosing a chat must survive reload both with Harness running and starting later.
  const failuresBeforeRestoration = failures.length;
  deferredDashboard = null;
  deferredSessionRequests.history.clear();
  deferredSessionRequests.models.clear();
  deferredSessionRequests.commands.clear();
  queueSnapshotValue = [];
  currentMode = "full";
  lastSelectedSessionPreference = "restore-saved";
  const restoreSessions = [
    { sessionId: "restore-running", title: "Another running chat", updatedAt: 2, running: true },
    { sessionId: "restore-saved", title: "Last opened chat", updatedAt: 1, running: false },
  ];
  deferredSessionRequests.history.set("restore-saved", { take: () => ({ messages: [{ role: "assistant", text: "Restored saved transcript" }], activity: null }) });
  deferredSessionRequests.history.set("restore-running", { take: () => ({ messages: [{ role: "assistant", text: "Restored clicked transcript" }], activity: null }) });
  dashboardValue = { harness: true, sessions: restoreSessions };
  async function reloadForRestoration() {
    await win.loadFile(path.join(root, "src", "renderer", "index.html"), { query: { screenshotStatic: "1" } });
    await within(contents.executeJavaScript(`(async () => {
      clearInterval(state.pollTimer);
      await state.preferencesReadyPromise;
      await state.refreshPromise;
    })()`), "Restoration boot");
  }
  async function restoredSnapshot() {
    return contents.executeJavaScript(`({ selected: state.selectedSessionId, offline: state.harnessOffline, text: document.querySelector("#messages").textContent })`);
  }
  await reloadForRestoration();
  const onlineRestored = await restoredSnapshot();
  if (onlineRestored.selected !== "restore-saved" || !onlineRestored.text.includes("Restored saved transcript")) {
    failures.push(`online startup did not load the saved chat: ${JSON.stringify(onlineRestored)}`);
  }
  const savesBeforeClick = persistedSessionIds.length;
  await contents.executeJavaScript(`setTab('agents'); document.querySelector('#sessions [data-session-id="restore-running"]').click()`);
  await within((async () => {
    while (lastSelectedSessionPreference !== "restore-running" || !(await restoredSnapshot()).text.includes("Restored clicked transcript")) await wait(10);
  })(), "Clicked chat persistence and history");
  if (persistedSessionIds.length !== savesBeforeClick + 1) failures.push("selecting a chat did not persist exactly one preference update");
  dashboardValue = { harness: false, sessions: [] };
  await reloadForRestoration();
  await contents.executeJavaScript("refresh()");
  const offlineRestored = await restoredSnapshot();
  if (offlineRestored.selected !== "restore-running" || !offlineRestored.offline) {
    failures.push(`offline reload forgot the clicked chat: ${JSON.stringify(offlineRestored)}`);
  }
  dashboardValue = { harness: true, sessions: restoreSessions };
  await contents.executeJavaScript("startHarnessFromBanner()");
  const startedRestored = await restoredSnapshot();
  if (startedRestored.selected !== "restore-running" || startedRestored.offline || !startedRestored.text.includes("Restored clicked transcript")) {
    failures.push(`starting Harness did not restore the clicked chat transcript: ${JSON.stringify(startedRestored)}`);
  }
  if (failures.length === failuresBeforeRestoration) console.log("PASS saved chat loads online, Agents selection persists once, and offline reload restores history after Start Harness");

  // --- The card menu (...) on Agents, driven with real clicks: it opens, Rename renames,
  // Archive and Delete reach Harness. The owner reported all three doing nothing.
  const failuresBeforeSessionMenu = failures.length;
  await win.loadFile(path.join(root, "src", "renderer", "index.html"), { query: { screenshotFixture: "agents-recent", screenshotStatic: "1" } });
  win.focus();
  await wait(1200);
  currentMode = "full";
  dashboardValue = await contents.executeJavaScript("JSON.parse(JSON.stringify(state.dashboard))");
  const cardSelector = (id) => `#sessions .session-card[data-session-id="${id}"]`;
  const menuState = () => contents.executeJavaScript(`(() => { const m = document.querySelector('.floating-menu:not(.leaving)'); return m ? { open: true, items: [...m.querySelectorAll('.floating-menu-item b')].map(b => b.textContent), confirming: m.classList.contains('confirming'), renaming: Boolean(m.querySelector('input')) } : { open: false }; })()`);
  async function openCardMenu(id) {
    await contents.executeJavaScript(`document.querySelector(${JSON.stringify(cardSelector(id))})?.scrollIntoView({ block: "center" })`);
    await wait(80);
    const card = await centerOf(contents, cardSelector(id));
    if (!card) return null;
    contents.sendInputEvent({ type: "mouseMove", x: card.x, y: card.y });
    await wait(120);
    const button = await centerOf(contents, `${cardSelector(id)} .session-menu-button`);
    if (!button) return null;
    click(contents, button.x, button.y);
    await wait(220);
    return menuState();
  }
  async function clickMenuItem(text) {
    const point = await contents.executeJavaScript(`(() => { const item = [...document.querySelectorAll('.floating-menu:not(.leaving) .floating-menu-item')].find(b => b.querySelector('b')?.textContent === ${JSON.stringify(text)}); if (!item) return null; const r = item.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
    if (!point) return false;
    click(contents, point.x, point.y);
    await wait(220);
    return true;
  }
  async function clickMenuButton(selector) {
    const point = await centerOf(contents, `.floating-menu:not(.leaving) ${selector}`);
    if (!point) return false;
    click(contents, point.x, point.y);
    await wait(260);
    return true;
  }
  const opened = await openCardMenu("s-pet");
  const expectedItems = ["Pin to top", "Rename", "Open in Harness", "Archive", "Delete chat"];
  if (!opened?.open || expectedItems.some((item) => !opened.items.includes(item))) failures.push(`card menu did not open with rename/archive/delete: ${JSON.stringify(opened)}`);
  else {
    await clickMenuItem("Rename");
    const renaming = await menuState();
    await contents.executeJavaScript(`(() => { const input = document.querySelector('.floating-menu:not(.leaving) input'); input.focus(); input.select(); })()`);
    await contents.insertText("Pet physics v2");
    contents.sendInputEvent({ type: "keyDown", keyCode: "ENTER" });
    contents.sendInputEvent({ type: "keyUp", keyCode: "ENTER" });
    await wait(300);
    const renamedTitle = await contents.executeJavaScript(`document.querySelector(${JSON.stringify(cardSelector("s-pet"))} + " .session-name")?.textContent || ""`);
    if (!renaming.renaming || JSON.stringify(sessionMenuCalls.at(-1)) !== JSON.stringify(["rename", "s-pet", "Pet physics v2"]) || renamedTitle !== "Pet physics v2") {
      failures.push(`Rename did not reach Harness or the card: ${JSON.stringify({ renaming, calls: sessionMenuCalls, renamedTitle })}`);
    }
    await openCardMenu("s-mini");
    await clickMenuItem("Archive");
    const archivedHidden = await contents.executeJavaScript(`!document.querySelector(${JSON.stringify(cardSelector("s-mini"))})`);
    if (JSON.stringify(sessionMenuCalls.at(-1)) !== JSON.stringify(["archive", "s-mini", false]) || !archivedHidden) {
      failures.push(`Archive did not reach Harness or hide the card: ${JSON.stringify({ calls: sessionMenuCalls, archivedHidden })}`);
    }
    await openCardMenu("s-notes");
    await clickMenuItem("Delete chat");
    const confirming = await menuState();
    const dangerPoint = await centerOf(contents, ".floating-menu:not(.leaving) .floating-menu-actions .danger");
    const dangerHit = dangerPoint ? await hitAt(contents, dangerPoint) : null;
    await clickMenuButton(".floating-menu-actions .danger");
    if (!confirming.confirming || JSON.stringify(sessionMenuCalls.at(-1)) !== JSON.stringify(["archive", "s-notes", false])) {
      failures.push(`Delete did not confirm and reach Harness: ${JSON.stringify({ confirming, dangerPoint, dangerHit, calls: sessionMenuCalls })}`);
    }
  }
  if (failures.length === failuresBeforeSessionMenu) console.log("PASS the card menu opens on a real click; Rename, Archive and Delete reach Harness");

  // The Edge/avatar badge counts agents that stopped while folded, not notifications: the
  // owner saw 27 for a handful of agents. One agent finishing twice is one; a failure counts.
  const badge = await contents.executeJavaScript(`(() => {
    state.windowMode = "edge";
    state.stoppedSessionIds.clear(); state.completedSignalSessionIds.clear(); state.errorSignalSessionIds.clear();
    notifyCompletion({ sessionId: "badge-a", title: "A" });
    state.completedSignalSessionIds.delete("badge-a");
    notifyCompletion({ sessionId: "badge-a", title: "A again" });
    notifyCompletion({ sessionId: "badge-b", title: "B" });
    signalSessionError({ sessionId: "badge-c", title: "C" });
    const folded = { text: document.querySelector('.edge-count').textContent, title: document.querySelector('.edge-count').title, visible: document.querySelector('.edge-count').classList.contains('visible') };
    state.windowMode = "full";
    notifyCompletion({ sessionId: "badge-d", title: "D seen in full" });
    const fullAdds = document.querySelector('.edge-count').textContent === "3";
    state.windowMode = "edge";
    applyWindowMode("full");
    const opened = { text: document.querySelector('.edge-count').textContent, visible: document.querySelector('.edge-count').classList.contains('visible') };
    return { folded, opened, fullAdds };
  })()`);
  if (badge.folded.text !== "3" || !badge.folded.visible || badge.folded.title !== "3 agents stopped" || !badge.fullAdds || badge.opened.visible) {
    failures.push(`the badge did not count stopped agents: ${JSON.stringify(badge)}`);
  }

  for (const failure of failures) console.error(`FAIL ${failure}`);
  if (failures.length === 0) console.log("PASS stable rendering, bounded live-stream paints, named live tool cards, last-intent modes, compact drag, exact-session open, and inline quick reply behave correctly");
  app.exit(failures.length === 0 ? 0 : 1);
}

main().catch((error) => {
  console.error(error);
  app.exit(1);
});

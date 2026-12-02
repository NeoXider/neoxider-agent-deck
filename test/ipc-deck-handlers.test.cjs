const test = require("node:test");
const assert = require("node:assert/strict");
const { registerDeckHandlers } = require("../src/ipc-deck-handlers.cjs");

function register(overrides = {}) {
  const handlers = new Map();
  const log = [];
  registerDeckHandlers({
    handle: (channel, handler) => handlers.set(channel, handler),
    api: { reconnect: async () => log.push("reconnect") },
    invalidateDashboard: () => log.push("invalidate"),
    persistCapturedLaunchUrl: () => log.push("persist"),
    ...overrides,
  });
  const call = (channel, ...args) => handlers.get(channel)({}, ...args);
  return { handlers, log, call };
}

test("every Harness channel is registered through the guarded handle()", () => {
  const { handlers } = register();
  assert.deepEqual([...handlers.keys()].sort(), [
    "agent-presets", "archive-session", "check-harness-runtime", "copy-text", "get-harness-runtime", "get-harness-target", "goal-activation", "interrupt-subagent", "job-output",
    "kill-job", "open-dsh-desktop", "open-viewer", "pin-session", "release-window-surface", "rename-session", "restart-harness", "session-jobs", "set-font-family", "set-harness-target", "set-keep-games-in-front", "set-performance-mode", "set-recent-sessions-open", "set-solid-window", "settle-window-surface", "take-keyboard-focus", "unarchive-session", "update-harness",
  ]);
});

test("copy writes plain text through the main process clipboard", async () => {
  const written = [];
  const { call } = register({ writeClipboardText: (text) => written.push(text) });
  assert.equal(await call("copy-text", "answer\n```js\ncode\n```"), true);
  assert.equal(await call("copy-text", 42), true);
  assert.deepEqual(written, ["answer\n```js\ncode\n```", "42"]);
  await assert.rejects(async () => call("copy-text", "x".repeat(5_000_001)), /too long/);
});

test("the font is saved only as one of the known faces", async () => {
  const preferences = {};
  let saves = 0;
  const { call } = register({ getPreferences: () => preferences, schedulePreferenceSave: () => { saves += 1; } });
  assert.equal(await call("set-font-family", "verdana"), "verdana");
  assert.equal(await call("set-font-family", "Comic Sans"), "inter");
  assert.equal(preferences.fontFamily, "inter");
  assert.equal(saves, 2);
});

test("asking for the keyboard and the keep-games preference go through the fullscreen guard", async () => {
  const preferences = {};
  const guard = { focused: 0, synced: 0, takeFocus() { this.focused += 1; return true; }, sync() { this.synced += 1; } };
  let saves = 0;
  const { call } = register({ getFullscreenGuard: () => guard, getPreferences: () => preferences, schedulePreferenceSave: () => { saves += 1; } });
  assert.equal(await call("take-keyboard-focus"), true);
  assert.equal(guard.focused, 1);
  assert.equal(await call("set-keep-games-in-front", false), false);
  assert.equal(preferences.keepGamesInFront, false);
  assert.equal(await call("set-keep-games-in-front", "anything"), true);
  assert.deepEqual([saves, guard.synced], [2, 2]);
  // Without a guard (another platform, an early call) the request is simply not granted.
  assert.equal(await register().call("take-keyboard-focus"), false);
});

test("the preset roster comes from the Harness the widget follows", async () => {
  const api = { ensureRemote: async () => ({ call: async (endpoint) => (endpoint === "agentPresets/list" ? { presets: [{ id: "smart", name: "Smart", isDefault: false }] } : null) }) };
  const { call } = register({ api });
  assert.deepEqual(await call("agent-presets"), [{ id: "smart", name: "Smart", description: "", isDefault: false }]);
});

test("the viewer opens an image, a path against the chat's folder, or an attachment read from Harness", async () => {
  const opened = [];
  const viewer = {
    openImage: (value) => opened.push(["image", value.name]),
    openPath: (value, options) => opened.push(["path", value, options.cwd]),
    openBytes: (value) => opened.push(["bytes", value.name, value.mediaType, value.data]),
  };
  const api = { readAttachment: async (sessionId, ref) => ({ attachment: { name: "notes.md", mediaType: "text/markdown" }, data: `${sessionId}:${ref.attachmentId}:${ref.width || 0}` }) };
  const { call } = register({ getViewer: () => viewer, api });
  await call("open-viewer", { type: "image", name: "shot.png", dataUrl: "data:image/png;base64,AA==" });
  await call("open-viewer", { type: "path", path: "docs/plan.md", cwd: "D:\\deck" });
  // DSH 0.2.2 needs the whole image reference; the handler passes it through, not just the id.
  await call("open-viewer", { type: "attachment", sessionId: "s1", attachmentId: "a1", mediaType: "image/png", bytes: 4, width: 5, height: 6 });
  assert.deepEqual(opened, [["image", "shot.png"], ["path", "docs/plan.md", "D:\\deck"], ["bytes", "notes.md", "text/markdown", "s1:a1:5"]]);
  await assert.rejects(call("open-viewer", { type: "attachment", sessionId: "", attachmentId: "a1" }), /session id/);
  await assert.rejects(call("open-viewer", { type: "shell", path: "calc.exe" }), /Nothing to show/);
});

test("update installs the newest stable runtime, then restarts onto it and records the switch", async () => {
  const steps = [];
  const runtime = {
    check: async (options) => { steps.push(["check", options]); return { ready: "0.2.1-rc.2" }; },
    switched: () => steps.push(["switched"]),
    state: () => ({ running: "0.2.1-rc.2" }),
  };
  const { call, log } = register({
    getHarnessRuntime: () => runtime,
    getHarnessLauncher: () => ({ restart: async () => { steps.push(["restart"]); return { ok: true, started: true }; } }),
  });
  const result = await call("update-harness");
  assert.deepEqual(steps, [["check", { install: true }], ["restart"], ["switched"]]);
  assert.equal(result.updated, true);
  assert.deepEqual(log, ["persist", "reconnect", "invalidate"]);
});

test("an update that is not needed restarts nothing, and a failed install says why", async () => {
  let restarts = 0;
  const launcher = { restart: async () => { restarts += 1; return { ok: true }; } };
  const upToDate = register({ getHarnessRuntime: () => ({ check: async () => ({ ready: "" }), state: () => ({}) }), getHarnessLauncher: () => launcher });
  assert.equal((await upToDate.call("update-harness")).updated, false);
  const failing = register({ getHarnessRuntime: () => ({ check: async () => ({ error: "Not enough disk space for Harness 0.2.1-rc.2" }) }), getHarnessLauncher: () => launcher });
  await assert.rejects(failing.call("update-harness"), /Not enough disk space/);
  assert.equal(restarts, 0);
});

test("DSH Desktop's Harness is never restarted or updated from Deck", async () => {
  let restarts = 0;
  const { call } = register({
    getHarnessServices: () => ({ onDesktop: () => true }),
    getHarnessLauncher: () => ({ restart: async () => { restarts += 1; return { ok: true }; } }),
    getHarnessRuntime: () => ({ check: async () => ({ ready: "x" }) }),
  });
  assert.deepEqual(await call("restart-harness"), { ok: false, started: false, reason: "desktop-owned" });
  await assert.rejects(call("update-harness"), /update DSH Desktop instead/);
  assert.equal(restarts, 0);
});

test("session tasks validate ids, reach the task service and refresh the list after a change", async () => {
  const calls = [];
  const tasks = {
    archive: async (id, options) => { calls.push(["archive", id, options]); return { archivedSessionIds: [id] }; },
    unarchive: async (id) => { calls.push(["unarchive", id]); return { archivedSessionIds: [] }; },
    pin: async (id, pinned) => { calls.push(["pin", id, pinned]); return { pinnedSessionIds: pinned ? [id] : [] }; },
    rename: async (id, title) => { calls.push(["rename", id, title]); return { title }; },
    jobs: async (id) => [{ id: "bash-1", owner: id }],
    killJob: async (id, jobId) => ({ id, jobId }),
    jobOutput: async () => ({ output: "ok" }),
    interruptSubagent: async (child, parent) => ({ child, parent }),
  };
  const { call, log } = register({ getHarnessServices: () => ({ tasks, onDesktop: () => false }) });
  await call("archive-session", "s1", { stopActivity: true });
  await call("pin-session", "s1", false);
  await call("unarchive-session", "s1");
  assert.deepEqual(await call("rename-session", "s1", "New title"), { title: "New title" });
  assert.deepEqual(calls, [["archive", "s1", { stopActivity: true }], ["pin", "s1", false], ["unarchive", "s1"], ["rename", "s1", "New title"]]);
  assert.equal(log.filter((entry) => entry === "invalidate").length, 4);
  await assert.rejects(call("rename-session", " ", "x"), /session id is required/);
  await assert.rejects(call("archive-session", "  "), /session id is required/);
  assert.deepEqual(await call("interrupt-subagent", "kid", "parent"), { child: "kid", parent: "parent" });
  await assert.rejects(call("interrupt-subagent", "kid", ""), /session id is required/);
});

test("the solid window and optimized mode are saved and applied to the window at once", async () => {
  const preferences = {};
  const surface = { calls: [], apply() { this.calls.push("apply"); return preferences.solidWindow || preferences.performanceMode ? "solid" : "clear"; }, settle(color) { this.calls.push(`settle ${color}`); return "solid"; }, release() { this.calls.push("release"); return "clear"; } };
  let saves = 0;
  const { call } = register({ getWindowSurface: () => surface, getPreferences: () => preferences, schedulePreferenceSave: () => { saves += 1; } });
  assert.deepEqual(await call("set-solid-window", true), { solidWindow: true, surface: "solid" });
  assert.deepEqual(await call("set-solid-window", "yes"), { solidWindow: false, surface: "clear" }, "only a real true turns it on");
  assert.deepEqual(await call("set-performance-mode", true), { performanceMode: true, surface: "solid" });
  assert.deepEqual(preferences, { solidWindow: false, performanceMode: true });
  assert.equal(await call("settle-window-surface", "#1a2b3c"), "solid");
  assert.equal(await call("release-window-surface"), "clear");
  assert.deepEqual([saves, surface.calls], [3, ["apply", "apply", "apply", "settle #1a2b3c", "release"]]);
  // Before the window exists there is nothing to make solid.
  const early = register({ getPreferences: () => ({}) });
  assert.deepEqual(await early.call("set-solid-window", true), { solidWindow: true, surface: "clear" });
  assert.equal(await early.call("settle-window-surface", "#1a2b3c"), "clear");
  assert.equal(await early.call("release-window-surface"), "clear");
});

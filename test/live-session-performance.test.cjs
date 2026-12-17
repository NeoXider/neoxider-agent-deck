const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const compact = require("../src/renderer/compact-sessions.js");
const source = fs.readFileSync(require.resolve("../src/renderer/app.js"), "utf8");

function extract(name) {
  const start = source.indexOf("function " + name + "(");
  assert.ok(start >= 0);
  return source.slice(start, source.indexOf("\n}", start) + 2);
}

test("stream frames paint every delta but only regroup and sort on session changes", () => {
  const noop = () => {};
  const element = () => ({
    childElementCount: 1, append: noop, replaceChildren: noop, setAttribute: noop,
    addEventListener: noop, classList: { toggle: noop, remove: noop }, style: { setProperty: noop },
  });
  const row = { sessionId: "one", title: "First", preview: "hello", running: false };
  const state = {
    dashboard: { sessions: [row] }, selectedSessionId: "one", liveStreamsBySession: new Map(),
    runningSessionIds: new Set(), completedSignalSessionIds: new Set(), errorSignalSessionIds: new Set(),
    unacknowledgedErrorSessionIds: new Set(), collapsedSessionGroupKeys: new Set(),
  };
  let groups = 0, sorts = 0, paints = 0;
  const context = vm.createContext({
    state, $: element, document: { createElement: element }, createIcon: element, AVATARS: {},
    compactAgo: noop, COMPACT_RECENT_LIMIT: 3, chatVisual: null, syncChatVisualState: noop,
    syncUnacknowledgedErrors: noop, syncRunningControls: noop, renderSessionToolbar: noop,
    selectedSessionRow: () => row, setActivity: noop, setAvatar: noop, avatarModeForActivity: noop,
    paintLiveAssistant: () => paints++, groupedSessions: () => { groups++; return []; },
    window: { compactSessions: { recentReplySessions(...args) { sorts++; return compact.recentReplySessions(...args); } } },
  });
  vm.runInContext(["updateLiveSessionState", "paintLiveState", "renderSessions", "recentCompactSessions",
    "renderCompactSessions", "compactText"].map(extract).join("\n"), context);
  for (let i = 0; i < 100; i++) {
    context.updateLiveSessionState("one", true, { kind: "writing", text: String(i) }, "working", { render: false });
    context.paintLiveState();
    assert.equal(context.renderCompactSessions()[0].running, true);
  }
  assert.deepEqual({ paints, groups, sorts }, { paints: 100, groups: 1, sorts: 1 });
  context.updateLiveSessionState("one", false, null, "error");
  assert.equal(context.renderCompactSessions()[0].failed, true);
  assert.equal(groups, 2);
  row.title = "Renamed";
  state.compactSessionSignature = "";
  assert.equal(context.renderCompactSessions()[0].title, "Renamed");
  state.dashboard.sessions = [{ ...row, preview: "new reply" }];
  assert.equal(context.renderCompactSessions()[0].preview, "new reply");
  state.compactReplyOpen = true;
  context.renderCompactSessions();
  assert.equal(sorts, 5);
});

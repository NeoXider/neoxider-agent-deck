const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

const source = fs.readFileSync(path.join(__dirname, "../src/renderer/app.js"), "utf8");
function declaration(name) {
  const start = source.indexOf(`function ${name}(`);
  assert.ok(start >= 0, name);
  let depth = 0;
  for (let index = source.indexOf("{", start); index < source.length; index++) {
    if (source[index] === "{") depth++;
    if (source[index] === "}" && --depth === 0) return source.slice(start, index + 1);
  }
  throw new Error(`Unclosed ${name}`);
}

function domNode(tag = "div") {
  return {
    tag,
    className: "",
    dataset: {},
    style: {},
    textContent: "",
    children: [],
    setAttribute() {},
    append(...nodes) { this.children.push(...nodes); },
  };
}

function harness() {
  let builds = 0;
  const root = {
    scrollTop: 0, scrollHeight: 1000, clientHeight: 500, dataset: {},
    children: [],
    querySelector: () => null,
    querySelectorAll: () => [],
  };
  const state = {
    selectedSessionId: "large",
    currentMessages: [],
    transcriptCache: new Map(),
    messagesStickToBottom: true,
    unseenMessages: 0,
    historySignature: "",
    messageScrollPin: null,
    messageMarkFlashIndex: null,
  };
  const context = vm.createContext({
    state, root,
    visiblePendingSendsFor: () => [], reconcilePendingSends: () => {}, pruneMessageThumbnailWatches: () => {},
    scheduleTranscriptViewportRepair: () => {},
    document: { createElement: (tag) => domNode(tag), querySelector: () => null },
    requestAnimationFrame: (callback) => { callback(); return 0; },
    $: () => root,
    $$: () => [],
    HISTORY_PREVIEW_BYTES_BUDGET: 1024,
    liveAssistantSnapshot: () => null, steeringPromptsFor: () => [], transcriptAwaitingHistory: () => false,
    liveDuplicatesFinalAnswer: () => false,
    paintLiveAssistant: () => false, openToolKeys: () => new Set(), captureMessageSelection: () => null,
    activeMessageScrollPin: () => null,
    liveBubbleText: new WeakMap(),
    createMessageBubble: (message) => { builds++; return { message, dataset: {}, className: "bubble" }; },
    createActivityRun: (messages) => { builds++; return { messages, dataset: {}, className: "tool-group" }; },
    createSteeringBubble: () => ({ dataset: {} }),
    createLiveBubble: () => ({ dataset: {} }),
    transcriptSkeleton: () => ({ dataset: {} }),
    transcriptEmptyState: () => ({ dataset: {} }),
    createGoalResultCard: () => null, isMissingModelError: () => false,
    markTranscriptEntry: () => {}, markTranscriptArrival: () => {}, transcriptRunGrew: () => false, reconcileChildren: (_root, nodes) => { _root.nodes = nodes; },
    syncLiveBubbleContent: () => false, restoreOpenToolKeys: () => {}, applyMessageScrollPin: () => false,
    paintMessageMarkFlash: () => {}, restoreMessageSelection: () => {}, syncActivityCard: () => {},
    updateScrollLatestButton: () => {}, renderMessageMarks: () => {}, syncMessageMagnet: () => {},
  });
  vm.runInContext(`
    const TRANSCRIPT_WINDOW_INITIAL = 80;
    const TRANSCRIPT_WINDOW_GROW = 80;
    const TRANSCRIPT_WINDOW_MAX = 320;
    const TRANSCRIPT_TOP_LOAD_PX = 700;
    const TRANSCRIPT_ROW_ESTIMATE_PX = 64;
    let transcriptViewSessionId;
    let transcriptViewStart = 0;
    let transcriptViewEnd = 0;
    let transcriptViewTotal = 0;
    let transcriptSeenTotal = 0;
    let transcriptAverageRowHeight = TRANSCRIPT_ROW_ESTIMATE_PX;
    let transcriptGrowing = false;
    let transcriptProgrammaticScrollAt = 0;
    let transcriptProgrammaticScrollTop = null;
    let transcriptReadingPosition = null;
    const TRANSCRIPT_PROGRAMMATIC_SCROLL_MS = 250;
    let transcriptSilentGrow = false;
    let transcriptPreviewCache = { source: [], messages: [] };
    ${["transcriptRows", "transcriptWindow", "transcriptAtLatest", "transcriptFollowing", "transcriptReaderAtFoot", "messagesNearBottom", "noteTranscriptSeen", "observeTranscriptRows", "transcriptHiddenNewerCount", "transcriptArrivedCount", "jumpToLatestTranscript", "growTranscriptWindowUp", "growTranscriptWindowDown", "settleTranscriptScroll", "maybeGrowTranscriptWindow", "transcriptSpacer", "transcriptWindowEdge", "rememberTranscriptRowHeights", "visibleMessagePreviews", "boundedMessagePreviews", "messagePreviewBytes", "messageSignature", "messageBlockKey", "transcriptCache", "commandResultName", "renderMessages", "releaseMessageScrollPin", "transcriptViewportScale", "captureTranscriptAnchor", "restoreTranscriptAnchor", "rememberTranscriptReadingPosition"].map(declaration).join("\n")}
  `, context);
  return { context, root, state, builds: () => builds, run: code => vm.runInContext(code, context) };
}

test("100,000-message histories materialize a bounded window and reuse unchanged nodes", () => {
  const app = harness();
  app.state.currentMessages = Array.from({ length: 100000 }, (_, seq) => ({ role: seq % 2 ? "assistant" : "user", text: `Message ${seq}`, seq: seq + 1 }));
  // Off-window message data must never be inspected or serialized by rendering.
  Object.defineProperty(app.state.currentMessages[0], "text", { get() { throw new Error("Read off-window text"); } });
  app.run("renderMessages(state.currentMessages)");
  assert.equal(app.builds(), 80);
  // 80 bubbles plus the top spacer and the scroll-up hint; no page buttons.
  assert.equal(app.root.nodes.length, 82);
  assert.equal(app.root.nodes[2].message.seq, 99921);
  const originalNodes = app.root.nodes.slice();
  app.run("renderMessages(state.currentMessages)");
  assert.equal(app.builds(), 80);
  assert.deepEqual(app.root.nodes, originalNodes);
  app.state.currentMessages.push({ role: "assistant", seq: 100001, text: "Newest" });
  app.run("renderMessages(state.currentMessages)");
  assert.equal(app.builds(), 81);
  assert.equal(app.root.nodes.length, 82);
  assert.equal(app.state.transcriptCache.size, 82);
});

test("first history after an unpinned loading view renders the latest rows instead of a spacer", () => {
  for (const clientHeight of [500, 0]) {
  const app = harness();
  app.root.clientHeight = clientHeight;
  app.run("renderMessages([])");
  app.state.messagesStickToBottom = false;
  app.state.currentMessages = Array.from({ length: 4685 }, (_, index) => ({ role: "user", seq: index + 1, text: `Message ${index}` }));
  app.run("renderMessages(state.currentMessages)");
  assert.equal(app.run("transcriptViewStart"), 4605);
  assert.equal(app.run("transcriptViewEnd"), 4685);
  assert.equal(app.root.nodes.filter(node => node.message).length, 80);
  assert.equal(app.run("transcriptArrivedCount()"), 0);
  assert.equal(app.state.messagesStickToBottom, true);
  assert.equal(app.root.scrollTop, app.root.scrollHeight);
  }
});

test("reading anchors use layout pixels while the window entrance animation is scaled", () => {
  const app = harness();
  let scaled = true;
  app.root.clientHeight = 500;
  app.root.scrollTop = 100;
  app.root.getBoundingClientRect = () => ({ top: 50, bottom: scaled ? 300 : 550, height: scaled ? 250 : 500 });
  const node = { dataset: { transcriptKey: "row" }, getBoundingClientRect: () => ({ top: scaled ? 40 : 20, bottom: 130 }) };
  app.root.children = [node];
  const anchor = app.run("captureTranscriptAnchor(root)");
  assert.equal(anchor.offset, -20);
  scaled = false;
  app.context.anchor = anchor;
  app.run("restoreTranscriptAnchor(root, anchor)");
  assert.equal(app.root.scrollTop, 90, "restoration compensates actual layout movement, not animation scale");
});

test("mode restoration preserves reading through layout frames and stops on user cancellation", () => {
  const state = { selectedSessionId: "session", windowMode: "full", messagesStickToBottom: false };
  const frames = [];
  let restored = 0;
  const context = vm.createContext({
    state, performance: { now: () => 0 }, MODE_ENTER_DURATION: 390,
    transcriptReadingPosition: { sessionId: "session", anchor: { key: "row", offset: -20 } },
    $: () => ({ clientWidth: 400, clientHeight: 500 }),
    requestAnimationFrame: callback => frames.push(callback),
    restoreTranscriptAnchor: () => { restored++; },
    settleTranscriptScroll: () => assert.fail("reading must not jump to the bottom"),
    rememberTranscriptReadingPosition: () => {},
  });
  vm.runInContext(declaration("restoreTranscriptAfterModeChange"), context);
  vm.runInContext("restoreTranscriptAfterModeChange()", context);
  state.messagesStickToBottom = true; // A transient resize tries to change it.
  frames.shift()();
  assert.equal(state.messagesStickToBottom, false);
  assert.equal(restored, 1);
  state.transcriptModeRestore = null; // The wheel / pointer / keyboard handler cancels it.
  frames.shift()();
  assert.equal(restored, 1, "no queued animation frame may fight a subsequent user scroll");
  assert.equal(frames.length, 0);
});

// .messages has overflow-anchor:none. A row above the reader that changed height on its own
// (a font subset swapping in, a tool card easing open) moved the text being read with no hand
// on the log, because the row observer only repaired spacers and followed the bottom.
test("a row above the reader that changes height on its own leaves the text where it is", () => {
  const heights = Array.from({ length: 40 }, () => 100);
  const root = {
    scrollTop: 0, clientHeight: 500, clientWidth: 400, dataset: {},
    get scrollHeight() { return heights.reduce((sum, height) => sum + height, 0); },
    getBoundingClientRect: () => ({ top: 0, bottom: 500, height: 500 }),
  };
  root.children = heights.map((_, index) => ({
    dataset: { transcriptKey: `row:${index}` },
    getBoundingClientRect() {
      const top = heights.slice(0, index).reduce((sum, height) => sum + height, 0) - root.scrollTop;
      return { top, bottom: top + heights[index], height: heights[index] };
    },
  }));
  const state = { selectedSessionId: "session", windowMode: "full", messagesStickToBottom: false, currentMessages: Array(40) };
  let repairs = 0;
  const context = vm.createContext({
    state, root, $: () => root, document: { body: { classList: { contains: () => false } } },
    activeMessageScrollPin: () => null, scheduleTranscriptViewportRepair: () => { repairs++; },
    transcriptFollowing: () => state.messagesStickToBottom,
  });
  vm.runInContext(`
    let transcriptReadingPosition = null;
    let transcriptUserPointerActive = false;
    let transcriptProgrammaticScrollAt = 0;
    let transcriptProgrammaticScrollTop = null;
    ${["transcriptRowsResized", "readingPositionIsCurrent", "rememberTranscriptReadingPosition", "captureTranscriptAnchor",
      "restoreTranscriptAnchor", "transcriptViewportScale", "settleTranscriptScroll"].map(declaration).join("\n")}
  `, context);
  const onScreen = (index) => root.children[index].getBoundingClientRect().top;
  root.scrollTop = 1030;
  vm.runInContext("rememberTranscriptReadingPosition(root)", context);
  const reading = onScreen(10);
  heights[3] += 300; // late formatting above the viewport
  vm.runInContext("transcriptRowsResized()", context);
  assert.equal(onScreen(10), reading, "the row being read stays on screen where it was");
  assert.equal(root.scrollTop, 1330);
  heights[4] -= 60; // the next frame of an ease, measured against the corrected anchor
  vm.runInContext("transcriptRowsResized()", context);
  assert.equal(onScreen(10), reading, "every frame of an ease is compensated, not just the first");
  heights[20] += 500; // below the reader: nothing to correct
  vm.runInContext("transcriptRowsResized()", context);
  assert.equal(onScreen(10), reading);
  // A scroll the anchor has not seen yet (a mode change still settling, a resize) is not
  // overridden with an older reading position.
  root.scrollTop = 400;
  heights[1] += 50;
  vm.runInContext("transcriptRowsResized()", context);
  assert.equal(root.scrollTop, 400, "an anchor taken before the latest scroll is not trusted");
  assert.equal(repairs, 4);
});

test("stale, empty, and invalid transcript ranges recover even without a changed history length", () => {
  for (const range of ["transcriptViewStart=0;transcriptViewEnd=0", "transcriptViewStart=9999;transcriptViewEnd=9999", "transcriptViewStart=NaN;transcriptViewEnd=NaN"]) {
    const app = harness();
    app.state.currentMessages = Array.from({ length: 500 }, (_, index) => ({ role: "user", seq: index + 1, text: `${index}` }));
    app.run("renderMessages(state.currentMessages)");
    app.run(range);
    app.state.messagesStickToBottom = false;
    app.run("renderMessages(state.currentMessages)");
    assert.equal(app.run("transcriptViewStart"), 420);
    assert.equal(app.run("transcriptViewEnd"), 500);
    assert.equal(app.root.nodes.filter(node => node.message).length, 80);
    assert.equal(app.state.messagesStickToBottom, true);
  }
});

test("scrolling up grows the window, unloads distant rows, and jumps back to latest", () => {
  const app = harness();
  app.state.currentMessages = Array.from({ length: 500 }, (_, seq) => ({ role: "user", text: `${seq}`, seq: seq + 1 }));
  app.run("renderMessages(state.currentMessages)");
  assert.equal(app.root.nodes.filter((node) => node.message).length, 80);
  for (let grown = 0; grown < 5; grown += 1) app.run("growTranscriptWindowUp()");
  assert.equal(app.run("transcriptViewStart"), 20);
  // 480 rows would exceed the cap, so the newest 160 unload into the bottom
  // spacer instead of accumulating DOM.
  assert.equal(app.run("transcriptViewEnd"), 340);
  assert.equal(app.run("transcriptHiddenNewerCount()"), 160);
  // Those 160 rows were read and scrolled away; nothing arrived, so nothing is new.
  assert.equal(app.run("transcriptArrivedCount()"), 0);
  assert.equal(app.root.nodes.filter((node) => node.message).length, 320);
  assert.ok(app.root.nodes.length <= 324);
  app.run("jumpToLatestTranscript()");
  assert.equal(app.run("transcriptViewStart"), 420);
  assert.equal(app.run("transcriptViewEnd"), 500);
  assert.equal(app.run("transcriptHiddenNewerCount()"), 0);
  assert.equal(app.root.nodes.filter((node) => node.message).length, 80);
});

test("tool runs are never cut by the window boundary", () => {
  const app = harness();
  app.state.currentMessages = [
    { role: "user", text: "first", seq: 1 },
    { role: "tool", callId: "a", name: "read", seq: 2 },
    { role: "tool", callId: "b", name: "write", seq: 3 },
    { role: "tool", callId: "c", name: "run", seq: 4 },
    ...Array.from({ length: 79 }, (_, offset) => ({ role: "user", text: `${offset}`, seq: offset + 5 })),
  ];
  // 83 messages open a window at index 3, right inside the tool run.
  app.run("renderMessages(state.currentMessages)");
  assert.equal(app.run("transcriptViewStart"), 1, "the window reaches back to the run start");
  const groups = app.root.nodes.filter((node) => node.messages);
  assert.equal(groups.length, 1, "the run split by the initial window stays one card");
  assert.equal(groups[0].messages.length, 3);
});

test("a growing run of hundreds of failed calls keeps the prompt and replies inside the window", () => {
  const app = harness();
  const chat = [{ role: "user", seq: 1, text: "My question" }, { role: "assistant", seq: 2, text: "First answer" }];
  for (let i = 0; i < 539; i++) chat.push({ role: "tool", name: "run_code", seq: i + 3, callId: String(i), isError: true });
  app.context.chat = chat;
  app.run("renderMessages(chat)");
  assert.equal(app.run("transcriptViewStart"), 0);
  assert.equal(app.root.nodes[0].message.text, "My question");
  assert.equal(app.root.nodes[1].message.text, "First answer");
  assert.equal(app.root.nodes[2].messages.length, 539);
  app.run("renderMessages(state.currentMessages)");
  assert.equal(app.root.nodes[2].messages.length, 539);
  chat.push({ role: "tool", name: "run_code", seq: 542, callId: "539", status: "running" });
  app.run("renderMessages(chat)");
  assert.equal(app.root.nodes[2].messages.length, 540);
  assert.equal(app.root.nodes[0].message.text, "My question");
});

test("a long streaming answer continues updating past the markdown limit with bounded DOM text", () => {
  const bubble = { dataset: { formatted: "1" }, classList: { add() {} }, append() {} };
  const context = vm.createContext({ bubble, liveBubbleText: new WeakMap(), LIVE_MARKDOWN_MAX_CHARS: 60000, liveCaret: () => ({}), scheduleLiveMarkdown: () => {} });
  vm.runInContext(declaration("paintLiveText"), context);
  vm.runInContext('paintLiveText(bubble, "x".repeat(100000) + "still arriving")', context);
  assert.ok(bubble.textContent.endsWith("still arriving"));
  assert.ok(bubble.textContent.length < 60100);
  assert.equal(bubble.dataset.formatted, undefined);
});

function priorityHarness() {
  const calls = [];
  const state = { selectedSessionId: "a", historyPriorityPromise: null, historyPrioritySessionId: null, historyPriorityRequestedSessionId: null };
  const context = vm.createContext({ state, refreshHistory(options) {
    return new Promise((resolve, reject) => calls.push({ sessionId: state.selectedSessionId, options, resolve, reject }));
  } });
  vm.runInContext(declaration("refreshHistoryAfterLiveMessage"), context);
  return { state, calls, request: id => context.refreshHistoryAfterLiveMessage(id), tick: () => new Promise(resolve => setImmediate(resolve)) };
}

test("100 live events during a held history load coalesce into one trailing request", async () => {
  const app = priorityHarness();
  const first = app.request("a");
  await app.tick();
  assert.equal(app.calls.length, 1);
  const burst = Array.from({ length: 100 }, () => app.request("a"));
  assert.ok(burst.every(promise => promise === first), "callers share the complete drain");
  assert.equal(app.state.historyPrioritySessionId, "a");
  app.calls[0].resolve("old snapshot");
  await app.tick();
  assert.equal(app.calls.length, 2);
  assert.equal(app.state.historyPrioritySessionId, "a", "polling stays deferred until latest load completes");
  app.calls[1].resolve("latest snapshot");
  assert.deepEqual(await Promise.all([first, ...burst]), Array(101).fill("latest snapshot"));
  assert.equal(app.calls.length, 2);
  assert.equal(app.state.historyPriorityPromise, null);
  assert.equal(app.state.historyPrioritySessionId, null);
  const later = app.request("a");
  await app.tick();
  assert.equal(app.calls.length, 3, "the next independent burst still refreshes");
  app.calls[2].resolve("next snapshot");
  await later;
});

test("history coalescing follows a newly selected session and ignores old-session events", async () => {
  const app = priorityHarness();
  const pending = app.request("a");
  await app.tick();
  app.request("a");
  app.state.selectedSessionId = "b";
  const newer = app.request("b");
  assert.equal(await app.request("a"), "selection-changed");
  app.calls[0].resolve("superseded");
  await app.tick();
  assert.equal(app.calls.length, 2);
  assert.equal(app.calls[1].sessionId, "b");
  assert.equal(app.state.historyPrioritySessionId, "b");
  app.request("b");
  app.calls[1].resolve("b earlier");
  await app.tick();
  assert.equal(app.calls.length, 3, "events during the trailing request are eventually loaded");
  app.calls[2].resolve("b latest");
  assert.deepEqual(await Promise.all([pending, newer]), ["b latest", "b latest"]);
  assert.equal(app.state.historyPriorityPromise, null);
});

test("an abandoned queued session is skipped and an unexpected rejection releases priority", async () => {
  const app = priorityHarness();
  const pending = app.request("a");
  await app.tick();
  app.request("a");
  app.state.selectedSessionId = "b";
  app.calls[0].resolve("superseded");
  await pending;
  assert.equal(app.calls.length, 1);
  const failed = app.request("b");
  const rejection = assert.rejects(failed, /transport failed/);
  await app.tick();
  app.calls[1].reject(new Error("transport failed"));
  await rejection;
  assert.equal(app.state.historyPriorityPromise, null);
  assert.equal(app.state.historyPrioritySessionId, null);
});

// The window used to grow only backwards, so the newest messages stayed behind a spacer
// once they had been unloaded, and scrolling down landed on blank space.
test("scrolling back down grows the window towards the newest message", () => {
  const app = harness();
  app.state.currentMessages = Array.from({ length: 500 }, (_, seq) => ({ role: "user", text: `${seq}`, seq: seq + 1 }));
  app.run("renderMessages(state.currentMessages)");
  for (let grown = 0; grown < 5; grown += 1) app.run("growTranscriptWindowUp()");
  assert.equal(app.run("transcriptViewEnd"), 340);
  app.run("growTranscriptWindowDown()");
  assert.equal(app.run("transcriptViewEnd"), 420);
  assert.equal(app.run("transcriptViewEnd - transcriptViewStart <= TRANSCRIPT_WINDOW_MAX"), true, "growing down still respects the DOM cap");
  app.run("growTranscriptWindowDown()");
  assert.equal(app.run("transcriptViewEnd"), 500);
  assert.equal(app.run("transcriptHiddenNewerCount()"), 0);
  // At the newest message there is nothing further to grow into.
  assert.equal(app.run("growTranscriptWindowDown()"), false);
});

// The v0.9.23 report: a reader sitting at the newest message, the follow flag lowered by
// something that was not their hand, and 91 arrivals frozen behind a spacer under one row.
test("arrivals reach a reader at the foot of the newest message whatever lowered the flag", () => {
  const app = harness();
  app.state.windowMode = "full";
  app.root.clientWidth = 400;
  app.state.currentMessages = Array.from({ length: 500 }, (_, seq) => ({ role: "user", text: `${seq}`, seq: seq + 1 }));
  app.run("renderMessages(state.currentMessages)");
  assert.equal(app.run("messagesNearBottom(root)"), true, "the render left the reader at the foot");
  app.state.messagesStickToBottom = false;
  for (let seq = 501; seq <= 591; seq += 1) app.state.currentMessages.push({ role: "assistant", text: `${seq}`, seq });
  app.run("renderMessages(state.currentMessages)");
  assert.equal(app.run("transcriptViewEnd"), 591, "the window slides with the arrivals instead of freezing");
  assert.equal(app.run("transcriptHiddenNewerCount()"), 0);
  assert.equal(app.state.messagesStickToBottom, true, "following continues");
  assert.equal(app.run("transcriptArrivedCount()"), 0, "nothing is unread below a follower");
  assert.equal(app.root.scrollTop, app.root.scrollHeight);
});

test("a reader who scrolled up keeps the window, and arrivals stay new until they are on screen", () => {
  const app = harness();
  app.state.windowMode = "full";
  app.root.clientWidth = 400;
  app.state.currentMessages = Array.from({ length: 500 }, (_, seq) => ({ role: "user", text: `${seq}`, seq: seq + 1 }));
  app.run("renderMessages(state.currentMessages)");
  // A deliberate scroll up: away from the foot, flag lowered by the hand.
  app.state.messagesStickToBottom = false;
  app.root.scrollTop = 200;
  for (let seq = 501; seq <= 591; seq += 1) app.state.currentMessages.push({ role: "assistant", text: `${seq}`, seq });
  app.run("renderMessages(state.currentMessages)");
  assert.equal(app.run("transcriptViewEnd"), 500, "the text being read does not move");
  assert.equal(app.state.messagesStickToBottom, false);
  assert.equal(app.run("transcriptArrivedCount()"), 91);
  // Filling the viewport materializes the arrivals below the reader. Being in the DOM is
  // not being read: the count used to drop to zero the moment the window reached them.
  app.run("growTranscriptWindowDown()");
  app.run("growTranscriptWindowDown()");
  assert.equal(app.run("transcriptHiddenNewerCount()"), 0);
  assert.equal(app.run("transcriptArrivedCount()"), 91);
  app.run("jumpToLatestTranscript()");
  assert.equal(app.run("transcriptArrivedCount()"), 0);
});

test("a window too short for the viewport grows up under a follower without unloading the newest rows", () => {
  const app = harness();
  app.state.currentMessages = Array.from({ length: 1000 }, (_, seq) => ({ role: "user", text: `${seq}`, seq: seq + 1 }));
  app.run("renderMessages(state.currentMessages)");
  for (let grown = 0; grown < 6; grown += 1) app.run("growTranscriptWindowUp(true)");
  assert.equal(app.run("transcriptViewEnd"), 1000, "the newest rows stay materialized");
  assert.equal(app.run("transcriptViewStart"), 680, "the DOM cap is paid from the top");
  assert.equal(app.state.messagesStickToBottom, true, "following is untouched");
  assert.equal(app.run("growTranscriptWindowUp(true)"), false, "a full window has nothing left to grow");
});

test("only messages that arrived while away count as new", () => {
  const app = harness();
  app.state.currentMessages = Array.from({ length: 500 }, (_, seq) => ({ role: "user", text: `${seq}`, seq: seq + 1 }));
  app.run("renderMessages(state.currentMessages)");
  for (let grown = 0; grown < 5; grown += 1) app.run("growTranscriptWindowUp()");
  // Away from the bottom, three messages arrive.
  app.state.messagesStickToBottom = false;
  for (let seq = 501; seq <= 503; seq += 1) app.state.currentMessages.push({ role: "assistant", text: `${seq}`, seq });
  app.run("renderMessages(state.currentMessages)");
  assert.equal(app.run("transcriptHiddenNewerCount()"), 163);
  assert.equal(app.run("transcriptArrivedCount()"), 3);
  app.run("jumpToLatestTranscript()");
  assert.equal(app.run("transcriptArrivedCount()"), 0);
});

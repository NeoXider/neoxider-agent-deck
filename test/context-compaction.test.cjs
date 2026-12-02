const assert = require("node:assert/strict");
const test = require("node:test");
const { messagesFromHistory } = require("../src/history-model.cjs");

const entry = (type, seq, data) => ({ event: { type, seq, time: seq * 1000, data } });
const human = (seq, text) => entry("user/message", seq, { source: { kind: "user" }, content: [{ type: "text", text }] });
const summary = (seq, compactionId = "compact-a", shadowedTokenCount = 100000) => entry("compaction/summary", seq, {
  compactionId, shadowedTokenCount, summary: [{ type: "text", text: "Summary" }], usage: { inputTokens: 99999, outputTokens: 500 },
});
const checkpoint = (seq, compactionId = "compact-a", content = [{ type: "text", text: "x".repeat(87968) }]) => entry("user/message", seq, {
  source: { kind: "plugin", plugin: "compact", compactionId }, content,
});

test("landed compaction stays at its checkpoint position with estimated replaced-context counts", () => {
  const history = [human(1, "Before"), summary(2), checkpoint(3), human(4, "After")];
  const messages = messagesFromHistory(history);
  assert.deepEqual(messages.map(({ role, seq }) => [role, seq]), [["user", 1], ["compaction", 3], ["user", 4]]);
  assert.equal(messages[1].beforeTokens, 100000);
  assert.equal(messages[1].afterTokens, 22000);
  assert.equal(messages[1].estimated, true);
  assert.equal(messages[1].countScope, "fragment");
  assert.equal(messages[1].time, 3000);
  assert.match(messages[1].text, /100000 → 22000/);
  assert.equal(messages[1].text.includes("xxxxx"), false, "internal checkpoint instructions never render");
  assert.deepEqual(messagesFromHistory(JSON.parse(JSON.stringify(history))), messages, "reload preserves counts and position");
});

function anchoredCompaction() {
  const anchor = entry("assistant/message", 10, {
    usage: { inputTokens: 20000, cacheReadTokens: 60000, cacheWriteTokens: 1000 },
    message: { content: [{ type: "text", text: "Done" }] },
  });
  anchor.event.surfaceOp = "append";
  const compact = summary(11, "compact-a", 42000);
  compact.event.data.shadowedRange = { start: 1, end: 7 };
  const landed = checkpoint(12, "compact-a", [{ type: "text", text: "x".repeat(3968) }]);
  landed.event.surfaceOp = { op: "replace", startSeq: 1, endSeq: 7 };
  return [anchor, compact, landed];
}

test("compaction never subtracts heuristic fragment tokens from actual provider usage", () => {
  const history = anchoredCompaction();
  history[0].event.data.usage = { inputTokens: 4, cacheWriteTokens: 334233 };
  history[1].event.data.shadowedTokenCount = 179170;
  history[2].event.data.source = { kind: "compact-checkpoint", compactionId: "compact-a" };
  const marker = messagesFromHistory(history).at(-1);
  assert.equal(marker.countScope, "fragment");
  assert.equal(marker.beforeTokens, 179170);
  assert.equal(marker.afterTokens, 1000);
  assert.match(marker.text, /replaced fragment only/);
});

// The owner's /compact on 2026-11-28: the last request before it read 732,128 tokens, the
// first after it 56,277. The old divider said 732k -> 352k (provider minus a heuristic).
const reply = (seq, usage) => entry("assistant/message", seq, { usage, message: { content: [{ type: "text", text: `Reply ${seq}` }] } });

test("both sides of a compaction come from the provider once the first reply after it lands", () => {
  const history = [
    reply(10, { inputTokens: 2128, cacheReadTokens: 730000 }),
    summary(11, "compact-a", 384299),
    checkpoint(12, "compact-a", [{ type: "text", text: "x".repeat(16000) }]),
    human(13, "After"),
    reply(14, { inputTokens: 277, cacheReadTokens: 50000, cacheWriteTokens: 6000 }),
    reply(15, { inputTokens: 576, cacheReadTokens: 56000 }),
  ];
  const marker = messagesFromHistory(history).find((message) => message.role === "compaction");
  assert.equal(marker.countScope, "context");
  assert.equal(marker.estimated, false);
  assert.equal(marker.beforeTokens, 732128);
  assert.equal(marker.afterTokens, 56277, "the first request after the checkpoint, not a later one");
  assert.match(marker.text, /732128 → 56277/);
  assert.deepEqual(messagesFromHistory(JSON.parse(JSON.stringify(history))), messagesFromHistory(history), "reload gives the same divider");
});

test("a compaction with no reply after it yet keeps the fragment label", () => {
  const history = [reply(10, { inputTokens: 2128, cacheReadTokens: 730000 }), summary(11, "compact-a", 384299), checkpoint(12)];
  const marker = messagesFromHistory(history).at(-1);
  assert.equal(marker.countScope, "fragment");
  assert.equal(marker.beforeTokens, 384299);
  assert.equal(marker.estimated, true);
  // The reply lands: the same history, one event longer, now prices the full context.
  const landed = messagesFromHistory([...history, reply(13, { inputTokens: 56277 })]).find((message) => message.role === "compaction");
  assert.deepEqual([landed.countScope, landed.beforeTokens, landed.afterTokens], ["context", 732128, 56277]);
});

test("without a provider count before the compaction the reply after it cannot price it", () => {
  const history = [human(1, "Before"), summary(2), checkpoint(3), reply(4, { inputTokens: 56277 })];
  const marker = messagesFromHistory(history).find((message) => message.role === "compaction");
  assert.equal(marker.countScope, "fragment");
  assert.equal(marker.beforeTokens, 100000);
});

test("fragment counts do not depend on availability of a provider anchor", () => {
  for (const mutate of [
    (h) => { delete h[0].event.data.usage; },
    (h) => { h[0].event.data.usage.inputTokens = "20000"; },
    (h) => { h[0].event.data.usage.inputTokens = 0; h[0].event.data.usage.cacheReadTokens = 0; },
    (h) => { h[0].event.seq = 8; },
    (h) => { h[2].event.surfaceOp.startSeq = 2; },
    (h) => { h[0].event.data.message.content = [{ type: "image", data: "unknown" }]; },
  ]) {
    const history = anchoredCompaction();
    mutate(history);
    const marker = messagesFromHistory(history).at(-1);
    assert.equal(marker.countScope, "fragment");
    assert.equal(marker.beforeTokens, 42000);
    assert.equal(marker.afterTokens, 1000);
  }
});

test("tool results and request header changes do not affect fragment counts", () => {
  for (const changedHeader of [false, true]) {
    const history = anchoredCompaction();
    history[1].event.seq = 12;
    history[2].event.seq = 13;
    const middle = changedHeader ? entry("request/header", 11, { header: { tools: [] } })
      : entry("tool/result", 11, { message: { content: [{ type: "tool-result", content: [{ type: "text", text: "abcdefgh" }] }] } });
    if (!changedHeader) middle.event.surfaceOp = "append";
    history.splice(1, 0, middle);
    const marker = messagesFromHistory(history).at(-1);
    assert.equal(marker.countScope, "fragment");
    assert.equal(marker.beforeTokens, 42000);
    assert.equal(marker.afterTokens, 1000);
  }
});

test("a compaction by DSH 0.2.1, marked compact-checkpoint, lands as a divider like the old marker", () => {
  const current = (seq, compactionId = "compact-a") => entry("user/message", seq, {
    source: { kind: "compact-checkpoint", compactionId }, content: [{ type: "text", text: "x".repeat(87968) }],
  });
  const messages = messagesFromHistory([human(1, "Before"), summary(2), current(3), human(4, "After")]);
  assert.deepEqual(messages.map(({ role, seq }) => [role, seq]), [["user", 1], ["compaction", 3], ["user", 4]]);
  assert.equal(messages[1].beforeTokens, 100000);
  assert.equal(messages[1].compactionId, "compact-a");
  assert.equal(messages[1].text.includes("xxxxx"), false, "the checkpoint's own text never renders");
  // A manual /compact carries the command that started it; it is the same divider.
  const manual = entry("user/message", 3, { source: { kind: "compact-checkpoint", compactionId: "compact-a", sourceCommandId: "cmd-1" }, content: [] });
  assert.equal(messagesFromHistory([summary(2), manual])[0].role, "compaction");
  // An ordinary plugin message is still not a compaction, nor shown as the user's words.
  assert.deepEqual(messagesFromHistory([entry("user/message", 1, { source: { kind: "plugin", plugin: "goal" }, content: [{ type: "text", text: "next round" }] })]), []);
});

test("summary/start/end events alone do not claim a successful compaction", () => {
  assert.deepEqual(messagesFromHistory([
    entry("compaction/start", 1, { compactionId: "compact-a" }), summary(2),
    entry("compaction/end", 3, { compactionId: "compact-a", error: "failed" }),
  ]), []);
});

test("missing or mismatched summary counts stay unknown, never borrowed from unrelated usage", () => {
  for (const history of [
    [checkpoint(3)],
    [summary(2, "another-transaction"), checkpoint(3)],
    [summary(1), checkpoint(3)],
    [summary(2, "compact-a", -10), checkpoint(3)],
    [summary(2, "compact-a", "100000"), checkpoint(3)],
  ]) {
    const [marker] = messagesFromHistory(history);
    assert.equal(marker.text, "Context compacted");
    assert.equal(marker.beforeTokens, null);
    assert.equal(marker.afterTokens, null);
  }
});

test("non-text replacement has no fabricated after count; later compactions stay distinct", () => {
  const messages = messagesFromHistory([
    summary(2), checkpoint(3, "compact-a", [{ type: "image", mediaType: "image/png" }]),
    summary(4, "compact-b", 0), checkpoint(5, "compact-b", []),
  ]);
  assert.equal(messages[0].afterTokens, null);
  assert.equal(messages[0].text, "Context compacted");
  assert.equal(messages[1].beforeTokens, 0);
  assert.equal(messages[1].afterTokens, 4);
  assert.notEqual(messages[0].compactionId, messages[1].compactionId);
});

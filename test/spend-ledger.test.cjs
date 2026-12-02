const test = require("node:test");
const assert = require("node:assert/strict");
const { createSpendLedger } = require("../src/renderer/spend-ledger.js");
const { sessionSpend, priceFor, usageSpend } = require("../src/renderer/model-pricing.js");
const { usageByRoute } = require("../src/history-model.cjs");

const SONNET = { provider: "anthropic", model: "claude-sonnet-5-5" };
const OPUS = { provider: "anthropic", model: "claude-opus-5-5" };
const LOCAL = { provider: "lmstudio", model: "some-local-model" };

const session = (id, totals, lastUsed) => ({
  sessionId: id,
  projections: { values: { modelSelection: { lastUsed }, tokenUsage: { totals } } },
});
const totals = (input, output, cacheRead = 0, cacheWrite = 0) => ({ uncachedInputTokens: input, outputTokens: output, cacheReadTokens: cacheRead, cacheWriteTokens: cacheWrite });
const price = (route, tokens) => usageSpend(tokens, priceFor(route.provider, route.model)).total;
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} != ${expected}`);
const memory = () => { const map = new Map(); return { getItem: (key) => map.get(key) ?? null, setItem: (key, value) => map.set(key, value) }; };

const header = (seq, route, reason = "change") => ({ event: { type: "request/header", seq, data: { header: { config: route }, reason } } });
const reply = (seq, input, output) => ({ event: { type: "assistant/message", seq, data: { usage: { inputTokens: input, outputTokens: output }, message: { content: [] } } } });

test("a history of requests on model A and then model B costs A's tokens at A plus B's at B", () => {
  const history = [header(1, SONNET, "initial"), reply(2, 100_000, 2_000), reply(3, 200_000, 3_000), header(4, OPUS), reply(5, 50_000, 1_000)];
  const summary = usageByRoute(history, { complete: true });
  assert.deepEqual(summary.routes.map((route) => [route.model, route.tokens.input, route.tokens.output]), [["claude-sonnet-5-5", 300_000, 5_000], ["claude-opus-5-5", 50_000, 1_000]]);
  const ledger = createSpendLedger();
  const row = session("s1", totals(350_000, 6_000), OPUS);
  ledger.applyHistory("s1", summary, row);
  const spend = sessionSpend(row, ledger.breakdown("s1"));
  close(spend.total, price(SONNET, { input: 300_000, output: 5_000 }) + price(OPUS, { input: 50_000, output: 1_000 }));
  assert.deepEqual(spend.models.map((model) => model.requestedModel), ["claude-sonnet-5-5", "claude-opus-5-5"], "the tooltip can name every model");
  assert.equal(spend.approximate, undefined);
  // The old way, every token at the model selected now, is what the owner saw jump.
  assert.ok(sessionSpend(row).total > spend.total);
});

test("switching the model with nothing sent leaves the cost unchanged; new tokens go to the new model", () => {
  const ledger = createSpendLedger();
  ledger.observe("s1", session("s1", totals(0, 0), SONNET));
  ledger.observe("s1", session("s1", totals(400_000, 8_000), SONNET));
  const before = sessionSpend(session("s1", totals(400_000, 8_000), SONNET), ledger.breakdown("s1")).total;
  ledger.observe("s1", session("s1", totals(400_000, 8_000), OPUS));
  close(sessionSpend(session("s1", totals(400_000, 8_000), OPUS), ledger.breakdown("s1")).total, before);
  ledger.observe("s1", session("s1", totals(410_000, 8_500), OPUS));
  close(sessionSpend(session("s1", totals(410_000, 8_500), OPUS), ledger.breakdown("s1")).total, before + price(OPUS, { input: 10_000, output: 500 }));
});

test("a free local model used later adds nothing and does not zero what the paid model spent", () => {
  const ledger = createSpendLedger();
  ledger.observe("s1", session("s1", totals(0, 0), SONNET));
  ledger.observe("s1", session("s1", totals(100_000, 1_000), SONNET));
  ledger.observe("s1", session("s1", totals(300_000, 9_000), LOCAL));
  const spend = sessionSpend(session("s1", totals(300_000, 9_000), LOCAL), ledger.breakdown("s1"));
  close(spend.total, price(SONNET, { input: 100_000, output: 1_000 }));
  assert.equal(spend.free, undefined, "a chat with paid usage is not shown as free");
  assert.deepEqual(spend.models.map((model) => [model.requestedModel, Boolean(model.free)]), [["claude-sonnet-5-5", false], ["some-local-model", true]]);
});

test("a chat first seen mid-life is priced at its current model and marked approximate until a history prices it", () => {
  const ledger = createSpendLedger();
  ledger.observe("s1", session("s1", totals(500_000, 5_000), OPUS));
  assert.equal(ledger.breakdown("s1")[0].approximate, true);
  assert.equal(sessionSpend(session("s1", totals(500_000, 5_000), OPUS), ledger.breakdown("s1")).approximate, true);
  // A tail page that opened on a resumed Sonnet header: the unloaded older part was Sonnet too.
  const tail = usageByRoute([header(90, SONNET, "resume"), reply(91, 100_000, 1_000), header(92, OPUS), reply(93, 20_000, 500)]);
  ledger.applyHistory("s1", tail, session("s1", totals(500_000, 5_000), OPUS));
  const rows = ledger.breakdown("s1");
  assert.deepEqual(rows.map((row) => [row.model, row.tokens.input, row.approximate]), [
    ["claude-sonnet-5-5", 100_000, false], ["claude-opus-5-5", 20_000, false], ["claude-sonnet-5-5", 380_000, true],
  ]);
});

test("a shrinking total starts the chat again, and the split survives a reload through storage", async () => {
  const storage = memory();
  const ledger = createSpendLedger({ storage });
  ledger.observe("s1", session("s1", totals(0, 0), SONNET));
  ledger.observe("s1", session("s1", totals(100, 10), SONNET));
  ledger.observe("s1", session("s1", totals(50, 5), OPUS));
  assert.deepEqual(ledger.breakdown("s1").map((row) => [row.model, row.approximate]), [["claude-opus-5-5", true]]);
  await new Promise((resolve) => setTimeout(resolve, 450));
  const reloaded = createSpendLedger({ storage });
  assert.deepEqual(reloaded.breakdown("s1"), ledger.breakdown("s1"));
  assert.equal(createSpendLedger({ storage: { getItem: () => "not json" } }).size(), 0, "a broken store starts empty");
});

test("usage before the first header in a loaded page has no route and is not guessed into one", () => {
  const summary = usageByRoute([reply(10, 7, 1), header(11, OPUS, "change"), reply(12, 5, 1)]);
  assert.deepEqual(summary.unknown, { input: 7, output: 1, cacheRead: 0, cacheWrite: 0 });
  assert.equal(summary.firstHeaderReason, "change");
  assert.deepEqual(summary.routes.map((route) => route.model), ["claude-opus-5-5"]);
});

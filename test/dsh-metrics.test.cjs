const test = require("node:test");
const assert = require("node:assert/strict");
const { HarnessApi } = require("../src/harness-api.cjs");
const { usageByRoute, messagesFromHistory } = require("../src/history-model.cjs");
const { sessionSpend, breakdownSpend } = require("../src/renderer/model-pricing.js");
const { createSpendLedger } = require("../src/renderer/spend-ledger.js");

const route = { provider: "openai-platform", model: "gpt-6.2-sol" };
const sample = (type, data, time) => ({ event: { type, data, time } });
const header = sample("request/header", { header: { config: route } });
const usage = (inputTokens, outputTokens) => ({ inputTokens, outputTokens });
const step = { turn: 1, step: 1 };
const streamed = (amount) => sample("assistant/attempt", { ...step,
  stream: [2, amount].map(n => ({ type: "chunk", chunk: { type: "usage", usage: usage(n, 5) } })),
});

test("usage replaces a same-step sample but retains each separately retried request", () => {
  const final = sample("assistant/message", { ...step, usage: usage(10, 4) });
  const { routes } = usageByRoute([header, streamed(20), sample("llm/retry-started", step), streamed(12), final, final]);
  assert.deepEqual(routes[0].tokens, { input: 30, output: 9, cacheRead: 0, cacheWrite: 0 });
});

test("the actual response source prices a partial page with no header", () => {
  const message = { source: { ...route, replayState: "omitted" } };
  const { routes } = usageByRoute([sample("assistant/message", { message, usage: usage(3, 5) })]);
  assert.deepEqual(routes, [{ ...route, tokens: { input: 3, output: 5, cacheRead: 0, cacheWrite: 0 } }]);
});

test("history ahead of a poll cannot inflate the bill when that poll catches up", () => {
  const ledger = createSpendLedger();
  const row = n => ({ projections: { values: { modelSelection: { lastUsed: route }, tokenUsage: usage(n, 0) } } });
  ledger.observe("chat", row(100));
  const ahead = usageByRoute([header, sample("assistant/message", { usage: usage(120, 0) })]);
  ledger.applyHistory("chat", ahead, row(100));
  ledger.observe("chat", row(120));
  assert.equal(sessionSpend(row(120), ledger.breakdown("chat")).tokens.input, 120);
});

test("only requests over the context threshold pay the higher catalog rate", () => {
  const response = n => sample("assistant/message", { usage: { ...usage(n, 1000), cacheReadTokens: 200000 } });
  const { routes } = usageByRoute([header, response(72000), response(72001)]);
  assert.equal(routes.length, 2);
  const spend = breakdownSpend(routes);
  const expected = (72000 * 2 + 72001 * 4 + 1000 * (10 + 15) + 200000 * 0.3) / 1e6;
  assert.ok(Math.abs(spend.total - expected) < 1e-10);
  assert.equal(spend.tokens.output, 2000);
});

test("unknown routes keep their token counts without being labeled free or charged at another price", () => {
  const tokens = { input: 1000, output: 1000 };
  const rows = [
    { provider: "openai", model: "local/muse", tokens },
    { provider: "openrouter", model: "test/other:free", tokens },
    { provider: "openrouter-paid", model: "test/model-Q4_K_M", tokens },
  ];
  const mixed = breakdownSpend(rows);
  assert.equal(mixed.tokens.input, 3000);
  assert.equal(mixed.total, 0);
  assert.deepEqual(mixed.unpriced, ["test/model-Q4_K_M"]);
  assert.ok(!mixed.free);
});

test("response timing excludes the wait for the first block, including on compressed DSH streams", () => {
  const data = { usage: usage(50000, 240), message: { content: [{ type: "text", text: "done" }] },
    stream: [{ time: 6000, chunk: { type: "block-start" } }, { type: "text-chunks" }, { time: 9000, chunk: { type: "finish" } }] };
  const [answer] = messagesFromHistory([sample("step/start", step, 1000), sample("assistant/message", data, 9400)]);
  assert.deepEqual(answer.timing, { output: 240, tokensPerSecond: 80, elapsedMs: 3000, firstBlockMs: 5000 });
  assert.equal(messagesFromHistory([sample("assistant/message", { ...data, stream: [] }, 9400)])[0].timing, undefined);
});

test("unchanged idle DSH cursors skip redundant decodes, progress and running state invalidate them", async () => {
  const api = new HarnessApi(undefined, null, { historyWorker: false });
  let reads = 0;
  api.readHistoryEvents = async () => { reads++; return { events: [] }; };
  const read = (asOfSeq, running = false) => api.enrichSession({ sessionId: "idle", updatedAt: 4, running,
    projections: { asOfSeq, values: {} } }, 0, new Map(), "idle", true, new Map());
  for (let i = 0; i < 50; i++) await read(1);
  assert.equal(reads, 1);
  await read(2);
  await read(2, true);
  await read(2);
  assert.equal(reads, 4);
});

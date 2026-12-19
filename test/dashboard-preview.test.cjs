const test = require("node:test");
const assert = require("node:assert/strict");

test("a cold idle preview never blocks the foreground or floods Harness", async () => {
  const { dashboardPreview } = require("../src/dashboard-preview.cjs");
  let release;
  const blocked = new Promise(resolve => { release = resolve; });
  const calls = [];
  const api = { now: () => 1, readHistoryEvents(id) { calls.push(id); return id === "selected" ? { events: [] } : blocked; } };
  const preview = (id, cursor = 1) => dashboardPreview(api, { sessionId: id }, cursor, "selected", false);
  assert.equal(await preview("cold-large-log", 200000), null);
  const idle = await Promise.all(Array.from({ length: 18 }, (_, i) => preview("idle-" + i)));
  assert.ok(idle.every(v => v === null));
  assert.deepEqual(await preview("selected"), { events: [] });
  assert.deepEqual(calls, ["idle-0", "selected"]);
  release({ events: [1] });
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(await preview("idle-0"), { events: [1] });
});

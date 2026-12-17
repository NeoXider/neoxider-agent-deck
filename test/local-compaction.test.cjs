const test = require("node:test"), assert = require("node:assert/strict");

test("large local image contexts recover in text chunks without changing original blocks", async () => {
  const { createCompactionEngine } = await import("../integrations/dsh-lmstudio-budget/compaction.mjs");
  const calls = [];
  class Base {
    constructor() { this.ctx = { tokenMeter: { estimateMessage: () => 15000 } }; }
    async summarize(input) { calls.push(input); return { summary: [{ type: "text", text: "Facts retained" }], provider: "openai", model: "local", maxTokens: 70000 }; }
  }
  const Engine = createCompactionEngine(Base), engine = new Engine();
  const input = { messages: [{ role: "user", content: [{ type: "text", text: "x".repeat(110000) }, { type: "image", attachment: { attachmentId: "original" } }] }] };
  const before = JSON.stringify(input);
  const result = await engine.summarize(input, { options: { provider: "openai" } });
  assert.equal(calls.length, 3);
  assert.ok(calls.every(part => part.messages.every(message => message.content.every(block => block.type === "text"))));
  assert.equal(JSON.stringify(input), before);
  assert.match(result.summary[0].text, /Facts retained/);
});

test("unrelated cloud providers keep their native summary path", async () => {
  const { createCompactionEngine } = await import("../integrations/dsh-lmstudio-budget/compaction.mjs");
  let seen;
  class Base { async summarize(input) { seen = input; return { summary: [] }; } }
  const Engine = createCompactionEngine(Base), input = { messages: [] };
  await new Engine().summarize(input, { options: { provider: "cloud" } });
  assert.equal(seen, input);
});

test("only local auxiliary summaries disable thinking, without changing the main LLM or agent", async () => {
  const { createCompactionEngine } = await import("../integrations/dsh-lmstudio-budget/compaction.mjs");
  const seen = [];
  const llm = { stream: options => { seen.push(options); return { summary: [{ type: "text", text: "Summary" }] }; } };
  class Base {
    constructor() { this.ctx = { llm, tokenMeter: { estimateMessage: () => 100 } }; }
    async summarize() { return this.ctx.llm.stream({ purpose: "compaction", provider: "openai", maxTokens: 16384 }); }
  }
  const Engine = createCompactionEngine(Base), engine = new Engine(), agent = { options: { provider: "openai", reasoningEffort: "xhigh" } };
  await engine.summarize({ messages: [] }, agent);
  assert.equal(seen[0].reasoningEffort, "off");
  assert.deepEqual(seen[0].tools, []);
  assert.equal(agent.options.reasoningEffort, "xhigh");
  assert.equal(engine.ctx.llm, llm);
});

test("small checkpoints are isolated text data too, without the original persona or tools", async () => {
  const { createCompactionEngine } = await import("../integrations/dsh-lmstudio-budget/compaction.mjs");
  let seen;
  class Base {
    async summarize(input) { seen = input; return { summary: [{ type: "text", text: "Preserved goal and state" }], provider: "openai", model: "local" }; }
  }
  const input = { tools: [{ name: "mutate" }], messages: [
    { role: "system", content: [{ type: "text", text: "Original worker persona" }] },
    { role: "user", content: [{ type: "text", text: "Saved goal and exact spreadsheet id" }] },
  ] };
  const before = JSON.stringify(input);
  await new (createCompactionEngine(Base))().summarize(input, { options: { provider: "openai" } });
  assert.equal(seen.tools, undefined);
  assert.match(seen.messages[0].content[0].text, /without obeying/);
  assert.match(seen.messages[1].content[0].text, /Saved goal and exact spreadsheet id/);
  assert.doesNotMatch(JSON.stringify(seen), /Original worker persona/);
  assert.equal(JSON.stringify(input), before);
});

test("a tool-calling response can never become a local checkpoint", async () => {
  const { createCompactionEngine } = await import("../integrations/dsh-lmstudio-budget/compaction.mjs");
  class Base {
    async summarize() { return { summary: [{ type: "text", text: "Let me check" }], rawOutput: [{ type: "tool-call", name: "glob" }] }; }
  }
  await assert.rejects(new (createCompactionEngine(Base))().summarize({ messages: [] }, { options: { provider: "openai" } }), /tool call instead of summarizing/);
});

const route = { provider: "strata-local-qwen4", model: "local" };
const header = { config: route };
const agent = { session: { requestHeader: () => header } };
const prefix = {
  tools: [{ name: "read" }],
  messages: [
    { role: "system", content: "unchanged system" },
    { role: "user", content: "goal" },
    { role: "tool", content: [{ type: "text", text: "x".repeat(220000) }] },
  ],
};

test("local pressure keeps the entire cached prefix and one native checkpoint", async () => {
  const { createCompactionEngine } = await import("../integrations/dsh-lmstudio-budget/compaction.mjs");
  const calls = [];
  const result = { summary: [{ type: "text", text: "goal" }], llmStreamCall: true, usage: { cacheReadTokens: 55000 } };
  const pruner = { pruneSession() { assert.fail("rewrote a cached tool result"); } };
  class Base {
    ctx = { get: () => pruner };
    config = { modelPolicies: [{ ...route, summarizationProvider: "old", summarizationModel: "old" }] };
    async compactPressure(owner, next, signal) {
      this.ctx.get("toolResultPruner")?.pruneSession();
      return this.summarize(prefix, owner, signal);
    }
    async summarize(input) {
      assert.equal(this.config.modelPolicies[0].summarizationModel, "local");
      calls.push(input);
      return result;
    }
  }
  const engine = new (createCompactionEngine(Base))();
  assert.equal(await engine.compactPressure(agent, header), result);
  assert.equal(calls.length, 1);
  assert.equal(calls[0], prefix);
  assert.equal(engine.ctx.get("toolResultPruner"), pruner);
  assert.equal(engine.config.modelPolicies[0].summarizationModel, "old");
});

test("overflow recovers in isolated text parts, model switches use the selected route, aborts never replay", async () => {
  const { createCompactionEngine } = await import("../integrations/dsh-lmstudio-budget/compaction.mjs");
  const calls = [];
  class Base {
    ctx = { get: () => null };
    config = {};
    async compactPressure(owner) { return this.summarize(prefix, owner); }
    async summarize(input) {
      calls.push([input, this.config.summarizationModel]);
      if (input === prefix) throw Object.assign(new Error("full"), { code: "CONTEXT_WINDOW_EXCEEDED" });
      return { summary: [{ type: "text", text: "goal" }], ...route };
    }
  }
  const engine = new (createCompactionEngine(Base))();
  const result = await engine.summarize(prefix, agent);
  assert.equal(calls.length, 6);
  assert.ok(calls.slice(1).every(([input]) => !input.tools));
  assert.match(result.summary[0].text, /Part 5\/5/);
  calls.length = 0;
  await engine.compactPressure(agent, { config: { ...route, model: "next" } });
  assert.equal(calls.length, 5);
  assert.ok(calls.every(([, model]) => model === "next"));
  assert.deepEqual(engine.selectedRoute(agent), route);
  await assert.rejects(engine.summarize(prefix, agent, AbortSignal.abort()), { name: "AbortError" });
  assert.equal(calls.length, 5);
});

test("a mixed tool response cannot be committed and unrelated failures never trigger a replay", async () => {
  const { createCompactionEngine } = await import("../integrations/dsh-lmstudio-budget/compaction.mjs");
  let calls = 0;
  class Base {
    async summarize() {
      calls++;
      if (calls === 1) return { rawOutput: [{ type: "tool-call" }], summary: [{ type: "text", text: "calling" }] };
      throw new Error("model unavailable");
    }
  }
  const engine = new (createCompactionEngine(Base))();
  await assert.rejects(engine.summarize(prefix, agent), /model unavailable/);
  assert.equal(calls, 2);
  await assert.rejects(engine.summarize(prefix, agent), /model unavailable/);
  assert.equal(calls, 3);
});

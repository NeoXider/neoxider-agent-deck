(function exposeModelPricing(root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.modelPricing = api;
}(typeof globalThis === "object" ? globalThis : this, () => {
  const PER_MILLION = 1_000_000;
  const DATE_SUFFIX = /-\d{8}$/;

  // List prices in USD per million tokens, taken from the model catalog the Harness
  // ships (pi-ai `providers/data/*.json`, generated from models.dev). The Harness
  // itself never reports spend, so this table is the only price source.
  const PRICES = {
    // Pinned pi-ai catalog in DSH 0.3.0-rc.4. Tier selection is per request.
    openai: {
      "gpt-6-astra": { input: 10, output: 50, cacheRead: 1, cacheWrite: 12.5 },
      "gpt-6-sol": { input: 2, output: 10, cacheRead: 0.2, cacheWrite: 2.5 },
      "gpt-6-luna": { input: 0.1, output: 0.5, cacheRead: 0.01, cacheWrite: 0.125 },
      "gpt-6-1-sol": { input: 2, output: 10, cacheRead: 0.1, cacheWrite: 2.5 },
      "gpt-6-1-terra": { input: 1, output: 5, cacheRead: 0.05, cacheWrite: 1.25 },
      "gpt-6-2-sol": { input: 2, output: 10, cacheRead: 0.1, cacheWrite: 2.5 },
      "gpt-6-2-astra": { input: 8, output: 40, cacheRead: 0.4, cacheWrite: 10 },
      "gpt-6-3-astra": { input: 8, output: 40, cacheRead: 0.4, cacheWrite: 10 },
    },
    deepseek: {
      "deepseek-flash": { input: 0.3, output: 1.2, cacheRead: 0.006, cacheWrite: 0 },
      "deepseek-v4-pro": { input: 1.32, output: 3.96, cacheRead: 0.044, cacheWrite: 0 },
    },
    anthropic: {
      "claude-fable-5": { input: 10, output: 50, cacheRead: 1, cacheWrite: 12.5 },
      "claude-fable-5-1": { input: 10, output: 50, cacheRead: 0.25, cacheWrite: 12.5 },
      "claude-haiku-4-5": { input: 1, output: 5, cacheRead: 0.1, cacheWrite: 1.25 },
      "claude-haiku-5-5": { input: 0.1, output: 0.5, cacheRead: 0.01, cacheWrite: 0.125 },
      "claude-opus-4-5": { input: 5, output: 25, cacheRead: 0.5, cacheWrite: 6.25 },
      "claude-opus-4-6": { input: 5, output: 25, cacheRead: 0.5, cacheWrite: 6.25 },
      "claude-opus-4-7": { input: 5, output: 25, cacheRead: 0.5, cacheWrite: 6.25 },
      "claude-opus-4-8": { input: 5, output: 25, cacheRead: 0.5, cacheWrite: 6.25 },
      "claude-opus-5": { input: 5, output: 25, cacheRead: 0.5, cacheWrite: 6.25 },
      "claude-opus-5-5": { input: 4, output: 20, cacheRead: 0.2, cacheWrite: 5 },
      "claude-sonnet-4-5": { input: 3, output: 15, cacheRead: 0.3, cacheWrite: 3.75 },
      "claude-sonnet-4-6": { input: 3, output: 15, cacheRead: 0.3, cacheWrite: 3.75 },
      "claude-sonnet-5": { input: 2, output: 10, cacheRead: 0.2, cacheWrite: 2.5 },
      "claude-sonnet-5-5": { input: 2, output: 10, cacheRead: 0.1, cacheWrite: 2.5 },
    },
    // Alibaba's own rates, as the Vercel AI Gateway and OpenCode rows carry them.
    qwen: {
      "qwen3-8-flash": { input: 0.15, output: 0.47, cacheRead: 0.016, cacheWrite: 0.2, name: "Qwen3.8 Flash" },
      "qwen3-8-omni-flash": { input: 0.15, output: 0.47, cacheRead: 0.016, cacheWrite: 0, name: "Qwen3.8 Omni Flash" },
      "qwen3-8-27b": { input: 0.5, output: 3, cacheRead: 0.1, cacheWrite: 0.625, name: "Qwen3.8 27B" },
      "qwen3-8-max": { input: 2, output: 6, cacheRead: 0.25, cacheWrite: 2.5, name: "Qwen3.8 Max" },
      "qwen3-8-max-prime": { input: 4, output: 12, cacheRead: 0.5, cacheWrite: 5, name: "Qwen3.8 Max Prime" },
      "qwen3-8-2-4t-a95b": { input: 2, output: 6, cacheRead: 0.25, cacheWrite: 0, name: "Qwen3.8 2.4T-A95B" },
    },
  };

  // "anthropic/claude-opus-5.5" and "claude-opus-5.5" are the same model, and a date
  // suffix never changes its rate, so both are folded onto the table's own spelling.
  function normalizeModelId(value) {
    let model = String(value ?? "").trim().toLowerCase();
    const slash = model.lastIndexOf("/");
    if (slash >= 0) model = model.slice(slash + 1);
    return model
      .replace(/[\s_.]+/g, "-")
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/-{2,}/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function normalizeProvider(value) {
    return String(value ?? "").trim().toLowerCase();
  }

  function entryFor(entries, modelId) {
    if (!entries) return null;
    return entries[modelId] || (DATE_SUFFIX.test(modelId) ? entries[modelId.replace(DATE_SUFFIX, "")] : null) || null;
  }

  // A model that runs on the user's own hardware has no per-token price. A quantised build is
  // named by its quant - Q4_K_M, IQ3_XXS, Q1_0, F16, a .gguf file - and a local runtime by its
  // provider. Keep a hosted equivalent for comparison, outside the API total.
  const LOCAL_PROVIDERS = new Set(["ollama", "lmstudio", "lm-studio", "llamacpp", "llama-cpp", "llama.cpp", "vllm", "local", "localai", "koboldcpp", "jan", "gpt4all", "mlx", "tabby", "exllama"]);
  const QUANTIZED = /(?:^|[-_.\s/:@])(?:i?q[1-8](?:[_-]?[a-z0-9]{1,4})*|f16|bf16|fp16|gguf|gptq|awq|exl2)(?=$|[-_.\s/:@])/i;

  function isLocalModel(provider, model) {
    const providerId = normalizeProvider(provider);
    if (/^(?:openrouter|openai-platform|anthropic|deepseek|together)(?:-|$)/.test(providerId)) return false;
    return LOCAL_PROVIDERS.has(providerId) || /^(?:local|localhost|127\.0\.0\.1|strata-local)\b/.test(providerId)
      || /^local\//i.test(String(model ?? "")) || QUANTIZED.test(String(model ?? ""));
  }

  // A local build is named after the model it was made from: qwen3.8-flash-next-iq3_xxs-262k
  // is a Qwen3.8 Flash. The longest listed id the name starts with, at a word break, wins, so
  // qwen3.8-max-prime is not priced as qwen3.8-max.
  // A local build whose name does not start with the listed model it is priced as.
  const PRICED_AS = { "swift-1-5-abliterated": "qwen3-8-flash" };

  function basePrice(modelId) {
    const alias = Object.keys(PRICED_AS).find((id) => modelId === id || modelId.startsWith(`${id}-`));
    if (alias) modelId = PRICED_AS[alias];
    let best = null;
    for (const [name, entries] of Object.entries(PRICES)) {
      for (const [id, price] of Object.entries(entries)) {
        if (modelId !== id && !modelId.startsWith(`${id}-`)) continue;
        if (!best || id.length > best.model.length) best = { ...price, provider: name, model: id };
      }
    }
    return best;
  }

  // The provider's own row wins; a gateway route (routerai, openrouter, ...) that names
  // an Anthropic model falls back to the model's list price rather than showing nothing.
  function priceFor(provider, model) {
    const modelId = normalizeModelId(model);
    if (!modelId) return null;
    const providerId = normalizeProvider(provider);
    if (/:free$/i.test(String(model).trim())) {
      return { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, provider: providerId, model: modelId, free: true };
    }
    if (isLocalModel(provider, model)) {
      const base = basePrice(modelId);
      if (base) return { ...base, local: true, free: true, listModel: base.name || base.model };
      return { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, provider: providerId, model: modelId, local: true, free: true };
    }
    const direct = entryFor(PRICES[providerId], modelId);
    if (direct) return { ...direct, provider: providerId, model: modelId };
    for (const [name, entries] of Object.entries(PRICES)) {
      const fallback = entryFor(entries, modelId);
      if (fallback) return { ...fallback, provider: name, model: modelId };
    }
    return null;
  }

  // The wire projection is the four counters; the projection cache wraps them in
  // `{ totals, last }`, and both shapes reach the renderer depending on the read.
  function countersFrom(usage) {
    const counters = usage && typeof usage === "object" && usage.totals && typeof usage.totals === "object"
      ? usage.totals
      : usage;
    if (!counters || typeof counters !== "object") return null;
    const tokens = {
      input: Number(counters.uncachedInputTokens ?? counters.inputTokens ?? counters.input ?? 0),
      output: Number(counters.outputTokens ?? counters.output ?? 0),
      cacheRead: Number(counters.cacheReadTokens ?? counters.cacheRead ?? 0),
      cacheWrite: Number(counters.cacheWriteTokens ?? counters.cacheWrite ?? 0),
    };
    return Object.values(tokens).every(value => Number.isSafeInteger(value) && value >= 0) ? tokens : null;
  }

  function usageSpend(usage, price, longContext = false) {
    const tokens = countersFrom(usage);
    if (!tokens || !price) return null;
    const cost = {
      input: (tokens.input / PER_MILLION) * Number(price.input || 0),
      output: (tokens.output / PER_MILLION) * Number(price.output || 0),
      cacheRead: (tokens.cacheRead / PER_MILLION) * Number(price.cacheRead || 0),
      cacheWrite: (tokens.cacheWrite / PER_MILLION) * Number(price.cacheWrite || 0),
    };
    if (longContext && price.provider === "openai") {
      cost.input *= 2; cost.output *= 1.5; cost.cacheRead *= 2; cost.cacheWrite *= 2;
    }
    const total = cost.input + cost.output + cost.cacheRead + cost.cacheWrite;
    if (!Number.isFinite(total)) return null;
    if (price.free) return { tokens, cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 }, total: 0,
      ...(price.listModel ? { referenceTotal: total } : {}) };
    return { tokens, cost, total };
  }

  // Each model's tokens at that model's price (spend-ledger.js keeps the split). A route with
  // no list price adds nothing and is named in `unpriced`; a local or free route adds 0 and
  // never zeroes what the paid ones spent.
  function breakdownSpend(rows, lastUsed = null) {
    const models = [];
    const unpriced = [];
    const tokens = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 };
    const cost = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 };
    for (const row of rows) {
      const price = priceFor(row?.provider, row?.model);
      const spend = price ? usageSpend(row?.tokens, price, row.longContext) : null;
      const counters = spend?.tokens || countersFrom(row?.tokens);
      if (counters) for (const bucket of Object.keys(tokens)) tokens[bucket] += counters[bucket];
      if (!spend) { unpriced.push(String(row?.model || "")); continue; }
      for (const bucket of Object.keys(cost)) cost[bucket] += spend.cost[bucket];
      models.push({
        ...(row.longContext ? { longContext: true } : {}),
        ...(spend.referenceTotal !== undefined ? { referenceTotal: spend.referenceTotal } : {}),
        provider: price.provider, model: price.model, requestedModel: String(row.model || ""), tokens: spend.tokens, cost: spend.cost, total: spend.total,
        approximate: Boolean(row.approximate), ...(price.local ? { local: true } : {}), ...(price.listModel ? { listModel: price.listModel } : {}), ...(price.free ? { free: true } : {}),
      });
    }
    if (!models.length) return null;
    const total = models.reduce((sum, model) => sum + model.total, 0);
    const latest = models.find((model) => normalizeModelId(model.requestedModel) === normalizeModelId(lastUsed?.model)) || models.at(-1);
    return {
      tokens, cost, total, provider: latest.provider, model: latest.model, requestedModel: latest.requestedModel,
      models, ...(unpriced.length ? { unpriced } : {}), ...(models.some((model) => model.approximate) ? { approximate: true } : {}),
      ...(latest.listModel && models.length === 1 ? { listModel: latest.listModel, local: true } : {}),
      ...(models.length === 1 && latest.referenceTotal !== undefined ? { referenceTotal: latest.referenceTotal } : {}),
      ...(!unpriced.length && models.every((model) => model.free) ? { free: true } : {}),
    };
  }

  function sessionSpend(session, breakdown = null) {
    const values = session?.projections?.values;
    const lastUsed = values?.modelSelection?.lastUsed || values?.modelSelection?.next || null;
    if (Array.isArray(breakdown) && breakdown.length) {
      return breakdownSpend(breakdown, lastUsed);
    }
    const price = priceFor(lastUsed?.provider, lastUsed?.model);
    if (!price) return null;
    const spend = usageSpend(values?.tokenUsage, price);
    if (!spend) return null;
    return {
      ...spend, provider: price.provider, model: price.model, requestedModel: String(lastUsed?.model || ""),
      ...(price.local ? { local: true } : {}), ...(price.listModel ? { listModel: price.listModel } : {}), ...(price.free ? { free: true } : {}),
    };
  }

  // A chat and what its subagents spent, each subagent at its own model's list price.
  // `session.subagentUsage` is HarnessApi's list of every descendant's model and token totals;
  // Harness counts a chat's tokens from its own log only, so they are not in its tokenUsage.
  function treeSpend(session, breakdown = null) {
    const own = sessionSpend(session, breakdown);
    const usage = Array.isArray(session?.subagentUsage) ? session.subagentUsage : [];
    let total = 0;
    let priced = 0;
    for (const entry of usage) {
      const spend = sessionSpend({ projections: { values: { modelSelection: { lastUsed: entry?.model }, tokenUsage: entry?.tokenUsage } } });
      if (!spend) continue;
      priced += 1;
      total += spend.total;
    }
    if (!own && !priced) return null;
    return { own, subagents: { count: usage.length, priced, total }, total: (own?.total || 0) + total };
  }

  function formatUsd(value) {
    const amount = Number(value);
    if (!Number.isFinite(amount) || amount <= 0) return "$0.00";
    if (amount < 0.005) return "<$0.01";
    if (amount < 1_000) return `$${amount.toFixed(2)}`;
    return `$${amount.toFixed(0)}`;
  }

  // Grouped by hand rather than by toLocaleString: the tooltip must read the same on a
  // machine whose locale would put a narrow space, or a dot, where a comma belongs.
  function groupDigits(value) {
    const amount = Math.round(Number(value) || 0);
    return String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  return { PRICES, normalizeModelId, normalizeProvider, isLocalModel, basePrice, priceFor, countersFrom, usageSpend, breakdownSpend, sessionSpend, treeSpend, formatUsd, groupDigits };
}));

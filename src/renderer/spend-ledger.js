// A chat's tokens split by the model that served them, so its cost is each model's tokens at
// that model's price. Harness reports one running total per chat (tokenUsage) and the model
// of the latest request, so pricing the whole total at the current model repriced the past
// on every model change: a Sonnet chat switched to Opus jumped from ~$64 to ~$118.
//
// Two sources fill the split:
// - every dashboard poll: the growth of the total since the last poll belongs to the model
//   that served the latest request (modelSelection.lastUsed). A model change with nothing
//   sent adds nothing.
// - a loaded history: its request/header and assistant/message events price the loaded part
//   exactly (history-model.cjs usageByRoute). What the loaded part does not cover is priced
//   at the best known model and marked approximate.
//
// Kept per viewer in localStorage: a lost store only makes the oldest part approximate again.
(function exposeSpendLedger(root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.spendLedger = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function spendLedgerFactory() {
  const BUCKETS = ["input", "output", "cacheRead", "cacheWrite"];
  const SEPARATOR = "\u0000";
  const STORAGE_KEY = "deck.spendLedger.v1";
  const DEFAULT_LIMIT = 400;

  const zero = () => ({ input: 0, output: 0, cacheRead: 0, cacheWrite: 0 });
  const isZero = (tokens) => BUCKETS.every((bucket) => !tokens[bucket]);
  const add = (left, right) => Object.fromEntries(BUCKETS.map((bucket) => [bucket, (left?.[bucket] || 0) + (right?.[bucket] || 0)]));
  const minus = (left, right) => Object.fromEntries(BUCKETS.map((bucket) => [bucket, (left?.[bucket] || 0) - (right?.[bucket] || 0)]));
  const clamp = (tokens) => Object.fromEntries(BUCKETS.map((bucket) => [bucket, Math.max(0, tokens[bucket] || 0)]));

  function routeKey(route) {
    const model = String(route?.model || "");
    return model ? `${String(route?.provider || "")}${SEPARATOR}${model}${route.longContext ? SEPARATOR + "long" : ""}` : "";
  }

  function parseKey(key) {
    const [provider, model, tier] = key.split(SEPARATOR);
    return model === undefined ? { provider: "", model: key } : { provider, model, ...(tier === "long" ? { longContext: true } : {}) };
  }

  // The wire projection is the four counters; the projection cache wraps them in
  // `{ totals, last }` (model-pricing.js countersFrom reads the same two shapes).
  function tokensFrom(usage) {
    const counters = usage && typeof usage === "object" && usage.totals && typeof usage.totals === "object" ? usage.totals : usage;
    if (!counters || typeof counters !== "object") return null;
    const tokens = {
      input: Number(counters.uncachedInputTokens ?? counters.inputTokens ?? counters.input ?? 0),
      output: Number(counters.outputTokens ?? counters.output ?? 0),
      cacheRead: Number(counters.cacheReadTokens ?? counters.cacheRead ?? 0),
      cacheWrite: Number(counters.cacheWriteTokens ?? counters.cacheWrite ?? 0),
    };
    return BUCKETS.every((bucket) => Number.isFinite(tokens[bucket]) && tokens[bucket] >= 0) ? tokens : null;
  }

  function sessionFacts(session) {
    const values = session?.projections?.values;
    const totals = tokensFrom(values?.tokenUsage);
    const key = routeKey(values?.modelSelection?.lastUsed || values?.modelSelection?.next || null);
    return { totals, key };
  }

  function createSpendLedger({ storage = null, storageKey = STORAGE_KEY, limit = DEFAULT_LIMIT, now = () => Date.now() } = {}) {
    let entries = new Map();
    let saveTimer = 0;
    try {
      const saved = JSON.parse(storage?.getItem?.(storageKey) || "null");
      if (saved && typeof saved === "object") entries = new Map(Object.entries(saved));
    } catch {}

    function save() {
      if (!storage?.setItem) return;
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => {
        try { storage.setItem(storageKey, JSON.stringify(Object.fromEntries(entries))); } catch {}
      }, 400);
      saveTimer?.unref?.();
    }

    function put(sessionId, entry) {
      entries.delete(sessionId);
      entries.set(sessionId, { ...entry, at: now() });
      while (entries.size > limit) entries.delete(entries.keys().next().value);
      save();
    }

    // A chat seen for the first time: everything so far, at the model it runs now, approximate.
    function fresh(totals, key) {
      return { seen: totals, models: {}, approx: isZero(totals) ? {} : { [key]: totals } };
    }

    function observe(sessionId, session) {
      const id = String(sessionId || "");
      const { totals, key } = sessionFacts(session);
      if (!id || !totals || !key) return false;
      const entry = entries.get(id);
      if (!entry) { put(id, fresh(totals, key)); return true; }
      const delta = minus(totals, entry.seen);
      // A total that shrank is another log (a fork or a reset): start again.
      if (BUCKETS.some((bucket) => delta[bucket] < 0)) { put(id, fresh(totals, key)); return true; }
      if (isZero(delta)) return false;
      put(id, { ...entry, seen: totals, models: { ...entry.models, [key]: add(entry.models[key], delta) } });
      return true;
    }

    // A loaded history prices its own requests exactly. The rest of the total is older than the
    // loaded page (or usage the log does not attribute) and goes to the model that most likely
    // served it: the window's first route when the window did not open on a model change, else
    // the model this ledger already held responsible for the oldest part.
    function applyHistory(sessionId, summary, session) {
      const id = String(sessionId || "");
      const { totals, key } = sessionFacts(session);
      if (!id || !totals || !summary || !Array.isArray(summary.routes)) return false;
      const models = {};
      let exact = zero();
      for (const route of summary.routes) {
        const routeId = routeKey(route);
        const tokens = tokensFrom(route?.tokens);
        if (!routeId || !tokens) continue;
        models[routeId] = add(models[routeId], tokens);
        exact = add(exact, tokens);
      }
      if (!Object.keys(models).length && !summary.complete) return false;
      // History can be one or more requests ahead of session/list. Writing
      // that newer usage against the older baseline charges the next poll twice.
      if (BUCKETS.some(bucket => exact[bucket] > totals[bucket])) return false;
      const rest = clamp(minus(totals, exact));
      const previous = entries.get(id);
      if (!summary.complete && previous?.models && BUCKETS.some(bucket => {
        const known = Object.values(previous.models).reduce((sum, row) => sum + row[bucket], 0);
        return exact[bucket] < known;
      })) return false;
      const oldestKnown = Object.keys(previous?.approx || {})[0] || "";
      const firstRoute = routeKey(summary.firstRoute);
      const restKey = summary.complete
        ? (firstRoute || key)
        : (firstRoute && summary.firstHeaderReason && summary.firstHeaderReason !== "change" ? firstRoute : (oldestKnown || firstRoute || key));
      const entry = { seen: totals, models, approx: isZero(rest) || !restKey ? {} : { [restKey]: rest } };
      put(id, entry);
      return true;
    }

    // [{ provider, model, tokens, approximate }] for model-pricing.js, or null when unknown.
    function breakdown(sessionId) {
      const entry = entries.get(String(sessionId || ""));
      if (!entry) return null;
      const rows = [];
      for (const [key, tokens] of Object.entries(entry.models || {})) if (!isZero(tokens)) rows.push({ ...parseKey(key), tokens, approximate: false });
      for (const [key, tokens] of Object.entries(entry.approx || {})) if (!isZero(tokens)) rows.push({ ...parseKey(key), tokens, approximate: true });
      return rows.length ? rows : null;
    }

    return { observe, applyHistory, breakdown, size: () => entries.size };
  }

  return { BUCKETS, createSpendLedger, routeKey, tokensFrom };
});

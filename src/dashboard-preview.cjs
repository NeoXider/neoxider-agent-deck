// A 12-message session/follow can decode hundreds of MB of stored history in
// Harness. Warm the idle rows incrementally instead of delaying the dashboard
// and the selected chat behind a burst of 18 cold log reads.
const previews = new WeakMap();

async function dashboardPreview(api, session, cursor, selectedId, knownTurn) {
  const id = session.sessionId;
  const host = api._remoteTransport || api;
  let state = previews.get(host);
  if (!state) {
    state = { running: null, ready: new Map(), retries: new Map() };
    previews.set(host, state);
  }
  const ready = state.ready.get(id);
  state.ready.delete(id);
  if (ready && !session.running && ready.cursor === cursor && ready.updatedAt === session.updatedAt) {
    if (ready.error) throw ready.error;
    return ready.value;
  }
  if (session.running || !Number.isSafeInteger(cursor) || selectedId === id) {
    return api.readHistoryEvents(id, session.running ? (knownTurn ? 24 : 120) : 12);
  }
  // Even a single speculative decode of a very large idle log can stall
  // unrelated RPCs for seconds. Keep its saved preview until it is opened.
  if (cursor > 10000) return null;
  const retry = state.retries.get(id);
  if (state.running || (retry?.cursor === cursor && api.now() < retry.until)) return null;
  state.retries.delete(id);
  state.running = id;
  const result = { cursor, updatedAt: session.updatedAt };
  Promise.resolve().then(() => api.readHistoryEvents(id, 12)).then(
    value => { result.value = value; },
    error => {
      result.error = error;
      state.retries.set(id, { cursor, until: api.now() + 60000 });
      if (state.retries.size > 64) state.retries.delete(state.retries.keys().next().value);
    },
  ).finally(() => {
    state.running = null;
    state.ready.set(id, result);
    if (state.ready.size > 2) state.ready.delete(state.ready.keys().next().value);
  });
  return null;
}

module.exports = { dashboardPreview };

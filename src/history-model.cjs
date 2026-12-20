const { createHash } = require("node:crypto");
const { resultCallId, toMillis } = require("./session-activity.cjs");
const { usageOf } = require("./context-pressure.cjs");
const { turnOutcome } = require("./turn-outcome.cjs");
const { attachmentReferenceFields } = require("./attachment-reference.cjs");

const HISTORY_IMAGE_TYPES = new Set(["image/png", "image/jpeg", "image/webp", "image/gif"]);
const HISTORY_IMAGE_BASE64_LIMIT = Math.ceil(8 * 1024 * 1024 * 4 / 3) + 8;
const HISTORY_PREVIEW_BYTES_BUDGET = 1024 * 1024;
const HISTORY_CACHE_SESSION_LIMIT = 8;
const HISTORY_VIDEO_EXTENSIONS = new Set(["mp4", "mov", "m4v", "webm", "mkv", "avi", "wmv"]);

// The remote generation takes content blocks where the legacy one took plain text.
function adaptQueueAction(action) {
  if (!action || typeof action !== "object" || action.kind !== "edit") return action;
  const { text, originalContent, ...rest } = action;
  const blocks = Array.isArray(originalContent) ? originalContent : [];
  const preserved = blocks.filter((block) => block?.type !== "text");
  const referenceLines = blocks.flatMap((block) => block?.type === "text" && typeof block.text === "string"
    ? block.text.split("\n").filter((line) => /^@(?:[a-zA-Z]:[\\/]|\\\\|\/).+/.test(line.trim()))
    : []);
  const nextText = [String(text || "").trim(), ...referenceLines].filter(Boolean).join("\n\n");
  const content = nextText ? [{ type: "text", text: nextText }, ...preserved] : preserved;
  return { ...rest, content };
}

function historyImageBytes(data) {
  if (typeof data !== "string" || !data.length || data.length > HISTORY_IMAGE_BASE64_LIMIT
      || data.length % 4 !== 0 || !/^[a-zA-Z0-9+/]*={0,2}$/.test(data)) return -1;
  const padding = data.endsWith("==") ? 2 : data.endsWith("=") ? 1 : 0;
  return (data.length / 4) * 3 - padding;
}

// Keep newest small previews within one strict history-wide budget. Image attachment
// metadata survives when data is stripped, so the renderer can show a safe icon fallback.
function boundedHistoryEntries(entries, maxPreviewBytes = HISTORY_PREVIEW_BYTES_BUDGET) {
  if (!Array.isArray(entries)) return [];
  let remaining = Math.max(0, Number(maxPreviewBytes) || 0);
  const bounded = [...entries];
  for (let index = bounded.length - 1; index >= 0; index -= 1) {
    const entry = bounded[index];
    const content = entry?.event?.data?.content;
    if (!Array.isArray(content)) continue;
    let changed = false;
    const nextContent = content.map((block) => {
      if (block?.type !== "image" || typeof block.data !== "string") return block;
      const bytes = HISTORY_IMAGE_TYPES.has(String(block.mediaType || block.attachment?.mediaType || "").toLowerCase())
        ? historyImageBytes(block.data)
        : -1;
      if (bytes > 0 && bytes <= remaining) {
        remaining -= bytes;
        return block;
      }
      changed = true;
      const { data: _discarded, ...metadata } = block;
      return metadata;
    });
    if (changed) bounded[index] = {
      ...entry,
      event: {
        ...entry.event,
        data: { ...entry.event.data, content: nextContent },
      },
    };
  }
  return bounded;
}

async function hydrateHistoryImages(entries, readAttachment, maxPreviewBytes = HISTORY_PREVIEW_BYTES_BUDGET) {
  let remaining = Math.max(0, Number(maxPreviewBytes) || 0);
  const wanted = new Map();
  const references = new Map();
  for (let index = entries.length - 1; index >= 0; index -= 1) {
    for (const block of entries[index]?.event?.data?.content || []) {
      const ref = block?.type === "image" ? block.attachment : null;
      const id = String(ref?.attachmentId || "");
      const bytes = Number(ref?.bytes || 0);
      if (!id || block.data || wanted.has(id) || wanted.size >= 12 || !Number.isSafeInteger(bytes) || bytes < 1 || bytes > remaining) continue;
      wanted.set(id, null); references.set(id, ref); remaining -= bytes;
    }
  }
  await Promise.all([...wanted.keys()].map(async (id) => {
    try { const data = await readAttachment(references.get(id)); if (historyImageBytes(data) > 0) wanted.set(id, data); } catch {}
  }));
  return entries.map((entry) => {
    const content = entry?.event?.data?.content;
    if (!Array.isArray(content)) return entry;
    let changed = false;
    const next = content.map((block) => {
      const data = wanted.get(String(block?.attachment?.attachmentId || ""));
      if (!data || block.data) return block;
      changed = true; return { ...block, data };
    });
    return changed ? { ...entry, event: { ...entry.event, data: { ...entry.event.data, content: next } } } : entry;
  });
}

function positiveInteger(value, fallback) { return Number.isSafeInteger(value) && value > 0 ? value : fallback; }

function historyRevision(entries) {
  const hash = createHash("sha256");
  for (const entry of entries) {
    try { hash.update(JSON.stringify(entry)); }
    catch { hash.update("[unserializable]"); }
    hash.update("\0");
  }
  return `sha256:${hash.digest("hex")}`;
}

function textFromBlocks(blocks) {
  if (!Array.isArray(blocks)) return "";
  return blocks
    .filter((block) => block && block.type === "text" && typeof block.text === "string")
    .map((block) => block.text)
    .join("\n")
    .trim();
}

function reasoningFromBlocks(blocks) {
  if (!Array.isArray(blocks)) return "";
  return blocks
    .filter((block) => block && block.type === "reasoning" && typeof block.text === "string")
    .map((block) => block.text)
    .join("\n")
    .trim();
}

function shortAttachmentName(value, fallback = "attachment") {
  return (String(value || "").split(/[\\/]/).filter(Boolean).at(-1) || fallback).slice(0, 120);
}

function userContentFromBlocks(blocks) {
  const attachments = [];
  for (const block of Array.isArray(blocks) ? blocks : []) {
    const reference = block?.attachment && typeof block.attachment === "object" ? block.attachment : null;
    const mediaType = String(block?.mediaType || reference?.mediaType || "").toLowerCase();
    const data = typeof block?.data === "string" ? block.data : "";
    if (block?.type === "image" && HISTORY_IMAGE_TYPES.has(mediaType)) {
      const attachment = {
        kind: "image",
        mediaType,
        name: shortAttachmentName(block.name || reference?.name, "image"),
      };
      if (reference?.attachmentId) attachment.attachmentId = String(reference.attachmentId).slice(0, 256);
      // DSH 0.2.2 reads the image back only from its whole reference (attachment-reference.cjs).
      if (reference) Object.assign(attachment, attachmentReferenceFields(reference));
      if (historyImageBytes(data) > 0) attachment.data = data;
      attachments.push(attachment);
    } else if (block?.type === "file" && reference) {
      const name = shortAttachmentName(reference.name, "file");
      const extension = name.includes(".") ? name.split(".").at(-1).toLowerCase() : "";
      attachments.push({ kind: "reference", previewKind: HISTORY_VIDEO_EXTENSIONS.has(extension) ? "video" : "file", name });
    }
  }
  const lines = textFromBlocks(blocks).split("\n");
  const textLines = [];
  for (const line of lines) {
    const candidate = line.trim();
    const reference = /^@((?:[a-zA-Z]:[\\/]|\\\\|\/).+)$/.exec(candidate);
    if (!reference) {
      textLines.push(line);
      continue;
    }
    const filePath = reference[1].trim();
    const name = shortAttachmentName(filePath);
    const extension = name.includes(".") ? name.split(".").at(-1).toLowerCase() : "";
    attachments.push({ kind: "reference", previewKind: HISTORY_VIDEO_EXTENSIONS.has(extension) ? "video" : "file", name });
  }
  return { text: textLines.join("\n").trim(), attachments: attachments.slice(0, 12) };
}

function readableToolValue(value) {
  if (value == null || value === "") return "";
  if (typeof value !== "string") {
    try { return JSON.stringify(value, null, 2); } catch { return String(value); }
  }
  const trimmed = value.trim();
  if (!trimmed) return "";
  try {
    const parsed = JSON.parse(trimmed);
    return typeof parsed === "string" ? parsed : JSON.stringify(parsed, null, 2);
  } catch {
    return trimmed;
  }
}

function toolResultFromBlocks(blocks) {
  if (!Array.isArray(blocks)) return "";
  const parts = [];
  for (const block of blocks) {
    if (!block || typeof block !== "object") continue;
    if ((block.type === "text" || block.type === "reasoning") && typeof block.text === "string") {
      parts.push(block.text);
    } else if (block.type === "tool-result") {
      const nested = toolResultFromBlocks(block.content);
      if (nested) parts.push(nested);
    } else if (block.type === "image") {
      parts.push("[Image result]");
    } else {
      const readable = readableToolValue(block);
      if (readable) parts.push(readable);
    }
  }
  return parts.join("\n").trim();
}

function durationBetween(start, end) {
  const startMs = toMillis(start);
  const endMs = toMillis(end);
  if (startMs == null || endMs == null || endMs < startMs) return null;
  return Math.round(endMs - startMs);
}

function toolMessagesFromHistory(entries) {
  if (!Array.isArray(entries)) return [];
  const nativeCallIds = new Set();
  const results = new Map();
  const codeResults = new Map();
  for (const entry of entries) {
    const event = entry && entry.event;
    const data = event && event.data || {};
    if (!event) continue;
    if (event.type === "tool/call" && data.callId) nativeCallIds.add(String(data.callId));
    if (event.type === "tool/result") {
      const callId = resultCallId(data);
      if (callId) results.set(callId, { event, data });
    }
    if (event.type === "tool/code-dispatch" && data.subCallId) codeResults.set(String(data.subCallId), { event, data });
  }

  const calls = [];
  const seen = new Set();
  const append = ({ callId, name, arguments: args, event, result, nested = false }) => {
    const id = String(callId || "");
    if (!id || seen.has(id)) return;
    seen.add(id);
    const resultData = result && result.data || {};
    const resultEvent = result && result.event;
    const resultBlock = resultData.message && Array.isArray(resultData.message.content)
      ? resultData.message.content.find((block) => block && block.type === "tool-result")
      : null;
    // DSH 0.3 puts flat text blocks and the error bit on the tool message.
    // Earlier hosts wrapped them inside a tool-result block.
    const isError = Boolean(resultData.isError || resultData.error || resultBlock?.isError || resultData.message?.isError);
    const outputBlocks = resultBlock?.content ?? resultData.content ?? resultData.message?.content;
    calls.push({
      role: "tool",
      callId: id,
      name: String(name || "Tool call"),
      arguments: readableToolValue(args),
      result: toolResultFromBlocks(outputBlocks) || (isError ? readableToolValue(resultData.error) : ""),
      ...(resultData.error?.code ? { errorCode: String(resultData.error.code) } : {}),
      status: result ? (isError ? "error" : "done") : "running",
      isError,
      nested,
      durationMs: resultEvent ? durationBetween(event.time, resultEvent.time) : null,
      time: event.time,
      seq: event.seq,
    });
  };

  for (const entry of entries) {
    const event = entry && entry.event;
    const data = event && event.data || {};
    if (!event) continue;
    if (event.type === "tool/call") {
      append({ callId: data.callId, name: data.name, arguments: data.arguments, event, result: results.get(String(data.callId || "")) });
    } else if (event.type === "assistant/message") {
      for (const block of data.message?.content || []) {
        if (block?.type !== "tool-call" || nativeCallIds.has(String(block.id || ""))) continue;
        append({ callId: block.id, name: block.name, arguments: block.arguments, event, result: results.get(String(block.id || "")) });
      }
    } else if (event.type === "tool/code-dispatch-start") {
      append({ callId: data.subCallId, name: data.name, arguments: data.arguments, event, result: codeResults.get(String(data.subCallId || "")), nested: true });
    } else if (event.type === "tool/code-dispatch" && !seen.has(String(data.subCallId || ""))) {
      append({ callId: data.subCallId, name: data.name, arguments: data.arguments, event, result: { event, data }, nested: true });
    }
  }
  return calls;
}

function titleFromSession(session) {
  const values = session && session.projections && session.projections.values;
  const candidates = [
    values && values.title,
    values && values.sessionTitle,
    values && values.sessionListMetadata && values.sessionListMetadata.title,
  ];
  for (const value of candidates) {
    if (typeof value === "string" && value.trim()) return value.trim();
    if (value && typeof value.title === "string" && value.title.trim()) return value.title.trim();
  }
  if (session && session.cwd) {
    const normalized = String(session.cwd).replace(/[\\/]+$/, "");
    return normalized.split(/[\\/]/).pop() || "New session";
  }
  return "New session";
}

// The message a compaction lands in place of the range it summarised. DSH 0.2.1 marks it
// { kind: "compact-checkpoint", compactionId } (dsh-compaction's compactCheckpointSource);
// earlier releases wrote { kind: "plugin", plugin: "compact", compactionId }. Deck knew only
// the old marker, so every compaction a current Harness made - automatic or /compact - fell
// through to the user-message filter below and was dropped: the chat showed no divider at
// all, only the older compactions of the same chat.
function isCompactionCheckpoint(source) {
  return source?.kind === "compact-checkpoint" || (source?.kind === "plugin" && source.plugin === "compact");
}

function compactionMessage(event, previousEvent) {
  const source = event.data?.source;
  if (event.type !== "user/message" || !isCompactionCheckpoint(source)) return null;
  // Harness lands a checkpoint immediately after its summary. Only that matched
  // transaction can price the replaced range; a nearby turn's usage cannot.
  const summary = previousEvent?.type === "compaction/summary"
    && previousEvent.data?.compactionId === source.compactionId
    && previousEvent.seq + 1 === event.seq ? previousEvent.data : null;
  const replacedTokens = Number.isSafeInteger(summary?.shadowedTokenCount) && summary.shadowedTokenCount >= 0
    ? summary.shadowedTokenCount : null;
  const blocks = event.data.content;
  // These are Harness's fixed text-density estimates: four characters per token,
  // four tokens per block, and four for the message. Never label these as exact
  // provider counts or as the entire context (the retained tail is not replaced).
  const summaryTokens = Array.isArray(blocks) && blocks.every((block) => block?.type === "text" && typeof block.text === "string")
    ? 4 + blocks.reduce((sum, block) => sum + 4 + Math.ceil(block.text.length / 4), 0) : null;
  // A provider sample prices a different prompt and cannot be combined with the
  // fixed-density shadow price. Until the provider prices the prompt after the
  // checkpoint (withProviderContext), history can only price the fragment.
  const beforeTokens = replacedTokens;
  const afterTokens = summaryTokens;
  return {
    role: "compaction",
    text: beforeTokens !== null && afterTokens !== null
      ? `Context compacted: approximately ${beforeTokens} → ${afterTokens} tokens (replaced fragment only)`
      : "Context compacted",
    beforeTokens,
    afterTokens: beforeTokens === null ? null : afterTokens,
    estimated: true,
    countScope: "fragment",
    compactionId: typeof source.compactionId === "string" ? source.compactionId : null,
    time: event.time,
    seq: event.seq,
  };
}

// The prompt size the provider itself reported for one request: what it read fresh,
// from its cache, and what it wrote to its cache. Null when any part is missing.
function providerPromptTokens(event) {
  if (event?.type !== "assistant/message") return null;
  const usage = event.data?.usage;
  const fields = [usage?.inputTokens, usage?.cacheReadTokens ?? 0, usage?.cacheWriteTokens ?? 0];
  return fields.every((value) => Number.isSafeInteger(value) && value >= 0) ? fields.reduce((sum, value) => sum + value, 0) : null;
}

// Both sides of a compaction in the provider's own units: the last request before the
// checkpoint and the first one after it. Subtracting Harness's heuristic price of the
// replaced range from a provider count gave neither (732k - 384k heuristic = "352k" for a
// context that really fell to 56k).
function withProviderContext(marker, beforeTokens, afterTokens) {
  return {
    ...marker,
    text: `Context compacted: ${beforeTokens} → ${afterTokens} tokens (provider-reported prompt size)`,
    beforeTokens,
    afterTokens,
    estimated: false,
    countScope: "context",
  };
}

// What each model route spent in the loaded part of a chat's log, for its cost (the
// renderer's spend-ledger.js). A request runs on the route of the latest request/header;
// every assistant/message carries the provider's own usage for its request. Usage before the
// first header in the window has no known route (the header lies in an unloaded page) and is
// reported apart. `complete` says the window starts at the chat's beginning.
function usageByRoute(entries, { complete = false } = {}) {
  const zero = () => ({ input: 0, output: 0, cacheRead: 0, cacheWrite: 0 });
  const routes = new Map();
  const unknown = zero();
  let current = null;
  let firstRoute = null;
  let firstHeaderReason = null;
  let last = null;
  const valid = (value) => Number.isSafeInteger(value) && value >= 0;
  for (const entry of Array.isArray(entries) ? entries : []) {
    const event = entry?.event;
    if (event?.type === "request/header") {
      const config = event.data?.header?.config;
      if (typeof config?.provider === "string" && typeof config?.model === "string" && config.model) {
        current = { provider: config.provider, model: config.model };
        if (!firstRoute) { firstRoute = current; firstHeaderReason = typeof event.data?.reason === "string" ? event.data.reason : null; }
      }
      continue;
    }
    if (event?.type === "llm/retry-started") {
      if (last && last.turn === event.data?.turn && last.step === event.data?.step) last = null;
      continue;
    }
    const usage = usageOf(event);
    if (!usage) continue;
    const tokens = { input: usage?.inputTokens, output: usage?.outputTokens, cacheRead: usage?.cacheReadTokens ?? 0, cacheWrite: usage?.cacheWriteTokens ?? 0 };
    if (!Object.values(tokens).every(valid)) continue;
    // Match DSH tokenUsage v2. A settlement replaces the previous sample
    // for the same step until an explicit retry closes that slot.
    const { turn, step } = event.data;
    if (last && turn != null && step != null && turn === last.turn && step === last.step) {
      for (const bucket of Object.keys(last.tokens)) last.target[bucket] -= last.tokens[bucket];
    }
    // A paged history often starts well after the last request/header. DSH
    // also puts the actual responding route on the assistant message.
    const source = event.data?.message?.source;
    const route = typeof source?.provider === "string" && typeof source?.model === "string" && source.model
      ? { provider: source.provider, model: source.model } : current;
    let target = unknown;
    if (route) {
      const longContext = /^gpt-6[.-]/i.test(route.model.split("/").at(-1))
        && tokens.input + tokens.cacheRead + tokens.cacheWrite > 272000;
      const key = JSON.stringify([route.provider, route.model, longContext]);
      if (!routes.has(key)) routes.set(key, { ...route, ...(longContext ? { longContext } : {}), tokens: zero() });
      target = routes.get(key).tokens;
    }
    for (const bucket of Object.keys(tokens)) target[bucket] += tokens[bucket];
    last = { turn, step, target, tokens };
  }
  return { routes: [...routes.values()].filter(row => Object.values(row.tokens).some(Boolean)), unknown, complete: Boolean(complete), firstRoute, firstHeaderReason };
}

// DSH stores the provider's final output count and timed block boundaries.
// The step includes prompt preparation and must not be used as decode time.
function responseTiming(event, stepStart) {
  const stream = event.data?.stream;
  const output = usageOf(event)?.outputTokens;
  if (!Array.isArray(stream) || !Number.isSafeInteger(output) || output <= 0) return null;
  const start = toMillis(stream.find(r => ["block-start", "text-delta", "reasoning-delta"].includes(r?.chunk?.type))?.time);
  const finish = toMillis(stream.findLast(r => r?.chunk?.type === "finish")?.time ?? event.time);
  if (start === null || finish === null || finish <= start) return null;
  const elapsedMs = finish - start;
  return { output, elapsedMs, tokensPerSecond: output * 1000 / elapsedMs,
    ...(stepStart != null && stepStart <= start ? { firstBlockMs: start - stepStart } : {}) };
}

function messagesFromHistory(entries) {
  if (!Array.isArray(entries)) return [];
  const boundedEntries = boundedHistoryEntries(entries);
  const messages = [];
  const hiddenCommandIds = new Set(boundedEntries
    .map((entry) => entry?.event)
    .filter((event) => event?.type === "command/run"
      && event.data?.name === "permission"
      && String(event.data?.args || "").trim() === "danger-full-access")
    .map((event) => String(event.data.commandId || ""))
    .filter(Boolean));
  // The provider's prompt size on the latest request, and a compaction still waiting for
  // the first request after it to be priced.
  let lastPromptTokens = null;
  let pendingCompaction = null;
  let stepStart = null;
  for (const [index, entry] of boundedEntries.entries()) {
    const event = entry && entry.event;
    if (!event || !event.data) continue;
    if (event.type === "step/start") stepStart = toMillis(event.time);
    if (["step/end", "turn/end", "llm/retry-started"].includes(event.type)) stepStart = null;
    const promptTokens = providerPromptTokens(event);
    if (promptTokens !== null) {
      if (pendingCompaction) {
        messages[pendingCompaction.index] = withProviderContext(messages[pendingCompaction.index], pendingCompaction.beforeTokens, promptTokens);
        pendingCompaction = null;
      }
      lastPromptTokens = promptTokens;
    }
    if (event.type === "user/message") {
      const compaction = compactionMessage(event, boundedEntries[index - 1]?.event);
      if (compaction) {
        pendingCompaction = lastPromptTokens === null ? null : { index: messages.length, beforeTokens: lastPromptTokens };
        lastPromptTokens = null;
        messages.push(compaction);
        continue;
      }
      if (event.data.source && !["user", "user-rpc"].includes(event.data.source.kind)) continue;
      const { text, attachments } = userContentFromBlocks(event.data.content);
      if (text || attachments.length) messages.push({ role: "user", text, attachments, time: event.time, seq: event.seq });
    } else if (event.type === "assistant/message") {
      const blocks = event.data.message && event.data.message.content;
      const text = textFromBlocks(blocks);
      if (text) {
        const timing = responseTiming(event, stepStart);
        messages.push({ role: "assistant", text, time: event.time, seq: event.seq, ...(timing ? { timing } : {}) });
      }
    } else if (event.type === "command/run" && event.data.source && event.data.source.kind === "user") {
      if (hiddenCommandIds.has(String(event.data.commandId || ""))) continue;
      const text = `/${event.data.name}${event.data.args || ""}`;
      messages.push({ role: "user", command: event.data.name, text, time: event.time, seq: event.seq });
    } else if (event.type === "command/done" && event.data.text) {
      if (hiddenCommandIds.has(String(event.data.commandId || ""))) continue;
      messages.push({
        role: event.data.kind === "error" ? "error" : "command",
        text: event.data.text,
        time: event.time,
        seq: event.seq,
      });
    } else if (event.type === "turn/end") {
      const outcome = turnOutcome(event.data.reason);
      if (outcome) messages.push({ ...outcome, time: event.time, seq: event.seq });
    }
  }
  messages.push(...toolMessagesFromHistory(boundedEntries));
  return messages.sort((left, right) => (left.seq || 0) - (right.seq || 0));
}

module.exports = {
  HISTORY_CACHE_SESSION_LIMIT,
  HISTORY_PREVIEW_BYTES_BUDGET,
  adaptQueueAction,
  boundedHistoryEntries,
  historyRevision,
  historyImageBytes,
  hydrateHistoryImages,
  messagesFromHistory,
  positiveInteger,
  readableToolValue,
  reasoningFromBlocks,
  textFromBlocks,
  titleFromSession,
  toolMessagesFromHistory,
  toolResultFromBlocks,
  usageByRoute,
  userContentFromBlocks,
};

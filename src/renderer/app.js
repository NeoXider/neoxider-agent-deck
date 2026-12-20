const state = {
  dashboard: null,
  selectedSessionId: null,
  tab: "chat",
  focusMode: false,
  focusReturnTab: "chat",
  refreshing: false,
  refreshPromise: null,
  historyBusy: false,
  historyRequestSequence: 0,
  historyPrioritySessionId: null,
  historyPriorityPromise: null,
  historyPriorityRequestedSessionId: null,
  historyLoadedSessionId: null,
  historyLoadedUpdatedAt: undefined,
  historyLoadedRevision: null,
  historyLoadedPreview: null,
  // Harness holds older messages than the loaded range; see loadOlderHistory.
  historyHasOlder: false,
  historyOlderLoading: false,
  historyLoadErrors: new Map(),
  continuedCutoffs: new Set(),
  modelsBusy: false,
  modelsLoadPromise: null,
  modelsLoadingSessionId: null,
  modelsRequestSequence: 0,
  commandsBusy: false,
  commandsRequestSequence: 0,
  commandsLoadedSessionId: null,
  modelCatalog: null,
  modelLoadState: "idle",
  commandCatalog: [],
  workspaces: [],
  workspacesBusy: false,
  workspacesLoaded: false,
  workspaceSignature: "",
  selectedWorkspaceId: null,
  pendingAttachments: [],
  pendingSelection: null,
  automaticModelRoute: false,
  windowMode: "full",
  avatarMode: "idle",
  avatarLabel: "ready",
  currentActivity: null,
  showThinking: true,
  motionEffects: true,
  solidWindow: false,
  performanceMode: false,
  compactAutoExpand: false,
  collapseAfterSend: true,
  petMode: true,
  // The chat opened from the avatar's recent chats: its heading offers the way back, and
  // sending to it folds the widget back into the avatar (see collapseAfterSend).
  returnToAvatarSessionId: null,
  activityCardSignature: "",
  lastThought: null,
  currentMode: "agent",
  agentModesBySessionId: new Map(),
  // Agents that stopped (finished or failed) while the widget was folded, not seen since. The
  // Edge and avatar badge counts agents, not notifications: one chat finishing ten turns in a
  // row is still one agent waiting, and an agent that starts again is no longer stopped.
  stoppedSessionIds: new Set(),
  dashboardInitialized: false,
  runningSessionIds: new Set(),
  sessionSnapshotsById: new Map(),
  completedSignalSessionIds: new Set(),
  errorSignalSessionIds: new Set(),
  unacknowledgedErrorSessionIds: new Set(),
  composerError: null,
  compactErrorUnread: false,
  harnessOffline: false,
  harnessDegraded: false,
  harnessStartError: "",
  harnessNeedsAuth: false,
  harnessAuthError: "",
  harnessStartingLabel: "",
  harnessConnectBusy: false,
  harnessConnectError: "",
  harnessSupervisor: null,
  harnessCrashTimer: null,
  completionSignalTimer: null,
  compactNotification: null,
  compactNotificationTimer: null,
  compactStatusClosing: false,
  compactHistoryOpen: false,
  compactReplySessionId: null,
  compactReplyOpen: false,
  compactChatOpen: false,
  compactReplyBusy: false,
  compactReplyError: "",
  compactSessionSignature: "",
  compactRowsCache: null,
  liveSessionListDirty: false,
  compactStatusDomSignature: "",
  compactStatusIpcSignature: "",
  compactStatusExpanded: false,
  compactStatusChat: false,
  compactResizeTimer: null,
  compactHitAreaSignature: "",
  // Questions the agent is waiting on, as question-relay.cjs holds them, oldest first.
  pendingQuestions: [],
  questionRelayStatus: null,
  sessionTimerTick: null,
  // Deck's choice is independent of which chat Harness opens in its own browser.
  lastSelectedSessionId: null,
  persistedSessionId: null,
  sessionSelectionGeneration: 0,
  preferencesReadyPromise: null,
  sessionListSignature: "",
  collapsedSessionGroupKeys: new Set(),
  contextSignature: "",
  commandSelectionIndex: 0,
  lastCommandQuery: "",
  commandHintSignature: "",
  queuedPromptsBySession: new Map(),
  steeringPromptsBySession: new Map(),
  queueSnapshotRevisions: new Map(),
  queueHandoffEpochs: new Map(),
  nextQueuedPromptId: 1,
  pendingSendsBySession: new Map(),
  nextPendingSendId: 1,
  queueEditingId: null,
  queueEditingSessionId: null,
  queueExpandedId: null,
  queueExpandedSessionId: null,
  backgroundJobsBySession: new Map(),
  queueBusyId: null,
  queueBusySessionId: null,
  queueBusyKind: null,
  queueRecoveryGenerations: new Map(),
  queueSignature: "",
  messageMarksSignature: "",
  messageMarkFlashTimer: null,
  messageMarkFlashIndex: null,
  messageScrollPin: null,
  messageMagnetTimer: null,
  messageMagnetReleaseTimer: null,
  messageMagnetSnapping: false,
  goalSignature: "",
  goalEditing: false,
  goalBusy: false,
  goalHold: null,
  goalDeleteConfirmTimer: null,
  todoExpandedSessionIds: new Set(),
  todoSignature: "",
  commandFeedbackBySession: new Map(),
  nextCommandFeedbackId: 1,
  liveStreamsBySession: new Map(),
  liveSessionRevisions: new Map(),
  liveTodosBySession: new Map(),
  turnGenerationsBySession: new Map(),
  currentMessages: [],
  // The transcript is keyed: a block whose content did not change keeps its node across
  // renders, so a poll landing mid-turn moves nothing that is not actually new.
  transcriptCache: new Map(),
  transcriptCacheSessionId: undefined,
  // Set when a session is chosen and cleared when its history first arrives, so the log can
  // show a loading skeleton instead of claiming the session is empty.
  historyPendingSessionId: null,
  // Unsent text is kept per session, and everything sent can be recalled with the arrow
  // keys from an empty composer, the way a shell recalls its history.
  composerDraftsBySession: new Map(),
  composerHistoryBySession: new Map(),
  composerHistoryIndex: null,
  composerHistoryDraft: "",
  messagesStickToBottom: true,
  unseenMessages: 0,
  scrollLatestSignature: "",
  scrollLatestAutoScrolling: false,
  scrollLatestAutoScrollTimer: null,
  historySignature: "",
  harnessStarting: false,
  platformCapabilities: null,
  platformPresentation: null,
  screenshotCapabilities: {},
  hotkeys: {},
  updateState: null,
  appVersion: "",
  gameBarSelectedSessionId: undefined,
  transientActivityTimer: null,
  cancelBusySessionId: null,
  cancelPendingSessionIds: new Set(),
  cancelPendingSince: new Map(),
  runningControlsSignature: "",
  pollTimer: null,
  pollInterval: 0,
};

let confirmedAutoStart = false;

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

function syncPressed(buttons, selectedValue, dataKey) {
  buttons.forEach((button) => {
    const selected = button.dataset[dataKey] === selectedValue;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}
const AVATARS = {
  offline: "assets/neoxider-github.png",
  idle: "assets/neoxider-github.png",
  working: "assets/avatar-working.png",
  waiting: "assets/avatar-waiting.png",
  error: "assets/avatar-error.png",
  done: "assets/avatar-done.png",
};
// Faces for what the pet is doing, from the classic slime set: stroked (blushing), startled,
// straining, asleep, and curious while an agent waits on an answer.
const PET_FACES = {
  happy: "assets/avatar-delighted.png",
  surprised: "assets/avatar-surprised.png",
  effort: "assets/avatar-effort.png",
  sleep: "assets/avatar-sleep.png",
  curious: "assets/avatar-curious.png",
};
const AVATAR_LABELS = {
  offline: "Offline",
  idle: "ready",
  working: "working",
  waiting: "waiting",
  error: "error",
  done: "done",
};
// What the live-activity preference governs. Gating only "thinking" was the reported bug:
// every tool result clears the activity, the fallback below substitutes kind "working", and
// the card the user had just switched off reappeared as "Working" a second later.
// Outcomes — done, error — and the user's own file and capture notices are not live agent
// internals, so they stay.
const LIVE_ACTIVITY_KINDS = new Set(["thinking", "writing", "tool", "working", "waiting"]);

function createIcon(name, className = "ui-icon") {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", className);
  const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
  use.setAttribute("href", `#icon-${name}`);
  svg.append(use);
  return svg;
}

// Status on (the eye beside the chat button): every message the agent writes slides out
// beside the avatar for a few seconds - its words only, never its tools or its thinking.
// Off, only the finished reply does (notifyCompletion).
function announceAssistantMessage(sessionId, message) {
  if (!state.compactAutoExpand || state.windowMode === "full" || !sessionId) return false;
  const text = (Array.isArray(message?.content) ? message.content : [])
    .filter((part) => part?.type === "text" && typeof part.text === "string")
    .map((part) => part.text).join(" ").replace(/\s+/g, " ").trim();
  if (!text) return false;
  const session = state.dashboard?.sessions?.find((item) => item.sessionId === sessionId);
  showCompactNotification({ kind: "notification", sessionId, title: session?.title || "Agent", text: compactText(text, 160) }, 5000);
  return true;
}

function compactText(value, limit = 120) {
  const normalized = String(value || "").replace(/\s+/g, " ").trim();
  return normalized.length > limit ? `${normalized.slice(0, limit - 1)}…` : normalized;
}

function compactRecentText(value, limit = 110) {
  const normalized = String(value || "").replace(/\s+/g, " ").trim();
  return normalized.length > limit ? `…${normalized.slice(-(limit - 1))}` : normalized;
}

const COMPOSER_INPUT_MIN_HEIGHT = 34;
const COMPOSER_INPUT_MAX_VIEWPORT_RATIO = 1 / 3;
const HISTORY_PREVIEW_BYTES_BUDGET = 1024 * 1024;
const COMMAND_MENU_CHROME_HEIGHT = 46;
const COMMAND_MENU_ROW_HEIGHT = 44;
const COMMAND_MENU_MAX_ROWS = 4;
const CORE_COMMAND_ORDER = new Map(["goal", "compact", "plan", "permission"].map((name, index) => [name, index]));
let messageInputResizeFrame = null;
let composerPastePreparation = Promise.resolve();
let composerPasteFailurePending = false;
let composerSelectionGeneration = 0;
let composerSubmitInFlight = false;
// How long the composer waits on a command before letting go of it (see the submit handler).
const COMMAND_COMPOSER_HOLD_MS = 400;
// How long a chat just stopped is shown idle while Harness still lists it running.
const CANCEL_SETTLE_MS = 6000;

function captureMessageLayoutSnapshot() {
  const root = $("#messages");
  if (!root || root.clientHeight <= 0) return null;
  return { root, pinned: state.messagesStickToBottom, scrollTop: root.scrollTop };
}

function restoreMessageLayoutSnapshot(snapshot) {
  if (!snapshot?.root?.isConnected || snapshot.root.clientHeight <= 0) return;
  // A mark the caller just clicked outranks the offset captured before the rebuild.
  if (applyMessageScrollPin()) {
    paintMessageMarkFlash();
    updateScrollLatestButton();
    return;
  }
  if (snapshot.pinned) {
    settleTranscriptScroll(snapshot.root, snapshot.root.scrollHeight);
    state.messagesStickToBottom = true;
    state.unseenMessages = 0;
  } else {
    settleTranscriptScroll(snapshot.root, Math.min(snapshot.scrollTop, Math.max(0, snapshot.root.scrollHeight - snapshot.root.clientHeight)));
    // The foot of a spacer is not the foot of the conversation.
    state.messagesStickToBottom = messagesNearBottom(snapshot.root) && transcriptAtLatest();
    if (state.messagesStickToBottom) state.unseenMessages = 0;
  }
  updateScrollLatestButton();
  scheduleTranscriptViewportRepair();
}

function restoreMessageInputViewport(input, snapshot) {
  if (!snapshot) return;
  input.setSelectionRange(snapshot.selectionStart, snapshot.selectionEnd, snapshot.selectionDirection);
  const maximumScrollTop = Math.max(0, input.scrollHeight - input.clientHeight);
  const preservedScrollTop = input.classList.contains("is-scrollable")
    ? Math.round(snapshot.scrollTop / snapshot.lineHeight) * snapshot.lineHeight
    : snapshot.scrollTop;
  input.scrollTop = snapshot.stickToBottom ? maximumScrollTop : Math.min(preservedScrollTop, maximumScrollTop);
  input.scrollLeft = snapshot.scrollLeft;
}

let composerMeasureInput = null;
// With nothing to carry - no text and no attachment - the plane has no reason to be there,
// so it stays hidden rather than sitting under the pointer as a button that refuses.
function syncComposerEmptyState() {
  const input = $("#messageInput");
  const form = $("#chatForm");
  if (!input || !form) return false;
  const empty = !input.value.trim() && state.pendingAttachments.length === 0;
  if (form.classList.contains("composer-empty") === empty) return empty;
  form.classList.toggle("composer-empty", empty);
  return empty;
}

function resizeMessageInput({ immediate = false } = {}) {
  // Coalesce typing/paste bursts before any layout reads, not after measuring.
  if (!immediate) {
    if (!messageInputResizeFrame) messageInputResizeFrame = requestAnimationFrame(() => {
      messageInputResizeFrame = null;
      resizeMessageInput({ immediate: true });
    });
    return;
  }
  const input = $("#messageInput");
  if (!input) return;
  const messageLayout = captureMessageLayoutSnapshot();
  if (messageInputResizeFrame) cancelAnimationFrame(messageInputResizeFrame);
  const style = getComputedStyle(input);
  const lineHeight = Number.parseFloat(style.lineHeight) || 15;
  const padding = (Number.parseFloat(style.paddingTop) || 0) + (Number.parseFloat(style.paddingBottom) || 0);
  const viewportMaximum = Math.max(COMPOSER_INPUT_MIN_HEIGHT, Math.floor(window.innerHeight * COMPOSER_INPUT_MAX_VIEWPORT_RATIO));
  // Whole lines between the paddings. The cap used to be whole lines including them, so the
  // box held 9.3 lines and the last one showed cut in half at the bottom - scrolling a line at
  // a time never reached the end of a long message.
  const maximumHeight = Math.max(COMPOSER_INPUT_MIN_HEIGHT, Math.floor((viewportMaximum - padding) / lineHeight) * lineHeight + padding);
  // Measure in an isolated textarea: collapsing the visible composer used to
  // reflow every transcript row twice for each keystroke.
  if (!composerMeasureInput) {
    composerMeasureInput = document.createElement("textarea");
    composerMeasureInput.tabIndex = -1;
    composerMeasureInput.setAttribute("aria-hidden", "true");
    composerMeasureInput.style.cssText = "position:fixed;left:-10000px;top:0;visibility:hidden;pointer-events:none;contain:strict;box-sizing:border-box;height:0;min-height:0;max-height:none;resize:none;";
    document.body.append(composerMeasureInput);
  }
  const measure = composerMeasureInput;
  for (const key of ["font", "lineHeight", "letterSpacing", "padding", "borderWidth", "borderStyle", "whiteSpace", "wordBreak", "overflowWrap", "tabSize"]) measure.style[key] = style[key];
  measure.style.width = `${input.getBoundingClientRect().width}px`;
  measure.style.overflowY = "hidden";
  measure.value = input.value;
  const snapshot = {
    selectionStart: input.selectionStart,
    selectionEnd: input.selectionEnd,
    selectionDirection: input.selectionDirection,
    scrollTop: input.scrollTop,
    scrollLeft: input.scrollLeft,
    lineHeight,
    // Typing at the end follows the end. The browser scrolls a textarea only as far as the caret's
    // line, short of the bottom padding, so the old two-pixel test failed while typing and the
    // next resize snapped the box back a line, cutting off what was just typed.
    stickToBottom: input === document.activeElement
      && input.selectionEnd === input.value.length
      && input.scrollTop + input.clientHeight >= input.scrollHeight - lineHeight - padding - 2,
  };
  measure.style.height = "0px";
  const contentHeight = measure.scrollHeight;
  const isScrollable = contentHeight > maximumHeight;
  input.classList.toggle("is-scrollable", isScrollable);
  input.style.setProperty("--composer-input-max-height", `${maximumHeight}px`);
  measure.style.overflowY = isScrollable ? "scroll" : "hidden";
  const normalizedContentHeight = measure.scrollHeight;
  const targetHeight = input.value.length
    ? Math.min(maximumHeight, Math.max(COMPOSER_INPUT_MIN_HEIGHT, normalizedContentHeight))
    : COMPOSER_INPUT_MIN_HEIGHT;
  $("#chatForm")?.classList.toggle("composer-multiline", targetHeight > COMPOSER_INPUT_MIN_HEIGHT);
  syncComposerEmptyState();
  const height = `${targetHeight}px`;
  if (input.style.height !== height) input.style.height = height;
  restoreMessageInputViewport(input, snapshot);
  restoreMessageLayoutSnapshot(messageLayout);
  messageInputResizeFrame = null;
}

function resizeCommandMenu() {
  const menu = $("#commandMenu");
  if (!menu) return;
  const compactViewport = window.innerHeight <= 420;
  const chromeHeight = compactViewport ? 36 : COMMAND_MENU_CHROME_HEIGHT;
  const rowHeight = compactViewport ? 34 : COMMAND_MENU_ROW_HEIGHT;
  const availableHeight = Math.min(
    chromeHeight + rowHeight * COMMAND_MENU_MAX_ROWS,
    Math.floor(window.innerHeight * (compactViewport ? 0.55 : 0.36)),
  );
  const visibleRows = Math.max(1, Math.min(
    COMMAND_MENU_MAX_ROWS,
    menu.querySelectorAll(".command-row").length || 1,
    Math.floor((availableHeight - chromeHeight) / rowHeight),
  ));
  menu.style.setProperty("--command-menu-max-height", `${chromeHeight + visibleRows * rowHeight}px`);
}

function closePickers(except = null, { restoreFocus = false } = {}) {
  $$(".picker.open").forEach((picker) => {
    if (picker === except) return;
    const activeInside = picker.contains(document.activeElement);
    picker.classList.remove("open");
    picker.classList.remove("compact-overlay");
    const button = picker.querySelector(".picker-button");
    button?.setAttribute("aria-expanded", "false");
    picker.querySelector(".picker-menu")?.setAttribute("aria-hidden", "true");
    const menu = picker.querySelector(".picker-menu");
    if (menu?.matches(":popover-open")) menu.hidePopover();
    if (picker.classList.contains("model-picker")) {
      $("#reasoningButton").setAttribute("aria-expanded", "false");
    }
    if (restoreFocus || activeInside) {
      (picker.classList.contains("model-picker") ? $("#reasoningButton") : button)?.focus();
    }
  });
}

function togglePicker(button) {
  if (button.disabled) return;
  const picker = button.closest(".picker");
  const open = !picker.classList.contains("open");
  closePickers(open ? picker : null);
  picker.classList.toggle("open", open);
  button.setAttribute("aria-expanded", String(open));
  picker.querySelector(".picker-menu")?.setAttribute("aria-hidden", String(!open));
  if (open) {
    const menu = picker.querySelector(".picker-menu");
    if (button.id === "reasoningButton") button.setAttribute("aria-controls", "reasoningMenu");
    if (menu?.hasAttribute("popover")) menu.showPopover();
    positionPickerMenu(picker);
  }
}

function positionPickerMenu(picker) {
  const button = picker?.classList.contains("model-picker") ? $("#reasoningButton") : picker?.querySelector(".picker-button");
  const menu = picker?.querySelector(".picker-menu");
  if (!button || !menu) return;
  const rect = button.getBoundingClientRect();
  if (menu.classList.contains("model-menu")) {
    const anchor = $("#reasoningButton").getBoundingClientRect();
    const shell = $(".widget-shell").getBoundingClientRect();
    const gap = 7;
    const width = Math.min(320, window.innerWidth - 16);
    const left = Math.max(8, Math.min(Math.round(anchor.left), window.innerWidth - width - 8));
    const below = Math.max(0, Math.min(shell.bottom, window.innerHeight) - anchor.bottom - gap - 8);
    const above = Math.max(0, anchor.top - Math.max(8, shell.top) - gap - 8);
    const openAbove = below < 210 && above > below;
    const sheetTop = Math.max(8, $(".titlebar").getBoundingClientRect().bottom + 6);
    const expandedBelow = Math.max(0, Math.min(shell.bottom, window.innerHeight) - sheetTop - 8);
    const useTallSheet = !openAbove && below < 280 && expandedBelow > below + 40;
    const menuHeight = Math.min(360, openAbove ? above : useTallSheet ? expandedBelow : below);
    picker.classList.add("compact-overlay");
    picker.classList.toggle("open-up", openAbove);
    menu.style.setProperty("--model-sheet-top", `${Math.round(useTallSheet ? sheetTop : anchor.bottom + gap)}px`);
    menu.style.setProperty("--model-sheet-bottom", `${Math.round(window.innerHeight - anchor.top + gap)}px`);
    menu.style.setProperty("--model-sheet-left", `${left}px`);
    menu.style.setProperty("--model-sheet-width", `${width}px`);
    menu.style.setProperty("--picker-max-height", `${menuHeight}px`);
    menu.style.setProperty("--model-list-max-height", `${Math.max(0, menuHeight - 86)}px`);
    requestAnimationFrame(scrollSelectedModelIntoView);
    return;
  }
  const below = Math.max(88, window.innerHeight - rect.bottom - 12);
  const above = Math.max(88, rect.top - 12);
  const opensUp = below < 176 && above > below;
  picker.classList.toggle("open-up", opensUp);
  menu.style.setProperty("--picker-max-height", `${Math.floor(opensUp ? above : below)}px`);
}

function pickerOption(label, { selected = false, meta = "", title = "", key = "", onSelect } = {}) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `picker-option${selected ? " selected" : ""}`;
  button.title = title || label;
  button.setAttribute("role", "option");
  button.setAttribute("aria-selected", String(selected));
  if (key) button.dataset.optionKey = key;
  const mark = document.createElement("i");
  mark.className = "picker-check";
  if (selected) mark.append(createIcon("check"));
  const text = document.createElement("span");
  text.textContent = label;
  button.append(mark, text);
  if (meta) {
    const small = document.createElement("small");
    small.textContent = meta;
    button.append(small);
  }
  button.addEventListener("click", onSelect);
  return button;
}

function scrollSelectedModelIntoView() {
  if (!$(".model-picker")?.classList.contains("open")) return;
  const selected = $("#modelOptions .picker-option[data-model-option][aria-selected='true']")
    || $("#modelOptions .picker-option[aria-selected='true']");
  if (selected) {
    if (selected.closest?.(".model-provider-group")?.open === false) return;
    const list = $("#modelOptions");
    const row = selected.getBoundingClientRect();
    const bounds = list.getBoundingClientRect();
    // The provider header is sticky: a row scrolled to the very top would sit under it.
    const header = selected.closest?.(".model-provider-group")?.querySelector(":scope > summary");
    const top = bounds.top + (header?.getBoundingClientRect().height || 0);
    if (row.top < top) list.scrollTop -= top - row.top;
    else if (row.bottom > bounds.bottom) list.scrollTop += row.bottom - bounds.bottom;
  }
}

function compactPreviewEntry() {
  if (state.compactNotification) return state.compactNotification;
  return null;
}

// Avatar notifications. A reply, a question or a failure slides out beside the avatar and
// leaves on its own; the avatar itself stays a circle. The pointer on a notification holds
// it, and the hairline along its foot shows the time it has left.
const COMPACT_NOTIFICATION_MS = { notification: 6000, question: 12000, error: 8000 };
let compactNotificationDeadline = 0;
let compactNotificationRemaining = 0;

function showCompactNotification(notification, duration = COMPACT_NOTIFICATION_MS[notification?.kind] || 6000) {
  state.compactNotification = notification;
  state.compactStatusClosing = false;
  startCompactNotificationTimer(duration);
  syncCompactStatus();
}

function startCompactNotificationTimer(duration) {
  clearTimeout(state.compactNotificationTimer);
  compactNotificationRemaining = duration;
  compactNotificationDeadline = performance.now() + duration;
  // On the status itself: a custom property on the root restyles the whole document.
  $("#orbStatus")?.style.setProperty("--toast-duration", `${duration}ms`);
  // The hairline restarts with every notification, so the class comes off for one frame.
  document.body.classList.remove("toast-timing", "toast-paused");
  void document.body.offsetWidth;
  document.body.classList.add("toast-timing");
  state.compactNotificationTimer = setTimeout(dismissCompactNotification, duration);
}

function pauseCompactNotification() {
  if (!state.compactNotification || !state.compactNotificationTimer) return;
  clearTimeout(state.compactNotificationTimer);
  state.compactNotificationTimer = null;
  compactNotificationRemaining = Math.max(0, compactNotificationDeadline - performance.now());
  document.body.classList.add("toast-paused");
}

function resumeCompactNotification() {
  if (!state.compactNotification || state.compactNotificationTimer || !document.body.classList.contains("toast-paused")) return;
  document.body.classList.remove("toast-paused");
  // Never less than a beat after the pointer leaves, so it does not vanish under the eye.
  const remaining = Math.max(1200, compactNotificationRemaining);
  compactNotificationDeadline = performance.now() + remaining;
  state.compactNotificationTimer = setTimeout(dismissCompactNotification, remaining);
}

function dismissCompactNotification() {
  clearTimeout(state.compactNotificationTimer);
  state.compactNotificationTimer = null;
  document.body.classList.remove("toast-timing", "toast-paused");
  if (!state.compactNotification) return;
  state.compactNotification = null;
  state.compactStatusClosing = !state.compactHistoryOpen && !state.compactReplyOpen;
  syncCompactStatus();
  if (state.compactStatusClosing) setTimeout(() => {
    state.compactStatusClosing = false;
    syncCompactStatus();
  }, 240);
}

function modeFromCommand(value) {
  const match = String(value || "").trim().match(/^\/plan(?:\s+(off))?\s*$/i);
  if (!match) return null;
  return match[1] ? "agent" : "plan";
}

function modeFromMessages(messages) {
  let mode = null;
  for (const message of Array.isArray(messages) ? messages : []) {
    if (message?.role !== "user") continue;
    mode = modeFromCommand(message.text) || mode;
  }
  return mode;
}

function syncSelectedAgentMode() {
  state.currentMode = state.agentModesBySessionId.get(state.selectedSessionId) || "agent";
}

function setSessionAgentMode(sessionId, mode) {
  if (!sessionId || !["agent", "plan"].includes(mode)) return;
  state.agentModesBySessionId.set(sessionId, mode);
  if (sessionId !== state.selectedSessionId) return;
  syncSelectedAgentMode();
}

// The panel scrolls, so it can hold more than the three rows it used to stop at.
const COMPACT_RECENT_LIMIT = 8;

// "now", "5m", "3h", "2d": how long ago, in the width of a timestamp.
function compactAgo(value) {
  const elapsed = Date.now() - (window.compactSessions.timestamp(value) || Date.now());
  const minutes = Math.floor(elapsed / 60000);
  if (minutes < 1) return "now";
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  return hours < 24 ? `${hours}h` : `${Math.floor(hours / 24)}d`;
}

function recentCompactSessions() {
  return window.compactSessions.recentReplySessions(state.dashboard?.sessions, COMPACT_RECENT_LIMIT);
}

function renderCompactSessions() {
  const root = $("#orbSessionList");
  // A dashboard refresh replaces the rows. Live status changes and inline
  // renames invalidate the list separately, while text deltas leave it intact.
  const cached = state.compactRowsCache;
  const source = state.dashboard?.sessions;
  if (cached && cached.source === source && state.compactSessionSignature
      && cached.replyId === state.compactReplySessionId && cached.open === state.compactReplyOpen
      && root.childElementCount) return cached.rows;
  const sessions = recentCompactSessions();
  state.compactRowsCache = { source, rows: sessions, replyId: state.compactReplySessionId, open: state.compactReplyOpen };
  const signature = JSON.stringify([
    state.compactReplySessionId,
    state.compactReplyOpen,
    ...sessions.map((session) => [session.sessionId, session.title, session.preview, session.running, session.failed]),
  ]);
  if (signature === state.compactSessionSignature && root.childElementCount) return sessions;
  state.compactSessionSignature = signature;
  root.replaceChildren();
  root.classList.toggle("scrollable", sessions.length > 4);
  root.classList.remove("at-end");
  if (!sessions.length) {
    const empty = document.createElement("div");
    empty.className = "orb-session-empty";
    empty.textContent = "No assistant replies yet";
    root.append(empty);
    return sessions;
  }
  // A row is a chat: clicking it addresses the message box under the list to that chat,
  // and its arrow opens the chat in the widget. The slime shows how the chat is doing.
  sessions.forEach((session, index) => {
    const row = document.createElement("div");
    const status = session.running ? " running" : session.failed ? " failed" : "";
    row.className = `orb-session-row${status}${session.sessionId === state.compactReplySessionId ? " selected" : ""}`;
    row.style.setProperty("--row-index", String(index));
    row.setAttribute("role", "listitem");
    const pick = document.createElement("button");
    pick.type = "button";
    pick.className = "orb-session-pick";
    // The first click addresses the message box to the chat; a second click on the chat
    // already addressed shows it right here, above the same box (orb-chat.js).
    const addressed = state.compactReplyOpen && session.sessionId === state.compactReplySessionId;
    pick.title = addressed ? `Show ${session.title} here` : `Write to ${session.title}`;
    pick.setAttribute("aria-label", pick.title);
    const avatar = document.createElement("img");
    avatar.className = "orb-session-avatar";
    avatar.alt = "";
    avatar.src = AVATARS[session.running ? "working" : session.failed ? "error" : "idle"];
    const copy = document.createElement("span");
    copy.className = "orb-session-copy";
    const heading = document.createElement("span");
    heading.className = "orb-session-heading";
    const title = document.createElement("b");
    title.textContent = session.title;
    const time = document.createElement("time");
    time.textContent = session.running ? "now" : compactAgo(session.updatedAt);
    heading.append(title, time);
    const preview = document.createElement("small");
    preview.textContent = compactText(session.preview, 90);
    copy.append(heading, preview);
    pick.append(avatar, copy);
    pick.addEventListener("click", () => {
      if (state.compactReplyOpen && session.sessionId === state.compactReplySessionId) openOrbChat(session.sessionId);
      else openCompactReply(session.sessionId);
    });
    // The arrow is the full chat. It remembers it came from the avatar, so its heading offers
    // the way back and a send folds it back in (Settings: "Back to the avatar after sending").
    const open = document.createElement("button");
    open.type = "button";
    open.className = "orb-session-open";
    open.title = `Open ${session.title} in the full chat`;
    open.setAttribute("aria-label", open.title);
    open.append(createIcon("open"));
    open.addEventListener("click", () => openCompactSession(session.sessionId, { fromAvatar: true }).catch(showError));
    row.append(pick, open);
    root.append(row);
  });
  return sessions;
}

function syncCompactStatus() {
  const activity = state.currentActivity;
  const preview = compactPreviewEntry();
  const compactSessions = renderCompactSessions();
  const expanded = state.compactHistoryOpen || state.compactReplyOpen;
  // A chat shown in the panel goes with the panel.
  if (!expanded) state.compactChatOpen = false;
  const chatOpen = expanded && state.compactChatOpen;
  // Avatar mode is collapsed unless the user opens it. Activity, a finished turn and an
  // offline Harness never widen the orb on their own: they show as the ring colour, the count
  // on the expand button and the avatar's own look. An offline Harness says nothing beside the
  // avatar at all: the pet stays a pet in its muted offline look, its tooltip says why, and the
  // full widget's banner starts Harness. A card for it held the pet still for as long as
  // Harness was down, mid-air included, and even a passing notification was one too many.
  const active = Boolean(expanded || state.compactStatusClosing || preview);
  const label = preview?.title || activity?.label || AVATAR_LABELS[state.avatarMode] || "Ready";
  const text = compactText(preview?.text || activity?.text || $("#avatarState")?.textContent || label, 96);
  const statusKind = preview?.kind || "";
  const compactButton = $("#orbHistoryButton");
  const replySession = state.dashboard?.sessions?.find((session) => session.sessionId === state.compactReplySessionId);
  // Agents at work keep the chat button in sight with its turning ring. It used to carry
  // their count too, and a 1 on the button beside the 1 of new replies on the avatar read as
  // two numbers for one thing; the avatar's count is the only number now.
  const runningCount = (state.dashboard?.sessions || []).filter((session) => session.running).length;
  const badgeCount = runningCount;
  const compactButtonLabel = expanded ? "Close recent replies" : `Recent replies${compactSessions.length ? ` (${compactSessions.length})` : ""}`;
  const replyTitle = replySession?.title || "Quick reply";
  const domSignature = JSON.stringify([
    active,
    expanded,
    label,
    text,
    statusKind,
    state.compactStatusClosing,
    state.compactHistoryOpen,
    state.compactReplyOpen,
    chatOpen,
    state.compactErrorUnread,
    compactButtonLabel,
    badgeCount,
    replyTitle,
    state.compactReplyError,
    state.compactReplyBusy,
    state.selectedSessionId,
  ]);
  if (domSignature !== state.compactStatusDomSignature) {
    document.body.classList.toggle("orb-has-status", active);
    // Every notification shares one look and one lifetime; its kind only tints it.
    document.body.classList.toggle("orb-has-notification", ["notification", "question", "error"].includes(statusKind));
    document.body.classList.toggle("orb-notification-error", statusKind === "error");
    document.body.classList.toggle("orb-status-closing", state.compactStatusClosing);
    document.body.classList.toggle("orb-history-open", state.compactHistoryOpen);
    document.body.classList.toggle("orb-reply-open", state.compactReplyOpen);
    document.body.classList.toggle("orb-chat-open", chatOpen);
    document.body.classList.toggle("compact-error-unread", state.compactErrorUnread);
    document.body.classList.toggle("orb-has-badge", !expanded && badgeCount > 0);
    document.body.classList.toggle("orb-notification-question", statusKind === "question");
    syncPetFace();
    $("#orbStatusLabel").textContent = label;
    $("#orbStatusText").textContent = text;
    const actionLabel = statusKind === "question" ? "Answer the question" : statusKind === "error" ? "Open this session" : "Reply to this session";
    $("#orbStatusAction").title = actionLabel;
    $("#orbStatusAction").setAttribute("aria-label", actionLabel);
    $("#orbStatusCard").hidden = expanded;
    $("#orbStatusCard").disabled = !preview?.sessionId && !state.selectedSessionId;
    $("#orbStatusAction").querySelector("use")?.setAttribute("href", "#icon-chat");
    // The list and the message box under it are one panel: open it and you can write.
    $("#orbSessionList").hidden = !expanded || chatOpen;
    $("#orbChat").hidden = !chatOpen;
    $("#orbReplyForm").hidden = !expanded;
    $("#orbReplyInput").placeholder = replySession ? `Message ${compactText(replySession.title, 40)}…` : "Message…";
    compactButton.classList.toggle("active", expanded);
    compactButton.setAttribute("aria-pressed", String(expanded));
    compactButton.title = compactButtonLabel;
    compactButton.setAttribute("aria-label", compactButtonLabel);
    compactButton.querySelector("use")?.setAttribute("href", expanded ? "#icon-close" : "#icon-chat");
    $("#orbPanelCount").classList.remove("visible");
    $("#orbReplyTitle").textContent = replyTitle;
    $("#orbReplyFeedback").textContent = state.compactReplyError;
    $("#orbReplySend").disabled = state.compactReplyBusy;
    // Committed only once every write above has happened. Caching the signature first meant
    // that a single throw anywhere in this block froze the orb at its last painted state for
    // the rest of the session, because every later call matched and returned early.
    state.compactStatusDomSignature = domSignature;
    publishCompactHitAreas();
    // The panel is still easing to its new size here; see the transitionend listener on
    // #orbMode for why one measurement taken now is not enough.
    schedulePublishCompactHitAreas();
  }
  publishPetContext();
  const compactStatus = { active, expanded, chat: chatOpen, label, text };
  const ipcSignature = JSON.stringify([active, expanded, chatOpen, label, text]);
  if (ipcSignature !== state.compactStatusIpcSignature) {
    const previousExpanded = state.compactStatusExpanded;
    const previousChat = state.compactStatusChat;
    state.compactStatusExpanded = expanded;
    state.compactStatusChat = chatOpen;
    state.compactStatusIpcSignature = ipcSignature;
    // Opening quick reply takes the orb from 172 px to 460 px, and that resize happens in
    // the main process. The DOM already showed the wide layout, so for a frame or two it
    // was laid out inside the narrow window and then snapped — the visible jerk when the
    // chat button is pressed in Avatar mode.
    //
    // setCompactStatus is an invoke, so the native resize can be awaited: the panel is
    // held back until the window is the size it is going to be, then animates in.
    const resizing = expanded !== previousExpanded || chatOpen !== previousChat;
    const resizeSequence = resizing ? ++compactResizeSequence : compactResizeSequence;
    let settled = !resizing;
    const settle = () => {
      if (settled || resizeSequence !== compactResizeSequence) return;
      settled = true;
      clearTimeout(state.compactResizeTimer);
      requestAnimationFrame(() => {
        if (resizeSequence === compactResizeSequence) document.body.classList.remove("compact-resizing");
      });
    };
    if (resizing) {
      document.body.classList.add("compact-resizing");
      // A hung or stubbed IPC must never leave the panel invisible. The deadline is longer
      // than a real resize and shorter than a user would notice as broken, so the worst
      // case is the old jerk rather than a blank orb.
      clearTimeout(state.compactResizeTimer);
      state.compactResizeTimer = setTimeout(settle, COMPACT_RESIZE_SETTLE_TIMEOUT);
    }
    window.widget.setCompactStatus(compactStatus).then(() => {
      settle();
      publishCompactHitAreas();
    }, () => {
      settle();
      // Roll the expanded flag back too. Keeping it meant the retry computed "no resize",
      // never held the panel back, and the jerk this whole block exists to remove returned
      // after the first failed call.
      if (state.compactStatusIpcSignature !== ipcSignature) return;
      state.compactStatusIpcSignature = "";
      state.compactStatusExpanded = previousExpanded;
      state.compactStatusChat = previousChat;
    });
  }
}

// Only the pixels that draw something should take the mouse. Everything else in the orb
// window forwards clicks to whatever is behind it, so the widget stops being a transparent
// slab over the desktop. The rectangles are measured live because the controls swap sides
// with the dock and the panel changes size.
let compactHitAreaSettleTimer = null;
// Re-measure and republish, now and again once the entry animation has settled. Two
// things used to leave the tracker testing the cursor against rectangles that no longer
// describe anything: flipping the dock side moves every control ~44px inside the window
// and republished nothing at all, so the visible circle forwarded its clicks to the
// desktop and the avatar could not be grabbed again; and a measurement taken on the first
// frame of the entry animation bakes that animation's transform into the rectangles.
function schedulePublishCompactHitAreas() {
  state.compactHitAreaSignature = "";
  requestAnimationFrame(publishCompactHitAreas);
  clearTimeout(compactHitAreaSettleTimer);
  compactHitAreaSettleTimer = setTimeout(() => {
    state.compactHitAreaSignature = "";
    publishCompactHitAreas();
    rememberCompactAnchor();
  }, MODE_ENTER_DURATION + 40);
}

function publishCompactHitAreas() {
  if (!window.widget.setCompactHitAreas || state.windowMode !== "orb") return;
  const areas = [];
  for (const selector of ["#orbRestore", "#orbRestore .pet-body", "#orbHistoryButton", "#orbFeedButton", "#orbDockButton", "#orbStatus"]) {
    const element = $(selector);
    if (!element || element.hidden || !element.offsetParent) continue;
    // The chat button waits out of sight until the avatar is hovered; while hidden, its
    // spot belongs to whatever is behind the window.
    if (getComputedStyle(element).visibility === "hidden") continue;
    const rect = element.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) continue;
    areas.push({ x: rect.x, y: rect.y, width: rect.width, height: rect.height });
  }
  const signature = JSON.stringify(areas);
  if (signature === state.compactHitAreaSignature) return;
  state.compactHitAreaSignature = signature;
  window.widget.setCompactHitAreas(areas);
}

function syncGameBarSelection() {
  if (state.gameBarSelectedSessionId === state.selectedSessionId) return false;
  state.gameBarSelectedSessionId = state.selectedSessionId;
  window.widget.selectGameBarSession(state.selectedSessionId);
  return true;
}

// Chat had neither clock nor background-task count: both were built for the session cards
// in Agents, so the panel the user actually watches during a turn could not say how long
// the model had been working, nor that anything was running underneath it. Same two
// helpers as the cards, and the same shared one-second tick — the clock writes straight
// into its node and stays out of the card's render signature.
// The open chat's row. A subagent's chat is not in the session list, so its row comes from the
// parent's subagent tree (tasks-panel.js): without it every poll took the open chat for a
// stopped one and put Thinking away until the next live frame brought it back - the card
// blinked and the conversation under it jumped with it.
function selectedSessionRow(sessions = state.dashboard?.sessions) {
  return sessions?.find((session) => session.sessionId === state.selectedSessionId) || globalThis.subagentSessionRow?.() || null;
}

function renderActivityMeta(visible = !$("#activityCard").hidden) {
  const session = visible ? selectedSessionRow() : null;
  applySessionTime($("#activityTime"), session);
  const speed = $("#activitySpeed");
  if (speed) {
    const stream = visible ? state.liveStreamsBySession.get(state.selectedSessionId) : null;
    const rate = stream?.active && stream.rateStarted && stream.lastEventAt - stream.rateStarted >= 1000
      ? Math.round(stream.rateChars * 1000 / (stream.lastEventAt - stream.rateStarted)) : 0;
    const label = rate > 0 ? `${rate} ch/s` : "";
    if (speed.textContent !== label) speed.textContent = label;
    if (speed.hidden !== !label) speed.hidden = !label;
  }
  applyBackgroundTaskCount($("#activityBackground"), activeBackgroundTasks(session));
  scheduleSessionTimers();
}

function syncActivityCard() {
  const activity = state.currentActivity;
  const card = $("#activityCard");
  const live = LIVE_ACTIVITY_KINDS.has(activity?.kind);
  // The Thinking card is for thinking, and it stays put for the rest of the turn. It used to
  // relabel itself - Waiting, Using tool, Working, Writing - and then to come only while the
  // model reasoned, so it vanished and came back with every switch between thinking and acting
  // and the log under it jumped each time. Now the turn's latest reasoning stays on it while
  // the model calls tools or writes; it goes when the turn ends or another chat opens. Those
  // other states show in the avatar, the rim light and the tool cards. Notices that are not
  // part of a turn (an error, a capture, files ready) still use the card either way.
  if (live && activity.kind === "thinking" && activity.text) state.lastThought = { sessionId: state.selectedSessionId, label: activity.label, text: activity.text };
  else if (state.lastThought?.sessionId !== state.selectedSessionId) state.lastThought = null;
  // A thought outlives its turn only as "the last thought". Once the chat has rested on it,
  // the next turn starts clean: it is never shown as what the model is thinking now.
  else if (state.lastThought && !live) state.lastThought.rested = true;
  else if (state.lastThought?.rested) state.lastThought = null;
  // With "Show live activity" on, the card is a fixed row of the chat: it used to come with
  // the turn's first thought and go when the turn ended, and the log under it moved both
  // times. Between turns it now rests on the last thought of this chat, or says it is idle;
  // a working model that has not reasoned yet says so in the same row.
  const thought = state.lastThought ? { kind: "thinking", label: state.lastThought.label, text: state.lastThought.text } : null;
  const resting = thought ? { ...thought, label: "Last thought" } : { kind: "thinking", label: "Idle", text: "Nothing is running in this chat." };
  const shown = live
    ? (state.showThinking ? thought || { kind: "thinking", label: "Working", text: "The model has not shared a thought yet." } : null)
    : (activity?.text ? activity : state.showThinking ? resting : null);
  const showCard = Boolean(shown);
  // Reasoning used to get its own strip: absolutely positioned inside .messages-wrap, with
  // room reserved by padding-top on .messages. That padding scrolls away with the content,
  // so a scrolled log put the strip on top of its first visible row and the widget showed
  // two blocks of text in one place. Every activity kind now shares the one card in flow.
  const thinking = showCard && shown.kind === "thinking";
  // Between thoughts: the model is acting on what it last thought.
  const paused = thinking && activity?.kind !== "thinking";
  if (card.classList.contains("thinking-paused") !== paused) card.classList.toggle("thinking-paused", paused);
  syncCrowdedChatState();
  // Ahead of the early return below: a turn that runs for minutes without changing its
  // label still has to advance its clock and pick up background tasks starting or ending.
  renderActivityMeta(showCard);
  const atRest = showCard && !live && shown.kind === "thinking";
  if (card.classList.contains("resting") !== atRest) card.classList.toggle("resting", atRest);
  // A row that only holds the place (idle, the last thought, a turn with no thought yet) is
  // the first thing a very short window gives up (styles.css).
  const filler = showCard && shown.kind === "thinking" && !(live && thought);
  if (card.classList.contains("placeholder") !== filler) card.classList.toggle("placeholder", filler);
  const signature = showCard ? JSON.stringify([true, shown.kind || "", shown.label || "", shown.text || ""]) : "hidden";
  if (signature === state.activityCardSignature) return false;
  // Only a change of the card's height moves the log under it: the card appearing or going,
  // its open body (which shows the whole text), or the compact Thinking row. The text of a
  // closed one-line card changes with every reasoning chunk, and capturing and restoring the
  // log's position each time forced a layout of the whole transcript - ~20 ms on a long chat,
  // several times a second (npm run test:scale).
  const resizes = card.hidden === showCard || card.open || card.classList.contains("thinking-activity") !== thinking;
  const messageLayout = resizes ? captureMessageLayoutSnapshot() : null;
  state.activityCardSignature = signature;
  card.hidden = !showCard;
  card.setAttribute("aria-hidden", String(!showCard));
  card.classList.toggle("has-activity", showCard);
  card.classList.toggle("thinking-activity", thinking);
  if (showCard) {
    $("#activityLabel").textContent = shown.label || "Activity";
    // Reasoning arrives as one growing string; its tail is the part that is still news.
    $("#activityPreview").textContent = thinking
      ? compactRecentText(shown.text, 110)
      : compactText(shown.text, 110);
    $("#activityBody").textContent = shown.text;
  }
  restoreMessageLayoutSnapshot(messageLayout);
  if (messageLayout && !messageLayout.pinned) {
    state.messagesStickToBottom = false;
    updateScrollLatestButton();
  }
  return true;
}

function setActivity(activity) {
  const next = activity || null;
  const previous = state.currentActivity;
  const unchanged = Boolean(previous) === Boolean(next)
    && (!next || ["active", "kind", "label", "text"].every((key) => previous?.[key] === next[key]));
  if (unchanged) { syncChatVisualState(); return false; }
  state.currentActivity = next;
  document.body.classList.remove("activity-thinking", "activity-writing", "activity-tool");
  if (activity?.active && ["thinking", "writing", "tool"].includes(activity.kind)) {
    document.body.classList.add(`activity-${activity.kind}`);
  }
  syncActivityCard();
  syncCompactStatus();
  syncChatVisualState();
  return true;
}

const chatVisual = window.chatVisualState ? window.chatVisualState.createChatVisualState() : null;
function syncChatVisualState() {
  if (!chatVisual) return false;
  chatVisual.setOffline(state.harnessOffline);
  chatVisual.select(state.selectedSessionId);
  return chatVisual.sync(document.body);
}

function setAvatar(mode, label) {
  if (state.harnessOffline) { mode = "offline"; label = ""; }
  const backgroundCount = state.backgroundJobsBySession.get(state.selectedSessionId) || 0;
  if (!state.harnessOffline && backgroundCount && ["idle", "done"].includes(mode)) {
    mode = "waiting"; label = `Waiting · ${backgroundCount} background`;
  }
  if (mode !== "done") clearCompletionSignal();
  const text = label === "" ? "" : (label || AVATAR_LABELS[mode] || "ready");
  // The poll re-asserts the same state every 2.5s. Rewriting className, the image src and
  // the body state class when nothing changed restarted avatar-shake on every tick, which
  // is why a failed agent made the widget twitch about once every three seconds.
  if (state.avatarMode !== mode || state.avatarLabel !== text) {
    state.avatarMode = mode;
    state.avatarLabel = text;
    const shell = $("#avatarShell");
    shell.className = `avatar-shell ${mode}`;
    shell.title = mode === "offline" ? "Harness offline" : "";
    const nextAvatar = AVATARS[mode] || AVATARS.idle;
    document.querySelectorAll("[data-avatar]").forEach((image) => {
      if (!image.src.endsWith(nextAvatar)) image.src = nextAvatar;
    });
    // The avatar's glow is its own silhouette, so it follows the mood's picture.
    $("#orbRestore").style.setProperty("--avatar-mask", `url("${nextAvatar}")`);
    syncPetFace();
    $("#avatarState").textContent = text;
    document.body.classList.remove("state-idle", "state-working", "state-waiting", "state-error", "state-done", "state-offline");
    document.body.classList.add(`state-${mode}`);
  }
  syncCompactStatus();
  syncChatVisualState();
}

function avatarModeForActivity(activity) {
  return ["thinking", "writing", "tool"].includes(activity?.kind) ? "working" : "waiting";
}

function renderNotifications() {
  const count = state.stoppedSessionIds.size;
  document.querySelectorAll("[data-notification]").forEach((badge) => {
    const text = count > 99 ? "99+" : String(count);
    if (badge.textContent !== text) badge.textContent = text;
    badge.classList.toggle("visible", count > 0);
    badge.title = count === 1 ? "1 agent stopped" : `${count} agents stopped`;
  });
}

function noteStoppedSession(sessionId) {
  if (state.windowMode === "full") return;
  const key = sessionId || `unknown:${Date.now()}`;
  if (state.stoppedSessionIds.has(key)) return;
  state.stoppedSessionIds.add(key);
  renderNotifications();
}

function clearCompletionSignal() {
  clearTimeout(state.completionSignalTimer);
  state.completionSignalTimer = null;
  document.body.classList.remove("completion-celebration");
}

function syncUnacknowledgedErrors() {
  state.compactErrorUnread = state.unacknowledgedErrorSessionIds.size > 0;
  return state.compactErrorUnread;
}

function acknowledgeSessionError(sessionId) {
  if (chatVisual) chatVisual.clearIf(sessionId, "error");
  syncChatVisualState();
  if (sessionId) state.unacknowledgedErrorSessionIds.delete(sessionId);
  if (sessionId && state.compactNotification?.kind === "error" && state.compactNotification.sessionId === sessionId) {
    clearTimeout(state.compactNotificationTimer);
    state.compactNotificationTimer = null;
    state.compactNotification = null;
    state.compactStatusClosing = false;
  }
  syncUnacknowledgedErrors();
}

function clearAcknowledgedErrorPresentation() {
  if (state.compactErrorUnread || state.harnessOffline || state.avatarMode !== "error") return false;
  const commandFeedback = commandFeedbackFor(state.selectedSessionId);
  if (commandFeedback?.avatarMode === "error") setCommandFeedback(state.selectedSessionId, null);
  if (state.currentActivity?.kind === "error") {
    state.currentActivity = null;
    syncActivityCard();
  }
  setAvatar("idle");
  if (chatVisual) {
    chatVisual.clearIf(state.selectedSessionId, "error");
    syncChatVisualState();
  }
  return true;
}

function signalSessionError(session, label = "model error", text = "The current Harness turn ended with an error.") {
  const sessionId = session?.sessionId || null;
  if (sessionId && state.errorSignalSessionIds.has(sessionId)) return false;
  if (sessionId) {
    state.errorSignalSessionIds.add(sessionId);
    state.completedSignalSessionIds.delete(sessionId);
  }
  clearCompletionSignal();
  clearTimeout(state.compactNotificationTimer);
  state.compactNotificationTimer = null;
  state.compactNotification = null;
  state.compactStatusClosing = false;
  const visibleInFull = state.windowMode === "full" && (!sessionId || sessionId === state.selectedSessionId);
  if (sessionId && !visibleInFull) state.unacknowledgedErrorSessionIds.add(sessionId);
  if (sessionId && !visibleInFull) {
    // The notification leaves after a while; the ring stays red until the failure is seen.
    state.compactNotification = {
      kind: "error",
      sessionId,
      title: session?.title || "Session needs attention",
      text: session?.preview || text,
    };
    startCompactNotificationTimer(COMPACT_NOTIFICATION_MS.error);
  }
  syncUnacknowledgedErrors();
  noteStoppedSession(sessionId);
  if (chatVisual && sessionId) chatVisual.noteCompletion(sessionId, "error");
  if (state.windowMode !== "full" || visibleInFull) {
    setAvatar("error", label);
    setActivity({ active: true, kind: "error", label: "Turn failed", text });
  } else {
    syncCompactStatus();
  }
  return true;
}

function notifyCompletion(session) {
  const sessionId = session?.sessionId || null;
  if (sessionId && state.completedSignalSessionIds.has(sessionId)) return false;
  if (sessionId) {
    state.completedSignalSessionIds.add(sessionId);
    state.errorSignalSessionIds.delete(sessionId);
    state.unacknowledgedErrorSessionIds.delete(sessionId);
  }
  const visuallyRelevant = state.windowMode !== "full" || !sessionId || sessionId === state.selectedSessionId;
  if (chatVisual && sessionId) chatVisual.noteCompletion(sessionId, "done");
  syncChatVisualState();
  if (!visuallyRelevant) return true;
  clearCompletionSignal();
  syncUnacknowledgedErrors();
  setAvatar("done");
  animateScrollLatestCompletion(sessionId);
  document.body.classList.add("completion-celebration");
  setActivity({ active: true, kind: "done", label: "Done", text: "Agent finished the current task." });
  if (state.windowMode !== "full") {
    state.compactReplySessionId = session?.sessionId || state.compactReplySessionId;
    noteStoppedSession(session?.sessionId);
    showCompactNotification({
      kind: "notification",
      sessionId: session?.sessionId || null,
      title: session?.title || "Agent finished",
      text: session?.preview || "A new reply is ready.",
    });
    window.widget.notifyAgentComplete();
  }
  state.completionSignalTimer = setTimeout(() => {
    document.body.classList.remove("completion-celebration");
    state.completionSignalTimer = null;
    if (!state.dashboard?.sessions?.some((session) => session.running)) {
      if (state.avatarMode === "done") setAvatar("idle");
      if (state.currentActivity?.kind === "done") setActivity(null);
      if (chatVisual && sessionId) {
        chatVisual.clearIf(sessionId, "done");
        syncChatVisualState();
      }
    }
  }, 2600);
  return true;
}

const MODE_EXIT_DURATION = 100;
// Folding the whole widget into the avatar or the edge is the part of the move the eye
// follows, so it gets twice the beat of a compact handle stepping aside (motion.css).
const MODE_FOLD_DURATION = 290;
// Long enough for the slime's landing and the full widget's bloom to finish.
const MODE_ENTER_DURATION = 500;
const FIRST_VISIBLE_ENTRY_DURATION = 720;
// A failure older than this is history, not news, when the first poll finds it.
const STARTUP_ERROR_RECENT_MS = 10 * 60 * 1000;
// Upper bound on waiting for the native compact resize before showing the panel anyway.
const COMPACT_RESIZE_SETTLE_TIMEOUT = 320;
let compactResizeSequence = 0;
// An opened queue editor grows with its content and then scrolls, so a pasted script
// cannot push the composer off the panel.
const QUEUE_EDIT_MAX_HEIGHT = 132;
let modeTransitionSequence = 0;
let modeRequestSequence = 0;
let firstVisibleEntryPlayed = false;

function playFirstVisibleEntry() {
  if (firstVisibleEntryPlayed) return false;
  firstVisibleEntryPlayed = true;
  document.body.classList.remove("pre-native-visible");
  if (prefersReducedMotion()) return false;
  // The entrance grows the widget inside its window, so a window that settled solid before
  // the main process said it was visible gives its alpha back first.
  if (windowSurfaceState !== "clear") releaseWindowSurface();
  queueWindowSurfaceSettle();
  // The full widget opens out of the slime in its own title bar.
  const brand = state.windowMode === "full" ? $("#avatarShell")?.getBoundingClientRect() : null;
  if (brand?.width) setModeMorphOrigin(null, { x: brand.left + brand.width / 2, y: brand.top + brand.height / 2 });
  void document.body.offsetWidth;
  document.body.classList.add("first-visible-entry");
  setTimeout(() => document.body.classList.remove("first-visible-entry"), FIRST_VISIBLE_ENTRY_DURATION);
  return true;
}

function clearModeTransitionClasses(kind) {
  const prefix = kind === "out" ? "mode-transition-to-" : "mode-transition-from-";
  // Only an unfold's own reset takes the pending hide off. setWindowMode's cleanup of the fold
  // runs after the new mode is applied, and taking it off there showed the whole widget for a
  // frame or two before it grew out of the avatar.
  document.body.classList.remove(`mode-transition-${kind}`);
  if (kind === "in") document.body.classList.remove("mode-transition-pending");
  [...document.body.classList].filter((name) => name.startsWith(prefix)).forEach((name) => document.body.classList.remove(name));
}

// The OS preference and the widget's own Motion effects switch say the same thing, so both
// answer here. With the switch off, the CSS already refuses to animate, but the transition
// still blocked for its full duration before the window changed at all: a dead pause with
// nothing on screen to explain it.
function prefersReducedMotion() {
  return Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)
    || document.body.classList.contains("motion-off");
}

// Where the avatar and the edge line were last seen on screen. A fold aims at the handle it
// is about to become and an unfold grows out of the one it was, so the widget looks like it
// comes out of the slime and goes back into it. Recorded on the way out of a compact mode,
// which is after any drag that moved it, and again whenever a compact layout settles.
const compactAnchors = { orb: null, edge: null };

function rememberCompactAnchor() {
  const mode = state.windowMode;
  const element = mode === "orb" ? $("#orbRestore") : mode === "edge" ? $("#edgeMode .edge-line") : null;
  const rect = element?.getBoundingClientRect();
  if (!rect?.width) return;
  compactAnchors[mode] = { x: window.screenX + rect.left + rect.width / 2, y: window.screenY + rect.top + rect.height / 2 };
}

// --morph-x/--morph-y are in the window's own pixels and clamped inside it: an avatar parked
// beyond the window is aimed at through the nearest point of the window's edge. Without an
// anchor the dock side stands in for it. They are set on the two elements that read them and
// do not inherit (motion.css): on the body they restyled the whole conversation on every one
// of the unfold's first frames, which is what made it start late and stutter.
const modeMorphPoint = { x: NaN, y: NaN };
function setModeMorphOrigin(anchor, local = null) {
  const width = window.innerWidth;
  const height = window.innerHeight;
  if (!width || !height) return;
  const point = local
    || (anchor ? { x: anchor.x - window.screenX, y: anchor.y - window.screenY } : null)
    || { x: document.body.classList.contains("side-left") ? 0 : width, y: height / 2 };
  const x = Math.min(width - 18, Math.max(18, point.x));
  const y = Math.min(height - 18, Math.max(18, point.y));
  const cover = Math.ceil(Math.hypot(Math.max(x, width - x), Math.max(y, height - y))) + 2;
  modeMorphPoint.x = Math.round(x);
  modeMorphPoint.y = Math.round(y);
  for (const element of [$(".widget-shell"), $(".mode-morph-rim")]) {
    element?.style.setProperty("--morph-x", `${modeMorphPoint.x}px`);
    element?.style.setProperty("--morph-y", `${modeMorphPoint.y}px`);
    element?.style.setProperty("--morph-cover", `${cover}px`);
  }
}

// The native resize and the renderer's idea of its own window size and position do not
// arrive on the same frame, so an unfold keeps re-aiming for its first frames. The keyframes
// read these variables live, so a correction moves the animation already in flight.
function followModeMorphOrigin(anchor, frames = 8) {
  setModeMorphOrigin(anchor);
  if (frames > 0) requestAnimationFrame(() => followModeMorphOrigin(anchor, frames - 1));
}

function animateModeExit(targetMode, requestSequence) {
  if (targetMode === state.windowMode || prefersReducedMotion()) return Promise.resolve(requestSequence === modeRequestSequence);
  const transitionSequence = ++modeTransitionSequence;
  const folding = state.windowMode === "full";
  if (!folding) rememberCompactAnchor();
  // An edge fold aims at the middle of its side; a point left over from the last avatar fold
  // would pull the widget toward where the avatar used to be.
  else setModeMorphOrigin(targetMode === "orb" ? compactAnchors.orb : null);
  const exitDuration = folding ? MODE_FOLD_DURATION : MODE_EXIT_DURATION;
  if (folding) flyTitleSlime("out", targetMode, exitDuration);
  clearModeTransitionClasses("out");
  void document.body.offsetWidth;
  document.body.classList.add("mode-transition-out", `mode-transition-to-${targetMode}`);
  return new Promise((resolve) => {
    setTimeout(() => {
      // The classes stay on deliberately. Clearing them here restored the old mode at full
      // opacity for at least one painted frame - and for as many frames as the main process
      // took to answer - right before the window snapped to its new size. setWindowMode
      // takes them off once the new mode is on the body.
      const currentTransition = transitionSequence === modeTransitionSequence;
      resolve(currentTransition && requestSequence === modeRequestSequence);
    }, exitDuration);
  });
}

function animateModeEnter(previousMode) {
  if (prefersReducedMotion()) return;
  const sequence = ++modeTransitionSequence;
  clearModeTransitionClasses("in");
  const start = () => {
    if (sequence !== modeTransitionSequence) return;
    const unfolding = state.windowMode === "full";
    if (unfolding && previousMode === "orb") followModeMorphOrigin(compactAnchors.orb);
    if (unfolding && previousMode === "edge") setModeMorphOrigin(null);
    // Measured here, while the shell is laid out but still hidden and unscaled: the title bar
    // is where the slime will rest.
    if (unfolding && ["orb", "edge"].includes(previousMode)) flyTitleSlime("in", previousMode, SLIME_FLIGHT_IN_DURATION);
    document.body.classList.remove("mode-transition-pending");
    // An unfold's classes came off a frame or more ago, while it waited hidden; only a compact
    // entrance, cleared just now, needs the reflow to restart its animations.
    if (!unfolding) void document.body.offsetWidth;
    document.body.classList.add("mode-transition-in", `mode-transition-from-${previousMode}`);
    setTimeout(() => {
      if (sequence === modeTransitionSequence) clearModeTransitionClasses("in");
    }, MODE_ENTER_DURATION);
  };
  if (state.windowMode !== "full") {
    start();
    return;
  }
  // Unfolding: the window grows a moment after this runs, and laying the conversation out at
  // the new size held the first frame back by a quarter of a second. The unfold's clock ran
  // through that unseen, so the widget appeared half open and the spring was mostly lost.
  // It stays hidden until the grown window has painted once, and only then starts.
  document.body.classList.add("mode-transition-pending");
  const gate = modeEnterGate;
  waitForGrownViewport()
    .then(() => gate && Promise.race([gate, new Promise((resolve) => setTimeout(resolve, MODE_ENTER_GATE_MS))]))
    .then(() => {
      if (modeEnterGate === gate) modeEnterGate = null;
      requestAnimationFrame(() => requestAnimationFrame(start));
    });
}

// The slime in the title bar is the avatar. Folding, it crouches, hops out of the title bar
// and lands where the avatar is about to appear, or dives flat into the screen edge;
// unfolding, it hops from there back to its place and lands with a squash. It flies as a copy
// above the shell, which is shrinking or growing at the same time, while the one in the title
// bar waits hidden. Both directions measure the title bar before the shell is transformed.
const SLIME_FLIGHT_IN_DURATION = 470;
function flyTitleSlime(direction, compactMode, duration) {
  if (prefersReducedMotion() || document.body.dataset.motion === "subtle") return;
  const home = $("#avatarShell img");
  const rect = home?.getBoundingClientRect();
  const { x, y } = modeMorphPoint;
  if (!rect?.width || !Number.isFinite(x) || !Number.isFinite(y)) return;
  const dx = x - (rect.left + rect.width / 2);
  const dy = y - (rect.top + rect.height / 2);
  const edge = compactMode === "edge";
  const size = edge ? 0.8 : 52 / rect.width;
  const mid = (1 + size) / 2;
  const lift = Math.min(90, 26 + Math.hypot(dx, dy) * 0.18);
  const tilt = dx > 0 ? 1 : -1;
  const far = edge ? `translate(${dx}px, ${dy}px) scale(${size * 0.18}, ${size * 1.7})` : `translate(${dx}px, ${dy}px) scale(${size})`;
  const frames = direction === "out" ? [
    { transform: "none", easing: "cubic-bezier(.3,0,.5,1)" },
    { offset: 0.16, transform: "translateY(3px) scale(1.18, .8)", easing: "cubic-bezier(.2,.6,.35,1)" },
    { offset: 0.55, transform: `translate(${dx * 0.55}px, ${dy * 0.55 - lift}px) scale(${mid * 0.9}, ${mid * 1.14}) rotate(${14 * tilt}deg)`, easing: "cubic-bezier(.5,0,.75,.4)" },
    { offset: 1, transform: far, opacity: edge ? 0 : 1 },
  ] : [
    { transform: far, opacity: edge ? 0 : 1, easing: "cubic-bezier(.3,0,.5,1)" },
    { offset: 0.12, transform: `translate(${dx}px, ${dy}px) scale(${size * 1.15}, ${size * 0.82})`, opacity: 1, easing: "cubic-bezier(.2,.6,.35,1)" },
    { offset: 0.55, transform: `translate(${dx * 0.45}px, ${dy * 0.45 - lift}px) scale(${mid * 0.92}, ${mid * 1.12}) rotate(${-12 * tilt}deg)`, easing: "cubic-bezier(.5,0,.75,.4)" },
    { offset: 0.82, transform: "translateY(2px) scale(1.2, .78)", easing: "cubic-bezier(.3,1.4,.5,1)" },
    { offset: 1, transform: "none" },
  ];
  const flyer = document.createElement("img");
  flyer.className = "slime-flight";
  flyer.src = home.currentSrc || home.src;
  flyer.alt = "";
  flyer.setAttribute("aria-hidden", "true");
  Object.assign(flyer.style, { left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px` });
  document.body.append(flyer);
  home.style.visibility = "hidden";
  const land = () => {
    flyer.remove();
    home.style.visibility = "";
  };
  flyer.animate(frames, { duration, fill: "forwards" }).finished.then(land, land);
}

// Something the next unfold waits for, hidden, before it starts (openCompactSession: the
// chat being drawn), never longer than MODE_ENTER_GATE_MS.
let modeEnterGate = null;
const MODE_ENTER_GATE_MS = 350;

// Resolves once the window is taller than any compact size (the avatar's panel is the
// tallest, at 184), or after a bound so a window that never grows cannot stay hidden.
function waitForGrownViewport(limitMs = 400) {
  return new Promise((resolve) => {
    const started = performance.now();
    const check = () => {
      if (window.innerHeight > 200 || performance.now() - started > limitMs) resolve();
      else requestAnimationFrame(check);
    };
    check();
  });
}

function applyWindowMode(mode) {
  const previousMode = state.windowMode;
  if (mode === previousMode) {
    syncCompactStatus();
    return;
  }
  clearModeTransitionClasses("out");
  hideChatTooltip();
  state.windowMode = mode;
  clearTimeout(windowSurfaceTimer);
  markWindowSurface("clear");
  if (mode !== "full") {
    state.transcriptModeRestore = null;
    state.returnToAvatarSessionId = null;
  }
  renderReturnToAvatarButton();
  document.body.classList.remove("mode-full", "mode-orb", "mode-edge");
  document.body.classList.add(`mode-${mode}`);
  syncCrowdedChatState();
  if (mode !== "edge") {
    // Outside Edge the whole window takes the pointer. The hover flag belongs to the line, so
    // it must not survive the switch, or the next return to Edge starts from a stale answer.
    edgePointerActive = false;
    $("#edgeMode").classList.remove("edge-hit-active");
    window.widget.setEdgePointerActive(true);
  }
  if (mode === "full") {
    // Opening the widget is the look a failure asks for. Acknowledging only the selected chat
    // left a failure in any other session to make the avatar sulk again on every collapse,
    // until that one chat had been opened. Its card in Agents still says it failed.
    for (const sessionId of [...state.unacknowledgedErrorSessionIds]) acknowledgeSessionError(sessionId);
    acknowledgeSessionError(state.selectedSessionId);
    clearAcknowledgedErrorPresentation();
    state.stoppedSessionIds.clear();
    renderNotifications();
  } else if (state.compactErrorUnread && !state.harnessOffline && !state.runningSessionIds.has(state.selectedSessionId)) {
    // A chat that is working right now outranks an older failure elsewhere: collapsing
    // mid-turn showed the angry face for a moment and then switched to thinking as soon as
    // the next stream event arrived.
    const pendingSession = state.dashboard?.sessions?.find((session) => state.unacknowledgedErrorSessionIds.has(session.sessionId));
    setAvatar("error", "needs attention");
    setActivity({ active: true, kind: "error", label: "Turn failed", text: pendingSession?.preview || "A session needs attention." });
  } else if (state.avatarMode === "error" && !state.compactErrorUnread && !state.harnessOffline) {
    setAvatar("idle");
    if (state.currentActivity?.kind === "error") setActivity(null);
  }
  animateModeEnter(previousMode);
  if (mode === "full") { restoreTranscriptAfterModeChange(); queueWindowSurfaceSettle(); }
  syncCompactStatus();
  // syncCompactStatus only republishes when its own signature changed, and entering avatar
  // mode usually changes nothing it tracks — so the measurement has to be forced here, or
  // the freshly shown orb would keep the whole window interactive until something else moved.
  schedulePublishCompactHitAreas();
}

async function setWindowMode(mode) {
  if (mode === "edge" && state.platformPresentation?.edgeAvailable === false) return state.windowMode;
  if (mode !== "full") clearAcknowledgedErrorPresentation();
  const requestSequence = ++modeRequestSequence;
  try {
    if (state.windowMode === "full" && mode !== "full") await releaseWindowSurface();
    if (requestSequence !== modeRequestSequence) return state.windowMode;
    if (!await animateModeExit(mode, requestSequence) || requestSequence !== modeRequestSequence) return state.windowMode;
    const appliedMode = await window.widget.setWindowMode(mode);
    if (requestSequence !== modeRequestSequence) return state.windowMode;
    applyWindowMode(appliedMode);
    return state.windowMode;
  } finally {
    // Whatever happened - applied, superseded, or thrown - the fade must not be left on.
    clearModeTransitionClasses("out");
  }
}

function applyAuthoritativeWindowMode(mode) {
  // Native hotkeys, tray actions, and the main-process acknowledgement all outrank
  // a renderer request that is still waiting for its exit animation or IPC reply.
  // Only a real mode change does, though: main broadcasts this at the end of every
  // applyWindowMode, including the orb's own status resize and a display re-clamp. Taking
  // those as authoritative bumped the sequence and made the next click on the avatar
  // return without ever asking the main process to change mode - a press that did nothing.
  if (mode !== state.windowMode) {
    modeRequestSequence += 1;
    clearModeTransitionClasses("out");
  }
  applyWindowMode(mode);
}

function applyCompactSide(side) {
  const previous = document.body.classList.contains("side-left") ? "left" : "right";
  document.body.classList.toggle("side-left", side === "left");
  document.body.classList.toggle("side-right", side !== "left");
  // The dock side decides where the circle and its buttons sit inside the window, so the
  // rectangles the hit tracker owns are stale the moment it changes.
  if (state.windowMode === "orb" && previous !== (side === "left" ? "left" : "right")) schedulePublishCompactHitAreas();
}

let compactDrag = null;
let suppressCompactClick = false;
let fullDrag = null;
let compactDragMoveFrame = 0;
let compactDragPendingPoint = null;
let fullDragMoveFrame = 0;
let fullDragPendingPoint = null;
let suppressProjectClick = false;
let suppressProjectClickTimer = null;
let edgePointerActive = false;
const EDGE_HIT_PADDING = 5;

function setEdgePointerActive(active) {
  const next = state.windowMode === "edge" && Boolean(active);
  if (edgePointerActive === next) return;
  edgePointerActive = next;
  $("#edgeMode").classList.toggle("edge-hit-active", next);
  window.widget.setEdgePointerActive(next);
}

function animateEdgeDrop() {
  const edge = $("#edgeMode");
  edge.classList.remove("edge-drop");
  void edge.offsetWidth;
  edge.classList.add("edge-drop");
  setTimeout(() => edge.classList.remove("edge-drop"), 620);
}

function updateEdgePointerHit(event) {
  if (state.windowMode !== "edge") return;
  if (compactDrag) {
    setEdgePointerActive(true);
    return;
  }
  const inside = (rect) => event.clientX >= rect.left - EDGE_HIT_PADDING
    && event.clientX <= rect.right + EDGE_HIT_PADDING
    && event.clientY >= rect.top - EDGE_HIT_PADDING
    && event.clientY <= rect.bottom + EDGE_HIT_PADDING;
  // The slime that peeks out above a hovered line stays reachable while the line is lit.
  const hit = inside($("#edgeMode .edge-line").getBoundingClientRect())
    || (edgePointerActive && inside($("#edgeToOrbButton").getBoundingClientRect()));
  setEdgePointerActive(hit);
}

function suppressBrandClickAfterDrag() {
  suppressProjectClick = true;
  clearTimeout(suppressProjectClickTimer);
  suppressProjectClickTimer = setTimeout(() => { suppressProjectClick = false; }, 1200);
}

function syncRunningControls(running) {
  const stopping = Boolean(state.selectedSessionId && state.cancelBusySessionId === state.selectedSessionId);
  const signature = JSON.stringify([Boolean(running), stopping]);
  if (signature === state.runningControlsSignature) return false;
  state.runningControlsSignature = signature;
  $("#chatForm").classList.toggle("has-running", Boolean(running));
  const button = $("#cancelButton");
  button.hidden = !running;
  button.disabled = stopping;
  button.title = stopping ? "Stopping current turn…" : "Stop current turn";
  button.setAttribute("aria-label", button.title);
  return true;
}

function canStartFullDrag(event) {
  if (event.currentTarget?.id === "collapseHandle" && event.target.closest?.("#collapseHandle")) return true;
  const titlebar = event.currentTarget;
  if (!titlebar?.classList?.contains("titlebar") || !event.target.closest?.(".titlebar")) return false;
  if (event.target.closest(".tabs, .window-actions, .picker, #headerUpdateButton")) return false;
  const interactive = event.target.closest("button, a, input, textarea, select, summary, [role='button'], [role='tab'], [role='menuitem'], [contenteditable='true']");
  return !interactive || Boolean(interactive.closest("#avatarButton, #projectLink"));
}

function beginFullDrag(event) {
  if (event.button !== 0 || state.platformPresentation?.positionAvailable === false || !canStartFullDrag(event)) return;
  fullDrag = {
    target: event.currentTarget,
    // Pointer capture retargets the follow-up click to the capturing element, so a
    // tap on a child button never reaches that button's own click handler. Remember
    // where the gesture started and resolve the tap in endFullDrag instead.
    origin: event.target,
    pointerId: event.pointerId,
    startX: event.screenX,
    startY: event.screenY,
    moved: false,
  };
  event.currentTarget.setPointerCapture?.(event.pointerId);
  window.widget.beginFullDrag({ x: event.screenX, y: event.screenY });
}

function scheduleFullDragMove(point) {
  fullDragPendingPoint = point;
  if (fullDragMoveFrame) return;
  fullDragMoveFrame = requestAnimationFrame(() => {
    fullDragMoveFrame = 0;
    const next = fullDragPendingPoint;
    fullDragPendingPoint = null;
    if (next && fullDrag) window.widget.moveFullDrag(next);
  });
}

function flushFullDragMove() {
  if (fullDragMoveFrame) cancelAnimationFrame(fullDragMoveFrame);
  fullDragMoveFrame = 0;
  const next = fullDragPendingPoint;
  fullDragPendingPoint = null;
  if (next && fullDrag) window.widget.moveFullDrag(next);
}

function moveFullDrag(event) {
  if (!fullDrag || fullDrag.pointerId !== event.pointerId) return;
  if (!fullDrag.moved && Math.hypot(event.screenX - fullDrag.startX, event.screenY - fullDrag.startY) < 4) return;
  fullDrag.moved = true;
  suppressBrandClickAfterDrag();
  event.preventDefault();
  scheduleFullDragMove({ x: event.screenX, y: event.screenY });
}

function endFullDrag(event) {
  if (!fullDrag || fullDrag.pointerId !== event.pointerId) return;
  const moved = fullDrag.moved;
  const origin = fullDrag.origin;
  fullDrag.target.releasePointerCapture?.(event.pointerId);
  flushFullDragMove();
  fullDrag = null;
  if (moved) {
    event.preventDefault();
    suppressBrandClickAfterDrag();
  } else if (event.type !== "pointercancel") {
    activateBrandTarget(origin);
  }
  window.widget.endFullDrag().catch(() => null);
}

// A tap that never turned into a drag still has to do what the button says.
function activateBrandTarget(origin) {
  if (!origin || typeof origin.closest !== "function") return;
  if (origin.closest("#collapseHandle")) setWindowMode(state.platformPresentation?.edgeAvailable === false ? "orb" : "edge");
  else if (origin.closest("#avatarButton")) setWindowMode("orb");
  else if (origin.closest("#projectLink")) toggleChatList();
}

// The title names the open chat, and a tap on it is the way to the others and back.
function toggleChatList() {
  setTab(state.tab === "agents" ? "chat" : "agents");
}

// The header and the window (Alt+Tab, the taskbar) carry the open chat's name; with no chat
// open they carry the product's, and its version beside it.
function renderHeaderTitle() {
  const name = String(selectedSessionRow()?.title || "").trim();
  const title = $("#headerTitle");
  const text = name || "Agent Deck";
  if (title.textContent !== text) title.textContent = text;
  const brand = $(".brand");
  if (brand.classList.contains("has-chat") !== Boolean(name)) brand.classList.toggle("has-chat", Boolean(name));
  const hint = name ? `${name} · show all chats` : "Show all chats";
  const link = $("#projectLink");
  if (link.title !== hint) { link.title = hint; link.setAttribute("aria-label", hint); }
  const windowTitle = name ? `${name} · Agent Deck` : "NeoXider Agent Deck";
  if (document.title !== windowTitle) document.title = windowTitle;
}

// Avatar mode is dragged BY THE CIRCLE, not by the 172x128 window around it. Treating the
// whole window as a drag handle meant a click anywhere near the avatar picked the widget up,
// including the transparent space the user was aiming past. Edge mode keeps the old rule:
// its window is one thin line with nothing else in it.
function compactDragHandle(target) {
  if (!target || typeof target.closest !== "function") return null;
  if (state.windowMode === "orb") return target.closest("#orbRestore");
  return target.closest("#orbStatus, #orbHistoryButton") ? null : target;
}

function beginCompactDrag(event) {
  if (event.button !== 0 || state.platformPresentation?.positionAvailable === false) return;
  if (!compactDragHandle(event.target)) return;
  compactDrag = {
    target: event.currentTarget,
    pointerId: event.pointerId,
    startX: event.screenX,
    startY: event.screenY,
    moved: false,
    nativeStarted: false,
  };
}

function scheduleCompactDragMove(point) {
  compactDragPendingPoint = point;
  if (compactDragMoveFrame) return;
  compactDragMoveFrame = requestAnimationFrame(() => {
    compactDragMoveFrame = 0;
    const next = compactDragPendingPoint;
    compactDragPendingPoint = null;
    if (next && compactDrag) window.widget.moveCompactDrag(next);
  });
}

function flushCompactDragMove() {
  if (compactDragMoveFrame) cancelAnimationFrame(compactDragMoveFrame);
  compactDragMoveFrame = 0;
  const next = compactDragPendingPoint;
  compactDragPendingPoint = null;
  if (next && compactDrag) window.widget.moveCompactDrag(next);
}

function moveCompactDrag(event) {
  if (!compactDrag || compactDrag.pointerId !== event.pointerId) return;
  const dx = event.screenX - compactDrag.startX;
  const dy = event.screenY - compactDrag.startY;
  if (!compactDrag.moved && Math.hypot(dx, dy) < 4) return;
  if (!compactDrag.nativeStarted) {
    compactDrag.nativeStarted = true;
    compactDrag.moved = true;
    compactDrag.target.setPointerCapture?.(event.pointerId);
    window.widget.beginCompactDrag({ x: compactDrag.startX, y: compactDrag.startY });
    document.body.classList.add("compact-dragging");
    publishPetContext();
  }
  event.preventDefault();
  leanCompactDrag(event.movementX);
  scheduleCompactDragMove({ x: event.screenX, y: event.screenY });
}

// Carried, the avatar leans into the pull by how fast the pointer moves sideways, and
// straightens up as soon as the pointer rests. movementX, not screenX: the window moves under
// the pointer on every frame, so screen positions read here wobble.
let compactDragLeanTimer = 0;
function leanCompactDrag(movementX) {
  const lean = Math.max(-14, Math.min(14, (Number(movementX) || 0) * 1.1));
  const orb = $("#orbRestore");
  orb?.style.setProperty("--drag-lean", `${lean.toFixed(1)}deg`);
  clearTimeout(compactDragLeanTimer);
  compactDragLeanTimer = setTimeout(() => orb?.style.setProperty("--drag-lean", "0deg"), 90);
}

// Set down, the avatar lands as the window finishes gliding to its edge: a squash, a
// stretch and a ring of light.
const ORB_LANDING_DELAY_MS = 150;
function animateOrbLanding() {
  if (prefersReducedMotion() || state.windowMode !== "orb") return;
  const orb = $("#orbRestore");
  orb.classList.add("orb-landing");
  setTimeout(() => orb.classList.remove("orb-landing"), 720);
}

async function endCompactDrag(event) {
  if (!compactDrag || compactDrag.pointerId !== event.pointerId) return;
  const moved = compactDrag.moved;
  const nativeStarted = compactDrag.nativeStarted;
  const target = compactDrag.target;
  if (nativeStarted) flushCompactDragMove();
  compactDrag = null; // lostpointercapture may fire synchronously when capture is released.
  document.body.classList.remove("compact-dragging");
  $("#orbRestore")?.style.setProperty("--drag-lean", "0deg");
  publishPetContext();
  if (nativeStarted) target.releasePointerCapture?.(event.pointerId);
  // The click event fires synchronously right after pointerup, long before this IPC
  // round trip resolves. Arming the guard after the await let every drag release
  // fall through to the click handler and restore the full widget.
  if (moved) {
    event.preventDefault();
    suppressCompactClick = true;
  }
  if (!nativeStarted) return;
  const result = await window.widget.endCompactDrag().catch(() => null);
  if (result?.side) applyCompactSide(result.side);
  if (state.windowMode === "edge") {
    setEdgePointerActive(false);
    animateEdgeDrop();
  } else if (state.windowMode === "orb" && !result?.petDrop) {
    // A pet let go in the open lands on the taskbar instead (its own "land").
    setTimeout(animateOrbLanding, ORB_LANDING_DELAY_MS);
  }
  setTimeout(() => { suppressCompactClick = false; }, 0);
}

function initials(title) {
  return String(title || "AI").split(/\s+/).slice(0, 2).map((part) => part[0] || "").join("").toUpperCase();
}

// Background tasks are Harness subagents running under a session. The card used to spell
// out "2 subagents" — the roster size, including children that had already finished — which
// spent most of a narrow card's width to say something that was often no longer true. What
// is worth knowing at a glance is how many are working right now, so that is all it says.
function activeBackgroundTasks(session) {
  return (session?.subagents || []).filter((child) => child.kind === "child" && child.activity === "running").length;
}

function subagentCount(session) {
  return (session?.subagents || []).filter((child) => child?.kind === "child").length;
}

// The chip above the conversation and the panel it opens live in tasks-panel.js: subagents
// and background jobs, each subagent openable as a chat of its own.
function renderSubagentCount(session) {
  globalThis.renderTasksChip?.(session);
}

function applyBackgroundTaskCount(node, count) {
  if (!node) return;
  // Written into the <b>, never onto the wrapper: textContent on the wrapper would delete
  // the icon beside it, and the icon is what makes a bare number mean anything.
  const value = node.querySelector("b");
  const text = String(count);
  if (value && value.textContent !== text) value.textContent = text;
  if (node.classList.contains("visible") !== (count > 0)) node.classList.toggle("visible", count > 0);
  const title = count ? `${count} background task${count === 1 ? "" : "s"} running` : "";
  if (node.title !== title) node.title = title;
  if (node.getAttribute("aria-label") !== title) node.setAttribute("aria-label", title);
}

function contextPressure(session) {
  const pressure = session?.projections?.values?.contextPressure;
  if (!pressure) return null;
  const used = Number(pressure.projectedTokens ?? pressure.pressureTokens);
  const total = Number(pressure.contextWindow);
  if (!Number.isFinite(used) || !Number.isFinite(total) || total <= 0) return null;
  return { used, total, percent: Math.max(0, Math.min(100, (used / total) * 100)) };
}

function formatTokens(value) {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}m`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(value >= 10_000 ? 0 : 1)}k`;
  return String(Math.round(value));
}

// The Harness reports tokens and never money, so a session's spend is derived here, each
// model's tokens at that model's list price (spend-ledger.js keeps the split per chat).
const spendLedger = (() => {
  let storage = null;
  try { storage = globalThis.localStorage || null; } catch {}
  try { return globalThis.spendLedger?.createSpendLedger({ storage }) || null; } catch { return null; }
})();

function spendLedgerBreakdown(session) {
  try { return spendLedger?.breakdown(session?.sessionId) || null; } catch { return null; }
}

function observeSpend(sessions) {
  if (!spendLedger || !Array.isArray(sessions)) return;
  for (const session of sessions) {
    try { spendLedger.observe(session?.sessionId, session); } catch {}
  }
}

function noteHistoryUsage(sessionId, view) {
  if (!spendLedger || !sessionId || !view?.usage) return;
  const session = state.dashboard?.sessions?.find((item) => item.sessionId === sessionId);
  try {
    if (spendLedger.applyHistory(sessionId, view.usage, session) && state.selectedSessionId === sessionId) {
      state.contextSignature = "";
      renderContext();
    }
  } catch {}
}

function sessionSpend(session) {
  const pricing = globalThis.modelPricing;
  if (!pricing || !session) return null;
  try {
    return pricing.sessionSpend(session, spendLedgerBreakdown(session));
  } catch {
    return null;
  }
}

// A chat with its subagents: Harness counts their tokens in their own logs, not in the chat's
// (model-pricing.js treeSpend).
function sessionTreeSpend(session) {
  const pricing = globalThis.modelPricing;
  if (!pricing?.treeSpend || !session) return null;
  try {
    return pricing.treeSpend(session, spendLedgerBreakdown(session));
  } catch {
    return null;
  }
}

// The figure a chat shows: with its subagents once any of them has a price, else its own.
function chatSpendAmount(spend, tree) {
  if (spend?.unpriced?.length && !tree?.total && !spend.total) return "Partial";
  if (tree?.subagents.priced && !tree.total && spend?.free && tree.subagents.count === tree.subagents.priced) return "free";
  if (tree?.subagents.priced) return `~${globalThis.modelPricing.formatUsd(tree.total)}`;
  return spend ? spendAmount(spend) : "";
}

function subagentSpendLabel(tree) {
  const { count, priced, total } = tree.subagents;
  const unpriced = count - priced;
  return `${priced} subagent${priced === 1 ? "" : "s"} ~${globalThis.modelPricing.formatUsd(total)}${unpriced > 0 ? ` (${unpriced} without a list price)` : ""}`;
}

function spendAmount(spend) {
  const pricing = globalThis.modelPricing;
  if (spend?.free) return "free";
  return spend && pricing ? `~${pricing.formatUsd(spend.total)}` : "";
}

function spendBreakdown(spend) {
  const pricing = globalThis.modelPricing;
  if (!spend || !pricing) return "";
  const { tokens, cost } = spend;
  const count = pricing.groupDigits;
  // More than one model, or a part priced at a guessed model: name each model and its share.
  if (Array.isArray(spend.models) && (spend.models.length > 1 || spend.approximate || spend.unpriced?.length)) {
    const rows = spend.models.map((model) => `${model.requestedModel || model.model}${model.approximate ? " (earlier usage, model assumed)" : ""} ~${pricing.formatUsd(model.total)} · ${count(model.tokens.input + model.tokens.output + model.tokens.cacheRead + model.tokens.cacheWrite)} tokens`);
    if (spend.unpriced?.length) rows.push(`no list price: ${[...new Set(spend.unpriced)].join(", ")}`);
    return `Each model at its own list price · ${rows.join(" · ")}`;
  }
  if (spend.free) return `${spend.requestedModel || spend.model} · no API charge · input ${count(tokens.input)} · output ${count(tokens.output)}`;
  return [
    spend.listModel ? `${spend.requestedModel} runs locally, priced as ${spend.listModel} at list prices` : `${spend.requestedModel || spend.model} at list prices`,
    `input ${count(tokens.input)} · $${cost.input.toFixed(4)}`,
    `output ${count(tokens.output)} · $${cost.output.toFixed(4)}`,
    `cache read ${count(tokens.cacheRead)} · $${cost.cacheRead.toFixed(4)}`,
    `cache write ${count(tokens.cacheWrite)} · $${cost.cacheWrite.toFixed(4)}`,
  ].join(" · ");
}

function renderSessionSpend(spend, tree = null) {
  const node = $("#sessionSpend");
  if (!node) return;
  const withSubagents = Boolean(tree?.subagents.priced);
  const visible = Boolean(tree?.total > 0 || spend?.total > 0 || spend?.free || spend?.unpriced?.length);
  node.hidden = !visible;
  if (node.classList.contains("visible") !== visible) node.classList.toggle("visible", visible);
  if (!visible) {
    if (node.textContent) node.textContent = "";
    if (node.title) node.title = "";
    return;
  }
  const amount = chatSpendAmount(spend, tree);
  if (node.textContent !== amount) node.textContent = amount;
  const details = withSubagents
    ? `Spend with subagents ${amount} · this chat ${spend ? spendAmount(spend) : "has no list price"} · ${subagentSpendLabel(tree)}${spend ? ` · ${spendBreakdown(spend)}` : ""}`
    : `Session spend ${amount} · ${spendBreakdown(spend)}`;
  if (node.title !== details) node.title = details;
  if (node.getAttribute("aria-label") !== details) node.setAttribute("aria-label", details);
}

function renderContext() {
  const session = selectedSessionRow();
  renderSubagentCount(session);
  const pressure = contextPressure(session);
  const tree = sessionTreeSpend(session);
  const spend = tree?.own;
  const spendText = chatSpendAmount(spend, tree);
  const signature = JSON.stringify([
    state.selectedSessionId,
    pressure ? Math.round(pressure.used) : null,
    pressure ? Math.round(pressure.total) : null,
    pressure ? Math.round(pressure.percent) : null,
    spend ? Math.round(spend.total * 100) : null,
    tree ? Math.round(tree.total * 100) : null,
    session?.projections?.values?.tokenUsage,
    spendText,
  ]);
  if (signature === state.contextSignature) return false;
  state.contextSignature = signature;
  renderSessionSpend(spend, tree);
  const spendSuffix = spendText ? ` · session spend ${spendText}` : "";
  const meter = $("#contextMeter");
  meter.classList.remove("high", "critical");
  meter.classList.toggle("unavailable", !pressure);
  $("#chatForm").classList.toggle("context-unavailable", !pressure);
  if (!pressure) {
    meter.style.setProperty("--context", "0");
    $("#contextArc").style.strokeDashoffset = "97.39";
    $("#contextValue").textContent = "0%";
    meter.title = `Context usage unavailable${spendSuffix}`;
    meter.setAttribute("aria-valuenow", "0");
    meter.setAttribute("aria-valuetext", `Context usage unavailable, 0%${spendText ? `, session spend ${spendText}` : ""}`);
    return true;
  }
  const rounded = Math.round(pressure.percent);
  meter.style.setProperty("--context", String(rounded));
  $("#contextArc").style.strokeDashoffset = String(97.39 * (1 - rounded / 100));
  $("#contextValue").textContent = `${rounded}%`;
  meter.title = `Context: ${formatTokens(pressure.used)} / ${formatTokens(pressure.total)} tokens${spendSuffix}`;
  meter.setAttribute("aria-valuenow", String(rounded));
  meter.setAttribute("aria-valuetext", `Context usage ${rounded}%, ${formatTokens(pressure.used)} of ${formatTokens(pressure.total)} tokens${spendText ? `, session spend ${spendText}` : ""}`);
  meter.classList.toggle("high", rounded >= 70 && rounded < 90);
  meter.classList.toggle("critical", rounded >= 90);
  if (chatTooltipOwner === meter) showChatTooltip(meter);
  return true;
}

// Newest activity first inside every group, pinned chats on top, the way DSH's own sidebar
// reads; chats being deleted are gone already (session-actions.js).
function groupedSessions(selectedSessionId = state.selectedSessionId) {
  return window.sessionGroups.groupSessions(
    state.dashboard?.sessions || [],
    state.dashboard?.workspaces || state.workspaces || [],
    globalThis.hiddenSessionIds?.() || state.dashboard?.archivedSessionIds || [],
    selectedSessionId,
    { order: "recent", pinnedSessionIds: globalThis.pinnedSessionIds?.() || [] },
  );
}

function visibleSessions(selectedSessionId = state.selectedSessionId) {
  return groupedSessions(selectedSessionId).flatMap((group) => group.sessions);
}

// Null-safe because the chat clock asks about the selected session, and Chat can be open
// with no session at all — every other caller holds a real one from the dashboard list.
function sessionAgentState(session) {
  return ["working", "error"].includes(session?.state) ? session.state : (session?.running ? "working" : "idle");
}

// "How long has it been working?" is the first thing anyone asks a list of running agents,
// and the widget made them guess. Below a minute the seconds matter; past an hour they do
// not, so they are dropped rather than shown ticking at the end of a long number.
function formatWorkDuration(ms) {
  const total = Math.max(0, Math.round(Number(ms) || 0) / 1000);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = Math.floor(total % 60);
  if (hours) return `${hours}h ${String(minutes).padStart(2, "0")}m`;
  if (minutes) return `${minutes}m ${String(seconds).padStart(2, "0")}s`;
  return `${seconds}s`;
}

// The elapsed clock is written straight into the node and deliberately left out of every
// render signature: a value that changes every second would otherwise rebuild the whole
// session list once a second, and nothing else on the card has changed.
function applySessionTime(node, session) {
  if (!node) return;
  const runningSince = Number(session?.runningSince);
  const live = sessionAgentState(session) === "working" && Number.isFinite(runningSince) && runningSince > 0;
  const lastRun = Number(session?.lastRunMs);
  const since = live ? String(runningSince) : "";
  if (node.dataset.runningSince !== since) node.dataset.runningSince = since;
  if (node.classList.contains("running") !== live) node.classList.toggle("running", live);
  const completed = Number.isFinite(lastRun) && lastRun > 0;
  const text = live ? formatWorkDuration(Date.now() - runningSince) : completed ? formatWorkDuration(lastRun) : "";
  const title = live ? "Time on the current turn" : completed ? "Duration of the last turn" : "";
  if (node.textContent !== text) node.textContent = text;
  if (node.title !== title) node.title = title;
}

function refreshSessionTimers() {
  const now = Date.now();
  let live = 0;
  for (const node of $$("[data-running-since]")) {
    const since = Number(node.dataset.runningSince);
    if (!Number.isFinite(since) || since <= 0) continue;
    live += 1;
    const text = formatWorkDuration(now - since);
    if (node.textContent !== text) node.textContent = text;
  }
  return live;
}

// One interval for the whole list, and only while something is actually running.
function scheduleSessionTimers() {
  const live = refreshSessionTimers();
  if (live && !state.sessionTimerTick) {
    state.sessionTimerTick = setInterval(() => {
      if (!refreshSessionTimers()) scheduleSessionTimers();
    }, 1000);
  } else if (!live && state.sessionTimerTick) {
    clearInterval(state.sessionTimerTick);
    state.sessionTimerTick = null;
  }
  return live;
}

function updateSessionCard(card, session) {
  const agentState = sessionAgentState(session);
  card.dataset.sessionId = session.sessionId;
  card.className = `session-card state-${agentState}${session.sessionId === state.selectedSessionId ? " selected" : ""}`;
  card.tabIndex = 0;
  card.setAttribute("role", "button");
  card.setAttribute("aria-label", `Open ${session.title || "New session"}`);
  const background = activeBackgroundTasks(session);
  const pressure = contextPressure(session);
  const tree = sessionTreeSpend(session);
  const spend = tree?.own;
  card.querySelector(".agent-avatar").className = `agent-avatar ${agentState}`;
  card.querySelector(".agent-avatar img").src = AVATARS[agentState] || AVATARS.idle;
  card.querySelector(".session-name").textContent = session.title || "New session";
  const spendText = chatSpendAmount(spend, tree);
  card.querySelector(".session-meta-text").textContent = `${agentState}${pressure ? ` · ${Math.round(pressure.percent)}% ctx` : ""}${spendText ? ` · ${spendText}` : ""}`;
  applyBackgroundTaskCount(card.querySelector(".session-background"), background);
  applySessionTime(card.querySelector(".session-time"), session);
  const status = card.querySelector(".session-state");
  // A chat stopped on a question says so: the agent is waiting on the user, not working.
  const asking = hasPendingQuestion(session.sessionId);
  card.classList.toggle("asking", asking);
  // A chat whose saved log DSH refuses to read would otherwise sit there looking idle.
  const unreadable = !asking && session.unreadable === true;
  status.className = asking ? "session-state asking" : unreadable ? "session-state unreadable" : `session-state ${agentState}`;
  status.textContent = asking ? "question" : unreadable ? "unreadable" : agentState;
  status.title = unreadable ? "DSH cannot read this chat's saved log. Nothing was deleted; open it for details." : "";
  globalThis.syncSessionCardActions?.(card, session);
}

function createSessionCard(session) {
  const card = document.createElement("div");
  const avatar = document.createElement("div");
  avatar.className = "agent-avatar";
  const avatarImage = document.createElement("img");
  avatarImage.alt = "";
  avatar.append(avatarImage);
  const main = document.createElement("div");
  main.className = "session-main";
  const name = document.createElement("div");
  name.className = "session-name";
  const meta = document.createElement("div");
  meta.className = "session-meta";
  const metaText = document.createElement("span");
  metaText.className = "session-meta-text";
  const metaTime = document.createElement("span");
  metaTime.className = "session-time";
  const metaBackground = document.createElement("span");
  metaBackground.className = "session-background";
  metaBackground.append(createIcon("agents"), document.createElement("b"));
  meta.append(metaText, metaTime, metaBackground);
  main.append(name, meta);
  const status = document.createElement("div");
  status.className = "session-state";
  card.append(avatar, main, status);
  const activate = () => selectSession(card.dataset.sessionId, true);
  card.addEventListener("click", activate);
  card.addEventListener("keydown", (event) => {
    if (!["Enter", " "].includes(event.key)) return;
    event.preventDefault();
    activate();
  });
  globalThis.attachSessionCardActions?.(card);
  updateSessionCard(card, session);
  return card;
}

function toggleSessionGroup(groupKey) {
  if (groupKey === "recent" && globalThis.setRecentSessionsOpen) setRecentSessionsOpen(state.collapsedSessionGroupKeys.has("recent"));
  else if (state.collapsedSessionGroupKeys.has(groupKey)) state.collapsedSessionGroupKeys.delete(groupKey);
  else state.collapsedSessionGroupKeys.add(groupKey);
  state.sessionListSignature = "";
  renderSessions();
  renderSessionToolbar();
}

function createSessionGroup(group, { picker = false } = {}) {
  const wrapper = document.createElement("section");
  const heading = document.createElement("div");
  heading.className = "session-group-heading";
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "session-group-toggle";
  toggle.append(createIcon(group.recent ? "clock" : "folder"));
  const label = document.createElement("span");
  const count = document.createElement("small");
  toggle.append(label, count, createIcon("chevron", "ui-icon session-group-chevron"));
  toggle.addEventListener("click", () => toggleSessionGroup(wrapper.dataset.groupKey));
  const add = document.createElement("button");
  add.type = "button";
  add.className = "session-group-add";
  add.append(createIcon("plus"));
  add.addEventListener("click", async () => {
    closePickers();
    await createNewSession({ workspaceId: wrapper.dataset.workspaceId || null });
  });
  heading.append(toggle);
  if (!group.recent) heading.append(add);
  const body = document.createElement("div");
  body.className = "session-group-items";
  wrapper.append(heading, body);
  updateSessionGroup(wrapper, group, { picker });
  return { wrapper, body };
}

function updateSessionGroup(wrapper, group, { picker = false } = {}) {
  const collapsed = state.collapsedSessionGroupKeys.has(group.key);
  wrapper.className = `session-group${picker ? " picker-session-group" : ""}${group.recent ? " recent-session-group" : ""}${collapsed ? " collapsed" : ""}`;
  wrapper.dataset.groupKey = group.key;
  wrapper.dataset.workspaceId = group.workspaceId || "";
  wrapper.setAttribute("role", "group");
  wrapper.setAttribute("aria-label", group.label);
  const toggle = wrapper.querySelector(".session-group-toggle");
  toggle.title = `${collapsed ? "Expand" : "Collapse"} ${group.label}`;
  toggle.setAttribute("aria-expanded", String(!collapsed));
  const label = toggle.querySelector("span");
  label.textContent = group.label;
  label.title = group.path || group.label;
  toggle.querySelector("small").textContent = String(group.sessions.length);
  const add = wrapper.querySelector(".session-group-add");
  if (add) {
    add.title = group.workspaceId ? `New session in ${group.label}` : "New ungrouped session";
    add.setAttribute("aria-label", add.title);
  }
  wrapper.querySelector(".session-group-items").hidden = collapsed;
}

function sessionGroupElements(root) {
  return [...root.children].filter((element) => element.classList.contains("session-group"));
}

function canPatchSessionGroups(root, groups, { picker = false } = {}) {
  const wrappers = sessionGroupElements(root);
  if (wrappers.length !== groups.length) return false;
  return groups.every((group, index) => {
    const wrapper = wrappers[index];
    if (wrapper.dataset.groupKey !== group.key || wrapper.classList.contains("picker-session-group") !== picker) return false;
    const items = [...wrapper.querySelector(".session-group-items").children];
    return items.length === group.sessions.length && group.sessions.every((session, itemIndex) => {
      const item = items[itemIndex];
      return (picker ? item.dataset.optionKey : item.dataset.sessionId) === session.sessionId;
    });
  });
}

function renderSessions() {
  state.liveSessionListDirty = false;
  // Every refresh lands here; the preset chip reads the selected chat's row (preset-picker.js).
  globalThis.renderPresetButton?.();
  const root = $("#sessions");
  const recent = globalThis.recentSessionGroup?.() || null;
  const groups = recent ? [recent, ...groupedSessions()] : groupedSessions();
  const signature = JSON.stringify([
    Boolean(state.dashboard?.harness),
    state.selectedSessionId,
    globalThis.pinnedSessionIds?.() || [],
    [...state.collapsedSessionGroupKeys].sort(),
    ...groups.map((group) => [group.key, group.label, group.path, ...group.sessions.map((session) => {
      const pressure = contextPressure(session);
      return [session.sessionId, session.title || "", sessionAgentState(session), activeBackgroundTasks(session), pressure ? Math.round(pressure.percent) : null, hasPendingQuestion(session.sessionId), session.unreadable === true];
    })]),
  ]);
  if (signature === state.sessionListSignature && root.childElementCount) return false;
  state.sessionListSignature = signature;
  if (!state.dashboard?.harness) {
    root.replaceChildren();
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "Start Harness to load sessions.";
    root.append(empty);
    return true;
  }
  if (canPatchSessionGroups(root, groups)) {
    sessionGroupElements(root).forEach((wrapper, groupIndex) => {
      const group = groups[groupIndex];
      updateSessionGroup(wrapper, group);
      [...wrapper.querySelector(".session-group-items").children].forEach((card, sessionIndex) => updateSessionCard(card, group.sessions[sessionIndex]));
    });
    scheduleSessionTimers();
    return true;
  }
  const before = globalThis.captureSessionCardPositions?.(root);
  root.replaceChildren();
  for (const group of groups) {
    const { wrapper, body } = createSessionGroup(group);
    group.sessions.forEach((session) => {
      const card = createSessionCard(session);
      card.dataset.flipKey = `${group.key}|${session.sessionId}`;
      body.append(card);
    });
    root.append(wrapper);
  }
  globalThis.playSessionCardFlip?.(root, before);
  scheduleSessionTimers();
  return true;
}

function renderSessionToolbar() {
  const selected = state.dashboard?.sessions?.find(session => session.sessionId === state.selectedSessionId);
  const button = $("#openSessionButton");
  if (button.disabled !== !state.selectedSessionId) button.disabled = !state.selectedSessionId;
  const title = selected
    ? `Open ${selected.title || "current session"} in DeepSeek Harness`
    : "Select a session in Agents to open it in DeepSeek Harness";
  if (button.title !== title) button.title = title;
  renderHeaderTitle();
}

function modelSelectionValue(selection) {
  return selection ? JSON.stringify({ provider: selection.provider, model: selection.model }) : "";
}

function effectiveModelSelection() {
  return state.automaticModelRoute ? null : state.pendingSelection || state.modelCatalog?.current || null;
}

function selectedModelDefinition() {
  const selection = effectiveModelSelection();
  if (!selection) return null;
  const group = state.modelCatalog?.groups?.find((item) => item.id === selection.provider);
  return group?.models?.find((item) => item.id === selection.model) || null;
}

function reasoningIntensity(index, count) {
  if (count < 2 || index < 0) return "normal";
  if (index === count - 1) return "peak";
  return index === count - 2 ? "deep" : "normal";
}

// Choosing the top effort is worth one moment of light: a burst from the slider's handle and a
// flash behind the chip's label. It plays when the level changes into the top one, never when a
// render merely shows it again, and not at all with Motion effects off or reduced motion on.
// The menu is rebuilt when the choice is saved, part-way through the burst, so the new track
// picks it up where the old one was instead of cutting it off or starting it again.
const EFFORT_BURST_MS = 760;
const effortBurstTimers = new WeakMap();
let effortTrackBurstAt = -Infinity;
function playEffortBurst(node, startedAt = performance.now()) {
  if (prefersReducedMotion() || performance.now() - startedAt >= EFFORT_BURST_MS) return;
  clearTimeout(effortBurstTimers.get(node));
  node.classList.remove("effort-burst");
  requestAnimationFrame(() => {
    const elapsed = performance.now() - startedAt;
    if (elapsed >= EFFORT_BURST_MS || !node.isConnected) return;
    node.style.setProperty("--burst-delay", `${-Math.round(elapsed)}ms`);
    node.classList.add("effort-burst");
    effortBurstTimers.set(node, setTimeout(() => {
      node.classList.remove("effort-burst");
      node.style.removeProperty("--burst-delay");
    }, EFFORT_BURST_MS - elapsed));
  });
}

function createReasoningStars() {
  const field = document.createElement("span");
  field.className = "reasoning-starfield";
  field.setAttribute("aria-hidden", "true");
  for (let index = 0; index < 6; index++) field.append(document.createElement("i"));
  return field;
}

// The chip's moving lights (appearance.css): a wash for the penultimate effort, a rim for the
// top one. Each is a clip box whose strips the compositor slides.
function createReasoningChipLights() {
  return ["reasoning-wash", "reasoning-rim"].map((name) => {
    const light = document.createElement("span");
    light.className = name;
    light.setAttribute("aria-hidden", "true");
    return light;
  });
}

function renderReasoning() {
  const model = selectedModelDefinition();
  const efforts = model?.reasoning?.efforts || [];
  const selectedId = effectiveModelSelection()?.reasoningEffort || "";
  const selectedEffort = efforts.find((effort) => effort.id === selectedId);
  const autoLabel = model?.reasoning?.defaultEffort ? `Auto · ${model.reasoning.defaultEffort}` : "Auto";
  $("#reasoningButtonText").textContent = selectedEffort?.name || selectedEffort?.id || autoLabel;
  $("#reasoningButton").disabled = false;
  if (!$("#reasoningButton").querySelector(".reasoning-starfield")) $("#reasoningButton").prepend(...createReasoningChipLights(), createReasoningStars());
  $("#reasoningModelName").textContent = model?.name || model?.id || "Choose model";
  const currentEffortIndex = efforts.findIndex(effort => effort.id === (selectedId || model?.reasoning?.defaultEffort));
  $("#reasoningButton").dataset.intensity = reasoningIntensity(currentEffortIndex, efforts.length);
  const root = $("#reasoningOptions");
  const missing = !model && !modelCount() ? state.modelLoadState : null;
  const signature = JSON.stringify([effectiveModelSelection()?.provider, model?.id, model?.name, efforts, selectedId, autoLabel, missing]);
  if (root.dataset.signature === signature) return;
  root.dataset.signature = signature;
  root.replaceChildren();
  const heading = document.createElement("div");
  heading.className = "reasoning-heading";
  const copy = document.createElement("button");
  copy.type = "button"; copy.className = "reasoning-model"; copy.title = "Choose model";
  copy.addEventListener("click", event => {
    event.stopPropagation(); openModelPicker({ retry: true });
  });
  copy.setAttribute("aria-label", "Choose model");
  const title = document.createElement("strong");
  const subtitle = document.createElement("small");
  subtitle.textContent = missing === "error" ? "Click to retry" : model?.name || model?.id || "Model";
  const reset = document.createElement("button");
  reset.type = "button";
  reset.className = "reasoning-reset";
  reset.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 5v5h-5M20 10a8 8 0 1 0 .2 4"/></svg>';
  reset.title = "Reset to Auto";
  reset.setAttribute("aria-label", "Reset reasoning to Auto");
  reset.disabled = efforts.length === 0;
  const emblem = document.createElement("span");
  emblem.className = "reasoning-emblem";
  emblem.innerHTML = '<svg class="ui-icon" aria-hidden="true"><use href="#icon-reasoning"/></svg>';
  copy.append(title, subtitle); heading.append(emblem, copy, reset);
  const range = document.createElement("input");
  range.type = "range"; range.min = "0"; range.max = String(Math.max(0, efforts.length - 1)); range.step = "1";
  range.className = "reasoning-slider";
  range.setAttribute("aria-label", "Reasoning effort");
  range.disabled = efforts.length < 2;
  range.value = String(Math.max(0, efforts.findIndex(effort => effort.id === (selectedId || model?.reasoning?.defaultEffort))));
  const paint = (automatic = false) => {
    const effort = efforts[Number(range.value)];
    const label = effort?.name || effort?.id || "Auto";
    title.textContent = efforts.length ? (automatic ? autoLabel : label)
      : missing === "error" ? "Models unavailable"
      : missing === "loading" ? "Loading models…" : "No thinking modes";
    range.setAttribute("aria-valuetext", automatic ? autoLabel : label);
    const intensity = reasoningIntensity(Number(range.value), efforts.length);
    const previousIntensity = track.dataset.intensity;
    track.dataset.intensity = intensity;
    if (intensity === "peak" && previousIntensity !== "peak") {
      if (previousIntensity) effortTrackBurstAt = performance.now();
      playEffortBurst(track, effortTrackBurstAt);
    }
    $("#reasoningMenu").dataset.intensity = intensity;
    track.style.setProperty("--effort-fill", `calc(14px + (100% - 28px) * ${efforts.length > 1 ? Number(range.value) / (efforts.length - 1) : 0})`);
    dots.querySelectorAll("i").forEach((dot, index) => {
      dot.dataset.filled = String(index < Number(range.value));
      dot.dataset.selected = String(index === Number(range.value));
    });
  };
  const choose = async id => {
    const base = effectiveModelSelection();
    if (!base) return;
    state.automaticModelRoute = false;
    state.pendingSelection = { provider: base.provider, model: base.model, ...(id ? { reasoningEffort: id } : {}) };
    const sliderFocused = document.activeElement === range;
    const wasPeak = $("#reasoningButton").dataset.intensity === "peak";
    renderReasoning(); updateControlsSummary();
    if (!wasPeak && $("#reasoningButton").dataset.intensity === "peak") playEffortBurst($("#reasoningButton"));
    if (sliderFocused) root.querySelector("input")?.focus();
    try { await applyModelSelection(); } catch (error) { showToast(error.message || "Could not change reasoning effort"); }
  };
  range.addEventListener("input", () => paint());
  range.addEventListener("change", () => { void choose(efforts[Number(range.value)]?.id); });
  reset.addEventListener("click", event => { event.stopPropagation(); void choose(""); });
  const track = document.createElement("div"); track.className = "reasoning-track";
  const dots = document.createElement("div"); dots.className = "reasoning-dots"; dots.setAttribute("aria-hidden", "true");
  for (const effort of efforts) { const dot = document.createElement("i"); dot.title = effort.name || effort.id; dots.append(dot); }
  const fill = document.createElement("div"); fill.className = "reasoning-fill"; fill.setAttribute("aria-hidden", "true");
  fill.append(createReasoningStars());
  track.hidden = efforts.length === 0;
  const modelsButton = document.createElement("button");
  modelsButton.type = "button"; modelsButton.className = "reasoning-model-choice";
  modelsButton.textContent = "Choose model";
  modelsButton.addEventListener("click", event => { event.stopPropagation(); openModelPicker({ retry: true }); });
  // The agent preset beside the model it runs with; preset-picker.js keeps its label and
  // hides it while Harness lists no presets.
  const presetButton = document.createElement("button");
  presetButton.type = "button"; presetButton.id = "reasoningPresetChoice"; presetButton.className = "reasoning-model-choice reasoning-preset-choice";
  presetButton.title = "Agent preset for new chats";
  presetButton.append(createIcon("agents"), Object.assign(document.createElement("span"), { textContent: "Preset" }), document.createElement("b"));
  presetButton.hidden = true;
  presetButton.addEventListener("click", event => { event.stopPropagation(); closePickers(); globalThis.openPresetMenu?.(); });
  track.append(fill, range, dots); root.append(heading, track, modelsButton, presetButton); paint(!selectedId);
  globalThis.renderPresetButton?.();
}

function modelDisplay(selection) {
  if (!selection) return "Automatic route";
  const group = state.modelCatalog?.groups?.find((item) => item.id === selection.provider);
  const model = group?.models?.find((item) => item.id === selection.model);
  return `${group?.name || selection.provider} · ${model?.name || selection.model}`;
}

function modelCount(catalog = state.modelCatalog) {
  return (catalog?.groups || []).reduce((total, group) => total + (group.models || []).length, 0);
}

function appendModelPickerStatus(root, kind, title, text, actions = []) {
  const status = document.createElement("div");
  status.className = `model-picker-status ${kind}`;
  const heading = document.createElement("b");
  heading.textContent = title;
  const detail = document.createElement("small");
  detail.textContent = text;
  status.append(heading, detail);
  if (actions.length) {
    const buttons = document.createElement("div");
    buttons.className = "model-picker-actions";
    for (const action of actions) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = action.label;
      button.addEventListener("click", action.onClick);
      buttons.append(button);
    }
    status.append(buttons);
  }
  root.append(status);
}

function retryModels() {
  return loadModels({ force: true });
}

function updateControlsSummary() {
  const selection = effectiveModelSelection();
  const model = selectedModelDefinition();
  let shortModel = model?.name || model?.id || selection?.model || "Auto";
  if (state.modelLoadState === "loading" && !modelCount()) shortModel = "Loading…";
  else if (["error", "ready"].includes(state.modelLoadState) && !modelCount()) shortModel = "No model";
  const effort = $("#reasoningButtonText")?.textContent || "Auto";
  $("#reasoningModelName").textContent = shortModel;
  const fullLabel = `${modelDisplay(selection)} · ${effort}`;
  $("#reasoningButton").setAttribute("aria-label", `Model and reasoning: ${fullLabel}`);
}

let expandedModelProviders = null;
function savedModelProviderExpansion() {
  if (expandedModelProviders) return expandedModelProviders;
  try {
    const values = JSON.parse(localStorage.getItem("deck.modelProviders.expanded") || "[]");
    expandedModelProviders = new Set(Array.isArray(values) ? values.filter(x => typeof x === "string" && x.length <= 128).slice(0, 64) : []);
  } catch { expandedModelProviders = new Set(); }
  return expandedModelProviders;
}

function renderModelOptions(query = "") {
  const root = $("#modelOptions");
  const statusRoot = $("#modelStatus");
  root.replaceChildren();
  statusRoot.replaceChildren();
  const catalog = state.modelCatalog;
  const selected = effectiveModelSelection();
  const normalized = query.trim().toLowerCase();
  if (state.modelLoadState === "loading") {
    if (modelCount(catalog)) appendModelPickerStatus(statusRoot, "compact", "Refreshing models", "Showing the last available list.");
    else {
      appendModelPickerStatus(statusRoot, "loading", "Loading model providers", "Reading the routes exposed by Harness…");
      return;
    }
  }
  if (state.modelLoadState === "error") {
    if (modelCount(catalog)) appendModelPickerStatus(statusRoot, "compact", "Could not refresh", "Showing saved models.", [
      { label: "Retry", onClick: retryModels },
    ]);
    else {
      appendModelPickerStatus(statusRoot, "error", "Models unavailable", "Check Harness and your provider, then retry.", [
        { label: "Retry", onClick: retryModels },
        { label: "Open Harness", onClick: () => window.widget.openHarness() },
      ]);
      return;
    }
  }
  if (!modelCount(catalog)) {
    appendModelPickerStatus(statusRoot, "empty", "No models loaded", "Load a model in LM Studio or another Harness provider, then retry.", [
      { label: "Retry", onClick: retryModels },
      { label: "Open Harness", onClick: () => window.widget.openHarness() },
    ]);
    return;
  }
  root.append(pickerOption("Automatic route", {
    selected: !selected,
    meta: "Harness",
    onSelect: async () => {
      state.automaticModelRoute = true;
      state.pendingSelection = null;
      closePickers();
      renderModels();
      await applyModelSelection();
    },
  }));
  const currentProvider = selected?.provider || catalog.current?.provider;
  const localRank = (id) => id === currentProvider ? 0 : ["lmstudio", "ollama", "local"].includes(String(id).toLowerCase()) ? 1 : 2;
  const groups = [...(catalog.groups || [])].sort((left, right) => localRank(left.id) - localRank(right.id) || String(left.name || left.id).localeCompare(String(right.name || right.id)));
  let matches = 0;
  for (const group of groups) {
    const models = (group.models || []).filter((model) => !normalized || `${group.name || group.id} ${group.id} ${model.name || model.id} ${model.id}`.toLowerCase().includes(normalized));
    if (!models.length) continue;
    const section = document.createElement("details");
    section.className = "model-provider-group"; section.dataset.provider = group.id;
    section.open = Boolean(normalized) || savedModelProviderExpansion().has(group.id);
    const heading = document.createElement("summary");
    heading.className = "picker-group";
    heading.title = group.name || group.id;
    const headingName = document.createElement("span");
    headingName.className = "model-provider-name";
    headingName.textContent = group.name || group.id;
    const headingCount = document.createElement("span");
    headingCount.className = "model-provider-count";
    headingCount.textContent = String(models.length);
    headingCount.setAttribute("aria-label", `${models.length} ${models.length === 1 ? "model" : "models"}`);
    heading.append(headingName, headingCount);
    section.append(heading); root.append(section);
    const saveExpansion = open => {
      const expanded = savedModelProviderExpansion();
      if (open) expanded.add(group.id); else expanded.delete(group.id);
      try { localStorage.setItem("deck.modelProviders.expanded", JSON.stringify([...expanded])); } catch {}
    };
    heading.addEventListener("click", event => {
      if (normalized) event.preventDefault();
      else saveExpansion(!section.open);
    });
    section.addEventListener("toggle", () => {
      if (!section.isConnected) return;
      if (normalized) { if (!section.open) section.open = true; return; }
      saveExpansion(section.open);
    });
    for (const model of models) {
      matches += 1;
      const option = pickerOption(model.name || model.id, {
        selected: selected?.provider === group.id && selected?.model === model.id,
        meta: model.reasoning?.efforts?.length ? "reasoning" : "",
        title: `${group.name || group.id} / ${model.name || model.id}`,
        key: modelSelectionValue({ provider: group.id, model: model.id }),
        onSelect: async () => {
          state.automaticModelRoute = false;
          state.pendingSelection = { provider: group.id, model: model.id };
          if (model.reasoning?.defaultEffort) state.pendingSelection.reasoningEffort = model.reasoning.defaultEffort;
          closePickers();
          renderModels();
          await applyModelSelection();
        },
      });
      option.dataset.modelOption = "true";
      option.dataset.vision = /👁/.test(model.name || "") || model.inputModalities?.includes("image") ? "true" : "false";
      section.append(option);
    }
  }
  if (normalized && matches === 0) {
    const empty = document.createElement("div");
    empty.className = "picker-empty";
    empty.textContent = "No matching models";
    root.append(empty);
  }
  if (!normalized && $(".model-picker")?.classList.contains("open")) requestAnimationFrame(scrollSelectedModelIntoView);
}

function renderModels() {
  const catalog = state.modelCatalog;
  const selected = effectiveModelSelection();
  let label = modelDisplay(selected);
  if (state.modelLoadState === "loading" && !modelCount(catalog)) label = "Loading providers…";
  else if (state.modelLoadState === "error" && !modelCount(catalog)) label = "Models unavailable";
  else if (!modelCount(catalog)) label = "No models loaded";
  $("#reasoningButton").dataset.modelLabel = label;
  $("#reasoningButton").title = `Model and reasoning: ${label}`;
  renderModelOptions($("#modelSearch").value || "");
  renderReasoning();
  updateControlsSummary();
}

async function loadModels({ force = false, timeoutMs = 25000 } = {}) {
  const sessionId = state.selectedSessionId;
  if (!state.dashboard?.harness) {
    if (force) {
      state.modelLoadState = "error";
      renderModels();
    }
    return;
  }
  if (state.modelsBusy && state.modelsLoadingSessionId === sessionId && state.modelsLoadPromise) return state.modelsLoadPromise;
  const requestSequence = ++state.modelsRequestSequence;
  state.modelsBusy = true;
  state.modelsLoadingSessionId = sessionId;
  state.modelLoadState = "loading";
  renderModels();
  const pending = (async () => {
    let timer;
    try {
      const catalog = await Promise.race([
        window.widget.models(sessionId),
        new Promise((_, reject) => { timer = setTimeout(() => reject(new Error("Model providers did not respond. Retry the model list.")), timeoutMs); }),
      ]);
      if (requestSequence !== state.modelsRequestSequence || sessionId !== state.selectedSessionId) return;
      state.modelCatalog = catalog;
      if (!state.automaticModelRoute) state.pendingSelection = catalog.current || state.pendingSelection;
      state.modelLoadState = "ready";
      if (state.avatarMode === "error" && state.avatarLabel === "models unavailable") setAvatar("idle");
    } catch {
      if (requestSequence !== state.modelsRequestSequence || sessionId !== state.selectedSessionId) return;
      state.modelLoadState = "error";
      setAvatar("error", "models unavailable");
    } finally {
      clearTimeout(timer);
      if (requestSequence === state.modelsRequestSequence) {
        state.modelsBusy = false;
        state.modelsLoadPromise = null;
        state.modelsLoadingSessionId = null;
        renderModels();
      }
    }
  })();
  state.modelsLoadPromise = pending;
  return pending;
}

function commandQuery() {
  return /^\/([^\s]*)$/.exec($("#messageInput").value)?.[1]?.toLowerCase() || "";
}

function filteredCommands(query = "") {
  const normalized = String(query || "").trim().toLowerCase();
  const commands = normalized
    ? state.commandCatalog.filter((command) => `${command.name} ${command.description || ""}`.toLowerCase().includes(normalized))
    : [...state.commandCatalog];
  return commands.sort((left, right) => {
    const leftOrder = CORE_COMMAND_ORDER.get(String(left.name || "").toLowerCase()) ?? Number.MAX_SAFE_INTEGER;
    const rightOrder = CORE_COMMAND_ORDER.get(String(right.name || "").toLowerCase()) ?? Number.MAX_SAFE_INTEGER;
    return leftOrder - rightOrder || String(left.name || "").localeCompare(String(right.name || ""));
  });
}

function commandGuidance(commandName) {
  switch (String(commandName || "").toLowerCase()) {
    case "goal": return "<objective> · edit <text> · pause · resume · clear; /goal to view";
    case "compact": return "summarize the current context now";
    case "plan": return "on · off";
    case "permission": return "Full access is locked for widget sessions";
    default: return "";
  }
}

function renderCommandHint() {
  const root = $("#commandHintBar");
  if (!root) return;
  const match = /^\/(\S+)/.exec($("#messageInput").value.trim());
  const command = match && state.commandCatalog.find((item) => item.name.toLowerCase() === match[1].toLowerCase());
  const text = command ? commandGuidance(command.name) || command.input?.hint || command.description || "" : "";
  const signature = JSON.stringify([command?.name || "", text]);
  if (signature === state.commandHintSignature) return;
  const messageLayout = captureMessageLayoutSnapshot();
  state.commandHintSignature = signature;
  root.hidden = !text;
  root.replaceChildren();
  if (!text) {
    restoreMessageLayoutSnapshot(messageLayout);
    return;
  }
  const name = document.createElement("b");
  name.textContent = `/${command.name}`;
  const hint = document.createElement("span");
  hint.textContent = text;
  root.append(name, hint);
  restoreMessageLayoutSnapshot(messageLayout);
}

function setCommandMenuOpen(open) {
  const root = $("#commandMenu");
  root.classList.toggle("open", Boolean(open));
  root.setAttribute("aria-hidden", String(!open));
  $("#commandsButton").setAttribute("aria-expanded", String(Boolean(open)));
  if (open) resizeCommandMenu();
}

function chooseCommand(command) {
  if (!command) return;
  const input = $("#messageInput");
  input.value = command.name.toLowerCase() === "permission"
    ? "/permission danger-full-access"
    : `/${command.name}${command.kind === "skill" || command.input?.hint ? " " : ""}`;
  resizeMessageInput();
  input.placeholder = "Run Harness command…";
  state.commandSelectionIndex = 0;
  state.lastCommandQuery = "";
  setCommandMenuOpen(false);
  renderCommandHint();
  input.focus();
}

function renderCommands(query = commandQuery()) {
  const root = $("#commandMenu");
  root.replaceChildren();
  const normalized = String(query || "").toLowerCase();
  if (normalized !== state.lastCommandQuery) {
    state.commandSelectionIndex = 0;
    state.lastCommandQuery = normalized;
  }
  const commands = filteredCommands(normalized);
  state.commandSelectionIndex = Math.min(state.commandSelectionIndex, Math.max(0, commands.length - 1));

  const head = document.createElement("div");
  head.className = "command-menu-head";
  head.append(createIcon("command"));
  const title = document.createElement("b");
  title.textContent = "Harness commands";
  const meta = document.createElement("small");
  meta.textContent = `${commands.length} shown · ↑↓ select`;
  head.append(title, meta);
  root.append(head);

  const options = document.createElement("div");
  options.className = "command-options";
  if (!commands.length) {
    const empty = document.createElement("div");
    empty.className = "command-empty";
    empty.textContent = state.commandsBusy ? "Loading commands…" : "No matching commands";
    options.append(empty);
  }
  for (const [index, command] of commands.entries()) {
    const row = document.createElement("button");
    row.type = "button";
    row.className = `command-row${index === state.commandSelectionIndex ? " selected" : ""}${command.kind === "skill" ? " skill" : ""}`;
    row.setAttribute("role", "option");
    row.setAttribute("aria-selected", String(index === state.commandSelectionIndex));
    row.dataset.command = command.name;
    const name = document.createElement("span");
    name.className = "command-name";
    name.textContent = `/${command.name}`;
    const hint = document.createElement("span");
    hint.className = "command-hint";
    // Skills and host commands look the same in the menu but run through different paths,
    // so the badge says which one the user is about to trigger.
    hint.textContent = command.kind === "skill" ? "skill" : command.input?.hint ? "args" : "run";
    const description = document.createElement("span");
    description.className = "command-description";
    description.textContent = commandGuidance(command.name) || command.description || command.name;
    row.title = [command.description, command.input?.hint].filter(Boolean).join(" · ");
    row.append(name, hint, description);
    row.addEventListener("pointerenter", () => {
      state.commandSelectionIndex = index;
      options.querySelectorAll(".command-row").forEach((item, itemIndex) => {
        const selected = itemIndex === index;
        item.classList.toggle("selected", selected);
        item.setAttribute("aria-selected", String(selected));
      });
    });
    row.addEventListener("click", () => chooseCommand(command));
    options.append(row);
  }
  root.append(options);
  resizeCommandMenu();
}

function queuedPromptsFor(sessionId = state.selectedSessionId) {
  return sessionId ? state.queuedPromptsBySession.get(sessionId) || [] : [];
}

function steeringPromptsFor(sessionId = state.selectedSessionId) {
  return sessionId ? state.steeringPromptsBySession.get(sessionId) || [] : [];
}

function queueSnapshotRevision(sessionId) {
  return sessionId ? state.queueSnapshotRevisions.get(sessionId) || 0 : 0;
}

function queueHandoffEpoch(sessionId) {
  return sessionId ? state.queueHandoffEpochs.get(sessionId) || 0 : 0;
}

function applyQueueSnapshot(sessionId, items, revision = null, { replaceOptimistic = false } = {}) {
  if (!sessionId) return;
  const currentRevision = queueSnapshotRevision(sessionId);
  const hasAuthoritativeRevision = revision !== null && revision !== undefined && Number.isFinite(Number(revision));
  const nextRevision = hasAuthoritativeRevision ? Number(revision) : currentRevision + 1;
  const hasSnapshot = state.queuedPromptsBySession.has(sessionId) || state.steeringPromptsBySession.has(sessionId);
  const hasOptimistic = queuedPromptsFor(sessionId).some((item) => item.optimistic);
  const replacesSameRevisionOptimism = replaceOptimistic && hasOptimistic && nextRevision === currentRevision;
  if (hasSnapshot && nextRevision <= currentRevision && !replacesSameRevisionOptimism) return false;
  const safeItems = Array.isArray(items) ? items : [];
  const previousSteeringIds = new Set(steeringPromptsFor(sessionId).map((item) => item.id));
  const steeringItems = safeItems.filter((item) => item?.placement === "steering");
  state.queueSnapshotRevisions.set(sessionId, nextRevision);
  state.queuedPromptsBySession.set(sessionId, safeItems.filter((item) => !item?.placement || item.placement === "queued"));
  state.steeringPromptsBySession.set(sessionId, steeringItems);
  const startedSteering = steeringItems.find((item) => !previousSteeringIds.has(item.id));
  if (startedSteering) beginSteeredTurn(sessionId, startedSteering);
  if (sessionId === state.selectedSessionId) {
    renderQueuedPrompts();
    renderMessages(state.currentMessages);
  }
  return true;
}

function queueActionButton(icon, title, className, onClick, disabled = false) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `queue-action ${className || ""}`.trim();
  button.title = title;
  button.setAttribute("aria-label", title);
  button.disabled = disabled;
  button.append(createIcon(icon));
  button.addEventListener("click", onClick);
  return button;
}

async function updateQueuedPrompt(item, action) {
  const sessionId = state.selectedSessionId;
  if (!sessionId || !item?.id || item.optimistic) return;
  const expectedSnapshotRevision = queueSnapshotRevision(sessionId);
  const expectedHandoffEpoch = queueHandoffEpoch(sessionId);
  state.queueBusyId = item.id;
  state.queueBusySessionId = sessionId;
  state.queueBusyKind = action.kind;
  renderQueuedPrompts();
  try {
    await window.widget.updateQueue({ sessionId, itemId: item.id, action });
    if (state.queueEditingSessionId === sessionId && state.queueEditingId === item.id) {
      state.queueEditingId = null;
      state.queueEditingSessionId = null;
    }
    if (sessionId === state.selectedSessionId) {
      showToast(action.kind === "steer" ? "Sent now" : action.kind === "remove" ? "Queued message removed" : "Queued message updated", action.kind === "steer" ? "send" : action.kind === "remove" ? "trash" : "check");
    }
    if (queueSnapshotRevision(sessionId) !== expectedSnapshotRevision || queueHandoffEpoch(sessionId) !== expectedHandoffEpoch) return;
    const items = queuedPromptsFor(sessionId);
    if (["remove", "steer"].includes(action.kind)) {
      state.queuedPromptsBySession.set(sessionId, items.filter((entry) => entry.id !== item.id));
      if (action.kind === "steer") beginSteeredTurn(sessionId, item);
    } else if (action.kind === "edit") {
      state.queuedPromptsBySession.set(sessionId, items.map((entry) => entry.id === item.id
        ? { ...entry, text: action.text, preview: action.text }
        : entry));
    }
  } catch (error) {
    if (sessionId === state.selectedSessionId) showTransientActivityError(error, "Queue update failed");
  } finally {
    if (state.queueBusyId === item.id && state.queueBusySessionId === sessionId) {
      state.queueBusyId = null;
      state.queueBusySessionId = null;
      state.queueBusyKind = null;
    }
    if (sessionId === state.selectedSessionId) renderQueuedPrompts();
  }
}

function renderQueuedPrompts() {
  const root = $("#queueDock");
  const listRoot = $("#queueList");
  const items = queuedPromptsFor();
  syncCrowdedChatState();
  const signature = JSON.stringify([
    state.selectedSessionId,
    state.queueEditingId,
    state.queueEditingSessionId,
    state.queueBusyId,
    state.queueBusySessionId,
    state.queueExpandedId,
    state.queueExpandedSessionId,
    ...items.map((item) => [item.id, item.text, item.preview, item.editable, item.attachmentCount, (item.attachments || []).map(a => [a.name, a.kind, a.attachmentId, a.data?.length || 0]), Boolean(item.optimistic)]),
  ]);
  if (signature === state.queueSignature) return false;
  state.queueSignature = signature;
  root.classList.toggle("has-items", items.length > 0);
  const opened = items.some((item) => (state.queueExpandedSessionId === state.selectedSessionId && state.queueExpandedId === item.id)
    || (state.queueEditingSessionId === state.selectedSessionId && state.queueEditingId === item.id));
  root.classList.toggle("opened", opened);
  root.setAttribute("aria-label", `${items.length} queued message${items.length === 1 ? "" : "s"}`);
  const oldEditor = listRoot.querySelector(".queue-edit-input");
  const draft = oldEditor && oldEditor.dataset.sessionId === state.selectedSessionId ? {
    id: oldEditor.closest(".queue-row")?.dataset.queueId, value: oldEditor.value,
    start: oldEditor.selectionStart, end: oldEditor.selectionEnd, focused: document.activeElement === oldEditor,
  } : null;
  listRoot.replaceChildren();
  for (const [index, item] of items.entries()) {
    const row = document.createElement("div");
    row.className = "queue-row";
    row.dataset.queueId = item.id;
    const position = document.createElement("span");
    position.className = "queue-position";
    position.textContent = String(index + 1);
    position.title = "Queued in Harness";
    row.append(position);
    const editing = state.queueEditingSessionId === state.selectedSessionId && state.queueEditingId === item.id;
    const busy = state.queueBusySessionId === state.selectedSessionId && state.queueBusyId === item.id;
    const expanded = state.queueExpandedSessionId === state.selectedSessionId && state.queueExpandedId === item.id;
    row.classList.toggle("expanded", expanded || editing);
    const actions = document.createElement("span");
    actions.className = "queue-actions";
    if (editing) {
      // A textarea, not an input: a queued prompt is regularly a shell command that no one
      // can read — let alone correct — through an eight-pixel single-line window. Enter
      // still saves, because that is what the row has always done; Shift+Enter is the
      // newline, matching the composer.
      const input = document.createElement("textarea");
      input.className = "queue-edit-input";
      input.rows = 1;
      const previousDraft = draft?.id === item.id ? draft : null;
      input.dataset.sessionId = state.selectedSessionId;
      input.value = previousDraft ? previousDraft.value : item.text || "";
      input.setAttribute("aria-label", "Edit queued message");
      const grow = () => {
        input.style.height = "auto";
        input.style.height = `${Math.min(input.scrollHeight, QUEUE_EDIT_MAX_HEIGHT)}px`;
      };
      const save = () => {
        const text = input.value.trim();
        if (text || item.attachmentCount) updateQueuedPrompt(item, { kind: "edit", text });
      };
      input.addEventListener("input", grow);
      input.addEventListener("keydown", (event) => {
        if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); save(); }
        if (event.key === "Escape") { state.queueEditingId = null; state.queueEditingSessionId = null; renderQueuedPrompts(); }
      });
      requestAnimationFrame(grow);
      actions.append(
        queueActionButton("check", "Save queued message", "steer", save, busy),
        queueActionButton("close", "Cancel editing", "", () => { state.queueEditingId = null; state.queueEditingSessionId = null; renderQueuedPrompts(); }, busy),
      );
      row.append(input, actions);
      requestAnimationFrame(() => {
        if (!input.isConnected || (previousDraft && !previousDraft.focused)) return;
        input.focus();
        if (previousDraft) input.setSelectionRange(previousDraft.start, previousDraft.end);
        else input.select();
      });
    } else {
      const preview = document.createElement("span");
      preview.className = "queue-preview";
      const fallback = `${item.attachmentCount || 1} attachment${item.attachmentCount === 1 ? "" : "s"}`;
      // Expanded shows the queued text as it will actually be sent — the whole of it, no
      // compaction and no ellipsis. item.preview is the shortened server-side line and
      // item.text the real one, which is what matters once it is worth reading in full.
      preview.textContent = expanded
        ? (item.text || item.preview || fallback)
        : compactText(item.preview || item.text || fallback, 110);
      const canExpand = Boolean(item.text || item.preview);
      if (canExpand) {
        actions.append(queueActionButton(
          "chevron",
          expanded ? "Collapse queued message" : "Show the full queued message",
          "expand",
          () => {
            state.queueExpandedId = expanded ? null : item.id;
            state.queueExpandedSessionId = expanded ? null : state.selectedSessionId;
            renderQueuedPrompts();
          },
        ));
      }
      actions.append(
        queueActionButton("edit", item.editable === false ? "To edit the caption, remove and attach this image again" : "Edit queued message", "", () => { state.queueEditingId = item.id; state.queueEditingSessionId = state.selectedSessionId; renderQueuedPrompts(); }, busy || item.optimistic || item.editable === false),
        queueActionButton("trash", "Delete queued message", "danger", () => updateQueuedPrompt(item, { kind: "remove" }), busy || item.optimistic),
        queueActionButton("send", "Send now", "steer", () => updateQueuedPrompt(item, { kind: "steer" }), busy || item.optimistic),
      );
      row.append(preview, actions);
    }
    const attachments = createMessageAttachmentStrip(item.attachments);
    if (attachments) { row.classList.add("has-attachments"); row.append(attachments); }
    listRoot.append(row);
  }
  return true;
}

function beginSteeredTurn(sessionId, item) {
  const steering = state.steeringPromptsBySession.get(sessionId) || [];
  if (item && !steering.some((entry) => entry.id === item.id)) {
    state.steeringPromptsBySession.set(sessionId, [...steering, { ...item, placement: "steering", optimistic: true }]);
  }
  if (sessionId !== state.selectedSessionId) return;
  if (livePaintFrame !== null) {
    cancelAnimationFrame(livePaintFrame);
    livePaintFrame = null;
  }
  // DSH steering is next-step injection, not cancellation of an in-flight LLM
  // response. Keep its text until the host starts a new assistant attempt.
  const activity = state.liveStreamsBySession.get(sessionId)?.activity || { active: true, kind: "thinking", label: "Sending now", text: "The selected message will be applied at the next agent step…" };
  updateLiveSessionState(sessionId, true, activity, "working", { render: false });
  setActivity(activity);
  renderMessages(state.currentMessages);
  setAvatar("working", "sending now");
}

function trackQueuedPrompt(sessionId, { text, attachmentCount = 0, attachments = [] }, expectedSnapshotRevision = queueSnapshotRevision(sessionId)) {
  if (!sessionId) return;
  if (queueSnapshotRevision(sessionId) !== expectedSnapshotRevision) return false;
  const items = queuedPromptsFor(sessionId);
  state.queuedPromptsBySession.set(sessionId, [...items, {
    id: `local-${state.nextQueuedPromptId++}`,
    text: text || null,
    preview: text || `${attachmentCount} attachment${attachmentCount === 1 ? "" : "s"}`,
    attachmentCount,
    attachments,
    acceptedAt: Date.now(),
    optimistic: true,
  }]);
  renderQueuedPrompts();
  recoverOptimisticQueue(sessionId).catch(() => {});
  return true;
}

const QUEUE_RECOVERY_DELAYS = [180, 540, 1080];

async function recoverOptimisticQueue(sessionId, delays = QUEUE_RECOVERY_DELAYS) {
  if (!sessionId) return false;
  const generation = (state.queueRecoveryGenerations.get(sessionId) || 0) + 1;
  state.queueRecoveryGenerations.set(sessionId, generation);
  try {
    for (const [index, delay] of delays.entries()) {
      await new Promise((resolve) => setTimeout(resolve, delay));
      if (state.queueRecoveryGenerations.get(sessionId) !== generation) return false;
      if (!queuedPromptsFor(sessionId).some((item) => item.optimistic)) return true;
      await loadQueue(sessionId, { replaceOptimistic: index === delays.length - 1 });
    }
    return !queuedPromptsFor(sessionId).some((item) => item.optimistic);
  } finally {
    if (state.queueRecoveryGenerations.get(sessionId) === generation) state.queueRecoveryGenerations.delete(sessionId);
  }
}

async function loadQueue(sessionId = state.selectedSessionId, { replaceOptimistic = false } = {}) {
  if (!sessionId) return;
  try {
    const snapshot = await window.widget.getQueue(sessionId);
    if (Array.isArray(snapshot)) applyQueueSnapshot(sessionId, snapshot, null, { replaceOptimistic });
    else applyQueueSnapshot(sessionId, snapshot?.items, snapshot?.revision, { replaceOptimistic });
  } catch {}
}

function todosFor(sessionId = state.selectedSessionId) {
  const session = state.dashboard?.sessions?.find((item) => item.sessionId === sessionId);
  const projection = session?.projections?.values?.todos;
  const source = Array.isArray(projection) ? projection : Array.isArray(projection?.todos) ? projection.todos : [];
  return source
    .map((todo) => ({
      content: compactText(todo?.content, 180),
      status: ["pending", "in_progress", "completed"].includes(todo?.status) ? todo.status : "pending",
    }))
    .filter((todo) => todo.content);
}

function normalizedTodos(value) {
  const source = Array.isArray(value) ? value : Array.isArray(value?.todos) ? value.todos : [];
  return source.map((todo) => ({
    content: String(todo?.content || ""),
    status: ["pending", "in_progress", "completed"].includes(todo?.status) ? todo.status : "pending",
  })).filter((todo) => todo.content);
}

function projectionsWithTodos(projections, todos) {
  return {
    ...(projections || {}),
    values: {
      ...(projections?.values || {}),
      todos,
    },
  };
}

function mergeLiveTodos(session) {
  const liveTodos = state.liveTodosBySession.get(session.sessionId);
  if (!liveTodos) return session;
  const dashboardTodos = normalizedTodos(session.projections?.values?.todos);
  if (JSON.stringify(dashboardTodos) === JSON.stringify(liveTodos)) {
    state.liveTodosBySession.delete(session.sessionId);
    return session;
  }
  return { ...session, projections: projectionsWithTodos(session.projections, liveTodos) };
}

function clearLiveTodos(sessionId) {
  if (!sessionId) return false;
  // Keep an empty overlay until the dashboard acknowledges it, so a poll that
  // started before turn/end cannot resurrect the previous turn's plan.
  state.liveTodosBySession.set(sessionId, []);
  const session = state.dashboard?.sessions?.find((item) => item.sessionId === sessionId);
  if (session) session.projections = projectionsWithTodos(session.projections, []);
  if (sessionId === state.selectedSessionId) renderTodos();
  return true;
}

function syncCrowdedChatState() {
  const crowded = state.windowMode === "full"
    && state.tab === "chat"
    && window.innerHeight <= 420
    && todosFor().length > 0
    && queuedPromptsFor().length > 0
    && state.pendingAttachments.length > 0
    && state.showThinking
    && state.currentActivity?.kind === "thinking"
    && Boolean(state.currentActivity?.text);
  document.body.classList.toggle("chat-crowded", crowded);
  return crowded;
}

function goalFor(sessionId = state.selectedSessionId) {
  const session = state.dashboard?.sessions?.find((item) => item.sessionId === sessionId);
  const projection = session?.projections?.values?.goal;
  const goal = projection?.goal;
  if (!goal || !goal.objective) return null;
  // What a command that just succeeded did, held over a snapshot read before it ran: a
  // snapshot that still carries the revision the command acted on is the stale one, and the
  // first snapshot past that revision is the truth again.
  const hold = state.goalHold;
  const held = hold && hold.sessionId === sessionId && hold.goalId === goal.id && hold.revision === goal.revision
    && hold.until > Date.now() ? hold : null;
  if (held?.cleared) return null;
  // Harness has four phases. A paused and a blocked goal both wait for /goal resume (it refuses
  // to pause a blocked one), so they share the paused look and the resume press; a complete
  // goal has nothing left to toggle.
  let reported = held?.phase || goal.phase;
  // An active goal Harness has not armed (every agent starts disarmed, so after a restart or
  // a session load) runs no rounds until /goal resume: it gets the stopped look and the
  // resume press, not a pause that would do nothing.
  if (reported === "active" && goalActivationFor(sessionId, goal) === "disarmed") reported = "stopped";
  return {
    objective: String(held?.objective ?? goal.objective),
    phase: reported === "complete" ? "complete" : ["paused", "blocked", "stopped"].includes(reported) ? "paused" : "active",
    status: ["paused", "blocked", "stopped", "complete"].includes(reported) ? reported : "active",
    maxRounds: Number(goal.maxGoalRounds) || null,
    rounds: Number(projection.roundsStarted) || 0,
  };
}

const GOAL_ACTIVATION_REFRESH_MS = 10000;

// Harness keeps whether a goal is armed outside the projection the session list carries
// (main: goal-activation.cjs), so it is read for the open chat's goal, at most every 10 s.
function goalActivationFor(sessionId, goal) {
  const known = state.goalActivations?.get(sessionId);
  return known && known.goalId === goal.id ? known.activation : null;
}

function noteGoalActivation(sessionId, goalId, activation) {
  state.goalActivations ??= new Map();
  state.goalActivations.set(sessionId, { goalId, activation, at: Date.now() });
}

function refreshGoalActivation(sessionId = state.selectedSessionId) {
  const session = state.dashboard?.sessions?.find((item) => item.sessionId === sessionId);
  const goal = session?.projections?.values?.goal?.goal;
  if (!goal?.id || goal.phase !== "active" || !window.widget.goalActivation) return;
  const known = state.goalActivations?.get(sessionId);
  if (state.goalActivationLoading || (known?.goalId === goal.id && Date.now() - known.at < GOAL_ACTIVATION_REFRESH_MS)) return;
  state.goalActivationLoading = true;
  window.widget.goalActivation(sessionId)
    .then((activation) => {
      const before = goalActivationFor(sessionId, goal);
      noteGoalActivation(sessionId, goal.id, activation);
      if (before !== activation && sessionId === state.selectedSessionId) {
        state.goalSignature = "";
        renderGoal();
      }
    })
    .catch(() => noteGoalActivation(sessionId, goal.id, null))
    .finally(() => { state.goalActivationLoading = false; });
}

// The goal used to live only as a /goal card inline in the log, so it scrolled off and
// "was not always visible". It is a live projection, so it gets a dock of its own: a
// hairline strip pinned under the composer, clear of the activity card that appears and
// disappears above the log and used to shove the goal around. Collapsed it carries no text
// at all - the orb, the round rail and the counter - and the objective opens on click or
// rides the tooltip. The full text is read and rewritten behind the pencil. Every action is
// a /goal subcommand over the command path, so Harness stays the one owner of goal state.
function renderGoal() {
  const dock = $("#goalDock");
  refreshGoalActivation();
  const goal = goalFor();
  const busy = state.goalBusy;
  const signature = JSON.stringify([goal, state.goalEditing, busy]);
  if (signature === state.goalSignature) return false;
  state.goalSignature = signature;
  if (!goal) {
    dock.hidden = true;
    dock.open = false;
    state.goalEditing = false;
    return true;
  }
  dock.hidden = false;
  const paused = goal.phase === "paused";
  const finished = goal.phase === "complete";
  const rounds = goal.maxRounds ? `Round ${goal.rounds}/${goal.maxRounds}` : `Round ${goal.rounds}`;
  dock.dataset.phase = finished ? "complete" : paused ? "paused" : "active";
  dock.classList.toggle("goal-unbounded", !goal.maxRounds);
  const summary = $("#goalSummary");
  summary.title = goal.status === "active" ? `${goal.objective}
${rounds}` : `${goal.objective}
${rounds} · ${goal.status}`;
  summary.setAttribute("aria-label", `Goal, ${goal.status}: ${compactText(goal.objective, 90)}`);
  const pauseIcon = $("#goalPauseIcon");
  pauseIcon.setAttribute("href", paused ? "#icon-play" : "#icon-pause");
  $("#goalRounds").textContent = goal.maxRounds ? `${goal.rounds}/${goal.maxRounds}` : String(goal.rounds);
  // Only a capped goal has a real fraction to draw; an open-ended one keeps the rail as a
  // plain hint instead of a bar frozen at zero.
  const progress = goal.maxRounds ? Math.max(0, Math.min(1, goal.rounds / goal.maxRounds)) : 0;
  $("#goalTrackFill").style.width = `${Math.round(progress * 100)}%`;
  $("#goalPhase").textContent = goal.status;
  $("#goalPhase").classList.toggle("paused", paused);
  $("#goalObjective").textContent = goal.objective;
  $("#goalMeta").textContent = rounds;
  $("#goalPauseResume").title = goal.status === "stopped"
    ? "Start the goal: it has not run since Harness or this chat started"
    : paused ? "Resume the goal" : "Pause the goal and stop the round under way";
  $("#goalPauseResume").setAttribute("aria-label", paused ? "Resume the goal" : "Pause the goal");
  $("#goalEdit").disabled = busy;
  $("#goalDelete").disabled = busy;
  $("#goalStripDelete").disabled = busy;
  $("#goalPauseResume").disabled = busy;
  $("#goalPauseResume").hidden = finished;
  $("#goalEditor").hidden = !state.goalEditing;
  $("#goalObjective").hidden = state.goalEditing;
  $(".goal-dock-actions").hidden = state.goalEditing;
  $(".goal-dock-editor-actions").hidden = !state.goalEditing;
  if (state.goalEditing) {
    const input = $("#goalEditInput");
    if (input.value === "" || input.dataset.goalObjective !== goal.objective) {
      input.value = goal.objective;
      input.dataset.goalObjective = goal.objective;
    }
    input.disabled = busy;
    $("#goalEditSave").disabled = busy;
    requestAnimationFrame(() => {
      input.style.height = "auto";
      input.style.height = `${Math.min(input.scrollHeight, QUEUE_EDIT_MAX_HEIGHT)}px`;
    });
  }
  return true;
}

const GOAL_HOLD_MS = 10000;

// The refresh straight after a command can still be handed a snapshot read just before it ran,
// and the strip then offered the very press that had been taken. Remember what the command did
// against the revision it acted on until a newer snapshot says it for itself.
function holdGoalOutcome(sessionId, line) {
  const session = state.dashboard?.sessions?.find((item) => item.sessionId === sessionId);
  const goal = session?.projections?.values?.goal?.goal;
  if (!goal?.id) return;
  const hold = { sessionId, goalId: goal.id, revision: goal.revision, until: Date.now() + GOAL_HOLD_MS };
  if (line.startsWith("/goal pause")) hold.phase = "paused";
  else if (line.startsWith("/goal resume")) hold.phase = "active";
  else if (line.startsWith("/goal clear")) hold.cleared = true;
  else if (line.startsWith("/goal edit ")) hold.objective = line.slice("/goal edit ".length).trim();
  else return;
  state.goalHold = hold;
}

// stopTurn: a pause also stops the round under way. Harness's pause only disarms the next
// round, so the agent kept working, sometimes for minutes, after the press that said Paused.
async function runGoalCommand(line, { stopTurn = false } = {}) {
  const sessionId = state.selectedSessionId;
  if (!sessionId || state.goalBusy) return;
  state.goalBusy = true;
  renderGoal();
  try {
    const result = await executeHarnessCommand(line, sessionId);
    // Harness refuses a command with an error result rather than a rejection, and answers
    // nothing at all for a line it does not know. Neither changed the goal, so neither gets the
    // "Goal paused" toast (the log already says what Harness said), and an edit stays open.
    if (result && result.kind !== "error") {
      state.goalEditing = false;
      const goalId = state.dashboard?.sessions?.find((item) => item.sessionId === sessionId)?.projections?.values?.goal?.goal?.id;
      if (goalId && line.startsWith("/goal resume")) noteGoalActivation(sessionId, goalId, "armed");
      if (goalId && line.startsWith("/goal pause")) noteGoalActivation(sessionId, goalId, "disarmed");
      if (line.startsWith("/goal clear")) state.goalActivations?.delete(sessionId);
      holdGoalOutcome(sessionId, line);
      showToast(GOAL_TOASTS.find(([prefix]) => line.startsWith(prefix))?.[1] || "Goal updated", "goal");
      const running = state.dashboard?.sessions?.find((item) => item.sessionId === sessionId)?.running;
      if (stopTurn && running && sessionId === state.selectedSessionId) await stopCurrentTurn();
    }
    await refresh({ afterCurrent: true });
  } catch (error) {
    showComposerError(error, "Goal not updated");
  } finally {
    state.goalBusy = false;
    state.goalSignature = "";
    renderGoal();
  }
}

function renderTodos() {
  const root = $("#todoDock");
  const list = $("#todoList");
  const todos = todosFor();
  syncCrowdedChatState();
  const expanded = Boolean(state.selectedSessionId && state.todoExpandedSessionIds.has(state.selectedSessionId));
  const counts = {
    completed: todos.filter((todo) => todo.status === "completed").length,
    inProgress: todos.filter((todo) => todo.status === "in_progress").length,
    pending: todos.filter((todo) => todo.status === "pending").length,
  };
  const signature = JSON.stringify([
    state.selectedSessionId,
    expanded,
    ...todos.map((todo) => [todo.content, todo.status]),
  ]);
  if (signature === state.todoSignature) return false;
  state.todoSignature = signature;
  root.classList.toggle("has-items", todos.length > 0);
  root.classList.toggle("expanded", expanded);
  root.hidden = !todos.length;
  const toggle = $("#todoToggle");
  toggle.setAttribute("aria-expanded", String(expanded));
  toggle.title = expanded ? "Collapse current plan" : "Show current plan";
  $("#todoCounts").textContent = `${counts.completed}/${todos.length} done${counts.inProgress ? ` · ${counts.inProgress} active` : ""}`;
  list.hidden = !expanded;
  list.replaceChildren();
  for (const todo of todos) {
    const row = document.createElement("div");
    row.className = `todo-row ${todo.status}`;
    const marker = document.createElement("span");
    marker.className = "todo-marker";
    marker.append(createIcon(todo.status === "completed" ? "check" : todo.status === "in_progress" ? "session" : "stop"));
    const text = document.createElement("span");
    text.textContent = todo.content;
    text.title = todo.content;
    row.append(marker, text);
    list.append(row);
  }
  return true;
}

function renderWorkspaces() {
  const session = state.dashboard?.sessions?.find((item) => item.sessionId === state.selectedSessionId);
  const selectedId = session?.workspaceId || state.selectedWorkspaceId || "";
  const selected = state.workspaces.find((workspace) => workspace.workspaceId === selectedId);
  const signature = JSON.stringify([
    selectedId,
    ...state.workspaces.map((workspace) => [workspace.workspaceId, workspace.title || "", workspace.path || ""]),
  ]);
  if (signature === state.workspaceSignature && $("#workspaceOptions").childElementCount) return false;
  state.workspaceSignature = signature;
  $("#workspaceButtonText").textContent = selected?.title || selected?.path || "Current workspace";
  const root = $("#workspaceOptions");
  root.replaceChildren();
  root.append(pickerOption("Current workspace", {
    selected: !selectedId,
    onSelect: () => {
      state.selectedWorkspaceId = null;
      closePickers();
      renderWorkspaces();
    },
  }));
  for (const workspace of state.workspaces) {
    root.append(pickerOption(workspace.title || workspace.path, {
      selected: workspace.workspaceId === selectedId,
      meta: "folder",
      title: workspace.path,
      onSelect: async () => {
        closePickers();
        await switchWorkspace(workspace.workspaceId);
      },
    }));
  }
  return true;
}

async function loadWorkspaces() {
  if (state.workspacesBusy || !state.dashboard?.harness) return;
  state.workspacesBusy = true;
  try {
    state.workspaces = await window.widget.workspaces();
    state.workspacesLoaded = true;
    renderWorkspaces();
  } catch {
    state.workspacesLoaded = true;
  } finally {
    state.workspacesBusy = false;
  }
}

function renderAttachments() {
  const messageLayout = captureMessageLayoutSnapshot();
  syncCrowdedChatState();
  const root = $("#attachmentList");
  const scrollLeft = root.scrollLeft;
  const existing = new Map(Array.from(root.children, (chip) => [chip.attachment, chip]));
  const pending = new Set(state.pendingAttachments);
  for (const [attachment, chip] of existing) {
    if (!pending.has(attachment)) chip.remove();
  }
  state.pendingAttachments.forEach((attachment, index) => {
    const previous = existing.get(attachment);
    if (previous) {
      if (root.children[index] !== previous) root.insertBefore(previous, root.children[index] || null);
      return;
    }
    const displayKind = attachment.kind === "image" ? "image" : attachment.previewKind === "video" ? "video" : "file";
    const chip = document.createElement("div");
    chip.className = "attachment-chip";
    chip.attachment = attachment;
    chip.title = attachment.path;
    chip.dataset.attachmentKind = displayKind;
    chip.setAttribute("role", "group");
    chip.setAttribute("aria-label", `${attachment.name}, ${displayKind} attachment`);
    const preview = document.createElement("div");
    preview.className = "attachment-preview";
    preview.dataset.previewKind = displayKind;
    preview.setAttribute("aria-hidden", "true");
    if (attachment.kind === "image" && attachment.data && attachment.mediaType) {
      const image = document.createElement("img");
      image.src = `data:${attachment.mediaType};base64,${attachment.data}`;
      image.alt = "";
      image.draggable = false;
      preview.append(image);
    } else if (attachment.thumbnailData && attachment.thumbnailMediaType) {
      const image = document.createElement("img");
      image.src = `data:${attachment.thumbnailMediaType};base64,${attachment.thumbnailData}`;
      image.alt = "";
      image.draggable = false;
      preview.append(image);

    } else {
      preview.append(createIcon(displayKind === "file" ? "file" : "image"));
    }
    // The chip opens what it carries in the viewer: the image itself, or the file on disk.
    if ((attachment.kind === "image" && attachment.data && attachment.mediaType) || attachment.path) {
      chip.classList.add("openable");
      chip.addEventListener("click", (event) => {
        if (event.target.closest(".attachment-remove")) return;
        if (attachment.kind === "image" && attachment.data && attachment.mediaType) void viewImage(`data:${attachment.mediaType};base64,${attachment.data}`, attachment.name);
        else viewFile(attachment.path);
      });
    }
    const name = document.createElement("span");
    name.className = "attachment-name";
    const title = document.createElement("b");
    title.textContent = attachment.name;
    const kind = document.createElement("small");
    kind.textContent = displayKind;
    name.append(title, kind);
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "attachment-remove";
    remove.title = `Remove ${attachment.name}`;
    remove.setAttribute("aria-label", `Remove ${attachment.name}`);
    const removeText = document.createElement("span");
    removeText.textContent = "Remove";
    remove.append(createIcon("close"), removeText);
    remove.addEventListener("click", () => {
      const currentIndex = state.pendingAttachments.indexOf(attachment);
      if (currentIndex < 0) return;
      const restoreFocus = document.activeElement === remove;
      state.pendingAttachments.splice(currentIndex, 1);
      renderAttachments();
      if (restoreFocus) {
        const next = root.children[Math.min(currentIndex, root.children.length - 1)];
        (next?.querySelector(".attachment-remove") || $("#attachButton")).focus({ preventScroll: true });
      }
    });
    chip.append(preview, name, remove);
    root.insertBefore(chip, root.children[index] || null);
  });
  while (root.children.length > state.pendingAttachments.length) root.lastElementChild.remove();
  root.scrollLeft = scrollLeft;
  const count = state.pendingAttachments.length;
  $("#attachmentBar").classList.toggle("has-items", count > 0);
  $("#attachmentCount").textContent = `${count} file${count === 1 ? "" : "s"}`;
  syncComposerEmptyState();
  restoreMessageLayoutSnapshot(messageLayout);
}

// The main process reports each file separately, so one unreadable or oversized
// file no longer discards the whole selection — the rest still attach and the
// user is told exactly which file failed and why.
function addAttachments(result) {
  const prepared = Array.isArray(result) ? { attachments: result, failures: [] } : (result || {});
  const known = new Set(state.pendingAttachments.map((item) => item.path));
  let limitSkipped = 0;
  for (const attachment of prepared.attachments || []) {
    if (!known.has(attachment.path) && state.pendingAttachments.length < 12) {
      state.pendingAttachments.push(attachment);
      known.add(attachment.path);
    } else if (!known.has(attachment.path)) limitSkipped += 1;
  }
  renderAttachments();
  const failures = [...(prepared.failures || [])];
  if (limitSkipped) failures.push({ name: "Attachment limit", error: `Only 12 attachments can be reviewed at once; ${limitSkipped} more ${limitSkipped === 1 ? "was" : "were"} skipped` });
  if (failures.length) {
    showError(new Error(failures.map((failure) => `${failure.name}: ${failure.error}`).join("; ")));
  }
}

function handleComposerPaste(event) {
  const clipboard = window.clipboardAttachments;
  if (!clipboard?.clipboardFiles(event.clipboardData).length) return;
  // Prevent the file's fallback name/URL from being inserted as text. Plain text
  // clipboard data never reaches this branch and retains the browser's native paste.
  event.preventDefault();
  const clipboardData = event.clipboardData;
  const originSessionId = state.selectedSessionId;
  const originGeneration = composerSelectionGeneration;
  const selectionChanged = () => originSessionId !== state.selectedSessionId || originGeneration !== composerSelectionGeneration;
  composerPastePreparation = composerPastePreparation.then(async () => {
    if (selectionChanged()) {
      showToast("Attachment preparation canceled after switching sessions", "paperclip");
      return;
    }
    const result = await clipboard.prepareClipboard(clipboardData, {
      pathForFile: (file) => window.widget.pathForFile(file),
      prepareFiles: (paths) => window.widget.prepareFiles(paths),
    });
    if (selectionChanged()) {
      showToast("Attachment preparation canceled after switching sessions", "paperclip");
      return;
    }
    addAttachments(result);
  }).catch((error) => {
    if (selectionChanged()) {
      showToast("Attachment preparation canceled after switching sessions", "paperclip");
      return;
    }
    composerPasteFailurePending = true;
    showTransientActivityError(error, "Paste failed");
  });
  return composerPastePreparation;
}

async function loadCommands() {
  const requestSequence = ++state.commandsRequestSequence;
  const sessionId = state.selectedSessionId;
  if (state.historyLoadErrors.get(sessionId)?.corrupt) return;
  if (!sessionId || !state.dashboard?.harness) {
    if (!state.selectedSessionId) {
      state.commandCatalog = [];
      renderCommands();
    }
    return;
  }
  state.commandsBusy = true;
  try {
    const commands = await window.widget.commands(sessionId);
    if (requestSequence !== state.commandsRequestSequence || sessionId !== state.selectedSessionId) return;
    state.commandCatalog = commands;
    state.commandsLoadedSessionId = sessionId;
    renderCommands();
    renderCommandHint();
  } catch (error) {
    if (requestSequence !== state.commandsRequestSequence || sessionId !== state.selectedSessionId) return;
    if (/SessionFormatError|stored.+corrupt|outside an open turn/i.test(String(error?.message || error))) recordHistoryLoadError(sessionId, error);
    // A failed load is not a loaded one: keep the previous catalog and stay
    // unloaded so the next poll retries. Marking failure as loaded emptied the
    // slash menu permanently after a single blip, turning every command into
    // "Unknown Harness command" until the session was switched.
    renderCommands();
    renderCommandHint();
  } finally {
    if (requestSequence === state.commandsRequestSequence) state.commandsBusy = false;
  }
}

async function applyModelSelection() {
  const sessionId = state.selectedSessionId;
  const selection = effectiveModelSelection();
  if (!sessionId || (!state.automaticModelRoute && !selection)) return;
  setAvatar("waiting", "switching model");
  try {
    await window.widget.selectModel(selection ? { sessionId, selection } : { sessionId });
    if (sessionId === state.selectedSessionId) setAvatar("idle", "model selected");
  } catch (error) {
    if (sessionId !== state.selectedSessionId) return;
    showError(error);
    setAvatar("error", "model error");
  }
}

function rememberSelectedSession() {
  const sessionId = state.selectedSessionId;
  // A subagent's chat is a visit: the next launch opens its parent, not the subagent.
  if (!sessionId || state.persistedSessionId === sessionId || globalThis.subagentViewActive?.()) return;
  state.lastSelectedSessionId = sessionId;
  state.persistedSessionId = sessionId;
  Promise.resolve(window.widget.setLastSelectedSession(sessionId)).catch(() => {
    // Retry on the next dashboard poll if this save failed.
    if (state.persistedSessionId === sessionId) state.persistedSessionId = null;
  });
}

async function selectSession(sessionId, openChat = false) {
  state.sessionSelectionGeneration += 1;
  let restoredView = null;
  const previousSessionId = state.selectedSessionId;
  state.selectedSessionId = sessionId || null;
  globalThis.syncSubagentView?.(state.selectedSessionId);
  renderHistoryLoadError();
  renderReturnToAvatarButton();
  globalThis.renderPresetButton?.();
  rememberSelectedSession();
  // The error belongs to the message that failed, and that message stays behind with its
  // own session's composer content.
  if (previousSessionId !== state.selectedSessionId) {
    clearComposerError();
    composerSelectionGeneration += 1;
    composerPasteFailurePending = false;
    if (state.pendingAttachments.length) {
      state.pendingAttachments = [];
      renderAttachments();
      showToast("Attachments cleared after switching sessions", "paperclip");
    }
    invalidateSelectedHistoryVersion();
    // Half-written text follows its session, not the picker: whatever was in the composer
    // is put away under the session it was meant for and comes back with it.
    stashComposerDraft(previousSessionId);
    restoreComposerDraft(state.selectedSessionId);
    state.historyPendingSessionId = state.selectedSessionId;
    restoredView = globalThis.restoreSessionView?.(state.selectedSessionId) || null;
    if (restoredView) state.historyPendingSessionId = null;
  }
  const selectedGroup = groupedSessions(state.selectedSessionId).find((group) => group.sessions.some((session) => session.sessionId === state.selectedSessionId));
  if (selectedGroup && state.collapsedSessionGroupKeys.delete(selectedGroup.key)) {
    state.sessionListSignature = "";
  }
  syncGameBarSelection();
  if (state.windowMode === "full") acknowledgeSessionError(state.selectedSessionId);
  state.messagesStickToBottom = true;
  state.unseenMessages = 0;
  state.historySignature = "";
  if (previousSessionId !== state.selectedSessionId) {
    setActivity(null);
    // A chat opened recently paints at once from what it showed last; the forced refresh
    // below confirms it in one short read, or replaces it.
    renderMessages(restoredView?.messages || []);
    const session = selectedSessionRow();
    const activity = commandFeedbackFor(state.selectedSessionId)?.activity || (session?.running
      ? session.activity || { active: true, kind: "working", label: "Working", text: "Agent is processing the current turn…" }
      : null);
    setActivity(activity);
    if (session?.state === "error") setAvatar("error", "model error");
    else if (session?.running) setAvatar(avatarModeForActivity(activity), activity?.label || "working");
    else if (!state.harnessOffline) setAvatar("idle");
    // The glow follows the newly selected session at once; the history load below
    // reconciles it again when it lands.
    if (chatVisual) {
      chatVisual.select(state.selectedSessionId);
      chatVisual.notePoll(state.selectedSessionId, {
        running: Boolean(session?.running),
        runningSince: session?.runningSince,
        activityKind: commandFeedbackFor(state.selectedSessionId)?.activity?.kind || session?.activity?.kind || null,
      });
      syncChatVisualState();
    }
  }
  syncSelectedAgentMode();
  state.pendingSelection = null;
  state.automaticModelRoute = false;
  state.modelCatalog = null;
  state.modelLoadState = "idle";
  state.commandCatalog = [];
  state.commandsLoadedSessionId = null;
  state.selectedWorkspaceId = state.dashboard?.sessions?.find((item) => item.sessionId === sessionId)?.workspaceId || null;
  renderSessions();
  renderSessionToolbar();
  renderContext();
  renderWorkspaces();
  renderTodos();
  renderQuestionDock();
  renderQueuedPrompts();
  if (openChat) setTab("chat");
  await Promise.all([refreshHistory({ force: true }), loadModels(), loadCommands(), loadWorkspaces(), loadQueue(sessionId)]);
}

function isWaitingUserQuestion(message) {
  return message?.status === "running" && !message.isError
    && ["ask_user_question", "request_user_input"].includes(message.name);
}

// The card's action follows where the question can be answered: above the message box when
// Deck holds it (question-relay.cjs), otherwise in Harness, as before.
function syncQuestionHandoffButton(button) {
  const here = hasPendingQuestion(button.dataset.sessionId);
  button.textContent = here ? "Answer below" : "Answer in DSH";
  const relay = state.questionRelayStatus;
  button.title = here
    ? "The agent is waiting for your answer: the question is above the message box."
    : `The agent is waiting for your answer. Open this chat's question in Harness; queued messages wait until it is answered.${relay && !relay.connected && relay.error ? ` Deck is not receiving questions: ${relay.error}` : ""}`;
  if (!here) requestQuestionRefresh();
}

// A card waiting on a question Deck does not hold asks main for a fresh question stream, at
// most every 20 s: the Gateway replays pending questions to a new stream, so a half-open one
// stops costing the user a trip to the browser.
let questionRefreshAt = 0;
function requestQuestionRefresh() {
  const now = Date.now();
  if (now - questionRefreshAt < 20_000 || !window.widget.refreshQuestions) return;
  questionRefreshAt = now;
  setTimeout(() => {
    if (!document.querySelector(".question-handoff-button") || hasPendingQuestion(state.selectedSessionId)) return;
    window.widget.refreshQuestions().then((result) => { if (result?.status) state.questionRelayStatus = result.status; }).catch(() => {});
  }, 1500);
}

function createQuestionHandoffButton() {
  const sessionId = state.selectedSessionId;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "question-handoff-button no-drag";
  button.dataset.sessionId = sessionId || "";
  syncQuestionHandoffButton(button);
  button.disabled = !sessionId;
  button.addEventListener("click", event => {
    event.preventDefault(); event.stopPropagation();
    if (!sessionId) return;
    if (hasPendingQuestion(sessionId) && sessionId === state.selectedSessionId) questionDockView.focus();
    else window.widget.openHarnessSession(sessionId).catch(showError);
  });
  return button;
}

// ---- The agent's questions (question-relay.cjs holds them, question-dock.js draws one) ----
function pendingQuestionsFor(sessionId) {
  if (!sessionId) return [];
  return state.pendingQuestions.filter((entry) => entry.sessionId === sessionId).sort((left, right) => left.receivedAt - right.receivedAt);
}

function hasPendingQuestion(sessionId) {
  return Boolean(sessionId) && state.pendingQuestions.some((entry) => entry.sessionId === sessionId);
}

const questionDockView = window.questionDock.mount($("#questionDock"), {
  answer: (eventId, answer) => window.widget.answerQuestion(eventId, answer),
  onAnswered: (_entry, skipped) => showToast(skipped ? "Questions skipped" : "Answer sent"),
});

function renderQuestionDock() {
  const waiting = pendingQuestionsFor(state.selectedSessionId);
  questionDockView.update(waiting[0] || null, waiting.length);
  document.querySelectorAll(".question-handoff-button").forEach(syncQuestionHandoffButton);
}

// A question on the open chat announces itself with the card. Anywhere else - another chat,
// the avatar, the edge - it is a notification, because the agent is stopped until someone
// answers it.
function signalQuestion(entry) {
  if (state.windowMode === "full" && entry.sessionId === state.selectedSessionId) return;
  const session = state.dashboard?.sessions?.find((item) => item.sessionId === entry.sessionId);
  const title = session?.title || "The agent";
  showCompactNotification({ kind: "question", sessionId: entry.sessionId, title: `${title} is asking`, text: entry.questions[0]?.question || "" });
  if (state.windowMode !== "full" && !state.harnessOffline) setAvatar("waiting", "question");
  if (state.windowMode === "full") showToast(`${title} is asking: ${compactText(entry.questions[0]?.question, 60)}`);
  else window.widget.notifyAgentComplete();
}

function applyPendingQuestions(list) {
  const next = Array.isArray(list) ? list.filter((entry) => entry?.eventId && Array.isArray(entry.questions)) : [];
  const known = new Set(state.pendingQuestions.map((entry) => entry.eventId));
  const arrived = next.filter((entry) => !known.has(entry.eventId));
  const gone = state.pendingQuestions.filter((entry) => !next.some((item) => item.eventId === entry.eventId));
  state.pendingQuestions = next;
  renderQuestionDock();
  renderSessions();
  for (const entry of arrived) signalQuestion(entry);
  // A question answered anywhere takes its notification with it.
  if (gone.some((entry) => state.compactNotification?.kind === "question" && state.compactNotification.sessionId === entry.sessionId) && !hasPendingQuestion(state.compactNotification.sessionId)) dismissCompactNotification();
  syncCompactStatus();
}

function createToolCard(message) {
  const details = document.createElement("details");
  details.className = `tool-call${message.isError ? " failed" : ""}${message.nested ? " nested" : ""}${message.status === "running" && !message.isError ? " running" : ""}`;
  details.dataset.toolKey = `tool:${message.callId || message.seq || `${message.name || "tool"}:${message.arguments || ""}`}`;
  const summary = document.createElement("summary");
  summary.append(createIcon("command"));
  const identity = document.createElement("span");
  identity.className = "tool-identity";
  const name = document.createElement("b");
  name.textContent = message.name || "Tool call";
  const status = document.createElement("small");
  status.textContent = isWaitingUserQuestion(message) ? "waiting for your answer" : message.status === "running" ? "running" : message.isError ? "failed" : "completed";
  identity.append(name, status);
  summary.append(identity);
  if (Number.isFinite(message.durationMs)) {
    const duration = document.createElement("time");
    duration.textContent = message.durationMs < 1000 ? `${message.durationMs} ms` : `${(message.durationMs / 1000).toFixed(1)} s`;
    summary.append(duration);
  }
  if (isWaitingUserQuestion(message)) summary.append(createQuestionHandoffButton());
  summary.append(createIcon("chevron", "ui-icon tool-chevron"));
  const body = document.createElement("div");
  body.className = "tool-body";
  const addSection = (label, value) => {
    if (!value) return;
    const section = document.createElement("section");
    const heading = document.createElement("b");
    heading.textContent = label;
    const pre = document.createElement("pre");
    pre.textContent = value;
    section.append(heading, pre);
    body.append(section);
  };
  addSection("Input", message.arguments);
  addSection(message.isError ? "Error" : "Result", message.result);
  if (!body.childElementCount) {
    const pending = document.createElement("span");
    pending.className = "tool-pending";
    pending.textContent = "Waiting for the tool result…";
    body.append(pending);
  }
  details.append(summary, body);
  return details;
}

function createActivityRun(run) {
  const toolCount = run.length;
  if (toolCount === 1) return createToolCard(run[0]);
  const failedCount = run.filter((message) => message.isError).length;
  const allFailed = failedCount === toolCount;
  const partialFailure = failedCount > 0 && !allFailed;
  const running = run.some((message) => message.status === "running");
  const group = document.createElement("details");
  group.className = `tool-group${allFailed ? " failed" : ""}${partialFailure ? " partial-failure" : ""}${running ? " running" : ""}`;
  group.dataset.toolKey = `group:${run[0].callId || run[0].seq || run[0].name || "tool"}`;
  const summary = document.createElement("summary");
  summary.append(createIcon("command"));
  const identity = document.createElement("span");
  identity.className = "tool-group-identity";
  const label = document.createElement("b");
  label.textContent = `${toolCount} ${toolCount === 1 ? "tool" : "tools"}`;
  const meta = document.createElement("small");
  const names = [...new Set(run.map((message) => message.name).filter(Boolean))].slice(0, 3).join(" · ");
  const waitingQuestion = run.some(isWaitingUserQuestion);
  const statusText = waitingQuestion ? "waiting for your answer" : running
    ? `running${failedCount ? ` · ${failedCount} failed` : ""}`
    : allFailed
      ? "all failed"
      : partialFailure
        ? `${toolCount - failedCount} completed · ${failedCount} failed`
        : "completed";
  meta.textContent = names ? `${names} · ${statusText}` : statusText;
  const conflicts = run.filter(message => message.errorCode === "PTC_RUNTIME_CONFLICT").length;
  if (conflicts) {
    meta.textContent = `PTC busy · ${conflicts} blocked · ${statusText}`;
    meta.title = "Another run_code is still using this session. Check the running job before retrying.";
  }
  identity.append(label, meta);
  summary.append(identity);
  if (waitingQuestion) summary.append(createQuestionHandoffButton());
  summary.append(createIcon("chevron", "ui-icon tool-chevron"));
  const body = document.createElement("div");
  body.className = "tool-group-body";
  // Keep the summary cheap even after hundreds of retries. Materialize
  // recent calls first and keep older inputs and results within reach.
  const batchSize = 32;
  if (toolCount <= batchSize) {
    for (const message of run) body.append(createToolCard(message));
  } else {
    let end = toolCount;
    const earlier = document.createElement("button");
    earlier.type = "button";
    earlier.className = "tool-earlier";
    const reveal = () => {
      const start = Math.max(0, end - batchSize);
      const cards = run.slice(start, end).map(createToolCard);
      earlier.remove();
      body.prepend(...cards);
      end = start;
      if (end) {
        earlier.textContent = `Show ${Math.min(batchSize, end)} earlier calls (${end} remaining)`;
        body.prepend(earlier);
      }
    };
    earlier.addEventListener("click", reveal);
    group.addEventListener("toggle", () => { if (group.open && end === toolCount) reveal(); });
  }
  group.append(summary, body);
  return group;
}

function messagesNearBottom(root = $("#messages")) {
  return root.scrollHeight - root.scrollTop - root.clientHeight < 44;
}

function liveAssistantSnapshot() {
  const stream = state.liveStreamsBySession.get(state.selectedSessionId);
  if (stream?.text) return { text: stream.text, lastSeq: stream.lastSeq || "" };
  const activity = state.currentActivity;
  if (activity?.active && activity.kind === "writing" && activity.text) {
    return { text: activity.text, lastSeq: "activity" };
  }
  return null;
}

function messageTextOffset(root, node, offset) {
  if (!node || !root.contains(node)) return null;
  const range = document.createRange();
  range.selectNodeContents(root);
  try {
    range.setEnd(node, offset);
  } catch {
    return null;
  }
  return range.toString().length;
}

function captureMessageSelection(root) {
  const selection = window.getSelection();
  if (!selection?.rangeCount || selection.isCollapsed) return null;
  const anchor = messageTextOffset(root, selection.anchorNode, selection.anchorOffset);
  const focus = messageTextOffset(root, selection.focusNode, selection.focusOffset);
  return anchor === null || focus === null ? null : { anchor, focus };
}

function messageTextPoint(root, requestedOffset) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let remaining = Math.max(0, Number(requestedOffset) || 0);
  let node = walker.nextNode();
  let last = null;
  while (node) {
    last = node;
    if (remaining <= node.data.length) return { node, offset: remaining };
    remaining -= node.data.length;
    node = walker.nextNode();
  }
  return last ? { node: last, offset: last.data.length } : null;
}

function restoreMessageSelection(root, snapshot) {
  if (!snapshot) return;
  // Blocks that did not change keep their nodes, so a selection inside them is usually
  // still intact; re-resolving it by character offset is only for the case where the
  // selected text itself was rebuilt.
  const live = window.getSelection();
  if (live?.rangeCount && !live.isCollapsed && root.contains(live.anchorNode) && root.contains(live.focusNode)) return;
  const anchor = messageTextPoint(root, snapshot.anchor);
  const focus = messageTextPoint(root, snapshot.focus);
  if (!anchor || !focus) return;
  const selection = window.getSelection();
  selection.removeAllRanges();
  if (typeof selection.setBaseAndExtent === "function") {
    selection.setBaseAndExtent(anchor.node, anchor.offset, focus.node, focus.offset);
    return;
  }
  const range = document.createRange();
  const [start, end] = snapshot.anchor <= snapshot.focus ? [anchor, focus] : [focus, anchor];
  range.setStart(start.node, start.offset);
  range.setEnd(end.node, end.offset);
  selection.addRange(range);
}

function openToolKeys(root) {
  return new Set($$("details.tool-group[open], details.tool-call[open]")
    .filter((details) => root.contains(details))
    .map((details) => details.dataset.toolKey)
    .filter(Boolean));
}

function restoreOpenToolKeys(root, keys) {
  if (!keys.size) return;
  root.querySelectorAll("details.tool-group, details.tool-call").forEach((details) => {
    if (!keys.has(details.dataset.toolKey) || details.open) return;
    // Reopened, not opened: a card rebuilt with its result must not replay the reveal.
    details.dataset.restored = "1";
    details.open = true;
    requestAnimationFrame(() => { delete details.dataset.restored; });
  });
}

// Where the caller's own messages sit in the log. Scrolling back to "the thing I
// asked" meant dragging through everything the agent said in between; the rail turns
// that into one click. A rebuild must not throw the jump away, so the pin survives
// repaints and re-resolves the message instead of a stale offset.
// Like Harness, the rail lists turns at a fixed spacing in its own scroller.
// Only its visible slice is mounted: no overlapping ticks or skipped questions,
// and thousands of turns don't add thousands of nodes to every composer reflow.
const MESSAGE_MARKS_MAX = 400;
const MESSAGE_MARK_SPACING = 10;
const MESSAGE_RAIL_INSET = 6;
let messageMarkEntries = [];
let messageMarkActive = -1;
let messageMarksPointerInside = false;
let messageMarksFrame = 0;
let messageMarkSeek = null;
let messageMarkArchive = null;
const MESSAGE_PIN_MS = 1600;
const MESSAGE_PIN_OFFSET = 6;
function activeMessageScrollPin() {
  const pin = state.messageScrollPin;
  if (!pin) return null;
  if (Date.now() > pin.expires) { state.messageScrollPin = null; return null; }
  return pin;
}

function releaseMessageScrollPin() {
  state.messageScrollPin = null;
}

function applyMessageScrollPin({ smooth = false } = {}) {
  const pin = activeMessageScrollPin();
  if (!pin) return false;
  if (pin.sessionId !== undefined && pin.sessionId !== state.selectedSessionId) {
    state.messageScrollPin = null;
    return false;
  }
  const root = $("#messages");
  if (!root || root.clientHeight <= 0) return false;
  const node = root.querySelector(`[data-vmsg="${pin.msgIndex}"]`);
  if (!node) return false;
  // Measured, not offsetTop: the bubble's offsetParent is the wrap, not the scroller, so
  // only the live rectangles agree with what the scrollbar is actually showing.
  const delta = node.getBoundingClientRect().top - root.getBoundingClientRect().top;
  const limit = Math.max(0, root.scrollHeight - root.clientHeight);
  const target = Math.max(0, Math.min(limit, root.scrollTop + delta - MESSAGE_PIN_OFFSET));
  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  if (smooth && !reduceMotion) root.scrollTo({ top: target, behavior: "smooth" });
  else root.scrollTop = target;
  state.messagesStickToBottom = false;
  return true;
}

// scrollIntoView walks every scrollable ancestor, and overflow:hidden ancestors
// (.widget-shell, .chat-panel) qualify - a jump would drag the whole widget up
// behind it. Those containers never scroll by design, so pin them back to zero.
function pinTranscriptAncestors() {
  for (const selector of [".widget-shell", ".chat-panel", ".messages-wrap"]) {
    const node = $(selector);
    if (node) { node.scrollTop = 0; node.scrollLeft = 0; }
  }
}

function scrollToUserMessage(msgIndex) {
  if (!Number.isInteger(msgIndex)) return;
  // Resolved live, never from a captured node. renderMessages reconciles the log
  // on every change, so a bubble captured when the mark was drawn may be an
  // unloaded window away moments later. The message index cannot go stale that
  // way: the window expands to include it first.
  ensureMessageRendered(msgIndex);
  const node = document.querySelector(`#messages [data-vmsg="${msgIndex}"]`);
  if (!node) return;
  state.messagesStickToBottom = false;
  state.unseenMessages = 0;
  state.messageScrollPin = { msgIndex, sessionId: state.selectedSessionId, expires: Date.now() + MESSAGE_PIN_MS };
  // scrollIntoView rather than measured scrollTop math: rows that skipped layout
  // report remembered sizes, so math computed up front lands off target with nothing
  // left to correct it. The browser resolves the real geometry on the way there.
  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  node.scrollIntoView({ block: "start", behavior: reduceMotion ? "auto" : "smooth" });
  pinTranscriptAncestors();
  // Skipped rows still report placeholder sizes while the smooth flight is measured,
  // so it can land off target; the scrollend settle corrects that in a live window,
  // but a throttled one may never fire it. Re-assert the pin once it has landed.
  // A hand on the wheel released the pin already, so this never fights a deliberate
  // scroll; an expired pin is a no-op.
  setTimeout(() => {
    if (activeMessageScrollPin()) applyMessageScrollPin();
  }, 700);
  flashMessageMark(msgIndex);
  updateScrollLatestButton();
  scheduleMessageMarksUpdate();
}

// A marked message may sit in an unloaded part of the history. Center the
// window on it first, so the jump always lands on a real node.
function ensureMessageRendered(msgIndex) {
  const total = state.currentMessages.length;
  if (transcriptViewSessionId !== state.selectedSessionId) transcriptWindow(total);
  if (msgIndex >= transcriptViewStart && msgIndex < transcriptViewEnd) return false;
  const half = Math.floor(TRANSCRIPT_WINDOW_MAX / 2);
  let start = Math.max(0, msgIndex - half);
  const end = Math.min(total, start + TRANSCRIPT_WINDOW_MAX);
  start = Math.max(0, end - TRANSCRIPT_WINDOW_MAX);
  transcriptViewStart = start;
  transcriptViewEnd = end;
  transcriptViewTotal = total;
  state.messagesStickToBottom = false;
  renderMessages(state.currentMessages);
  return true;
}

function setMessageMarkArchive(sessionId, view) {
  const entries = Array.isArray(view?.earlierPrompts) ? view.earlierPrompts : [];
  const signature = JSON.stringify(entries);
  const changed = messageMarkArchive?.sessionId !== sessionId || messageMarkArchive?.signature !== signature;
  messageMarkArchive = { sessionId, entries, oldest: view?.oldest, signature };
  return changed;
}

async function seekEarlierPrompt(mark) {
  const sessionId = state.selectedSessionId;
  const seek = { sessionId, seq: mark.seq };
  messageMarkSeek = seek;
  const rail = $("#messageMarks");
  rail.setAttribute("aria-busy", "true");
  try {
    while (messageMarkSeek === seek && state.selectedSessionId === sessionId) {
      const index = state.currentMessages.findIndex(message => message.role === "user" && !message.command
        && message.seq >= mark.seq && (mark.end == null || message.seq < mark.end));
      if (index >= 0) { scrollToUserMessage(index); return; }
      if (!state.historyHasOlder || messageMarkArchive?.oldest <= mark.seq) break;
      if (state.historyOlderLoading) {
        await new Promise(resolve => setTimeout(resolve, 80));
        continue;
      }
      const previous = messageMarkArchive?.oldest;
      const status = await loadOlderHistory({ seek: true });
      if (status !== "applied" || (state.historyHasOlder && !(messageMarkArchive?.oldest < previous))) break;
    }
    if (messageMarkSeek === seek && state.selectedSessionId === sessionId) {
      showToast("Could not load this question. Try again.", "alert", { kind: "error" });
    }
  } finally {
    if (messageMarkSeek === seek) messageMarkSeek = null;
    if (!messageMarkSeek) rail.removeAttribute("aria-busy");
  }
}

function renderMessageMarks() {
  const rail = $("#messageMarks");
  const root = $("#messages");
  const messages = state.currentMessages;
  const entries = messageMarkArchive?.sessionId === state.selectedSessionId && state.historyHasOlder
    ? messageMarkArchive.entries.map(mark => ({ ...mark, msgIndex: -1 })) : [];
  for (let index = 0; index < messages.length; index += 1) {
    if (messages[index]?.role === "user" && !messages[index].command) entries.push({
      msgIndex: index,
      label: compactText(messages[index]?.text || "Message with attachments", 280),
    });
  }
  const signature = JSON.stringify([state.selectedSessionId, entries]);
  const changed = signature !== state.messageMarksSignature;
  if (changed) {
    hideChatTooltip();
    state.messageMarksSignature = signature;
    messageMarkEntries = entries;
    messageMarkActive = -1;
  }
  const visible = entries.length > 0;
  rail.classList.toggle("has-marks", visible);
  root.parentElement?.classList.toggle("has-marks", visible);
  rail.dataset.turnCount = String(entries.length);
  const height = entries.length * MESSAGE_MARK_SPACING + MESSAGE_RAIL_INSET * 2;
  rail.style.setProperty("--message-rail-height", `${height}px`);
  if (!rail.firstElementChild) {
    const track = document.createElement("div");
    track.className = "message-marks-track";
    rail.append(track);
  }
  rail.firstElementChild.style.height = `${height}px`;
  if (!visible) rail.firstElementChild.replaceChildren();
  if (changed) syncMessageMarksPosition();
  else scheduleMessageMarksUpdate();
  return changed;
}

function drawMessageMarks() {
  const rail = $("#messageMarks");
  const track = rail.firstElementChild;
  if (!track || !rail.classList.contains("has-marks")) return;
  const start = Math.max(0, Math.floor((rail.scrollTop - MESSAGE_RAIL_INSET) / MESSAGE_MARK_SPACING) - 3);
  const end = Math.min(messageMarkEntries.length, start + MESSAGE_MARKS_MAX - 1,
    Math.ceil((rail.scrollTop + rail.clientHeight) / MESSAGE_MARK_SPACING) + 3);
  const existing = new Map([...track.children].map(tick => [Number(tick.dataset.ordinal), tick]));
  const focused = document.activeElement?.closest("#messageMarks .message-mark");
  const ordinals = new Set(Array.from({ length: Math.max(0, end - start) }, (_, i) => start + i));
  if (focused && Number(focused.dataset.ordinal) < messageMarkEntries.length) ordinals.add(Number(focused.dataset.ordinal));
  const nodes = [...ordinals].sort((a, b) => a - b).map(ordinal => {
    const mark = messageMarkEntries[ordinal];
    let tick = existing.get(ordinal);
    if (!tick) {
      tick = document.createElement("button");
      tick.type = "button";
      tick.className = "message-mark";
      tick.setAttribute("aria-controls", "messages");
      // Always resolve the live message, including unloaded transcript windows.
      tick.addEventListener("click", () => {
        const entry = messageMarkEntries[Number(tick.dataset.ordinal)];
        if (!entry) return;
        if (entry.msgIndex < 0) { void seekEarlierPrompt(entry); return; }
        messageMarkSeek = null;
        scrollToUserMessage(Number(tick.dataset.msgIndex));
      });
    }
    const loaded = mark.msgIndex >= 0 && mark.msgIndex >= transcriptViewStart && mark.msgIndex < transcriptViewEnd;
    const tabIndex = ordinal === (focused ? Number(focused.dataset.ordinal) : messageMarkActive) ? 0 : -1;
    const signature = JSON.stringify([ordinal, messageMarkEntries.length, mark.msgIndex, mark.label, loaded, messageMarkActive === ordinal, tabIndex]);
    if (tick.messageMarkSignature === signature) return tick;
    tick.messageMarkSignature = signature;
    tick.style.top = `${MESSAGE_RAIL_INSET + ordinal * MESSAGE_MARK_SPACING}px`;
    tick.dataset.ordinal = String(ordinal);
    tick.dataset.msgIndex = String(mark.msgIndex);
    tick.dataset.tooltip = `Question ${ordinal + 1} of ${messageMarkEntries.length}\n${mark.label}`;
    tick.setAttribute("aria-label", `Your message ${ordinal + 1} of ${messageMarkEntries.length}: ${mark.label}`);
    tick.classList.toggle("unloaded", !loaded);
    if (ordinal === messageMarkActive) tick.setAttribute("aria-current", "true");
    else tick.removeAttribute("aria-current");
    tick.tabIndex = tabIndex;
    return tick;
  });
  // Drop obsolete siblings first. Moving the already-focused tick with
  // insertBefore would blur it when a virtualized keyboard jump changes slices.
  const retained = new Set(nodes);
  for (const child of [...track.children]) if (!retained.has(child)) child.remove();
  reconcileChildren(track, nodes);
  rail.classList.toggle("fade-top", rail.scrollTop > 1);
  rail.classList.toggle("fade-bottom", rail.scrollHeight - rail.scrollTop - rail.clientHeight > 1);
}

function syncMessageMarksPosition() {
  const rail = $("#messageMarks");
  const root = $("#messages");
  if (!rail.classList.contains("has-marks") || !root.clientHeight || state.windowMode !== "full") return;
  let msgIndex = activeMessageScrollPin()?.msgIndex;
  if (msgIndex === undefined) {
    if (messagesNearBottom() && transcriptAtLatest()) msgIndex = state.currentMessages.length - 1;
    else {
      const top = root.getBoundingClientRect().top + MESSAGE_PIN_OFFSET;
      for (const node of root.children) {
        if (node.dataset.vmsg === undefined || node.getBoundingClientRect().bottom <= top) continue;
        msgIndex = Number(node.dataset.vmsg);
        break;
      }
    }
  }
  if (msgIndex !== undefined) {
    // The visible assistant/tool row belongs to the preceding user question.
    let low = 0, high = messageMarkEntries.length;
    while (low < high) {
      const mid = (low + high) >>> 1;
      if (messageMarkEntries[mid].msgIndex <= msgIndex) low = mid + 1;
      else high = mid;
    }
    messageMarkActive = Math.max(0, low - 1);
  } else messageMarkActive = Math.max(0, messageMarkActive);
  // Never move a mark from underneath a hovering pointer or keyboard focus.
  if (!messageMarksPointerInside && !rail.contains(document.activeElement)) {
    const center = MESSAGE_RAIL_INSET + messageMarkActive * MESSAGE_MARK_SPACING + MESSAGE_MARK_SPACING / 2;
    rail.scrollTop = Math.max(0, center - rail.clientHeight / 2);
  }
  drawMessageMarks();
}

function scheduleMessageMarksUpdate() {
  if (messageMarksFrame) return;
  messageMarksFrame = requestAnimationFrame(() => {
    messageMarksFrame = 0;
    syncMessageMarksPosition();
  });
}

// The rail lands you somewhere in the middle of a long conversation, where one bubble
// looks like another. The pulse says which one you asked for, and it is re-applied by
// index after a rebuild so a poll landing mid-flash does not swallow it.
function flashMessageMark(msgIndex) {
  clearTimeout(state.messageMarkFlashTimer);
  state.messageMarkFlashIndex = msgIndex;
  paintMessageMarkFlash();
  state.messageMarkFlashTimer = setTimeout(() => {
    state.messageMarkFlashIndex = null;
    for (const previous of $$("#messages .bubble.mark-target")) previous.classList.remove("mark-target");
  }, 1200);
}

function paintMessageMarkFlash() {
  for (const previous of $$("#messages .bubble.mark-target")) previous.classList.remove("mark-target");
  if (state.messageMarkFlashIndex === null || state.messageMarkFlashIndex === undefined) return;
  const node = document.querySelector(`#messages [data-vmsg="${state.messageMarkFlashIndex}"]`);
  if (node) node.classList.add("mark-target");
}

// Reading position belongs to the user. Only an explicit rail or Latest click
// starts a smooth scroll; idle timers must never pull a message into alignment.
function syncMessageMagnet() {
  $("#messages").classList.remove("magnet");
}

function updateScrollLatestButton() {
  const button = $("#scrollLatestButton");
  const hiddenNewer = transcriptHiddenNewerCount();
  const arrived = transcriptArrivedCount();
  const visible = !state.messagesStickToBottom || hiddenNewer > 0;
  const label = arrived > 1
    ? `${arrived} new`
    : arrived === 1
      ? "New"
      : hiddenNewer > 0
        ? "Latest"
        : state.unseenMessages > 1 ? `${state.unseenMessages} new` : state.unseenMessages === 1 ? "New" : "Latest";
  const signature = JSON.stringify([visible, label]);
  if (signature === state.scrollLatestSignature) return false;
  state.scrollLatestSignature = signature;
  button.hidden = !visible;
  $("#scrollLatestCount").textContent = label;
  return true;
}

// The glide was aimed at the foot it saw when the pill was pressed. Rows that formatted,
// decoded or arrived during the flight moved that foot, and the glide landing short of it
// used to lower the follow flag for a reader who had just asked for the latest. Nothing
// but a hand interrupts the glide (wheel, pointer and keys cancel it before this runs), so
// it ends at the newest message, following it.
function finishScrollLatestAutoScroll() {
  clearTimeout(state.scrollLatestAutoScrollTimer);
  state.scrollLatestAutoScrollTimer = null;
  state.scrollLatestAutoScrolling = false;
  const root = $("#messages");
  if (state.messagesStickToBottom && transcriptAtLatest() && !messagesNearBottom(root)) settleTranscriptScroll(root, root.scrollHeight);
  const nearBottom = messagesNearBottom(root) && transcriptAtLatest();
  state.messagesStickToBottom = nearBottom;
  if (nearBottom) state.unseenMessages = 0;
  noteTranscriptSeen(root);
  updateScrollLatestButton();
  scheduleTranscriptViewportRepair();
}

function animateScrollLatestCompletion(sessionId) {
  if (state.windowMode !== "full" || sessionId !== state.selectedSessionId || state.messagesStickToBottom) return false;
  updateScrollLatestButton();
  const button = $("#scrollLatestButton");
  button.classList.remove("completion-pop");
  void button.offsetWidth;
  button.classList.add("completion-pop");
  setTimeout(() => button.classList.remove("completion-pop"), 760);
  return true;
}

// ---------------------------------------------------------------------------
// The transcript is reconciled, not rebuilt.
//
// The log used to be thrown away and rebuilt on every change - each poll while a tool ran,
// each result that landed. Every bubble was a new node, so entry animations replayed on
// bubbles that had been there for minutes, images reloaded, an open card had to be re-found
// by key, and a text selection had to be captured and re-resolved by character offset. Now
// every block carries a key and a signature: a block whose signature did not change keeps
// the very node it had, and only the blocks that are new or different are built. The
// children are patched in place, so nothing that did not change moves.
// ---------------------------------------------------------------------------
function transcriptCache() {
  if (state.transcriptCacheSessionId !== state.selectedSessionId) {
    state.transcriptCache = new Map();
    state.transcriptCacheSessionId = state.selectedSessionId;
  }
  return state.transcriptCache;
}

function messageSignature(message) {
  if (message.toolRun) return message.toolRun.map(messageSignature).join("|");
  return JSON.stringify([
    message.role,
    message.command || "",
    message.seq || "",
    message.callId || "",
    message.status || "",
    Boolean(message.isError),
    message.text || "",
    message.arguments || "",
    message.result || "",
    message.errorCode || "",
    message.timing || null,
    message.beforeTokens ?? null,
    message.afterTokens ?? null,
    Boolean(message.estimated),
    (message.attachments || []).map((attachment) => [attachment.kind, attachment.previewKind, attachment.mediaType, attachment.name, attachment.data?.length || 0]),
  ]);
}

function messageBlockKey(message, index) {
  return `${message.role}:${message.seq || message.callId || `i${index}`}`;
}

// Only what differs is touched: an unchanged node is left exactly where it is, a new one is
// inserted before whatever currently holds its place, and leftovers at the end are dropped.
function reconcileChildren(root, nodes) {
  let index = 0;
  for (const node of nodes) {
    const current = root.childNodes[index];
    if (current !== node) root.insertBefore(node, current || null);
    index += 1;
  }
  while (root.childNodes.length > nodes.length) root.lastChild.remove();
}

// A block that arrives while the log is already on screen slides in; the first load of a
// session does not animate a hundred bubbles at once.
// With motion off there is no animation to end, so the class used to stay on every bubble
// built in the meantime, and switching Motion effects back on slid the whole transcript in
// at once. The timer covers any other animationend that never arrives.
const TRANSCRIPT_ENTER_FALLBACK_MS = 600;
// Blocks that arrive together rise one after another, a frame apart. A larger batch is a
// catch-up rather than an arrival, so it simply appears: the batch is settled in a microtask,
// before anything is painted, and loses its entrance there.
const TRANSCRIPT_ENTER_STAGGER_MS = 40;
const TRANSCRIPT_ENTER_STAGGER_MAX = 3;
const TRANSCRIPT_ENTER_BATCH_MAX = 6;
let transcriptEnterBatch = [];
function settleTranscriptEnterBatch() {
  const batch = transcriptEnterBatch;
  transcriptEnterBatch = [];
  if (batch.length <= TRANSCRIPT_ENTER_BATCH_MAX) return;
  for (const node of batch) {
    node.classList.remove("enter", "arrive-pulse", "arrive-fresh", "arrive-tall");
    node.style.removeProperty("--enter-delay");
  }
}
// A new tool call, a run that just gained one, and an answer that just finished get one pass
// of light around their edge and a small spring in size. A fresh node fades in as well; one
// that takes the place of a node already on screen (a grown run, the bubble that streamed the
// answer) must not blink, so it only springs.
const TRANSCRIPT_ARRIVAL_MS = 1000;
function markTranscriptArrival(node, { fresh = false } = {}) {
  if (prefersReducedMotion()) return;
  hopAvatar();
  const position = transcriptEnterBatch.push(node) - 1;
  if (position === 0) queueMicrotask(settleTranscriptEnterBatch);
  const delay = Math.min(position, TRANSCRIPT_ENTER_STAGGER_MAX) * TRANSCRIPT_ENTER_STAGGER_MS;
  node.style.setProperty("--enter-delay", `${delay}ms`);
  node.classList.add("arrive-pulse");
  node.classList.toggle("arrive-fresh", fresh);
  setTimeout(() => {
    node.classList.remove("arrive-pulse", "arrive-fresh", "arrive-tall");
    node.style.removeProperty("--enter-delay");
  }, TRANSCRIPT_ARRIVAL_MS + delay);
}
// The slime hops once for every new tool call and every finished answer, in the title bar or
// as the avatar, at most once a beat: a burst of calls is one hop, not a seizure. Never during
// a fold, whose own animation owns the avatar then.
const AVATAR_HOP_MS = 620;
let avatarHopAt = 0;
function hopAvatar() {
  const now = performance.now();
  if (now - avatarHopAt < AVATAR_HOP_MS) return;
  if (document.body.classList.contains("mode-transition-in") || document.body.classList.contains("mode-transition-out")) return;
  const target = state.windowMode === "orb" ? $("#orbRestore") : state.windowMode === "full" ? $("#avatarShell") : null;
  if (!target) return;
  avatarHopAt = now;
  target.classList.add("avatar-hop");
  setTimeout(() => target.classList.remove("avatar-hop"), AVATAR_HOP_MS);
}
// Tool runs are keyed by every call in them, so a run that gained a call is a new key whose
// old key is a prefix of it.
function transcriptRunGrew(key, cache) {
  if (!key.startsWith("tools:")) return false;
  for (const previous of cache.keys()) if (previous.startsWith("tools:") && key.startsWith(`${previous}|`)) return true;
  return false;
}
function markTranscriptEntry(node) {
  if (prefersReducedMotion()) return;
  const position = transcriptEnterBatch.push(node) - 1;
  if (position === 0) queueMicrotask(settleTranscriptEnterBatch);
  node.style.setProperty("--enter-delay", `${Math.min(position, TRANSCRIPT_ENTER_STAGGER_MAX) * TRANSCRIPT_ENTER_STAGGER_MS}ms`);
  node.classList.add("enter");
  let timer = null;
  const settle = () => {
    clearTimeout(timer);
    node.classList.remove("enter");
    node.style.removeProperty("--enter-delay");
    node.removeEventListener("animationend", onEnd);
  };
  const onEnd = (event) => { if (event.target === node) settle(); };
  timer = setTimeout(settle, TRANSCRIPT_ENTER_FALLBACK_MS);
  node.addEventListener("animationend", onEnd);
}

function transcriptEmptyState() {
  const node = document.createElement("div");
  node.className = "empty-state";
  node.textContent = state.selectedSessionId ? "Write a message to start this session." : "Write a message — the widget will create a session.";
  return node;
}

// Between choosing a session and its history arriving, the log used to say "Write a message
// to start this session" - wrong for a moment, then a jump when the real messages landed.
// Three quiet placeholder bubbles say "loading" without claiming anything else.
function transcriptSkeleton() {
  const node = document.createElement("div");
  node.className = "transcript-skeleton";
  node.setAttribute("aria-hidden", "true");
  for (const width of [74, 52, 86]) {
    const row = document.createElement("div");
    row.className = "skeleton-bubble";
    row.style.width = `${width}%`;
    node.append(row);
  }
  return node;
}

function transcriptAwaitingHistory() {
  return Boolean(state.selectedSessionId) && state.historyPendingSessionId === state.selectedSessionId;
}

function createContextCompactionDivider(message, divider = document.createElement("div")) {
  divider.replaceChildren();
  divider.className = "context-compaction";
  divider.setAttribute("role", "separator");
  const label = document.createElement("span");
  label.className = "context-compaction-label";
  const hasCounts = Number.isFinite(message.beforeTokens) && Number.isFinite(message.afterTokens);
  const fullContext = message.countScope === "context";
  label.textContent = hasCounts
    ? `${fullContext ? "Context" : "Fragment"} ${message.estimated ? "≈ " : ""}${formatTokens(message.beforeTokens)} → ${formatTokens(message.afterTokens)}`
    : "Context compacted";
  const description = hasCounts
    ? `Context compacted · ${message.beforeTokens.toLocaleString()} → ${message.afterTokens.toLocaleString()} tokens · ${fullContext ? (message.estimated ? "Estimated full context, including retained messages and prompt overhead" : "Prompt size the provider reported on the last request before and the first request after") : "Replaced fragment → summary only. The full context shows once the provider answers after the compaction"}`
    : "Context compacted · Token counts unavailable in this history";
  divider.title = description;
  divider.setAttribute("aria-label", description);
  divider.append(label);
  return divider;
}

function createMessageBubble(message, bubble = document.createElement("div")) {
  if (message.role === "compaction") return createContextCompactionDivider(message);
  bubble.className = `bubble ${message.role}`;
  delete bubble.dataset.formatted;
  delete bubble.dataset.liveSeq;
  liveBubbleText.delete(bubble);
  liveMarkdownParts.delete(bubble);
  bubble.replaceChildren();
  if (message.role === "error" && /\b429\b/.test(message.text || "")) {
    bubble.classList.add("provider-rate-limit");
    const title = document.createElement("strong");
    title.textContent = /:free|is_free_pool/.test(message.text) ? "Free provider is temporarily busy (429)" : "Provider rate limit (429)";
    const hint = document.createElement("p"); hint.textContent = "Retry later or choose another model.";
    const details = document.createElement("details"), summary = document.createElement("summary"), original = document.createElement("pre");
    summary.textContent = "Provider details"; original.textContent = message.text;
    details.append(summary, original); bubble.append(title, hint, details); return bubble;
  }
  const engineCrash = message.role === "error" ? describeSelectedEngineCrash(message.text) : null;
  if (engineCrash) return createEngineCrashBubble(message, bubble, engineCrash);
  if (message.role === "warning" && message.code === "output-token-limit") {
    const title = document.createElement("strong");
    title.textContent = message.title || "Output token limit reached";
    const text = document.createElement("p");
    text.textContent = message.text;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "ghost-button";
    button.textContent = "Continue";
    const sessionId = state.selectedSessionId;
    const continuationKey = `${sessionId}:${message.seq}`;
    button.disabled = state.continuedCutoffs.has(continuationKey);
    if (button.disabled) button.textContent = "Continuation sent";
    button.addEventListener("click", async () => {
      if (button.disabled) return;
      button.disabled = true;
      try {
        await window.widget.send({ sessionId, text: "Continue from the interruption without repeating completed work. Produce a substantive answer, not only internal reasoning.", timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone });
        state.continuedCutoffs.add(continuationKey);
        if (state.continuedCutoffs.size > 128) state.continuedCutoffs.delete(state.continuedCutoffs.values().next().value);
        button.textContent = "Continuation sent";
        if (sessionId === state.selectedSessionId) await refresh({ afterCurrent: true });
      } catch (error) { button.disabled = false; if (sessionId === state.selectedSessionId) showComposerError(error, "Continuation failed"); }
    });
    bubble.append(title, text, button);
    return bubble;
  }
  if (message.html) {
    bubble.innerHTML = message.html;
    if (message.html.includes("<pre")) decorateCodeBlocks(bubble);
  } else if (message.text) {
    bubble.classList.add("plain");
    bubble.textContent = message.text;
  }
  const attachmentStrip = message.role === "user" ? createMessageAttachmentStrip(message.attachments) : null;
  if (attachmentStrip) {
    bubble.classList.add("has-attachments");
    if (!message.text) bubble.classList.add("attachment-only");
    bubble.append(attachmentStrip);
  }
  // Your own message keeps its actions in the gutter on its left; an answer's sit in a row
  // under it, where a reader who has just finished it looks for them.
  if (message.role === "user" && message.text) bubble.prepend(createBubbleActions(message));
  if (message.role === "assistant" && message.text) bubble.append(createBubbleActions(message));
  return bubble;
}

// A provider whose native engine died reports a raw process exit code. engine-crash.js
// names it; the selected chat's context meter decides whether compacting is worth offering.
function describeSelectedEngineCrash(text) {
  const pressure = contextPressure(selectedSessionRow());
  return window.engineCrash?.describeEngineCrash(text, { contextUsed: pressure?.used, contextWindow: pressure?.total }) || null;
}

function createEngineCrashBubble(message, bubble, crash) {
  bubble.classList.add("engine-crash");
  const title = document.createElement("strong");
  title.textContent = crash.title;
  const summary = document.createElement("p");
  summary.textContent = `${crash.summary} ${crash.explanation}${crash.restartsItself ? " The provider restarts it on the next request." : ""}`;
  bubble.append(title, summary);
  if (crash.contextText) {
    const context = document.createElement("p");
    context.textContent = crash.contextText;
    bubble.append(context);
  }
  const sessionId = state.selectedSessionId;
  const actions = document.createElement("div");
  actions.className = "engine-crash-actions";
  const retry = document.createElement("button");
  const retryKey = `engine-crash:${sessionId}:${message.seq}`;
  retry.type = "button";
  retry.className = "ghost-button";
  retry.disabled = !sessionId || state.continuedCutoffs.has(retryKey);
  retry.textContent = state.continuedCutoffs.has(retryKey) ? "Retry sent" : "Retry";
  retry.addEventListener("click", async () => {
    if (retry.disabled) return;
    retry.disabled = true;
    try {
      await window.widget.send({ sessionId, text: window.engineCrash.RETRY_PROMPT, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone });
      state.continuedCutoffs.add(retryKey);
      if (state.continuedCutoffs.size > 128) state.continuedCutoffs.delete(state.continuedCutoffs.values().next().value);
      retry.textContent = "Retry sent";
      if (sessionId === state.selectedSessionId) await refresh({ afterCurrent: true });
    } catch (error) { retry.disabled = false; if (sessionId === state.selectedSessionId) showComposerError(error, "Retry failed"); }
  });
  actions.append(retry);
  if (crash.compactSuggested && sessionId) {
    const compact = document.createElement("button");
    compact.type = "button";
    compact.className = "ghost-button";
    compact.textContent = "Compact context";
    compact.title = "Run /compact to summarize older history before retrying";
    compact.addEventListener("click", () => {
      compact.disabled = true;
      executeHarnessCommand("/compact", sessionId).catch(showError).finally(() => { compact.disabled = false; });
    });
    actions.append(compact);
  }
  const details = document.createElement("details"), detailsSummary = document.createElement("summary"), original = document.createElement("pre");
  detailsSummary.textContent = "Provider message";
  original.textContent = crash.original;
  details.append(detailsSummary, original);
  bubble.append(actions, details);
  return bubble;
}

// A fenced block gets a header naming its language and a copy button. The label is an
// attribute that CSS paints, so selecting the answer never picks it up, and the button
// copies exactly the code - not the prose around it.
function decorateCodeBlocks(root) {
  for (const pre of root.querySelectorAll("pre")) {
    if (pre.parentElement?.classList.contains("code-block")) continue;
    const code = pre.querySelector("code");
    const language = /(?:^|\s)language-([\w#+.-]{1,24})/.exec(code?.className || "")?.[1] || "";
    const block = document.createElement("div");
    block.className = "code-block";
    block.dataset.lang = language.toLowerCase() || "code";
    pre.replaceWith(block);
    block.append(pre, createCodeCopyButton(pre));
  }
}

function createCodeCopyButton(pre) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "code-copy";
  button.title = "Copy code";
  button.setAttribute("aria-label", "Copy code");
  button.append(createIcon("copy"));
  button.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    copyMessageText(pre.textContent.replace(/\n$/, ""), button);
  });
  return button;
}

function createSteeringBubble(item) {
  const bubble = document.createElement("div");
  bubble.className = "bubble user steering-message";
  bubble.dataset.steeringId = item.id || "";
  const text = document.createElement("span");
  text.textContent = item.preview || item.text || "Queued message";
  const status = document.createElement("small");
  status.textContent = "sending now";
  bubble.append(text, status);
  return bubble;
}

// Every message can be copied, and your own can be put back in the composer to be sent
// again or changed. An interior float reserves real space in the first text lines,
// without adding an invisible footer or covering content when controls appear.
function createBubbleActions(message) {
  const actions = document.createElement("span");
  actions.className = "bubble-actions";
  actions.append(bubbleActionButton("copy", "Copy message", (button) => copyMessageText(message.text, button)));
  if (message.role === "assistant" && message.timing) {
    const { tokensPerSecond, output, elapsedMs, firstBlockMs } = message.timing;
    const rate = document.createElement("small");
    rate.className = "response-speed";
    rate.textContent = `${tokensPerSecond.toFixed(1)} tok/s`;
    rate.title = `${output} output tokens in ${(elapsedMs / 1000).toFixed(2)} s · average from first block to finish`
      + (firstBlockMs != null ? ` · first block after ${(firstBlockMs / 1000).toFixed(2)} s` : "");
    actions.append(rate);
  }
  if (message.role === "user") actions.append(bubbleActionButton("reuse", "Put this message back in the composer", () => reuseMessageText(message.text)));
  return actions;
}

function bubbleActionButton(icon, title, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `bubble-action ${icon}`;
  button.title = title;
  button.setAttribute("aria-label", title);
  button.append(createIcon(icon));
  button.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    onClick(button);
  });
  return button;
}

// The main process writes the clipboard: the page's own clipboard API needs a permission
// Deck denies to its renderer, and a focused window the widget often is not.
async function copyMessageText(text, button) {
  try {
    await window.widget.copyText(String(text || ""));
  } catch {
    showToast("Could not copy", "alert", { kind: "error" });
    return false;
  }
  if (button) {
    button.classList.remove("copied");
    void button.offsetWidth;
    button.classList.add("copied");
    setTimeout(() => button.classList.remove("copied"), 1200);
  }
  showToast("Copied to clipboard", "check");
  return true;
}

function reuseMessageText(text) {
  const input = $("#messageInput");
  const current = input.value.replace(/\s+$/, "");
  input.value = current ? `${current}\n${text}` : String(text || "");
  resetComposerRecall();
  resizeMessageInput({ immediate: true });
  renderCommandHint();
  input.focus();
  input.setSelectionRange(input.value.length, input.value.length);
  showToast("Back in the composer", "edit");
}

// One line of feedback for an action that would otherwise finish silently - copied, sent
// now, goal paused. It floats over the foot of the log for a moment and leaves.
const TOAST_MS = 1700;
function showToast(text, icon = "check", { kind = "", duration = TOAST_MS } = {}) {
  const stack = $("#toastStack");
  if (!stack) return null;
  const toast = document.createElement("div");
  toast.className = `toast${kind ? ` ${kind}` : ""}`;
  toast.append(createIcon(icon), Object.assign(document.createElement("span"), { textContent: text }));
  while (stack.childElementCount >= 2) stack.firstElementChild.remove();
  stack.append(toast);
  setTimeout(() => {
    toast.classList.add("leaving");
    // With motion off there is no animation to end, so the fallback timer does the removing.
    toast.addEventListener("animationend", () => toast.remove(), { once: true });
    setTimeout(() => toast.remove(), 320);
  }, duration);
  return toast;
}
const GOAL_TOASTS = [["/goal pause", "Goal paused"], ["/goal resume", "Goal resumed"], ["/goal clear", "Goal cleared"], ["/goal edit", "Goal updated"]];

// The composer remembers. Unsent text follows its session through the picker, and from an
// empty composer the arrow keys walk back through what was sent, the way a shell does.
const COMPOSER_HISTORY_LIMIT = 50;
function composerSessionKey(sessionId = state.selectedSessionId) {
  return sessionId || "new";
}

function resetComposerRecall() {
  state.composerHistoryIndex = null;
  state.composerHistoryDraft = "";
}

function stashComposerDraft(sessionId) {
  const input = $("#messageInput");
  if (!input) return;
  const key = composerSessionKey(sessionId);
  if (input.value.trim()) state.composerDraftsBySession.set(key, input.value);
  else state.composerDraftsBySession.delete(key);
}

function restoreComposerDraft(sessionId) {
  const input = $("#messageInput");
  if (!input) return;
  input.value = state.composerDraftsBySession.get(composerSessionKey(sessionId)) || "";
  resetComposerRecall();
  resizeMessageInput({ immediate: true });
  renderCommandHint();
}

function rememberSentMessage(sessionId, text) {
  const key = composerSessionKey(sessionId);
  const history = (state.composerHistoryBySession.get(key) || []).filter((entry) => entry !== text);
  history.push(text);
  state.composerHistoryBySession.set(key, history.slice(-COMPOSER_HISTORY_LIMIT));
  state.composerDraftsBySession.delete(key);
  resetComposerRecall();
}

function recallComposerHistory(step) {
  const input = $("#messageInput");
  const history = state.composerHistoryBySession.get(composerSessionKey()) || [];
  if (!history.length) return false;
  const recalling = state.composerHistoryIndex !== null;
  // Only an empty composer answers the arrows; a message being written keeps them for the
  // caret. Once a recalled message is showing, the arrows keep walking - but only from its
  // first or last line, so a multi-line recall can still be edited with the keyboard.
  if (!recalling && (input.value !== "" || step > 0)) return false;
  if (recalling && step < 0 && input.value.slice(0, input.selectionStart).includes("\n")) return false;
  if (recalling && step > 0 && input.value.slice(input.selectionEnd).includes("\n")) return false;
  if (!recalling) {
    state.composerHistoryDraft = input.value;
    state.composerHistoryIndex = history.length;
  }
  const next = state.composerHistoryIndex + step;
  if (next < 0) return true;
  if (next >= history.length) {
    input.value = state.composerHistoryDraft;
    resetComposerRecall();
  } else {
    input.value = history[next];
    state.composerHistoryIndex = next;
  }
  resizeMessageInput({ immediate: true });
  input.setSelectionRange(input.value.length, input.value.length);
  renderCommandHint();
  return true;
}

// The live bubble. Its text is kept off the DOM so a compare never reads a formatted
// tree back as a string.
const liveBubbleText = new WeakMap();
const LIVE_MARKDOWN_MAX_CHARS = 60000;
let liveMarkdownInFlight = false;
let liveMarkdownPending = null;

function createLiveBubble() {
  const bubble = document.createElement("div");
  bubble.className = "bubble assistant plain live-assistant";
  return bubble;
}

function liveCaret() {
  const caret = document.createElement("span");
  caret.className = "live-caret";
  caret.setAttribute("aria-hidden", "true");
  return caret;
}

// The caret belongs at the end of the text - inside the last paragraph or list item. After
// a code block or a table it sits on its own line below.
function liveCaretHost(bubble) {
  let host = bubble;
  for (;;) {
    const last = host.lastElementChild;
    if (!last || !["P", "LI", "UL", "OL", "BLOCKQUOTE", "H1", "H2", "H3", "H4", "H5", "H6"].includes(last.tagName)) return host;
    host = last;
  }
}

// The answer is formatted while it streams. Plain text was fine to read, but the finished
// message came back from history as Markdown, so every turn ended with the bubble it had
// been growing for a minute being reflowed into headings, lists and code. The first chunk
// is painted as text at once so nothing waits on IPC; from then on each change goes through
// the same sanitizer that renders history, one request in flight at a time, and only the
// newest text is allowed to land.
function paintLiveText(bubble, text) {
  if (liveBubbleText.get(bubble) === text) return false;
  liveBubbleText.set(bubble, text);
  if (!bubble.dataset.formatted || text.length > LIVE_MARKDOWN_MAX_CHARS) {
    delete bubble.dataset.formatted;
    bubble.classList.add("plain");
    bubble.textContent = text.length > LIVE_MARKDOWN_MAX_CHARS
      ? `Earlier output is available when this answer finishes.\n\n${text.slice(-LIVE_MARKDOWN_MAX_CHARS)}`
      : text;
    bubble.append(liveCaret());
  }
  scheduleLiveMarkdown(bubble, text);
  return true;
}

// A streaming answer is formatted in two parts: the blocks it has finished - everything before
// the last top-level block that starts after a blank line outside a code fence - and the block
// still being written. Finished blocks are formatted once and stay in the DOM; each update
// formats and replaces only the tail. Formatting the whole answer on every update made the
// main process re-run Markdown over up to 60,000 characters several times a second, and the
// renderer laid the whole bubble out again each time: with 13 chats streaming (npm run
// test:scale) that was 1.6 s of forced layout in 8 s, and frames of 50-130 ms while reading.
// The finished message still comes back from history formatted whole.
const liveMarkdownParts = new WeakMap();

function liveStableBoundary(text) {
  let boundary = 0;
  let fence = "";
  let blankBefore = false;
  for (let start = 0, end = text.indexOf("\n"); end >= 0; start = end + 1, end = text.indexOf("\n", start)) {
    const line = text.slice(start, end);
    const blank = !line.trim();
    // Only a line flush with the margin starts a new top-level block: an indented one after a
    // blank line still belongs to the list item or quote above it.
    if (!fence && blankBefore && !blank && !/^[ \t]/.test(line)) boundary = start;
    const marker = /^ {0,3}(`{3,}|~{3,})/.exec(line)?.[1];
    if (marker && !fence) fence = marker[0];
    else if (marker && marker[0] === fence) fence = "";
    blankBefore = blank && !fence;
  }
  return boundary;
}

function liveMarkdownNodes(html) {
  const holder = document.createElement("div");
  holder.innerHTML = html;
  if (html.includes("<pre")) decorateCodeBlocks(holder);
  return [...holder.childNodes];
}

function scheduleLiveMarkdown(bubble, text) {
  if (typeof window.widget?.renderMarkdown !== "function" || text.length > LIVE_MARKDOWN_MAX_CHARS) return;
  liveMarkdownPending = { bubble, text };
  if (liveMarkdownInFlight) return;
  liveMarkdownInFlight = true;
  (async () => {
    while (liveMarkdownPending) {
      const job = liveMarkdownPending;
      liveMarkdownPending = null;
      const parts = job.bubble.dataset.formatted ? liveMarkdownParts.get(job.bubble) : null;
      const known = parts && job.text.startsWith(parts.stableText) ? parts.stableText : "";
      const boundary = Math.max(known.length, liveStableBoundary(job.text));
      const segment = job.text.slice(known.length, boundary);
      const tail = job.text.slice(boundary);
      let html = null;
      try {
        html = await Promise.all([segment ? window.widget.renderMarkdown(segment) : "", tail ? window.widget.renderMarkdown(tail) : ""]);
      } catch {
        html = null;
      }
      if (html && html.every((part) => typeof part === "string") && job.bubble.isConnected && liveBubbleText.get(job.bubble) === job.text) {
        applyLiveMarkdown(job.bubble, { reset: !known, stableText: job.text.slice(0, boundary), stableHtml: html[0], tailHtml: html[1] });
      }
    }
    liveMarkdownInFlight = false;
  })();
}

function applyLiveMarkdown(bubble, { reset, stableText, stableHtml, tailHtml }) {
  let parts = liveMarkdownParts.get(bubble);
  if (reset || !parts || !bubble.dataset.formatted) {
    parts = { stableText: "", stableCount: 0 };
    liveMarkdownParts.set(bubble, parts);
  }
  bubble.querySelector(".live-caret")?.remove();
  // The finished blocks are the first stableCount nodes; whatever follows is the old tail.
  while (bubble.childNodes.length > parts.stableCount) bubble.lastChild.remove();
  if (stableHtml) {
    const nodes = liveMarkdownNodes(stableHtml);
    bubble.append(...nodes);
    parts.stableCount += nodes.length;
  }
  parts.stableText = stableText;
  if (tailHtml) bubble.append(...liveMarkdownNodes(tailHtml));
  bubble.classList.remove("plain");
  bubble.dataset.formatted = "1";
  liveCaretHost(bubble).append(liveCaret());
}

// The finished answer and the bubble that streamed it are the same text. The stream lives
// on for a moment after the turn, and drawing it beside the message it became put the last
// answer on screen twice.
function liveDuplicatesFinalAnswer(text) {
  const last = state.currentMessages[state.currentMessages.length - 1];
  return Boolean(text) && last?.role === "assistant" && (last.text || "").trim() === text.trim();
}

function syncLiveBubbleContent(root) {
  const cache = transcriptCache();
  const stream = liveAssistantSnapshot();
  const text = transcriptAtLatest() && stream?.text && !liveDuplicatesFinalAnswer(stream.text) ? stream.text : "";
  let bubble = root.querySelector(".live-assistant");
  if (!text) {
    if (!bubble) return false;
    bubble.remove();
    cache.delete("live");
    if (!root.childElementCount) {
      const placeholder = transcriptAwaitingHistory() ? transcriptSkeleton() : transcriptEmptyState();
      const key = placeholder.classList.contains("empty-state") ? "empty" : "skeleton";
      cache.set(key, { signature: key, node: placeholder });
      root.append(placeholder);
    }
    return true;
  }
  let changed = false;
  if (!bubble) {
    const placeholder = root.querySelector(".empty-state, .transcript-skeleton");
    if (placeholder) {
      placeholder.remove();
      cache.delete("empty");
      cache.delete("skeleton");
    }
    bubble = createLiveBubble();
    if (cache.size > 0) markTranscriptEntry(bubble);
    root.append(bubble);
    cache.set("live", { signature: "live", node: bubble });
    changed = true;
  }
  bubble.dataset.liveSeq = String(stream.lastSeq || "");
  return paintLiveText(bubble, text) || changed;
}

function paintLiveAssistant() {
  const root = $("#messages");
  const previousTop = root.scrollTop;
  const wasPinned = transcriptAtLatest() && (state.messagesStickToBottom || transcriptReaderAtFoot(root));
  const liveChanged = syncLiveBubbleContent(root);
  if (!liveChanged) return false;
  // A mark the caller just clicked outranks the offset captured before this repaint. The
  // live stream repaints on every poll, and writing scrollTop back also cancels a smooth
  // scroll mid-flight - which is precisely the mark press that "did nothing" while the
  // agent was answering.
  // These are corrections, not a hand: settleTranscriptScroll marks them as the log's own,
  // so the scroll they fire does not grow the window or reconsider following.
  if (applyMessageScrollPin()) {
    if (liveChanged) state.unseenMessages = 1;
  } else if (wasPinned) {
    state.messagesStickToBottom = true;
    settleTranscriptScroll(root, root.scrollHeight);
    state.unseenMessages = 0;
  } else {
    settleTranscriptScroll(root, Math.min(previousTop, Math.max(0, root.scrollHeight - root.clientHeight)));
    if (liveChanged) state.unseenMessages = 1;
  }
  syncActivityCard();
  updateScrollLatestButton();
  return liveChanged;
}

function openModelPicker({ retry = false } = {}) {
  if (state.tab !== "chat") setTab("chat");
  const picker = $(".model-picker");
  closePickers(picker);
  picker.classList.add("open");
  $("#modelMenu").showPopover();
  $("#modelMenu").setAttribute("aria-hidden", "false");
  $("#reasoningButton").setAttribute("aria-expanded", "true");
  $("#reasoningButton").setAttribute("aria-controls", "modelMenu");
  positionPickerMenu(picker);
  if (retry) retryModels();
  setTimeout(() => $("#modelSearch").focus(), 0);
}

function modelOptionButtons() {
  return $$("#modelOptions .picker-option:not(:disabled), #modelOptions .model-provider-group > summary")
    .filter(option => ($("#modelSearch").value.trim() ? option.dataset.modelOption === "true" : true)
      && (option.matches("summary") || option.closest(".model-provider-group")?.open !== false));
}

function moveModelOptionFocus(key) {
  const options = modelOptionButtons();
  if (!options.length) return false;
  const current = options.indexOf(document.activeElement);
  const selected = options.findIndex((option) => option.getAttribute("aria-selected") === "true");
  let index;
  if (key === "Home") index = 0;
  else if (key === "End") index = options.length - 1;
  else if (key === "ArrowUp") index = current >= 0 ? Math.max(0, current - 1) : Math.max(0, selected);
  else index = current >= 0 ? Math.min(options.length - 1, current + 1) : Math.max(0, selected);
  options[index].focus();
  return true;
}

function setSettingsOpen(open, { restoreFocus = true } = {}) {
  const panel = $("#settingsPanel");
  const next = Boolean(open);
  const activeInside = panel.contains(document.activeElement);
  panel.classList.toggle("open", next);
  panel.inert = !next;
  panel.setAttribute("aria-hidden", String(!next));
  [...panel.parentElement.children].forEach((element) => {
    if (element !== panel) element.inert = next;
  });
  $("#settingsButton").setAttribute("aria-expanded", String(next));
  if (next) requestAnimationFrame(() => $("#closeSettings").focus());
  else if (restoreFocus && activeInside) $("#settingsButton").focus();
}

function trapSettingsFocus(event) {
  const panel = $("#settingsPanel");
  if (event.key !== "Tab" || !panel.classList.contains("open")) return false;
  const focusable = [...panel.querySelectorAll('button:not(:disabled), input:not(:disabled), [tabindex]:not([tabindex="-1"])')]
    .filter((element) => !element.inert && element.getClientRects().length);
  if (!focusable.length) return false;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && (document.activeElement === first || !panel.contains(document.activeElement))) {
    event.preventDefault();
    last.focus();
    return true;
  }
  if (!event.shiftKey && (document.activeElement === last || !panel.contains(document.activeElement))) {
    event.preventDefault();
    first.focus();
    return true;
  }
  return false;
}

function isMissingModelError(value) {
  return /no models? (?:are )?loaded|no model (?:is )?(?:loaded|available)|model (?:is )?unloaded|failed to load model|engine protocol startup was aborted|model provider.*unavailable/i.test(String(value || ""));
}

function createModelSetupCard(message = {}) {
  const card = document.createElement("div");
  card.className = "bubble error model-setup-card";
  const heading = document.createElement("b");
  heading.textContent = "Model could not start";
  const detail = document.createElement("span");
  detail.textContent = "The model was unloaded or failed to start for this message. Load it in LM Studio, or choose another ready model. This does not mean Harness is offline.";
  const diagnostic = document.createElement("details");
  const summary = document.createElement("summary"); summary.textContent = "Error details";
  const original = document.createElement("pre"); original.textContent = String(message.text || "");
  diagnostic.append(summary, original);
  const actions = document.createElement("div");
  actions.className = "model-setup-actions";
  const choose = document.createElement("button");
  choose.type = "button";
  choose.textContent = "Choose model";
  choose.addEventListener("click", () => openModelPicker());
  const retry = document.createElement("button");
  retry.type = "button";
  retry.textContent = "Retry models";
  retry.addEventListener("click", () => openModelPicker({ retry: true }));
  actions.append(choose, retry);
  card.append(heading, detail, actions, diagnostic);
  return card;
}

function commandResultName(messages, index) {
  const explicit = messages[index]?.command;
  if (explicit) return String(explicit).replace(/^\//, "").toLowerCase();
  const previous = messages[index - 1];
  return previous?.role === "user" ? (/^\/(\S+)/.exec(previous.text || "")?.[1] || "").toLowerCase() : "";
}

function goalResultField(text, label) {
  const match = new RegExp(`^${label}:\\s*(.+)$`, "im").exec(String(text || ""));
  return match?.[1]?.trim() || "";
}

function createGoalResultCard(text) {
  const objective = goalResultField(text, "Objective");
  const status = goalResultField(text, "Status") || (/no goal/i.test(text) ? "not set" : "active");
  const rounds = goalResultField(text, "Rounds");
  const activation = goalResultField(text, "Activation");
  const blocker = goalResultField(text, "Blocker");
  if (!objective && !rounds && !activation && !blocker && !/^No goal/i.test(String(text || "").trim())) return null;
  const card = document.createElement("div");
  card.className = "bubble command goal-result";
  const head = document.createElement("div");
  head.className = "goal-result-head";
  const title = document.createElement("b");
  title.textContent = "Goal";
  const phase = document.createElement("span");
  phase.className = "goal-phase";
  phase.textContent = status;
  head.append(title, phase);
  const objectiveNode = document.createElement("div");
  objectiveNode.className = "goal-objective";
  objectiveNode.textContent = objective || "No active goal";
  card.append(head, objectiveNode);
  const values = [["Rounds", rounds], ["Activation", activation], ["Blocker", blocker]].filter(([, value]) => value);
  if (values.length) {
    const meta = document.createElement("div");
    meta.className = "goal-meta";
    for (const [label, value] of values) {
      const item = document.createElement("span");
      item.textContent = `${label}: ${value}`;
      meta.append(item);
    }
    card.append(meta);
  }
  return card;
}

function messagePreviewBytes(data) {
  if (typeof data !== "string" || !data.length || data.length % 4 !== 0
      || !/^[a-zA-Z0-9+/]*={0,2}$/.test(data)) return -1;
  const padding = data.endsWith("==") ? 2 : data.endsWith("=") ? 1 : 0;
  return (data.length / 4) * 3 - padding;
}

function boundedMessagePreviews(messages, maxPreviewBytes = HISTORY_PREVIEW_BYTES_BUDGET) {
  const bounded = Array.isArray(messages) ? [...messages] : [];
  let remaining = Math.max(0, Number(maxPreviewBytes) || 0);
  for (let index = bounded.length - 1; index >= 0; index -= 1) {
    const message = bounded[index];
    if (!Array.isArray(message?.attachments)) continue;
    const attachments = message.attachments.slice(0, 12).map((attachment) => {
      if (attachment?.kind !== "image" || typeof attachment.data !== "string") return attachment;
      const mediaType = String(attachment.mediaType || "").toLowerCase();
      const bytes = ["image/png", "image/jpeg", "image/webp", "image/gif"].includes(mediaType)
        ? messagePreviewBytes(attachment.data)
        : -1;
      if (bytes > 0 && bytes <= remaining) {
        remaining -= bytes;
        return attachment;
      }
      const { data: _discarded, ...metadata } = attachment;
      return metadata;
    });
    bounded[index] = { ...message, attachments };
  }
  return bounded;
}

// ---------------------------------------------------------------------------
// The transcript is a window, not pages.
//
// Long conversations used to be cut into pages of 80 with Older/Newer/Latest
// buttons. A page hid everything outside it: while an older page was open the
// live bubble never appeared, arrivals never replaced the page being read, and
// a chat left on an old page looked frozen while Harness moved on. The log now
// behaves like Telegram: it always reaches the newest message, scrolling up
// materializes older messages above the reading position, and rows far from
// the viewport are unloaded back into spacers that keep the scrollbar honest.
// No buttons, no gaps, no frozen pages.
// ---------------------------------------------------------------------------
const TRANSCRIPT_WINDOW_INITIAL = 80;
const TRANSCRIPT_WINDOW_GROW = 80;
const TRANSCRIPT_WINDOW_MAX = 320;
const TRANSCRIPT_TOP_LOAD_PX = 700;
const TRANSCRIPT_ROW_ESTIMATE_PX = 64;
let transcriptViewSessionId;
let transcriptViewStart = 0;
let transcriptViewEnd = 0;
let transcriptViewTotal = 0;
// How many messages the user had in front of them the last time the window reached the
// newest one. Rows hidden below the window up to this mark were already read and simply
// scrolled away; only rows past it are arrivals worth calling new.
let transcriptSeenTotal = 0;
let transcriptAverageRowHeight = TRANSCRIPT_ROW_ESTIMATE_PX;
let transcriptGrowing = false;
// When the last grow moved the scroll itself. See settleTranscriptScroll.
let transcriptProgrammaticScrollAt = 0;
let transcriptProgrammaticScrollTop = null;
let transcriptReadingPosition = null;
const TRANSCRIPT_PROGRAMMATIC_SCROLL_MS = 250;
let transcriptUserScrollIntentUntil = 0;
let transcriptUserPointerActive = false;
let transcriptViewportRepairFrame = 0;
let transcriptFilling = false;
let transcriptFillStall = "";
let transcriptLastScrollTop = 0;
let transcriptRowObserver = null;
let transcriptObservedRows = new Set();

// A grow restores the reading position with a programmatic scroll, and that scroll fires the
// same event a hand does. When the rows that materialized were shorter than the spacer they
// replaced, the restored offset was still inside the load zone, so that event grew the window
// again, and again: one wheel tick walked the whole history to the top in a single burst of
// renders and lost the place. Growth answers the hand only, never its own correction.
function settleTranscriptScroll(root, top) {
  const before = root.scrollTop;
  root.scrollTop = Math.max(0, top);
  if (root.scrollTop !== before) transcriptProgrammaticScrollAt = Date.now();
  transcriptProgrammaticScrollTop = root.scrollTop;
}
let transcriptSilentGrow = false;
let transcriptPreviewCache = { source: [], messages: [] };

function visibleMessagePreviews(messages, start, end) {
  const source = messages.slice(start, end);
  if (source.length === transcriptPreviewCache.source.length
      && source.every((message, index) => message === transcriptPreviewCache.source[index])) return transcriptPreviewCache.messages;
  const bounded = boundedMessagePreviews(source);
  transcriptPreviewCache = { source, messages: bounded };
  return bounded;
}

// half-open [start, end) over the full message list, tool runs never cut.
function transcriptWindow(total) {
  let recovered = false;
  let refollowed = false;
  if (transcriptViewSessionId !== state.selectedSessionId) {
    transcriptViewSessionId = state.selectedSessionId;
    transcriptViewStart = Math.max(0, total - TRANSCRIPT_WINDOW_INITIAL);
    transcriptViewEnd = total;
    transcriptViewTotal = total;
    transcriptSeenTotal = total;
    transcriptAverageRowHeight = TRANSCRIPT_ROW_ESTIMATE_PX;
  } else if (total !== transcriptViewTotal) {
    const previousTotal = transcriptViewTotal;
    transcriptViewTotal = total;
    if (total > previousTotal && transcriptViewEnd >= previousTotal) {
      // The window held the newest message, so a reader at its foot is following it
      // whatever lowered the flag. See transcriptReaderAtFoot.
      if (!state.messagesStickToBottom && transcriptReaderAtFoot($("#messages"))) {
        state.messagesStickToBottom = true;
        refollowed = true;
      }
      if (state.messagesStickToBottom) {
        // Following the bottom: slide the window with the arrivals so the DOM
        // stays bounded instead of growing by one row per message.
        transcriptViewStart += total - previousTotal;
        transcriptViewEnd = total;
      } else if ($("#messages")?.querySelector(".live-assistant")) {
        // The live answer sits below the newest row, so a reader scrolled up into a long
        // streaming answer is reading the arrival itself. Freezing the end dropped the live
        // bubble the moment its finished message landed - the log collapsed by the answer's
        // height and the reader was thrown ~10,000px - and the message came back later as a
        // new node. Taking the arrivals in lets the finished message take over the bubble.
        transcriptViewEnd = total;
      }
      // Away from the bottom the end stays frozen: arrivals accumulate as the
      // hidden-newer count behind the pill instead of moving the text.
    } else {
      transcriptViewEnd = Math.min(transcriptViewEnd, total);
    }
    transcriptViewStart = Math.min(transcriptViewStart, transcriptViewEnd);
    if (transcriptViewEnd - transcriptViewStart > TRANSCRIPT_WINDOW_MAX) {
      transcriptViewStart = transcriptViewEnd - TRANSCRIPT_WINDOW_MAX;
    }
    if (transcriptViewEnd === total && transcriptViewEnd - transcriptViewStart < Math.min(TRANSCRIPT_WINDOW_INITIAL, total)) {
      transcriptViewStart = Math.max(0, total - TRANSCRIPT_WINDOW_INITIAL);
    }
  }
  const messages = state.currentMessages;
  let start = Math.max(0, Math.min(transcriptViewStart, total));
  let end = Math.max(start, Math.min(transcriptViewEnd, total));
  // An empty loading view has no reading position to preserve. A wheel/resize
  // during loading can unset bottom-following; freezing [0, 0) then hid the
  // entire arriving history behind a spacer and counted it all as new.
  // The same invariant repairs stale ranges after history replacement.
  if (total > 0 && (!Number.isInteger(start) || !Number.isInteger(end) || end <= start)) {
    start = Math.max(0, total - TRANSCRIPT_WINDOW_INITIAL);
    end = total;
    recovered = true;
    state.messagesStickToBottom = true;
    state.unseenMessages = 0;
  }
  while (start > 0 && messages[start - 1]?.role === "tool" && messages[start]?.role === "tool") start -= 1;
  while (end < total && messages[end - 1]?.role === "tool" && messages[end]?.role === "tool") end += 1;
  transcriptViewStart = start;
  transcriptViewEnd = end;
  // Reaching the newest message is not reading it. Rows materialized below a reader who
  // scrolled away stay unread until they are on screen; see noteTranscriptSeen.
  transcriptSeenTotal = Math.min(transcriptSeenTotal, total);
  if (end === total && state.messagesStickToBottom) transcriptSeenTotal = total;
  return { start, end, total, latest: end === total, recovered, refollowed };
}

function transcriptAtLatest() {
  return transcriptViewSessionId === state.selectedSessionId
    && transcriptViewEnd >= state.currentMessages.length;
}

function transcriptFollowing() {
  return state.messagesStickToBottom && transcriptAtLatest();
}

// The flag is only a record of the reader's intent, and several things that are not a
// reader used to lower it: a growth of a short window, a scrollbar seek misreading a long
// streaming answer as a spacer, a jump glide that landed short of a foot that had moved.
// Arrivals then froze the window behind a spacer for someone still sitting at the newest
// message. Only a deliberate scroll up pauses following, so a reader whose viewport is at
// the foot of the log - the same 44px the scroll handler uses - is following it, provided
// the caller knows the window holds the newest message.
function transcriptReaderAtFoot(root) {
  return state.windowMode === "full" && !state.transcriptModeRestore && !activeMessageScrollPin()
    && root?.clientHeight > 0 && root.clientWidth >= 250 && messagesNearBottom(root);
}

// The pill counts what arrived below the reading position, so "seen" advances with what has
// actually been on screen: everything when following, otherwise every message before the
// first row that is still below the viewport.
function noteTranscriptSeen(root) {
  if (transcriptViewSessionId !== state.selectedSessionId) return;
  const total = state.currentMessages.length;
  if (transcriptFollowing()) {
    transcriptSeenTotal = total;
    return;
  }
  if (!root?.clientHeight || typeof root.getBoundingClientRect !== "function") return;
  const bottom = root.getBoundingClientRect().bottom;
  const rows = [...root.children].filter(node => node.dataset.transcriptKey);
  let low = 0;
  let high = rows.length;
  while (low < high) {
    const middle = (low + high) >>> 1;
    if (rows[middle].getBoundingClientRect().top < bottom - 0.5) low = middle + 1;
    else high = middle;
  }
  if (!low) return;
  const seen = low < rows.length ? Number(rows[low].dataset.vmsg) : transcriptViewEnd;
  if (Number.isFinite(seen)) transcriptSeenTotal = Math.min(total, Math.max(transcriptSeenTotal, seen));
}

function transcriptHiddenNewerCount() {
  if (transcriptViewSessionId !== state.selectedSessionId) return 0;
  return Math.max(0, state.currentMessages.length - transcriptViewEnd);
}

// The part of the hidden rows that actually arrived while the user was away from the
// newest message. Counting every hidden row instead labelled a scrolled-away history
// "160 new" with nothing new in it, and did the same after every jump to an old message.
// Rows that arrived and were materialized below the viewport are still unread, so the
// window's end is no longer part of this: filling the viewport must not zero the count.
function transcriptArrivedCount() {
  if (transcriptViewSessionId !== state.selectedSessionId) return 0;
  return Math.max(0, state.currentMessages.length - transcriptSeenTotal);
}

function jumpToLatestTranscript() {
  const total = state.currentMessages.length;
  transcriptViewSessionId = state.selectedSessionId;
  transcriptViewEnd = total;
  transcriptViewStart = Math.max(0, total - TRANSCRIPT_WINDOW_INITIAL);
  transcriptViewTotal = total;
  transcriptSeenTotal = total;
  releaseMessageScrollPin();
  state.messageMarkFlashIndex = null;
  state.messagesStickToBottom = true;
  state.unseenMessages = 0;
  renderMessages(state.currentMessages);
  settleTranscriptScroll($("#messages"), $("#messages").scrollHeight);
}

// Scrolling up towards the top edge materializes the next older chunk above
// the reading position. The added height is restored under the viewport, so
// the message being read does not move.
// A window shorter than the viewport also grows up to cover it, and a follower is
// watching the newest rows: keepFollowing pays the DOM cap from the top instead of
// unloading those, and leaves the follow flag alone.
function growTranscriptWindowUp(keepFollowing = false) {
  const root = $("#messages");
  if (!root || transcriptViewSessionId !== state.selectedSessionId || transcriptViewStart <= 0) return false;
  const start = Math.max(0, transcriptViewStart - TRANSCRIPT_WINDOW_GROW,
    keepFollowing ? transcriptViewEnd - TRANSCRIPT_WINDOW_MAX : 0);
  if (start >= transcriptViewStart) return false;
  transcriptViewStart = start;
  if (transcriptViewEnd - transcriptViewStart > TRANSCRIPT_WINDOW_MAX) {
    transcriptViewEnd = transcriptViewStart + TRANSCRIPT_WINDOW_MAX;
  }
  if (!keepFollowing) state.messagesStickToBottom = false;
  transcriptSilentGrow = true;
  try {
    renderMessages(state.currentMessages);
  } finally {
    transcriptSilentGrow = false;
  }
  updateScrollLatestButton();
  return true;
}

// The mirror of growTranscriptWindowUp, and the reason the log could look dead. The window
// only ever grew upwards, so after a few chunks of scrollback the newest messages sat below
// it behind a spacer. Scrolling back down landed on the bottom of that spacer: a blank
// region where arrivals never appeared, with no way out but the jump-to-latest pill.
// The anchor is the last row already on screen, which survives the grow, so trimming the
// top of the window to stay under the DOM cap cannot move the text being read.
function growTranscriptWindowDown() {
  const root = $("#messages");
  const total = state.currentMessages.length;
  if (!root || transcriptViewSessionId !== state.selectedSessionId || transcriptViewEnd >= total) return false;
  transcriptViewEnd = Math.min(total, transcriptViewEnd + TRANSCRIPT_WINDOW_GROW);
  if (transcriptViewEnd - transcriptViewStart > TRANSCRIPT_WINDOW_MAX) {
    transcriptViewStart = transcriptViewEnd - TRANSCRIPT_WINDOW_MAX;
  }
  transcriptSilentGrow = true;
  try {
    renderMessages(state.currentMessages);
  } finally {
    transcriptSilentGrow = false;
  }
  updateScrollLatestButton();
  return true;
}

// The log's on-screen height over its layout height: not 1 only while a mode change scales
// the shell. clientHeight is rounded to whole pixels, so a fractional layout height - every
// frame of a strip easing above the log, or a flex share like 433.6px - read as a 0.1% zoom,
// and an anchor 24,000px up a long answer came back ~25px off. The resize observer
// re-anchors on every frame of those eases, so the text shook each time the Thinking card
// came or went. The computed height is the unrounded border box (box-sizing is global).
function transcriptViewportScale(root, viewport) {
  if (!(viewport.height > 0) || !(root.clientHeight > 0)) return 1;
  const layout = typeof getComputedStyle === "function" ? Number.parseFloat(getComputedStyle(root).height) : NaN;
  const height = layout > 0 ? layout : root.clientHeight;
  return Math.abs(viewport.height - height) > 0.5 ? viewport.height / height : 1;
}

// Capture a real visible row, including tool groups. An index alone is not
// enough when a history refresh inserts entries ahead of the viewport.
// A long streaming answer or a spacer can fill the whole viewport with no keyed row in it.
// The last keyed row above the viewport still pins everything after it, so growth on
// either side cannot move what is on screen.
function captureTranscriptAnchor(root) {
  if (typeof root.getBoundingClientRect !== "function") return null;
  const viewport = root.getBoundingClientRect();
  const scale = transcriptViewportScale(root, viewport);
  let above = null;
  for (const node of root.children) {
    if (!node.dataset.transcriptKey) continue;
    const rect = node.getBoundingClientRect();
    if (rect.bottom > viewport.top && rect.top < viewport.bottom) {
      return { key: node.dataset.transcriptKey, offset: (rect.top - viewport.top) / scale };
    }
    if (rect.bottom <= viewport.top) above = { key: node.dataset.transcriptKey, offset: (rect.top - viewport.top) / scale };
    else break;
  }
  return above;
}

function restoreTranscriptAnchor(root, anchor) {
  if (!anchor) return false;
  const node = [...root.children].find((row) => row.dataset.transcriptKey === anchor.key);
  if (!node) return false;
  const viewport = root.getBoundingClientRect();
  const scale = transcriptViewportScale(root, viewport);
  const offset = (node.getBoundingClientRect().top - viewport.top) / scale;
  settleTranscriptScroll(root, root.scrollTop + offset - anchor.offset);
  return true;
}

let chatTooltipOwner = null;
let chatTooltipNode = null;
let chatTooltipNativeTitle = null;
let chatTooltipDescription = null;

function hideChatTooltip() {
  if (chatTooltipOwner) {
    if (chatTooltipNativeTitle !== null && !chatTooltipOwner.hasAttribute("title")) chatTooltipOwner.setAttribute("title", chatTooltipNativeTitle);
    if (chatTooltipDescription === null) chatTooltipOwner.removeAttribute("aria-describedby");
    else chatTooltipOwner.setAttribute("aria-describedby", chatTooltipDescription);
  }
  chatTooltipOwner = null;
  chatTooltipNativeTitle = null;
  chatTooltipDescription = null;
  if (chatTooltipNode) {
    if (chatTooltipNode.matches(":popover-open")) chatTooltipNode.hidePopover();
    chatTooltipNode.hidden = true;
  }
}

function showChatTooltip(owner) {
  if (!owner?.isConnected || state.windowMode !== "full") return;
  const label = owner.getAttribute("title") || owner.dataset.tooltip || (owner === chatTooltipOwner ? chatTooltipNativeTitle : "");
  if (!label) return;
  if (owner !== chatTooltipOwner) {
    hideChatTooltip();
    chatTooltipOwner = owner;
    chatTooltipNativeTitle = owner.getAttribute("title");
    chatTooltipDescription = owner.getAttribute("aria-describedby");
  } else if (owner.hasAttribute("title")) chatTooltipNativeTitle = owner.getAttribute("title");
  // Native tooltips are separate OS windows and can fall behind an always-on-top
  // game overlay. The popover lives in this window's top layer instead.
  owner.removeAttribute("title");
  if (!chatTooltipNode) {
    chatTooltipNode = document.createElement("div");
    chatTooltipNode.id = "chatTooltip";
    chatTooltipNode.className = "chat-tooltip";
    chatTooltipNode.setAttribute("role", "tooltip");
    chatTooltipNode.setAttribute("popover", "manual");
    document.body.append(chatTooltipNode);
  }
  owner.setAttribute("aria-describedby", [chatTooltipDescription, "chatTooltip"].filter(Boolean).join(" "));
  chatTooltipNode.classList.toggle("message-mark-preview", owner.classList.contains("message-mark"));
  // The context meter's card: spend, turns, tokens and time (session-stats.js).
  const stats = owner.id === "contextMeter" || owner.id === "subagentUsage" ? globalThis.sessionStatsCard?.() : null;
  chatTooltipNode.classList.toggle("stats-card", Boolean(stats));
  if (stats) chatTooltipNode.replaceChildren(stats);
  else chatTooltipNode.textContent = label;
  chatTooltipNode.hidden = false;
  if (!chatTooltipNode.matches(":popover-open")) chatTooltipNode.showPopover();
  const anchor = owner.getBoundingClientRect();
  const bounds = chatTooltipNode.getBoundingClientRect();
  const left = owner.classList.contains("message-mark") ? anchor.left - bounds.width - 10 : anchor.left + (anchor.width - bounds.width) / 2;
  const top = owner.classList.contains("message-mark") ? anchor.top + (anchor.height - bounds.height) / 2
    : anchor.top >= bounds.height + 14 ? anchor.top - bounds.height - 8 : anchor.bottom + 8;
  chatTooltipNode.style.left = `${Math.max(8, Math.min(left, window.innerWidth - bounds.width - 8))}px`;
  chatTooltipNode.style.top = `${Math.max(8, Math.min(top, window.innerHeight - bounds.height - 8))}px`;
}

function chatTooltipTarget(target) {
  const owner = target?.closest?.("[data-tooltip], [title]");
  return owner?.closest("#chatPanel") ? owner : null;
}

document.addEventListener("pointerover", event => showChatTooltip(chatTooltipTarget(event.target)));
document.addEventListener("focusin", event => showChatTooltip(chatTooltipTarget(event.target)));
document.addEventListener("pointerout", event => {
  if (chatTooltipOwner?.contains(event.target) && !chatTooltipOwner.contains(event.relatedTarget)) hideChatTooltip();
});
document.addEventListener("focusout", event => { if (chatTooltipOwner?.contains(event.target)) hideChatTooltip(); });
document.addEventListener("pointerdown", hideChatTooltip, true);
document.addEventListener("scroll", hideChatTooltip, true);
document.addEventListener("keydown", hideChatTooltip, true);

function rememberTranscriptReadingPosition(root) {
  // Native compact bounds can arrive just before the mode notification. Never
  // replace the full-view reading anchor with that transient narrow layout.
  if (!root?.clientHeight || (root.clientWidth > 0 && root.clientWidth < 250)) return;
  if (state.transcriptModeRestore) return;
  transcriptReadingPosition = {
    sessionId: state.selectedSessionId,
    width: root.clientWidth,
    top: root.scrollTop,
    anchor: captureTranscriptAnchor(root),
  };
}

function restoreTranscriptAfterModeChange() {
  const restore = {
    sessionId: state.selectedSessionId,
    pinned: state.messagesStickToBottom,
    anchor: transcriptReadingPosition?.sessionId === state.selectedSessionId ? transcriptReadingPosition.anchor : null,
    until: performance.now() + MODE_ENTER_DURATION + 80,
  };
  state.transcriptModeRestore = restore;
  const frame = () => {
    if (state.transcriptModeRestore !== restore) return;
    if (state.windowMode !== "full" || state.selectedSessionId !== restore.sessionId) {
      state.transcriptModeRestore = null;
      return;
    }
    const root = $("#messages");
    if (root.clientWidth >= 250 && root.clientHeight > 0) {
      state.messagesStickToBottom = restore.pinned;
      if (restore.pinned) settleTranscriptScroll(root, root.scrollHeight);
      else restoreTranscriptAnchor(root, restore.anchor);
    }
    // Native resize, composer layout, and entrance motion settle on different
    // frames. Hold the saved row through this explicit mode change, not just
    // the first narrow layout. User input cancels the restoration immediately.
    if (performance.now() < restore.until) requestAnimationFrame(frame);
    else {
      state.transcriptModeRestore = null;
      rememberTranscriptReadingPosition(root);
      scheduleTranscriptViewportRepair();
    }
  };
  requestAnimationFrame(frame);
}

// Called after every render, resize, row resize, scroll and mode change. A frame, not a
// synchronous pass: the rows a render just built are measured once layout settles, and
// the fill still lands before that frame is painted.
function scheduleTranscriptViewportRepair() {
  if (transcriptViewportRepairFrame || transcriptFilling) return;
  transcriptViewportRepairFrame = requestAnimationFrame(() => {
    transcriptViewportRepairFrame = 0;
    fillTranscriptViewport();
    if (state.windowMode === "full" && !state.historyOlderLoading) fillShortHistory();
  });
}

// The viewport shows rows, never a spacer.
//
// Rows outside the window were only materialized by a hand scrolling towards them, and the
// repair acted only when no row at all was visible. Anything else that moved a spacer into
// view left it there: arrivals frozen below a reader, a window grown taller, a banner or
// the composer easing shut, a tool card folding up, the live answer giving way to history
// that had not been loaded. One row at the top, a screen of blank under it and "91 new" on
// the pill stayed until the next wheel tick. Now whichever spacer shows is replaced by the
// rows that belong there, anchored on the row being read so the text does not move. When a
// full window still cannot cover the viewport, the pass stops at that geometry instead of
// trading rows between the two edges every frame.
function fillTranscriptViewport() {
  const root = $("#messages");
  if (transcriptGrowing || transcriptFilling || state.windowMode !== "full" || state.transcriptModeRestore
    || state.scrollLatestAutoScrolling || activeMessageScrollPin()
    || !root?.clientHeight || root.clientWidth < 250 || !state.currentMessages.length
    || transcriptViewSessionId !== state.selectedSessionId) return false;
  const geometry = () => [state.selectedSessionId, transcriptViewStart, transcriptViewEnd, state.currentMessages.length,
    Math.round(root.scrollTop), root.clientHeight, root.scrollHeight].join(":");
  let grew = false;
  transcriptFilling = true;
  try {
    for (let pass = 0; pass < 8; pass += 1) {
      const before = geometry();
      if (before === transcriptFillStall) break;
      const viewport = root.getBoundingClientRect();
      const shows = (node, rect = node.getBoundingClientRect()) => rect.height > 0 && rect.bottom > viewport.top + 1 && rect.top < viewport.bottom - 1;
      const spacer = node => node?.classList.contains("transcript-spacer") && shows(node);
      const newer = transcriptViewEnd < state.currentMessages.length && spacer(root.lastElementChild);
      const older = transcriptViewStart > 0 && spacer(root.firstElementChild);
      if (!newer && !older) break;
      if (newer && older && transcriptViewEnd - transcriptViewStart >= TRANSCRIPT_WINDOW_MAX) {
        transcriptFillStall = before;
        break;
      }
      // A layout or anchor correction may land wholly inside a spacer: seek its destination.
      const rows = [...root.children].filter(node => node.dataset.transcriptKey);
      if (!rows.some(node => shows(node))) maybeGrowTranscriptWindow(true);
      else if (newer) growTranscriptWindowDown();
      else growTranscriptWindowUp(transcriptFollowing());
      if (geometry() === before) {
        transcriptFillStall = before;
        break;
      }
      grew = true;
    }
  } finally {
    transcriptFilling = false;
  }
  noteTranscriptSeen(root);
  updateScrollLatestButton();
  return grew;
}

function maybeGrowTranscriptWindow(repairBlankViewport = false) {
  if (transcriptGrowing || activeMessageScrollPin() || state.scrollLatestAutoScrolling) return;
  const root = $("#messages");
  const ownScroll = transcriptProgrammaticScrollAt
    && Date.now() - transcriptProgrammaticScrollAt < TRANSCRIPT_PROGRAMMATIC_SCROLL_MS
    && Math.abs(root.scrollTop - transcriptProgrammaticScrollTop) < 1;
  if (ownScroll && !repairBlankViewport) return;
  if (!root || !root.clientHeight || !state.currentMessages.length) return;
  if (transcriptViewSessionId !== state.selectedSessionId) return;
  const rows = [...root.children].filter((node) => node.dataset.transcriptKey);
  if (!rows.length) return;
  const viewport = root.getBoundingClientRect();
  const first = rows[0].getBoundingClientRect();
  const last = rows[rows.length - 1].getBoundingClientRect();
  const total = state.currentMessages.length;
  // A follower sits at the newest message. A short window - reasoning renders nothing and
  // a tool run folds into one row - put the top edge within reach of every scroll there,
  // including the ones the live answer and the resize observer make, and growing up
  // dropped the follow flag for a reader who never moved.
  // At the top of the loaded range the next page comes from Harness.
  if (transcriptViewStart === 0 && state.historyHasOlder && !transcriptFollowing() && first.top > viewport.top - TRANSCRIPT_TOP_LOAD_PX
      && typeof loadOlderHistory === "function") void loadOlderHistory();
  const towardsOlder = !transcriptFollowing() && first.top > viewport.top - TRANSCRIPT_TOP_LOAD_PX && transcriptViewStart > 0;
  const towardsNewer = !towardsOlder && last.bottom < viewport.bottom + TRANSCRIPT_TOP_LOAD_PX
    && transcriptViewEnd < state.currentMessages.length;
  if (!towardsOlder && !towardsNewer) return;
  transcriptGrowing = true;
  try {
    // A scrollbar drag can skip thousands of rows. Materialize that destination
    // directly instead of leaving the viewport in a spacer until the next scroll.
    // Only a spacer is such a place. Below the newest row sit the live answer, the
    // pending sends and the steering notes: a long streaming answer filled the viewport
    // with no keyed row in it, and the seek read that as a spacer, dropped the follow flag
    // and snapped back to the last tool row - the blank band of the report.
    if ((first.top > viewport.bottom && transcriptViewStart > 0) || (last.bottom < viewport.top && transcriptViewEnd < total)) {
      const average = Math.max(8, transcriptAverageRowHeight);
      const index = first.top > viewport.bottom
        ? Math.floor(root.scrollTop / average)
        : transcriptViewEnd + Math.floor((viewport.top - last.bottom) / average);
      const target = Math.max(0, Math.min(total - 1, index));
      transcriptViewStart = Math.max(0, target - TRANSCRIPT_WINDOW_GROW);
      transcriptViewEnd = Math.min(total, transcriptViewStart + TRANSCRIPT_WINDOW_MAX);
      state.messagesStickToBottom = false;
      transcriptSilentGrow = true;
      try { renderMessages(state.currentMessages); } finally { transcriptSilentGrow = false; }
      const row = [...root.children].find((node) => Number(node.dataset.vmsg) >= target && node.dataset.transcriptKey);
      if (row) settleTranscriptScroll(root, root.scrollTop + row.getBoundingClientRect().top - root.getBoundingClientRect().top);
    } else if (towardsOlder) growTranscriptWindowUp();
    else growTranscriptWindowDown();
  } finally {
    transcriptGrowing = false;
  }
}

function transcriptSpacer(height, label) {
  const spacer = document.createElement("div");
  spacer.className = "transcript-spacer";
  spacer.setAttribute("aria-hidden", "true");
  spacer.style.height = `${Math.max(0, Math.round(height))}px`;
  if (label) spacer.setAttribute("title", label);
  return spacer;
}

function transcriptWindowEdge(text) {
  const canLoad = transcriptViewStart === 0 && state.historyHasOlder;
  const edge = document.createElement(canLoad ? "button" : "div");
  edge.className = "transcript-window-edge";
  if (canLoad) {
    edge.type = "button";
    edge.disabled = state.historyOlderLoading;
    edge.addEventListener("click", () => { olderHistoryRetryAt = 0; void loadOlderHistory(); });
  } else edge.setAttribute("aria-hidden", "true");
  edge.textContent = canLoad && !edge.disabled ? "Load older messages" : text;
  return edge;
}

// Rows change height after they are built: markdown formats, images decode, a tool card
// opens or folds shut. The log's own box stays the same size, so the observer on #messages
// never hears of it - a card folding up pulled the bottom spacer into view with nothing to
// replace it, and a follower's foot slid out of view until the next render. Only rows of
// the current window are observed; the ones a render drops are released.
function observeTranscriptRows(nodes) {
  if (typeof ResizeObserver !== "function") return;
  transcriptRowObserver ||= new ResizeObserver(transcriptRowsResized);
  const current = new Set(nodes);
  for (const node of transcriptObservedRows) if (!current.has(node)) transcriptRowObserver.unobserve(node);
  for (const node of current) if (!transcriptObservedRows.has(node)) transcriptRowObserver.observe(node);
  transcriptObservedRows = current;
}

function transcriptRowsResized() {
  const root = $("#messages");
  if (!root?.clientHeight || root.clientWidth < 250 || state.windowMode !== "full" || state.transcriptModeRestore
    || state.scrollLatestAutoScrolling || activeMessageScrollPin()) return;
  // A hand dragging a selection or the scrollbar owns the scroll until it lets go.
  if (transcriptFollowing()) {
    if (!transcriptUserPointerActive && root.scrollHeight - root.scrollTop - root.clientHeight > 1) settleTranscriptScroll(root, root.scrollHeight);
  } else if (readingPositionIsCurrent(root)) {
    // .messages has overflow-anchor:none, so a row above the reader that changes height on
    // its own - a font subset swapping in (Inter's Cyrillic and Latin-ext faces load on first
    // use), a tool card easing open or shut - moved the text being read by that much with no
    // hand on the log. The reading anchor was taken after the last scroll or render; putting
    // it back pins the row on screen. It is only trusted while nothing scrolled since then.
    restoreTranscriptAnchor(root, transcriptReadingPosition.anchor);
    rememberTranscriptReadingPosition(root);
  }
  scheduleTranscriptViewportRepair();
}

function readingPositionIsCurrent(root) {
  const position = transcriptReadingPosition;
  return Boolean(position?.anchor) && position.sessionId === state.selectedSessionId && position.width === root.clientWidth
    && Math.abs(root.scrollTop - position.top) < 1
    && !document.body.classList.contains("mode-transition-in") && !document.body.classList.contains("mode-transition-out");
}

// The average rendered row keeps both spacers honest without measuring every
// hidden message. It converges as the user scrolls and materializes more.
// One answer can be 25,000px tall, and counted whole it swelled the estimate for every
// hidden row: the next render rebuilt the top spacer ~70,000px taller, the scrollbar thumb
// jumped and a drag on it landed nowhere near the text it pointed at. A row counts for at
// most a couple of screens; the hidden rows it stands for are mostly ordinary ones.
function rememberTranscriptRowHeights(root, messageCount) {
  if (!messageCount) return;
  const sampleMax = 1200;
  let height = 0;
  let blocks = 0;
  for (const node of root.children || []) {
    if (typeof node?.classList?.contains !== "function") continue;
    if (node.classList.contains("transcript-spacer") || node.classList.contains("transcript-window-edge")) continue;
    const rect = typeof node.getBoundingClientRect === "function" ? node.getBoundingClientRect() : null;
    if (rect?.height > 0) {
      height += Math.min(rect.height, sampleMax);
      blocks += 1;
    }
  }
  if (blocks > 0) {
    const average = height / Math.max(1, messageCount);
    if (Number.isFinite(average) && average > 8 && average < 4000) {
      transcriptAverageRowHeight = transcriptAverageRowHeight * 0.5 + average * 0.5;
    }
  }
}

// The viewer window (viewer-window.cjs): images and files from the chat at a reading size,
// in a window of their own. The dialog below stays for when that window cannot open.
function viewerErrorText(error) {
  return String(error?.message || error || "Could not open it").replace(/^Error invoking remote method '[^']+': (Error: )?/, "");
}

// The folder a chat works in: relative paths an agent writes are relative to it. A
// subagent's chat is not in the list; its parent's folder is the same.
function selectedSessionCwd() {
  const sessions = state.dashboard?.sessions || [];
  const own = sessions.find((session) => session.sessionId === state.selectedSessionId);
  if (own?.cwd) return own.cwd;
  const rootId = globalThis.tasksState?.subagentView?.rootId;
  const root = rootId ? sessions.find((session) => session.sessionId === rootId) : null;
  if (root?.cwd) return root.cwd;
  const workspace = (state.dashboard?.workspaces || state.workspaces || []).find((item) => (item.sessionIds || []).includes(state.selectedSessionId));
  return workspace?.path || "";
}

async function openInViewer(item) {
  if (typeof window.widget.openViewer !== "function") throw new Error("The viewer is not available");
  return window.widget.openViewer(item);
}

async function viewImage(source, name) {
  try {
    await openInViewer({ type: "image", name, dataUrl: source });
  } catch {
    openMessageImage(source, name);
  }
}

function viewFile(filePath) {
  openInViewer({ type: "path", path: filePath, cwd: selectedSessionCwd() })
    .catch((error) => showToast(viewerErrorText(error), "alert", { kind: "error" }));
}

// A path an agent writes in inline code - `docs/plan.md`, `src\app.js:42` - opens in the
// viewer. It needs a file extension, and either a folder in it or a name that is clearly a
// file, so `npm test` or `true` never turn into links.
const FILE_REF_PATTERN = /^(?:[A-Za-z]:[\\/]|~[\\/]|\.{1,2}[\\/]|[\\/])?(?:[\w@()+,.\- ]+[\\/])*[\w@()+,\-][\w@()+,.\- ]*\.[A-Za-z][A-Za-z0-9]{0,9}(?::\d+(?::\d+)?)?$/;
const FILE_REF_BARE_EXTENSIONS = /\.(?:md|markdown|txt|log|json|ya?ml|toml|png|jpe?g|gif|webp|svg|csv|html?|css|js|cjs|mjs|ts|tsx|jsx|py|cs|rs|go|java|cpp|c|h|sh|ps1|bat|cmd|ini|cfg|xml|sql|lua|shader|uss|uxml|prefab|unity|asmdef)(?::\d+(?::\d+)?)?$/i;
function looksLikeFileRef(text) {
  const value = String(text || "").trim();
  if (value.length < 3 || value.length > 400 || /\s{2}|https?:/i.test(value)) return false;
  if (!FILE_REF_PATTERN.test(value)) return false;
  return /[\\/]/.test(value) || FILE_REF_BARE_EXTENSIONS.test(value);
}

function fileRefCode(target) {
  const code = target?.closest?.("code");
  if (!code || code.closest("pre") || !code.closest("#messages .bubble")) return null;
  if (code.dataset.fileRef === "0") return null;
  if (code.dataset.fileRef !== "1") {
    const yes = looksLikeFileRef(code.textContent);
    code.dataset.fileRef = yes ? "1" : "0";
    if (!yes) return null;
    code.classList.add("file-ref");
    code.title = `Open ${code.textContent.trim()}`;
  }
  return code;
}

function openMessageImage(source, name) {
  const existing = document.querySelector(".message-image-dialog");
  if (existing) { existing.close(); existing.remove(); }
  const dialog = document.createElement("dialog");
  dialog.className = "message-image-dialog";
  dialog.setAttribute("aria-label", name);
  const close = document.createElement("button");
  close.type = "button";
  close.className = "message-image-close";
  close.setAttribute("aria-label", "Close image preview");
  close.append(createIcon("close"));
  const image = document.createElement("img");
  image.src = source;
  image.alt = name;
  const caption = document.createElement("div");
  caption.textContent = name;
  const previousFocus = document.activeElement;
  const dismiss = () => {
    dialog.close();
    dialog.remove();
    requestAnimationFrame(() => { if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true }); });
  };
  close.addEventListener("click", dismiss);
  dialog.addEventListener("keydown", event => {
    if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); dismiss(); }
  });
  dialog.addEventListener("click", event => { if (event.target === dialog) dismiss(); });
  dialog.addEventListener("close", () => { if (dialog.isConnected) dismiss(); }, { once: true });
  dialog.append(close, image, caption);
  document.body.append(dialog);
  dialog.showModal();
}

const messageThumbnailCache = new Map();
const messageThumbnailJobs = [];
let messageThumbnailActive = 0;
let messageThumbnailObserver;
const messageThumbnailObserved = new Set();

// DSH 0.2.2 reads an image back only from its whole durable reference (id, type, size and
// dimensions), so a read sends every field the history or queue block carried.
function attachmentReadPayload(sessionId, attachment) {
  const payload = { sessionId, attachmentId: attachment?.attachmentId };
  for (const key of ["mediaType", "bytes", "width", "height", "originalDimensions"]) if (attachment?.[key] !== undefined) payload[key] = attachment[key];
  return payload;
}

function watchMessageThumbnail(preview, attachment, sessionId) {
  if (!attachment.attachmentId || !sessionId || typeof window.widget.readAttachment !== "function") return;
  const load = async () => {
    const key = `${sessionId}:${attachment.attachmentId}`;
    let source = messageThumbnailCache.get(key);
    if (!source) {
      const original = await window.widget.readAttachment(attachmentReadPayload(sessionId, attachment));
      const image = new Image();
      await new Promise((resolve, reject) => {
        image.onload = resolve; image.onerror = () => reject(new Error("Image preview unavailable"));
        image.src = `data:${original.mediaType};base64,${original.data}`;
      });
      const scale = Math.min(1, 160 / image.naturalWidth, 120 / image.naturalHeight);
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale)); canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext("2d"); if (!context) throw new Error("Image preview unavailable");
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      source = canvas.toDataURL("image/jpeg", .7); image.src = ""; canvas.width = canvas.height = 0;
      if (source.length > 65536) throw new Error("Image preview exceeds budget");
      messageThumbnailCache.set(key, source);
      while (messageThumbnailCache.size > 32) messageThumbnailCache.delete(messageThumbnailCache.keys().next().value);
    }
    if (!preview.isConnected || state.selectedSessionId !== sessionId) return;
    const image = document.createElement("img"); image.src = source; image.alt = ""; image.draggable = false; image.dataset.thumbnail = "true";
    preview.replaceChildren(image);
  };
  const queue = () => {
    if (preview.dataset.thumbnailRequested) return;
    preview.dataset.thumbnailRequested = "true";
    messageThumbnailJobs.push({ preview, load }); drainMessageThumbnails();
  };
  if (typeof IntersectionObserver === "function") {
    if (!messageThumbnailObserver) messageThumbnailObserver = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        messageThumbnailObserver.unobserve(entry.target); messageThumbnailObserved.delete(entry.target); entry.target.loadMessageThumbnail?.();
      }
    }, { root: $("#messages"), rootMargin: "100px" });
    preview.loadMessageThumbnail = queue; messageThumbnailObserved.add(preview); messageThumbnailObserver.observe(preview);
  } else requestAnimationFrame(queue);
}

function drainMessageThumbnails() {
  while (messageThumbnailActive < 2 && messageThumbnailJobs.length) {
    const job = messageThumbnailJobs.shift(); if (!job.preview.isConnected) continue;
    messageThumbnailActive++;
    job.load().catch(() => { delete job.preview.dataset.thumbnailRequested; }).finally(() => { messageThumbnailActive--; drainMessageThumbnails(); });
  }
}
function pruneMessageThumbnailWatches() {
  for (const preview of messageThumbnailObserved) if (!preview.isConnected) {
    messageThumbnailObserver?.unobserve(preview); messageThumbnailObserved.delete(preview);
  }
}

function createMessageAttachmentStrip(attachments) {
  const values = (Array.isArray(attachments) ? attachments : []).slice(0, 12);
  if (!values.length) return null;
  const strip = document.createElement("div");
  strip.className = "message-attachments";
  strip.setAttribute("aria-label", `${values.length} sent attachment${values.length === 1 ? "" : "s"}`);
  for (const attachment of values) {
    const displayKind = attachment?.kind === "image" ? "image" : attachment?.previewKind === "video" ? "video" : "file";
    const item = document.createElement("span");
    item.className = "message-attachment";
    item.dataset.attachmentKind = displayKind;
    item.title = String(attachment?.name || "Attachment");
    const preview = document.createElement("span");
    preview.className = "message-attachment-preview";
    const mediaType = String(attachment?.mediaType || "").toLowerCase();
    const data = typeof attachment?.data === "string" ? attachment.data : "";
    if (displayKind === "image"
        && ["image/png", "image/jpeg", "image/webp", "image/gif"].includes(mediaType)
        && data.length > 0
        && data.length <= Math.ceil(8 * 1024 * 1024 * 4 / 3) + 8
        && /^[a-zA-Z0-9+/]*={0,2}$/.test(data)) {
      const image = document.createElement("img");
      image.src = `data:${mediaType};base64,${data}`;
      image.alt = "";
      image.draggable = false;
      image.decoding = "async";
      preview.append(image);

    } else {
      preview.append(createIcon(displayKind === "file" ? "file" : "image"));
      if (displayKind === "image") watchMessageThumbnail(preview, attachment, state.selectedSessionId);
    }
    if (displayKind !== "image" && attachment.attachmentId) {
      item.tabIndex = 0;
      item.setAttribute("role", "button");
      item.setAttribute("aria-label", `Open ${attachment.name || "attachment"}`);
      const sessionId = state.selectedSessionId;
      const open = () => openInViewer({ type: "attachment", ...attachmentReadPayload(sessionId, attachment), name: attachment.name })
        .catch((error) => showToast(viewerErrorText(error), "alert", { kind: "error" }));
      item.addEventListener("click", open);
      item.addEventListener("keydown", event => { if (["Enter", " "].includes(event.key)) { event.preventDefault(); void open(); } });
    }
    if (displayKind === "image" && (preview.querySelector("img") || attachment.attachmentId)) {
      item.tabIndex = 0;
      item.setAttribute("role", "button");
      item.setAttribute("aria-label", `View ${attachment.name || "image"}`);
      const sessionId = state.selectedSessionId;
      let loading = false;
      const open = async () => {
        if (loading) return;
        loading = true;
        item.setAttribute("aria-busy", "true");
        try {
          let source = preview.querySelector("img:not([data-thumbnail])")?.src;
          if (!source) {
            const original = await window.widget.readAttachment(attachmentReadPayload(sessionId, attachment));
            source = `data:${original.mediaType};base64,${original.data}`;
          }
          if (item.isConnected && state.selectedSessionId === sessionId) await viewImage(source, attachment.name || "Image");
        } catch (error) { showToast(error?.message || "Could not load image", "image"); }
        finally { loading = false; item.removeAttribute("aria-busy"); }
      };
      item.addEventListener("click", open);
      item.addEventListener("keydown", event => { if (["Enter", " "].includes(event.key)) { event.preventDefault(); void open(); } });
    }
    const name = document.createElement("span");
    name.className = "message-attachment-name";
    name.textContent = String(attachment?.name || "Attachment");
    item.append(preview, name);
    strip.append(item);
  }
  return strip;
}

function pendingSendsFor(sessionId = state.selectedSessionId) {
  return state.pendingSendsBySession.get(sessionId || "new") || [];
}

function visiblePendingSendsFor(sessionId = state.selectedSessionId) {
  const revision = queueSnapshotRevision(sessionId);
  const queue = [...queuedPromptsFor(sessionId), ...steeringPromptsFor(sessionId)];
  const consumed = new Set();
  return pendingSendsFor(sessionId).filter(entry => {
    if (entry.status === "failed" || revision <= entry.queueAfterRevision) return true;
    // Queue frames can arrive before the send acknowledgement. Transfer visual
    // ownership one-to-one, never deduplicating deliberate identical submissions.
    const owner = queue.find(item => !consumed.has(item.id) && !entry.existingQueueIds.has(item.id)
      && sendContentMatches(entry, { ...item, role: "user" }));
    if (!owner) return true;
    consumed.add(owner.id);
    return false;
  });
}

function sendContentMatches(entry, message) {
  return message.role === "user" && (message.text || "").trim() === entry.text.trim()
    && (message.attachments || []).length === entry.attachments.length;
}

function reconcilePendingSends(sessionId, messages) {
  const consumed = new Set();
  const kept = pendingSendsFor(sessionId).filter(entry => {
    if (entry.status === "failed") return true;
    const matches = messages.filter(message => (!Number.isFinite(message.seq) || message.seq > entry.afterSeq) && sendContentMatches(entry, message));
    const receipt = matches.find(message => !consumed.has(message) && Number.isFinite(message.seq) && message.seq > entry.afterSeq)
      || matches.filter(message => !Number.isFinite(message.seq)).slice(entry.previousUnsequencedCount).find(message => !consumed.has(message));
    if (receipt) consumed.add(receipt);
    return !receipt;
  });
  for (const entry of kept) for (const receipt of consumed) {
    if (!sendContentMatches(entry, receipt)) continue;
    if (Number.isFinite(receipt.seq)) entry.afterSeq = Math.max(entry.afterSeq, receipt.seq);
    else entry.previousUnsequencedCount++;
  }
  if (kept.length) state.pendingSendsBySession.set(sessionId || "new", kept);
  else state.pendingSendsBySession.delete(sessionId || "new");
}

function beginPendingSend(sessionId, text, attachments) {
  const messages = sessionId === state.selectedSessionId ? state.currentMessages : [];
  const entry = { id: `pending-send-${state.nextPendingSendId++}`, sessionId, text, attachments,
    status: "sending", afterSeq: messages.reduce((seq, m) => Number.isFinite(m.seq) ? Math.max(seq, m.seq) : seq, 0),
    queueAfterRevision: queueSnapshotRevision(sessionId),
    existingQueueIds: new Set([...queuedPromptsFor(sessionId), ...steeringPromptsFor(sessionId)].map(item => item.id)),
    previousUnsequencedCount: 0 };
  entry.previousUnsequencedCount = messages.filter(m => !Number.isFinite(m.seq) && sendContentMatches(entry, m)).length;
  state.pendingSendsBySession.set(sessionId || "new", [...pendingSendsFor(sessionId).filter(m => m.status !== "failed" || !sendContentMatches(entry, { ...m, role: "user" })), entry]);
  if (sessionId === state.selectedSessionId) {
    state.messagesStickToBottom = true; renderMessages(state.currentMessages); jumpToLatestTranscript();
  }
  return entry;
}

function settlePendingSend(entry, status, sessionId = entry?.sessionId) {
  if (!entry || !pendingSendsFor(entry.sessionId).includes(entry)) return;
  if (sessionId !== entry.sessionId) {
    state.pendingSendsBySession.set(entry.sessionId || "new", pendingSendsFor(entry.sessionId).filter(m => m !== entry));
    state.pendingSendsBySession.set(sessionId || "new", [...pendingSendsFor(sessionId), entry]);
    entry.sessionId = sessionId;
  }
  entry.status = status;
  if (status === "queued") {
    // Once accepted into the queue, its editable queue row owns the message.
    // Keeping a second transcript receipt here also survives edit/delete/steer.
    const remaining = pendingSendsFor(sessionId).filter(item => item !== entry);
    if (remaining.length) state.pendingSendsBySession.set(sessionId || "new", remaining);
    else state.pendingSendsBySession.delete(sessionId || "new");
  }
  if (sessionId === state.selectedSessionId) renderMessages(state.currentMessages);
}

function historyWouldRegress(previous, incoming) {
  if (!previous.length) return false;
  if (!incoming.length) return true;
  const tail = messages => messages.reduce((seq, m) => Number.isFinite(m.seq) ? Math.max(seq, m.seq) : seq, 0);
  const next = tail(incoming);
  return next > 0 && next < tail(previous);
}

// A collapsed run occupies one row in the log. Counting every call against
// the window pushed the entire conversation behind a single folded group.
function transcriptRows(messages) {
  if (!Array.isArray(messages)) return [];
  if (messages.length <= 32) return messages;
  let rows;
  let from = 0;
  for (let i = 0; i < messages.length;) {
    if (messages[i].role !== "tool" || messages[i].toolRun) { i++; continue; }
    const start = i;
    while (i < messages.length && messages[i].role === "tool" && !messages[i].toolRun) i++;
    if (i - start <= 32) continue;
    rows ||= [];
    for (; from < start; from++) rows.push(messages[from]);
    rows.push({ role: "tool", seq: messages[i - 1].seq, callId: messages[start].callId, toolRun: messages.slice(start, i) });
    from = i;
  }
  return rows ? rows.concat(messages.slice(from)) : messages;
}

function renderMessages(messages) {
  const root = $("#messages");
  const previousTop = root.scrollTop;
  let wasPinned = state.messagesStickToBottom;
  const anchor = transcriptViewSessionId === state.selectedSessionId ? captureTranscriptAnchor(root) : null;
  state.currentMessages = transcriptRows(messages);
  reconcilePendingSends(state.selectedSessionId, state.currentMessages);
  const pendingSends = visiblePendingSendsFor();
  // Not `window`: that name shadowed the global for the rest of the hottest function in
  // the app, waiting for the first window.matchMedia or getSelection added below.
  const view = transcriptWindow(state.currentMessages.length);
  wasPinned ||= view.recovered || view.refollowed;
  const visibleMessages = visibleMessagePreviews(state.currentMessages, view.start, view.end);
  const liveAssistant = view.latest ? liveAssistantSnapshot() : null;
  const steering = view.latest ? steeringPromptsFor() : [];
  const awaitingHistory = transcriptAwaitingHistory();
  const signature = `${state.selectedSessionId || "new"}::${awaitingHistory ? "loading" : "loaded"}::${view.start}:${view.end}:${view.total}:${state.historyHasOlder}:${state.historyOlderLoading}::${visibleMessages.map(messageSignature).join("|")}::steering:${steering.map((item) => JSON.stringify([item.id, item.preview, item.text])).join("|")}::pending:${pendingSends.map(item => item.id + item.status).join("|")}`;
  const previousSignature = state.historySignature;
  const changed = Boolean(previousSignature && signature !== previousSignature);
  const unchanged = root.dataset.rendered === "true" && signature === previousSignature;
  if (unchanged) {
    scheduleTranscriptViewportRepair();
    return paintLiveAssistant();
  }
  // Cleared until the DOM really matches: committing the new signature first meant a single
  // throw below froze the chat, because every later render matched it and returned early
  // without repairing the half-built transcript.
  state.historySignature = "";
  const expandedTools = openToolKeys(root);
  const selection = captureMessageSelection(root);
  const cache = transcriptCache();
  const settled = cache.size > 0;
  const liveBubble = root.querySelector(".live-assistant");
  const liveText = liveBubble ? (liveBubbleText.get(liveBubble) || "").trim() : "";
  root.dataset.rendered = "true";
  const blocks = [];
  // The scroll-up hint only exists while older history is actually unloaded, so a
  // short chat renders exactly the bubbles it has and no extra rows.
  if (view.start > 0) {
    const hidden = view.start;
    const topHeight = hidden * transcriptAverageRowHeight;
    blocks.push({ key: "window-top", signature: `top:${view.start}:${Math.round(topHeight)}`, count: 0, build: () => transcriptSpacer(topHeight, `${hidden} older messages`) });
    blocks.push({ key: "window-top-edge", signature: `edge:${view.start}`, count: 0, build: () => transcriptWindowEdge("Older messages load as you scroll up") });
  } else if (state.historyHasOlder && state.historyLoadedSessionId === state.selectedSessionId && state.currentMessages.length) {
    const label = state.historyOlderLoading ? "Loading older messages…" : "Older messages load as you scroll up";
    blocks.push({ key: "window-top-edge", signature: `edge:older:${label}`, count: 0, build: () => transcriptWindowEdge(label) });
  }
  if (!state.currentMessages.length && !liveAssistant?.text && !steering.length && !pendingSends.length) {
    blocks.push(awaitingHistory
      ? { key: "skeleton", signature: "skeleton", build: transcriptSkeleton }
      : { key: "empty", signature: `empty:${Boolean(state.selectedSessionId)}`, build: transcriptEmptyState });
  } else {
    let modelSetupShown = false;
    for (let index = 0; index < visibleMessages.length;) {
      const globalIndex = view.start + index;
      const message = visibleMessages[index];
      if (message.role === "reasoning") {
        index += 1;
        continue;
      }
      if (message.role === "tool") {
        const run = [];
        const start = globalIndex;
        while (index < visibleMessages.length && visibleMessages[index].role === "tool") run.push(visibleMessages[index++]);
        blocks.push({
          key: `tools:${run.map((entry) => entry.callId || entry.seq || entry.name || "tool").join("|") || start}`,
          signature: run.map(messageSignature).join("|"),
          count: run.length,
          msgIndex: start,
          build: () => createActivityRun(message.toolRun || run),
        });
        continue;
      }
      if (["assistant", "error"].includes(message.role) && isMissingModelError(message.text)) {
        if (!modelSetupShown) blocks.push({ key: "model-setup", signature: messageSignature(message), count: 0, build: () => createModelSetupCard(message) });
        modelSetupShown = true;
        index += 1;
        continue;
      }
      const commandName = message.role === "command" ? commandResultName(state.currentMessages, globalIndex) : "";
      const structuredCommand = commandName === "goal" ? createGoalResultCard(message.text) : null;
      if (structuredCommand) {
        blocks.push({ key: `goal:${message.seq || globalIndex}`, signature: messageSignature(message), count: 1, msgIndex: globalIndex, build: () => structuredCommand });
        index += 1;
        continue;
      }
      blocks.push({ key: messageBlockKey(message, globalIndex), signature: messageSignature(message), count: 1, msgIndex: globalIndex, message, build: () => createMessageBubble(message) });
      index += 1;
    }
    if (view.latest) for (const item of pendingSends) {
      blocks.push({ key: item.id, signature: item.id + item.status, count: 0, build: () => {
        const bubble = createMessageBubble({ role: "user", text: item.text, attachments: item.attachments });
        bubble.classList.add("pending-send"); bubble.dataset.sendStatus = item.status;
        const label = document.createElement("small"); label.className = "send-receipt";
        label.textContent = { sending: "Sending…", accepted: "Sent · syncing history", queued: "Queued", failed: "Not sent · retry from the composer" }[item.status];
        label.setAttribute("role", "status"); bubble.append(label); return bubble;
      } });
    }
    for (const item of steering) {
      blocks.push({ key: `steer:${item.id || item.preview || ""}`, signature: JSON.stringify([item.id, item.preview, item.text]), count: 0, build: () => createSteeringBubble(item) });
    }
    if (liveAssistant?.text && !liveDuplicatesFinalAnswer(liveAssistant.text)) blocks.push({ key: "live", signature: "live", count: 0, build: createLiveBubble });
    if (!view.latest) {
      const hidden = view.total - view.end;
      const bottomHeight = hidden * transcriptAverageRowHeight;
      blocks.push({ key: "window-bottom", signature: `bottom:${view.end}:${view.total}:${Math.round(bottomHeight)}`, count: 0, build: () => transcriptSpacer(bottomHeight, `${hidden} newer messages`) });
    }
  }
  const nodes = [];
  const next = new Map();
  for (const block of blocks) {
    let key = block.key;
    while (next.has(key)) key += "+";
    const cached = cache.get(key);
    let node;
    if (cached && cached.signature === block.signature) {
      node = cached.node;
    } else if (cached && block.message?.role === "compaction" && cached.node.classList?.contains("context-compaction")) {
      // The first reply after a compaction prices the whole prompt: the divider keeps its
      // place and only its numbers change.
      node = createContextCompactionDivider(block.message, cached.node);
    } else if (!cached && liveBubble && liveText && block.message?.role === "assistant" && (block.message.text || "").trim() === liveText) {
      // The bubble that streamed this answer becomes the answer: the same node, so text
      // that has been on screen for a minute does not vanish and slide back in.
      node = createMessageBubble(block.message, liveBubble);
      cache.delete("live");
      markTranscriptArrival(node);
    } else {
      node = block.build();
      if (settled && !cached && !transcriptSilentGrow) {
        if (key.startsWith("tools:") || block.message?.role === "assistant") markTranscriptArrival(node, { fresh: !transcriptRunGrew(key, cache) });
        else markTranscriptEntry(node);
      }
    }
    if (Number.isInteger(block.msgIndex)) {
      node.dataset.vmsg = String(block.msgIndex);
      node.dataset.transcriptKey = key;
    }
    next.set(key, { signature: block.signature, node });
    nodes.push(node);
  }
  state.transcriptCache = next;
  reconcileChildren(root, nodes);
  observeTranscriptRows(nodes);
  pruneMessageThumbnailWatches();
  state.historySignature = signature;
  rememberTranscriptRowHeights(root, visibleMessages.length);
  // The arrival spring scales a row from its top-left corner, so a line d px down it travels
  // d x 2.5%. On a card that is a nudge; on a long answer the line being read - and the foot
  // a follower is pinned to - swung by hundreds of pixels for 0.6s (+-440px measured on a
  // 16,600px answer). A row taller than the log keeps the light and drops the spring. The
  // row-height pass above has just laid the rows out, before the spring is ever painted.
  for (const node of nodes) {
    if (node.classList?.contains("arrive-pulse") && node.offsetHeight > root.clientHeight) node.classList.add("arrive-tall");
  }
  syncLiveBubbleContent(root);
  restoreOpenToolKeys(root, expandedTools);
  if (applyMessageScrollPin()) {
    if (changed) state.unseenMessages = 1;
  } else if (wasPinned && view.latest) {
    settleTranscriptScroll(root, root.scrollHeight);
    state.messagesStickToBottom = true;
    state.unseenMessages = 0;
  } else {
    if (!restoreTranscriptAnchor(root, anchor)) {
      settleTranscriptScroll(root, Math.min(previousTop, Math.max(0, root.scrollHeight - root.clientHeight)));
    }
    if (changed) state.unseenMessages = 1;
  }
  paintMessageMarkFlash();
  restoreMessageSelection(root, selection);
  syncActivityCard();
  noteTranscriptSeen(root);
  updateScrollLatestButton();
  renderMessageMarks();
  syncMessageMagnet();
  rememberTranscriptReadingPosition(root);
  scheduleTranscriptViewportRepair();
  return true;
}

function showError(error) {
  showTransientActivityError(error, "Something went wrong");
}

function renderHistoryLoadError() {
  const root = $("#historyLoadError");
  const error = state.historyLoadErrors.get(state.selectedSessionId);
  if (root.hidden !== !error) root.hidden = !error;
  if (!error) return;
  const text = {
    "#historyLoadErrorLabel": error.corrupt ? "Saved chat needs recovery" : "History could not be loaded",
    "#historyLoadErrorHint": error.corrupt
      ? "DSH rejected this chat's saved log. Your messages have not been deleted. Retry after recovery, or select another chat."
      : "Your messages are preserved. Retry the history load or open the chat in Harness.",
    "#historyLoadErrorText": error.message,
  };
  for (const [selector, value] of Object.entries(text)) if ($(selector).textContent !== value) $(selector).textContent = value;
  const empty = $("#messages .empty-state");
  if (empty && empty.textContent !== "History unavailable. Retry or select another chat.") empty.textContent = "History unavailable. Retry or select another chat.";
}

async function retrySelectedHistory() {
  if (state.selectedSessionId) await refreshHistory({ force: true });
}

function recordHistoryLoadError(sessionId, error) {
  const message = String(error?.message || error).replace(/^Error invoking remote method ['"][^'"]+['"]: (?:Error: )?/, "");
  const corrupt = /SessionFormatError|stored.+corrupt|outside an open turn|stored log is corrupt/i.test(message);
  // Preserve the real resume failure when another surface just reports closed.
  if (!state.historyLoadErrors.get(sessionId)?.corrupt || corrupt) state.historyLoadErrors.set(sessionId, {
    message, corrupt, retryAt: corrupt ? Infinity : Date.now() + 10000,
  });
  if (state.historyPendingSessionId === sessionId) {
    state.historyPendingSessionId = null;
    renderMessages(state.currentMessages);
  }
  renderHistoryLoadError();
}

// A send that failed is the one message the user has to read: their text and attachments
// are still sitting in the composer and nothing will happen until they act. It used to go
// to the shared activity block on a 3.2s timer, which meant it was gone before it could be
// read — and while a turn was running the 2.5s dashboard poll overwrote it with the turn's
// own status even sooner, so in practice a failed send explained itself to nobody. This is
// the composer's own surface: it stays until the user dismisses it or the next send works,
// and no poll writes here.
function showComposerError(error, label) {
  const original = String(error?.message || error || "").trim();
  const engineCrash = describeSelectedEngineCrash(original);
  const text = /does not support image input/i.test(original)
    ? "This model accepts text only. Choose a model marked 👁 and retry.\n" + original
    : /\b429\b/.test(original)
      ? "The free provider is temporarily rate-limited. Retry later or choose another free model.\n" + original
      : engineCrash
        ? `${engineCrash.title}. ${engineCrash.summary}${engineCrash.contextText ? ` ${engineCrash.contextText}` : ""}\n${original}`
        : original;
  state.composerError = { label, text };
  $("#composerErrorLabel").textContent = label;
  $("#composerErrorText").textContent = text;
  $("#composerError").hidden = false;
  $("#composerError").title = text;
}

function clearComposerError() {
  if (!state.composerError) return;
  state.composerError = null;
  $("#composerError").hidden = true;
  $("#composerErrorText").textContent = "";
  $("#composerError").title = "";
  const pending = pendingSendsFor();
  if (pending.some(entry => entry.status === "failed")) {
    state.pendingSendsBySession.set(state.selectedSessionId || "new", pending.filter(entry => entry.status !== "failed"));
    renderMessages(state.currentMessages);
  }
}

function showTransientActivityError(error, label) {
  clearTimeout(state.transientActivityTimer);
  const activity = { active: true, kind: "error", label, text: String(error?.message || error) };
  setActivity(activity);
  setAvatar("error", label.toLowerCase());
  state.transientActivityTimer = setTimeout(() => {
    if (state.currentActivity !== activity) return;
    setActivity(null);
    if (state.avatarMode === "error" && !state.compactErrorUnread && !state.harnessOffline) setAvatar("idle");
    if (chatVisual) {
      chatVisual.clearIf(state.selectedSessionId, "error");
      syncChatVisualState();
    }
    state.transientActivityTimer = null;
  }, 3200);
}

function commandFeedbackFor(sessionId = state.selectedSessionId) {
  return sessionId ? state.commandFeedbackBySession.get(sessionId) || null : null;
}

function setCommandFeedback(sessionId, feedback) {
  if (!sessionId) return;
  const previous = state.commandFeedbackBySession.get(sessionId);
  if (previous?.timer) clearTimeout(previous.timer);
  if (!feedback) {
    state.commandFeedbackBySession.delete(sessionId);
    if (chatVisual) chatVisual.clearIf(sessionId, "tool");
    if (sessionId === state.selectedSessionId) setActivity(null);
    return;
  }
  state.commandFeedbackBySession.set(sessionId, feedback);
  if (chatVisual) chatVisual.noteStream(sessionId, feedback.activity?.kind || null);
  if (sessionId === state.selectedSessionId) setActivity(feedback.activity);
}

function settleCommandFeedback(sessionId, feedback) {
  const timer = setTimeout(() => {
    const current = commandFeedbackFor(sessionId);
    if (current?.id !== feedback.id) return;
    state.commandFeedbackBySession.delete(sessionId);
    if (sessionId === state.selectedSessionId) refreshHistory();
  }, 3200);
  timer.unref?.();
  feedback.timer = timer;
  setCommandFeedback(sessionId, feedback);
}

function invalidateSelectedHistoryVersion() {
  state.historyLoadedSessionId = null;
  state.historyLoadedUpdatedAt = undefined;
  state.historyLoadedRevision = null;
  state.historyLoadedPreview = null;
  state.historyHasOlder = false;
}

// The transcripts of recently opened chats, so going back to one paints it at once while the
// refresh behind it confirms or replaces it. They hold the arrays already rendered, not copies.
const SESSION_VIEW_CACHE_LIMIT = 8;
const sessionViewCache = new Map();

function rememberSessionView(sessionId, view = null) {
  const value = view || (state.historyLoadedSessionId === sessionId
    ? { messages: state.currentMessages, revision: state.historyLoadedRevision, hasOlder: state.historyHasOlder, updatedAt: state.historyLoadedUpdatedAt,
      ...(messageMarkArchive?.sessionId === sessionId ? { earlierPrompts: messageMarkArchive.entries, oldest: messageMarkArchive.oldest } : {}) }
    : null);
  if (!sessionId || !Array.isArray(value?.messages) || value.revision == null) return;
  sessionViewCache.delete(sessionId);
  sessionViewCache.set(sessionId, { ...value, at: Date.now() });
  while (sessionViewCache.size > SESSION_VIEW_CACHE_LIMIT) sessionViewCache.delete(sessionViewCache.keys().next().value);
}

function restoreSessionView(sessionId) {
  const view = sessionId ? sessionViewCache.get(sessionId) : null;
  messageMarkSeek = null;
  setMessageMarkArchive(sessionId, view);
  if (!view) return null;
  state.historyLoadedSessionId = sessionId;
  state.historyLoadedRevision = view.revision;
  state.historyLoadedUpdatedAt = view.updatedAt;
  state.historyLoadedPreview = latestAssistantPreview(view.messages);
  state.historyHasOlder = Boolean(view.hasOlder);
  return view;
}

// Hovering a chat in the list reads its newest page ahead of the click, so it opens painted.
let sessionPrefetchTimer = 0;
let sessionPrefetchInFlight = false;
function prefetchSessionView(sessionId) {
  if (!sessionId || sessionId === state.selectedSessionId || sessionPrefetchInFlight || state.harnessOffline
      || !window.widget?.history || globalThis.deckScreenshotMode?.()) return;
  const session = state.dashboard?.sessions?.find((item) => item.sessionId === sessionId);
  const known = sessionViewCache.get(sessionId);
  if (known && Date.now() - known.at < 20_000 && Object.is(known.updatedAt, session?.updatedAt)) return;
  sessionPrefetchInFlight = true;
  Promise.resolve(window.widget.history(sessionId)).then((view) => {
    noteHistoryUsage(sessionId, view);
    if (sessionId === state.selectedSessionId || !Array.isArray(view?.messages)) return;
    rememberSessionView(sessionId, { messages: view.messages, revision: view.revision, hasOlder: Boolean(view.hasOlder), updatedAt: session?.updatedAt,
      earlierPrompts: view.earlierPrompts, oldest: view.oldest });
  }).catch(() => {}).finally(() => { sessionPrefetchInFlight = false; });
}

document.addEventListener("pointerover", (event) => {
  const card = event.target?.closest?.(".session-card[data-session-id]");
  clearTimeout(sessionPrefetchTimer);
  if (!card) return;
  const sessionId = card.dataset.sessionId;
  sessionPrefetchTimer = setTimeout(() => prefetchSessionView(sessionId), 140);
});

// Older messages come from Harness a page at a time when the reader reaches the top of what is
// loaded. The rows on screen keep their place: the window's indexes move down by however many
// messages were put in front of them.
let olderHistoryRetryAt = 0;
async function loadOlderHistory({ seek = false } = {}) {
  const sessionId = state.selectedSessionId;
  if (!sessionId || state.historyOlderLoading || !state.historyHasOlder || state.historyLoadedSessionId !== sessionId
      || state.harnessOffline || Date.now() < olderHistoryRetryAt) return "idle";
  state.historyOlderLoading = true;
  const before = state.currentMessages;
  renderMessages(before);
  try {
    const view = await window.widget.history(sessionId, { older: true, ...(seek ? { seek } : {}) });
    noteHistoryUsage(sessionId, view);
    if (sessionId !== state.selectedSessionId || state.historyLoadedSessionId !== sessionId || !Array.isArray(view?.messages)) return "superseded";
    // A refresh that left before this page landed would answer without it.
    state.historyRequestSequence += 1;
    state.historyBusy = false;
    state.historyHasOlder = Boolean(view.hasOlder);
    setMessageMarkArchive(sessionId, view);
    if (view.revision !== null && view.revision !== undefined) state.historyLoadedRevision = view.revision;
    const rows = transcriptRows(view.messages);
    const added = prependedMessageCount(before, rows);
    if (transcriptViewSessionId === sessionId && added > 0) {
      transcriptViewStart += added;
      transcriptViewEnd += added;
      transcriptViewTotal += added;
      transcriptSeenTotal += added;
    }
    state.historyOlderLoading = false;
    renderMessages(rows);
    rememberSessionView(sessionId);
    if (added > 0) growTranscriptWindowUp(transcriptFollowing());
    return "applied";
  } catch {
    olderHistoryRetryAt = Date.now() + 5000;
    return "failed";
  } finally {
    if (state.historyOlderLoading) {
      state.historyOlderLoading = false;
      if (sessionId === state.selectedSessionId) renderMessages(state.currentMessages);
    }
  }
}

function prependedMessageCount(before, after) {
  if (!before.length || !Array.isArray(after)) return 0;
  const first = before[0];
  const index = after.findIndex((message) => message.seq === first.seq && message.role === first.role
    && (message.callId || "") === (first.callId || ""));
  return index >= 0 ? index : Math.max(0, after.length - before.length);
}

// A loaded range shorter than the log leaves nothing to scroll, so the next page comes at once.
function fillShortHistory() {
  if (!state.historyHasOlder || state.historyOlderLoading || typeof requestAnimationFrame !== "function") return;
  const sessionId = state.selectedSessionId;
  requestAnimationFrame(() => {
    if (state.selectedSessionId !== sessionId || state.windowMode !== "full" || state.historyOlderLoading) return;
    const root = $("#messages");
    if (root?.clientHeight > 0 && root.scrollHeight <= root.clientHeight + 8 && transcriptViewStart === 0) void loadOlderHistory();
  });
}

function selectedSessionUpdatedAt(sessionId = state.selectedSessionId) {
  return state.dashboard?.sessions?.find((session) => session.sessionId === sessionId)?.updatedAt;
}

function selectedHistoryIsCurrent(session) {
  return Boolean(session)
    && state.historyLoadedSessionId === session.sessionId
    && Object.is(state.historyLoadedUpdatedAt, session.updatedAt);
}

// session.list does not promise an updatedAt bump for every new message, but
// the dashboard preview always carries the newest assistant text. A preview
// that moved while no live stream owns the session means history is behind.
function selectedPreviewChanged(session) {
  if (!session || state.historyLoadedPreview == null) return false;
  if (state.historyLoadedSessionId !== session.sessionId) return false;
  return (session.preview || "") !== state.historyLoadedPreview;
}

function latestAssistantPreview(messages) {
  for (let index = (Array.isArray(messages) ? messages.length : 0) - 1; index >= 0; index -= 1) {
    if (messages[index]?.role === "assistant" && messages[index]?.text) return messages[index].text;
  }
  return "";
}

function selectedLiveStreamIsActive(sessionId = state.selectedSessionId) {
  return Boolean(sessionId && state.liveStreamsBySession.get(sessionId)?.active);
}

function invalidateDisconnectedStreams(revisionsAtRequest) {
  for (const [sessionId, stream] of state.liveStreamsBySession) {
    stream.reconnectPending = true;
    if ((state.liveSessionRevisions.get(sessionId) || 0) !== (revisionsAtRequest.get(sessionId) || 0)) continue;
    stream.active = false;
    stream.activity = null;
    stream.disconnected = true;
    state.runningSessionIds.delete(sessionId);
  }
  state.historyRequestSequence += 1;
  state.historyBusy = false;
  invalidateSelectedHistoryVersion();
  if (!selectedLiveStreamIsActive()) setActivity(null);
}

function reconcileReconnectedStream(session, revisionsAtRequest) {
  const stream = state.liveStreamsBySession.get(session.sessionId);
  if (!stream?.reconnectPending) return;
  const newerLive = (state.liveSessionRevisions.get(session.sessionId) || 0) !== (revisionsAtRequest.get(session.sessionId) || 0);
  stream.reconnectPending = false;
  if (session.running || newerLive) return;
  stream.active = false;
  stream.activity = null;
  stream.disconnected = true;
  state.runningSessionIds.delete(session.sessionId);
  if (session.sessionId === state.selectedSessionId) invalidateSelectedHistoryVersion();
}

async function refreshHistory({ priority = false, force = false } = {}) {
  if (state.harnessOffline) return "offline";
  const sessionId = state.selectedSessionId;
  const previousError = state.historyLoadErrors.get(sessionId);
  if (!priority && !force && previousError?.retryAt > Date.now()) return "blocked";
  if (force) {
    state.historyLoadErrors.delete(sessionId);
    renderHistoryLoadError();
  }
  if (!sessionId) {
    state.historyBusy = false;
    state.historyPendingSessionId = null;
    invalidateSelectedHistoryVersion();
    renderMessages([]);
    return "cleared";
  }
  if (!priority && state.historyPrioritySessionId === sessionId) return "deferred";
  const requestSequence = ++state.historyRequestSequence;
  const streamAtRequest = state.liveStreamsBySession.get(sessionId);
  state.historyBusy = true;
  try {
    const revision = state.historyLoadedSessionId === sessionId && state.currentMessages.length ? state.historyLoadedRevision : null;
    const view = await window.widget.history(sessionId, revision === null ? undefined : { revision });
    noteHistoryUsage(sessionId, view);
    if (requestSequence !== state.historyRequestSequence || sessionId !== state.selectedSessionId) return "superseded";
    if (!force && state.historyLoadedSessionId === sessionId && Array.isArray(view.messages)
        && historyWouldRegress(state.currentMessages, view.messages)) return "stale";
    state.historyLoadErrors.delete(sessionId);
    renderHistoryLoadError();
    if (streamAtRequest?.disconnected && !streamAtRequest.active && state.liveStreamsBySession.get(sessionId) === streamAtRequest) {
      state.liveStreamsBySession.delete(sessionId);
    }
    const rendererAlreadyHasRevision = revision !== null;
    const sameRevision = view.revision !== null && view.revision !== undefined
      && Object.is(state.historyLoadedRevision, view.revision);
    // Backend cache hits can follow a superseded request whose messages never
    // reached this renderer. Only our own revision proves we have the transcript.
    const skipReconciliation = rendererAlreadyHasRevision && sameRevision;
    state.historyLoadedSessionId = sessionId;
    state.historyLoadedUpdatedAt = selectedSessionUpdatedAt(sessionId);
    if (view.revision !== null && view.revision !== undefined) state.historyLoadedRevision = view.revision;
    state.historyHasOlder = Boolean(view.hasOlder);
    const marksChanged = globalThis.setMessageMarkArchive?.(sessionId, view);
    const messages = skipReconciliation ? state.currentMessages : view.messages || [];
    if (messages.length === 0 && !view.hasOlder && state.liveStreamsBySession.get(sessionId)?.active) {
      // The stream can connect before the first durable event. An empty
      // snapshot cannot serve as a baseline for the entire running turn.
      state.historyLoadedSessionId = null;
      state.historyLoadedRevision = null;
      state.historyPendingSessionId = sessionId;
      renderMessages(messages);
      return "waiting";
    }
    if (state.historyPendingSessionId === sessionId) state.historyPendingSessionId = null;
    state.historyLoadedPreview = latestAssistantPreview(messages);
    if (chatVisual) {
      const historySession = state.dashboard?.sessions?.find((session) => session.sessionId === sessionId);
      chatVisual.notePoll(sessionId, {
        running: Boolean(view.activity?.active || historySession?.running) || selectedLiveStreamIsActive(sessionId),
        runningSince: historySession?.runningSince,
        activityKind: commandFeedbackFor(sessionId)?.activity?.kind
          || (selectedLiveStreamIsActive(sessionId) ? state.liveStreamsBySession.get(sessionId)?.activity?.kind || "waiting" : null)
          || view.activity?.kind
          || null,
      });
    }
    setActivity(commandFeedbackFor(sessionId)?.activity || view.activity || null);
    // Older turn previews can change independently of the visible event slice.
    if (skipReconciliation && marksChanged) renderMessageMarks();
    if (skipReconciliation) {
      paintLiveAssistant();
      globalThis.rememberSessionView?.(sessionId);
      return "unchanged";
    }
    const detectedMode = modeFromMessages(messages);
    if (detectedMode) setSessionAgentMode(sessionId, detectedMode);
    renderMessages(messages);
    globalThis.rememberSessionView?.(sessionId);
    globalThis.fillShortHistory?.();
    const latest = messages[messages.length - 1];
    if (state.windowMode === "full") {
      if (["error", "warning"].includes(latest?.role)) setAvatar("error", latest.code === "output-token-limit" ? "reply cut off" : "model error");
      else if (view.activity?.active) setAvatar(avatarModeForActivity(view.activity), view.activity.label || "working");
      else if (state.avatarMode === "error" && !state.harnessOffline) setAvatar("idle");
      else if (state.avatarMode !== "done" && !state.harnessOffline) setAvatar("idle");
    }
    return "applied";
  } catch (error) {
    if (requestSequence !== state.historyRequestSequence || sessionId !== state.selectedSessionId) return "superseded";
    recordHistoryLoadError(sessionId, error);
    // A failed load is not a loading one: the skeleton must not sit there forever.
    if (state.historyPendingSessionId === sessionId) {
      state.historyPendingSessionId = null;
      renderMessages(state.currentMessages);
    }
    if (state.windowMode === "full") setAvatar("error", "history error");
    return "failed";
  } finally {
    if (requestSequence === state.historyRequestSequence) state.historyBusy = false;
  }
}

function refreshHistoryAfterLiveMessage(sessionId) {
  if (sessionId !== state.selectedSessionId) return Promise.resolve("selection-changed");
  // Each event only marks one trailing refresh. A burst during a slow history load
  // must not become a chain of hundreds of obsolete full-history requests.
  state.historyPriorityRequestedSessionId = sessionId;
  state.historyPrioritySessionId = sessionId;
  if (state.historyPriorityPromise) return state.historyPriorityPromise;
  const pending = Promise.resolve().then(async () => {
    let result = "selection-changed";
    try {
      while (state.historyPriorityRequestedSessionId) {
        const requestedSessionId = state.historyPriorityRequestedSessionId;
        state.historyPriorityRequestedSessionId = null;
        if (requestedSessionId !== state.selectedSessionId) continue;
        state.historyPrioritySessionId = requestedSessionId;
        result = await refreshHistory({ priority: true });
      }
      return result;
    } finally {
      // Clear synchronously with the drain, so an event after it finishes starts a
      // new worker instead of attaching to an already-resolved promise.
      state.historyPriorityPromise = null;
      state.historyPrioritySessionId = null;
      state.historyPriorityRequestedSessionId = null;
    }
  });
  state.historyPriorityPromise = pending;
  return pending;
}

function updateLiveSessionState(sessionId, running, activity = null, stateName = null, { render = true } = {}) {
  if (chatVisual && running) chatVisual.noteStream(sessionId, activity?.kind || "waiting");
  syncChatVisualState();
  const session = state.dashboard?.sessions?.find((item) => item.sessionId === sessionId);
  if (session) {
    if (session.running !== Boolean(running) || (stateName && session.state !== stateName)) {
      state.liveSessionListDirty = true;
      state.compactRowsCache = null;
    }
    session.running = Boolean(running);
    session.activity = activity;
    if (stateName) session.state = stateName;
  }
  if (running) {
    state.runningSessionIds.add(sessionId);
    state.completedSignalSessionIds.delete(sessionId);
    state.errorSignalSessionIds.delete(sessionId);
    state.unacknowledgedErrorSessionIds.delete(sessionId);
    syncUnacknowledgedErrors();
  }
  else state.runningSessionIds.delete(sessionId);
  if (sessionId === state.selectedSessionId) {
    syncRunningControls(running);
  }
  if (render) {
    renderSessions();
    renderSessionToolbar();
  }
}

function bumpLiveSessionRevision(sessionId) {
  const next = (state.liveSessionRevisions.get(sessionId) || 0) + 1;
  state.liveSessionRevisions.set(sessionId, next);
  return next;
}

let livePaintFrame = null;

function paintLiveState() {
  livePaintFrame = null;
  // Activity text belongs to the stream, not to the session cards or title.
  if (state.liveSessionListDirty) {
    renderSessions();
    renderSessionToolbar();
  }
  const session = selectedSessionRow();
  const stream = state.liveStreamsBySession.get(state.selectedSessionId);
  const activity = session?.activity || (stream?.active ? stream.activity : null);
  if (!session?.running && !stream?.active) {
    if (stream?.text) paintLiveAssistant();
    return;
  }
  const visibleActivity = activity
    || { active: true, kind: "working", label: "Working", text: "Agent is processing the current turn…" };
  setActivity(visibleActivity);
  if (visibleActivity.kind === "writing" || stream?.text) paintLiveAssistant();
  const avatarLabel = visibleActivity.kind === "tool" ? "using tool" : visibleActivity.kind === "thinking" ? "thinking" : visibleActivity.kind === "writing" ? "writing" : visibleActivity.label || "working";
  setAvatar(avatarModeForActivity(visibleActivity), avatarLabel);
}

function scheduleLivePaint() {
  if (livePaintFrame !== null) return;
  livePaintFrame = requestAnimationFrame(paintLiveState);
}

async function handleLiveEvent(payload) {
  const sessionId = payload?.sessionId;
  const event = payload?.event;
  if (!sessionId || !event?.type) return;
  if (event.type === "session/jobs") {
    const count = Math.max(0, Number(event.data?.count) || 0);
    state.backgroundJobsBySession.set(sessionId, count);
    chatVisual?.noteJobs(sessionId, count);
    if (sessionId === state.selectedSessionId) {
      syncChatVisualState();
      const busy = state.dashboard?.sessions?.find(item => item.sessionId === sessionId)?.running || selectedLiveStreamIsActive(sessionId);
      if (!busy) setAvatar(count ? "waiting" : "idle", count ? `Waiting · ${count} background` : "ready");
    }
    return;
  }
  let stream = state.liveStreamsBySession.get(sessionId) || { text: "", reasoning: "", lastSeq: 0 };
  if (Number(event.seq) && Number(event.seq) <= Number(stream.lastSeq)) return;
  if (Number(event.seq)) stream.lastSeq = Number(event.seq);
  stream.lastEventAt = Date.now();
  if (["turn/start", "assistant/reset", "assistant/chunk", "assistant/message", "tool/call", "tool/result", "tool/code-dispatch-start", "tool/code-dispatch", "turn/end", "todo/write"].includes(event.type)) bumpLiveSessionRevision(sessionId);

  if (event.type === "assistant/reset") {
    const text = String(event.data?.text || "");
    const reasoning = String(event.data?.reasoning || "").slice(-1200);
    const activity = text ? { active: true, kind: "writing", label: "Writing", text }
      : { active: true, kind: "thinking", label: "Thinking", text: compactRecentText(reasoning, 110) || "Preparing the next step…" };
    state.liveStreamsBySession.set(sessionId, { ...stream, text, reasoning, active: true, activity });
    updateLiveSessionState(sessionId, true, activity, "working", { render: false });
    scheduleLivePaint();
    return;
  }

  if (event.type === "todo/write") {
    const todos = normalizedTodos(event.data?.todos);
    state.liveTodosBySession.set(sessionId, todos);
    const session = state.dashboard?.sessions?.find((item) => item.sessionId === sessionId);
    if (session) {
      session.projections = projectionsWithTodos(session.projections, todos);
    }
    if (sessionId === state.selectedSessionId) renderTodos();
    return;
  }

  if (event.type === "user/message") {
    const messageId = String(event.data?.messageId || "");
    if (messageId) {
      state.queueHandoffEpochs.set(sessionId, queueHandoffEpoch(sessionId) + 1);
      const steering = steeringPromptsFor(sessionId);
      const index = steering.findIndex((item) => item.id === messageId);
      const pendingSteer = state.queueBusySessionId === sessionId && state.queueBusyId === messageId && state.queueBusyKind === "steer";
      if (index >= 0) {
        state.steeringPromptsBySession.set(sessionId, [...steering.slice(0, index), ...steering.slice(index + 1)]);
      }
      if (index >= 0 || pendingSteer) {
        state.liveStreamsBySession.delete(sessionId);
        if (sessionId === state.selectedSessionId) renderMessages(state.currentMessages);
      }
    }
    if (sessionId === state.selectedSessionId) await refreshHistoryAfterLiveMessage(sessionId);
    return;
  }

  if (event.type === "turn/start") {
    state.turnGenerationsBySession.set(sessionId, (state.turnGenerationsBySession.get(sessionId) || 0) + 1);
    state.cancelPendingSessionIds.delete(sessionId);
    state.cancelPendingSince.delete(sessionId);
    const session = state.dashboard?.sessions?.find((item) => item.sessionId === sessionId);
    state.liveTodosBySession.set(sessionId, []);
    if (session) session.projections = projectionsWithTodos(session.projections, []);
    if (sessionId === state.selectedSessionId) renderTodos();
    const activity = { active: true, kind: "waiting", label: "Waiting", text: "Preparing the next step…" };
    stream = { text: "", reasoning: "", lastSeq: Number(event.seq) || 0, lastEventAt: Date.now(), active: true, activity };
    state.liveStreamsBySession.set(sessionId, stream);
    updateLiveSessionState(sessionId, true, activity, "working", { render: false });
    scheduleLivePaint();
    return;
  }

  if (event.type === "assistant/chunk") {
    const chunk = event.data?.chunk || {};
    if ((chunk.type === "reasoning-delta" || chunk.type === "text-delta") && chunk.text) {
      if (!stream.rateStarted) {
        stream.rateStarted = stream.lastEventAt;
        stream.rateChars = 0;
      } else stream.rateChars += Array.from(chunk.text).length;
    }
    if (chunk.type === "reasoning-delta" && chunk.text) {
      stream.reasoning = `${stream.reasoning || ""}${chunk.text}`.slice(-1200);
      const activity = { active: true, kind: "thinking", label: "Thinking", text: compactRecentText(stream.reasoning, 110) };
      stream.active = true;
      stream.activity = activity;
      state.liveStreamsBySession.set(sessionId, stream);
      updateLiveSessionState(sessionId, true, activity, "working", { render: false });
      scheduleLivePaint();
    } else if (chunk.type === "text-delta" && chunk.text) {
      stream.text += chunk.text;
      const activity = { active: true, kind: "writing", label: "Writing", text: stream.text };
      stream.active = true;
      stream.activity = activity;
      state.liveStreamsBySession.set(sessionId, stream);
      updateLiveSessionState(sessionId, true, activity, "working", { render: false });
      scheduleLivePaint();
    }
    return;
  }

  if (["tool/call", "tool/code-dispatch-start"].includes(event.type)) {
    stream.rateStarted = null;
    const activity = { active: true, kind: "tool", label: "Using tool", text: event.data?.name || "tool" };
    stream.text = "";
    stream.reasoning = "";
    stream.active = true;
    stream.activity = activity;
    state.liveStreamsBySession.set(sessionId, stream);
    updateLiveSessionState(sessionId, true, activity, "working");
    if (sessionId === state.selectedSessionId) {
      setAvatar("working", "using tool");
      setActivity(activity);
      await refreshHistoryAfterLiveMessage(sessionId);
    }
    return;
  }

  if (["tool/result", "tool/code-dispatch"].includes(event.type)) {
    stream.text = "";
    stream.reasoning = "";
    stream.active = true;
    stream.activity = null;
    state.liveStreamsBySession.set(sessionId, stream);
    updateLiveSessionState(sessionId, true, null, "working", { render: false });
    if (sessionId === state.selectedSessionId) {
      setActivity(null);
      await refreshHistoryAfterLiveMessage(sessionId);
    }
    scheduleLivePaint();
    return;
  }

  // The remote follow channel delivers finished assistant messages as their own
  // events. Without this branch they bumped nothing and refreshed nothing, so a
  // turn whose chunks arrived over assistant-stream left the transcript stale
  // until the next dashboard poll noticed.
  if (event.type === "assistant/message") {
    stream.rateStarted = null;
    if (sessionId === state.selectedSessionId) await refreshHistoryAfterLiveMessage(sessionId);
    announceAssistantMessage(sessionId, event.data?.message);
    return;
  }

  if (event.type === "turn/end") {
    const completedStream = stream;
    const cutoff = event.data?.reason?.kind === "max-tokens";
    const failed = event.data?.reason?.kind === "error" || cutoff;
    completedStream.active = false;
    completedStream.activity = null;
    clearLiveTodos(sessionId);
    updateLiveSessionState(sessionId, false, null, failed ? "error" : "idle");
    const session = state.dashboard?.sessions?.find((item) => item.sessionId === sessionId) || { sessionId };
    if (failed) signalSessionError(session);
    else notifyCompletion(session);
    if (sessionId === state.selectedSessionId) {
      if (cutoff && !state.currentMessages.some(message => message.seq === event.seq && message.code === "output-token-limit")) {
        state.currentMessages.push({ role: "warning", code: "output-token-limit", title: "Output token limit reached", seq: event.seq,
          text: 'The reply was cut off. Earlier output is preserved. Send "continue" to resume, or reduce thinking effort if no final answer was produced.' });
        renderMessages(state.currentMessages);
      }
      if (failed && !cutoff && !state.currentMessages.some(message => message.seq === event.seq && message.role === "error")) {
        state.currentMessages.push({ role: "error", seq: event.seq, text: event.data.reason.error?.message || "The model ended the turn with an error" });
        renderMessages(state.currentMessages);
      }
      setTimeout(async () => {
        // The session may have changed while this waited: an authoritative
        // refresh is only ever for the session on screen, never a late write
        // into whatever replaced it.
        if (sessionId !== state.selectedSessionId) {
          if (state.liveStreamsBySession.get(sessionId) === completedStream) {
            state.liveStreamsBySession.delete(sessionId);
          }
          return;
        }
        await refreshHistory({ priority: true });
        if (state.liveStreamsBySession.get(sessionId) === completedStream) {
          state.liveStreamsBySession.delete(sessionId);
        }
        if (sessionId === state.selectedSessionId) renderMessages(state.currentMessages);
      }, 90);
    } else {
      state.liveStreamsBySession.delete(sessionId);
    }
  }
}

function setTab(tab) {
  state.tab = tab;
  // The active plate is one element that slides between the tabs rather than two that swap.
  $(".tabs")?.style.setProperty("--tab-index", tab === "agents" ? "1" : "0");
  document.querySelectorAll(".tab").forEach((button) => {
    const selected = button.dataset.tab === tab;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-selected", String(selected));
    button.tabIndex = selected ? 0 : -1;
  });
  const agents = $("#agentsPanel");
  const chat = $("#chatPanel");
  agents.classList.toggle("active", tab === "agents");
  agents.hidden = tab !== "agents";
  chat.classList.toggle("active", tab === "chat");
  chat.hidden = tab !== "chat";
  syncCrowdedChatState();
  if (tab === "chat") Promise.all([refreshHistory(), loadModels(), loadCommands()]);
}

function setFocusMode(enabled) {
  const next = Boolean(enabled);
  if (next && !state.focusMode) state.focusReturnTab = state.tab;
  state.focusMode = next;
  if (next) {
    if (state.tab !== "chat") setTab("chat");
    setSettingsOpen(false, { restoreFocus: false });
    $("#commandMenu").classList.remove("open");
    closePickers();
  } else if (state.focusReturnTab !== "chat") {
    setTab(state.focusReturnTab);
  }
  document.body.classList.toggle("focus-chat", next);
  const button = $("#focusChatButton");
  button.classList.toggle("active", next);
  button.setAttribute("aria-pressed", String(next));
  button.title = next ? "Show full interface" : "Focus chat";
  button.setAttribute("aria-label", button.title);
}

function toggleCompactHistory() {
  const open = !(state.compactHistoryOpen || state.compactReplyOpen);
  state.compactHistoryOpen = open;
  state.compactReplyOpen = false;
  state.compactReplyBusy = false;
  state.compactReplyError = "";
  if (state.compactHistoryOpen) {
    clearTimeout(state.compactNotificationTimer);
    state.compactNotificationTimer = null;
    state.compactNotification = null;
    // Until another row is picked, the message box writes to the newest reply.
    const recent = recentCompactSessions();
    if (!recent.some((session) => session.sessionId === state.compactReplySessionId)) state.compactReplySessionId = recent[0]?.sessionId || state.selectedSessionId || null;
  }
  syncCompactStatus();
}

async function openCompactSession(requestedSessionId = null, { fromAvatar = false } = {}) {
  const sessionId = typeof requestedSessionId === "string"
    ? requestedSessionId
    : state.selectedSessionId || state.lastSelectedSessionId;
  state.returnToAvatarSessionId = fromAvatar && sessionId ? sessionId : null;
  state.compactNotification = null;
  state.compactStatusClosing = false;
  state.compactHistoryOpen = false;
  state.compactReplyOpen = false;
  state.compactReplyBusy = false;
  state.compactReplyError = "";
  clearTimeout(state.compactNotificationTimer);
  // Restore before selection publishes the collapsed compact status. While the
  // native Orb is resizing, its authoritative mode echo cancels an in-flight
  // animated mode request; sequencing these operations keeps Full as the intent.
  // The unfold itself waits, hidden, for the chat to be chosen and drawn (a moment at most):
  // drawing the new conversation in the middle of the unfold is what made it stutter.
  let releaseUnfold = () => {};
  modeEnterGate = new Promise((resolve) => { releaseUnfold = resolve; });
  try {
    await setWindowMode("full");
    if (sessionId && sessionId !== state.selectedSessionId) await selectSession(sessionId, true);
    else setTab("chat");
  } finally {
    releaseUnfold();
  }
  if (state.compactReplySessionId === sessionId) state.compactReplySessionId = null;
  renderReturnToAvatarButton();
  $("#messageInput")?.focus();
  syncCompactStatus();
}

function openCompactReply(sessionId) {
  if (!sessionId) return;
  state.compactReplySessionId = sessionId;
  state.compactNotification = null;
  state.compactStatusClosing = false;
  state.compactHistoryOpen = true;
  state.compactReplyOpen = true;
  state.compactReplyBusy = false;
  state.compactReplyError = "";
  clearTimeout(state.compactNotificationTimer);
  syncCompactStatus();
  requestAnimationFrame(() => $("#orbReplyInput")?.focus());
}

function closeCompactReply({ showHistory = true } = {}) {
  state.compactReplyOpen = false;
  state.compactReplyBusy = false;
  state.compactReplyError = "";
  state.compactHistoryOpen = showHistory;
  syncCompactStatus();
  if (showHistory) requestAnimationFrame(() => $("#orbSessionList .orb-session-pick")?.focus());
}

function showAcceptedSendState(sessionId, queued = false) {
  if (state.windowMode === "full" && state.selectedSessionId !== sessionId) return;
  const stream = state.liveStreamsBySession.get(sessionId);
  const session = state.dashboard?.sessions?.find((item) => item.sessionId === sessionId);
  const activity = stream?.active ? stream.activity : session?.running ? session.activity : null;
  if (activity) {
    setActivity(activity);
    setAvatar(avatarModeForActivity(activity), activity.label || "working");
  } else if (!queued) setAvatar("waiting", "waiting for reply");
}

async function sendCompactReply() {
  if (state.compactReplyBusy) return;
  const sessionId = state.compactReplySessionId;
  const input = $("#orbReplyInput");
  const text = input.value.trim();
  if (!sessionId || !text) {
    state.compactReplyError = "Write a message first";
    syncCompactStatus();
    input.focus();
    return;
  }
  const session = state.dashboard?.sessions?.find((item) => item.sessionId === sessionId);
  const queueingBehindTurn = state.runningSessionIds.has(sessionId);
  const queueRevisionAtSubmit = queueSnapshotRevision(sessionId);
  state.compactReplyBusy = true;
  state.compactReplyError = "";
  syncCompactStatus();
  if (chatVisual && !queueingBehindTurn) chatVisual.noteSendStart(sessionId);
  syncChatVisualState();
  try {
    await window.widget.send({
      sessionId,
      text,
      selection: null,
      attachments: [],
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    });
    if (queueingBehindTurn) trackQueuedPrompt(sessionId, { text }, queueRevisionAtSubmit);
    if (chatVisual && !queueingBehindTurn) chatVisual.noteSendAccepted(sessionId);
    input.value = "";
    // With the chat shown in the panel, the panel stays on it: the message shows there at
    // once and the answer arrives in it.
    if (state.compactChatOpen) {
      state.compactReplyBusy = false;
      syncCompactStatus();
      noteOrbChatSent(sessionId, text);
      showAcceptedSendState(sessionId, queueingBehindTurn);
      await refresh({ afterCurrent: true });
      return;
    }
    state.compactReplyOpen = false;
    state.compactHistoryOpen = false;
    state.compactReplyBusy = false;
    state.compactReplySessionId = null;
    showCompactNotification({
      kind: "notification",
      sessionId,
      title: session?.title || "Reply sent",
      text: queueingBehindTurn ? "Queued behind the active turn." : "Reply sent to this session.",
    }, 2600);
    showAcceptedSendState(sessionId, queueingBehindTurn);
    await refresh({ afterCurrent: true });
  } catch (error) {
    state.compactReplyBusy = false;
    if (chatVisual && !queueingBehindTurn) chatVisual.noteCompletion(sessionId, "error");
    syncChatVisualState();
    state.compactReplyError = compactText(error?.message || error || "Reply was not sent", 86);
    setAvatar("error", "not sent");
    syncCompactStatus();
    requestAnimationFrame(() => input.focus());
  }
}

function detectCompletedSessions(nextSessions) {
  const currentRunning = new Set(nextSessions.filter((session) => session.running).map((session) => session.sessionId));
  const existing = new Set(nextSessions.map((session) => session.sessionId));
  for (const sessionId of state.agentModesBySessionId.keys()) if (!existing.has(sessionId)) state.agentModesBySessionId.delete(sessionId);
  for (const sessionId of state.liveTodosBySession.keys()) if (!existing.has(sessionId)) state.liveTodosBySession.delete(sessionId);
  for (const tracked of [state.completedSignalSessionIds, state.errorSignalSessionIds, state.unacknowledgedErrorSessionIds]) {
    for (const sessionId of tracked) if (!existing.has(sessionId)) tracked.delete(sessionId);
  }
  // The rest of the per-session bookkeeping goes the same way. A widget left running for days
  // kept the queue snapshots, revision counters and command feedback of every session it had
  // ever seen, and the poll copies one of those maps wholesale on every tick. The selected
  // session is kept even if one poll omits it. Live streams are left alone, since a session
  // created a moment ago can stream before the dashboard lists it, and so are drafts and sent
  // history: they are the user's own text, grow only as fast as the user types, and losing
  // them to one short poll would be worse than keeping them.
  const keep = (sessionId) => existing.has(sessionId) || sessionId === state.selectedSessionId;
  for (const map of [state.queuedPromptsBySession, state.steeringPromptsBySession, state.queueSnapshotRevisions, state.queueHandoffEpochs, state.queueRecoveryGenerations, state.liveSessionRevisions, state.turnGenerationsBySession, state.commandFeedbackBySession]) {
    for (const sessionId of [...map.keys()]) if (!keep(sessionId)) map.delete(sessionId);
  }
  for (const set of [state.todoExpandedSessionIds, state.cancelPendingSessionIds]) {
    for (const sessionId of [...set]) if (!keep(sessionId)) set.delete(sessionId);
  }
  for (const sessionId of [...state.cancelPendingSince.keys()]) if (!state.cancelPendingSessionIds.has(sessionId)) state.cancelPendingSince.delete(sessionId);
  let restarted = false;
  for (const sessionId of currentRunning) {
    state.completedSignalSessionIds.delete(sessionId);
    state.errorSignalSessionIds.delete(sessionId);
    state.unacknowledgedErrorSessionIds.delete(sessionId);
    restarted = state.stoppedSessionIds.delete(sessionId) || restarted;
  }
  if (restarted) renderNotifications();
  syncUnacknowledgedErrors();
  if (state.dashboardInitialized) {
    for (const sessionId of state.runningSessionIds) {
      if (!currentRunning.has(sessionId) && existing.has(sessionId)) {
        const session = nextSessions.find((item) => item.sessionId === sessionId);
        if (session?.state === "error") signalSessionError(session);
        else notifyCompletion(session);
      }
    }
    for (const session of nextSessions) {
      if (session.running) continue;
      const previous = state.sessionSnapshotsById.get(session.sessionId);
      if (!previous || previous.running) continue;
      const changed = session.updatedAt !== previous.updatedAt || session.preview !== previous.preview;
      if (!changed) continue;
      if (session.state === "error" && previous.state !== "error") signalSessionError(session);
      else if (session.preview && session.preview !== previous.preview) notifyCompletion(session);
    }
  } else {
    // On the first poll, only a failure from the last few minutes is news. Every older
    // failed session in the list used to be raised as unread, so a Deck started next to a
    // week of history put the angry avatar up on every collapse. The old ones are still
    // marked on their cards in Agents.
    const recent = Date.now() - STARTUP_ERROR_RECENT_MS;
    for (const session of nextSessions) {
      if (session.running || session.state !== "error") continue;
      if (window.compactSessions.timestamp(session.replyAt ?? session.updatedAt) >= recent) signalSessionError(session);
      else if (session.sessionId) state.errorSignalSessionIds.add(session.sessionId);
    }
  }
  state.runningSessionIds = currentRunning;
  state.sessionSnapshotsById = new Map(nextSessions.map((session) => [session.sessionId, {
    running: Boolean(session.running),
    state: session.state || "idle",
    updatedAt: session.updatedAt,
    preview: session.preview || "",
  }]));
  state.dashboardInitialized = true;
}

async function performRefresh() {
  await state.preferencesReadyPromise;
  state.refreshing = true;
  try {
    const selectedAtRequest = state.selectedSessionId;
    const liveRevisionsAtRequest = new Map(state.liveSessionRevisions);
    const dashboardResult = await window.widget.dashboard(selectedAtRequest);
    state.harnessDegraded = dashboardResult.degraded === true && dashboardResult.ok === false;
    if (state.harnessDegraded) {
      // The host is alive, but its session read failed. Keep the chat, queue,
      // selection and live streams intact while polling retries the snapshot.
      state.harnessOffline = false;
      state.harnessNeedsAuth = false;
      document.body.classList.remove("harness-offline");
      renderOfflineBanner();
      return;
    }
    const dashboard = {
      ...dashboardResult,
      sessions: (dashboardResult.sessions || []).map((session) => {
        if (dashboardResult.harness) reconcileReconnectedStream(session, liveRevisionsAtRequest);
        let mergedSession = session;
        if ((state.liveSessionRevisions.get(session.sessionId) || 0) !== (liveRevisionsAtRequest.get(session.sessionId) || 0)) {
          const live = state.dashboard?.sessions?.find((item) => item.sessionId === session.sessionId);
          if (live) mergedSession = {
            ...mergedSession,
            running: live.running,
            state: live.state,
            activity: live.activity,
          };
        }
        // A stop Harness has not caught up with keeps the chat idle - for a moment. A goal starts
        // its next round at once, so Harness never lists the chat idle in between, and when that
        // round's turn/start did not reach Deck the chat was held idle for good: its Stop button
        // gone while the agent went on working round after round.
        if (state.cancelPendingSessionIds.has(session.sessionId)) {
          const settling = Date.now() - (state.cancelPendingSince.get(session.sessionId) || 0) < CANCEL_SETTLE_MS;
          if (session.running && settling) {
            mergedSession = { ...mergedSession, running: false, state: "idle", activity: null };
          } else {
            state.cancelPendingSessionIds.delete(session.sessionId);
            state.cancelPendingSince.delete(session.sessionId);
          }
        }
        return mergeLiveTodos(mergedSession);
      }),
    };
    const wasOffline = state.harnessOffline;
    state.harnessOffline = !dashboard.harness;
    // needsAuth/error ride the same payload: a gated Harness that answers 401
    // without a minted cookie is "running but locked", not "down".
    state.harnessNeedsAuth = !dashboard.harness && dashboard.needsAuth === true;
    state.harnessAuthError = !dashboard.harness ? String(dashboard.error || "") : "";
    if (dashboard.harness) state.harnessStartError = "";
    // A Restart that timed out while Harness was still booting leaves its error behind;
    // once Harness answers it is stale and would resurface on the next offline banner.
    if (dashboard.harness && !state.harnessConnectBusy && !state.harnessStarting) state.harnessConnectError = "";
    if (state.harnessOffline) invalidateDisconnectedStreams(liveRevisionsAtRequest);
    document.body.classList.toggle("harness-offline", state.harnessOffline);
    state.dashboard = dashboard;
    if (dashboard.harness) observeSpend(dashboard.sessions);
    if (Array.isArray(dashboard.workspaces)) {
      state.workspaces = dashboard.workspaces;
      state.workspacesLoaded = true;
      state.workspaceSignature = "";
    }
    if (!dashboard.harness && state.focusMode) setFocusMode(false);
    const dashboardVisibleSessions = visibleSessions(selectedAtRequest);
    const selectionChangedWhileLoading = state.selectedSessionId !== selectedAtRequest;
    // Harness can temporarily omit a chat while its own active workspace changes.
    // Never turn that omission into a Deck selection change: only a Deck action may
    // replace the remembered chat, even across restart and reconnect.
    if (!selectionChangedWhileLoading && !state.selectedSessionId && dashboard.harness && dashboardVisibleSessions.length) {
      const remembered = dashboardVisibleSessions.find((session) => session.sessionId === state.lastSelectedSessionId);
      state.selectedSessionId = (remembered || dashboardVisibleSessions.find((session) => session.running) || dashboardVisibleSessions[0]).sessionId;
      if (remembered) state.lastSelectedSessionId = null;
    }
    if (state.selectedSessionId) state.lastSelectedSessionId = state.selectedSessionId;
    if (!selectionChangedWhileLoading && state.selectedSessionId !== selectedAtRequest) invalidateSelectedHistoryVersion();
    rememberSelectedSession();
    syncGameBarSelection();
    if (dashboard.harness) {
      detectCompletedSessions(dashboard.sessions || []);
      if (state.windowMode === "full") acknowledgeSessionError(state.selectedSessionId);
    } else {
      state.runningSessionIds = new Set();
      state.completedSignalSessionIds.clear();
      state.errorSignalSessionIds.clear();
      state.unacknowledgedErrorSessionIds.clear();
      state.sessionSnapshotsById.clear();
      syncUnacknowledgedErrors();
      state.dashboardInitialized = false;
    }
    syncCompactStatus();
    if (state.compactChatOpen) loadOrbChat();
    renderOfflineBanner();
    if (dashboard.harness && !state.harnessStarting) {
      if ($("#offlineBannerText").textContent !== "Harness is offline") $("#offlineBannerText").textContent = "Harness is offline";
      if ($("#startHarnessButton").textContent !== "Start") $("#startHarnessButton").textContent = "Start";
      if ($("#startHarnessButton").disabled) $("#startHarnessButton").disabled = false;
    }
    const selectedSession = selectedSessionRow(dashboard.sessions);
    const selectedRunning = Boolean(selectedSession?.running);
    const backgroundCount = selectedSession?.backgroundJobCount || 0;
    state.backgroundJobsBySession.set(state.selectedSessionId, backgroundCount);
    chatVisual?.noteJobs(state.selectedSessionId, backgroundCount);
    const commandFeedback = commandFeedbackFor(state.selectedSessionId);
    const selectedStream = state.liveStreamsBySession.get(state.selectedSessionId);
    // A dropped turn/end frame used to leave the stream active forever, and an
    // active stream suppresses the history refresh below — the chat froze on the
    // old transcript while Harness had already moved on. A stream the dashboard
    // reports as idle, silent for two poll intervals, is dead: retire it so the
    // transcript can catch up.
    if (selectedStream?.active && !selectedRunning && Date.now() - (selectedStream.lastEventAt || 0) > 8000) {
      selectedStream.active = false;
      selectedStream.activity = null;
    }
    // A live stream covers deltas, never the existing conversation. Fetch
    // the initial history even if the stream connected before the dashboard.
    const needsHistory = state.historyLoadedSessionId !== state.selectedSessionId;
    const selectedStreamUsable = Boolean(selectedStream?.active) && !needsHistory;
    if (chatVisual && dashboard.harness) chatVisual.notePoll(state.selectedSessionId, {
      running: selectedRunning || Boolean(selectedStream?.active),
      runningSince: selectedSession?.runningSince,
      activityKind: commandFeedback?.activity?.kind
        || (selectedStream?.active ? selectedStream.activity?.kind || "waiting" : null)
        || selectedSession?.activity?.kind || null,
    });
    syncChatVisualState();
    syncRunningControls(selectedRunning);
    if (!dashboard.harness) setAvatar("offline");
    else if (commandFeedback) {
      setActivity(commandFeedback.activity);
      setAvatar(commandFeedback.avatarMode, commandFeedback.avatarLabel);
    }
    else if ((selectedRunning || dashboard.sessions?.some((session) => session.running)) && (state.windowMode !== "full" || selectedRunning)) {
      const running = selectedSession?.running ? selectedSession : dashboard.sessions.find((session) => session.running);
      const live = state.liveStreamsBySession.get(running?.sessionId);
      const activity = (live?.active ? live.activity : running?.activity)
        || { active: true, kind: "waiting", label: "Waiting", text: "Agent is processing the current turn…" };
      setActivity(activity);
      setAvatar(avatarModeForActivity(activity), activity.label || "waiting");
    }
    else if (dashboard.sessions?.some((session) => session.running) && state.windowMode === "full") {
      if (state.currentActivity?.active) setActivity(null);
      if (["working", "waiting"].includes(state.avatarMode)) setAvatar("idle");
    }
    else if (backgroundCount > 0) {
      setActivity({ active: false, kind: "background", label: "Waiting for background tasks", text: `${backgroundCount} task(s) still running` });
      setAvatar("waiting", `Waiting · ${backgroundCount} background`);
    }
    else if ((wasOffline && state.avatarMode === "error" && !state.compactErrorUnread) || !["done", "error"].includes(state.avatarMode)) setAvatar("idle");
    syncSelectedAgentMode();
    renderActivityMeta();
    renderGoal();
    renderSessions();
    renderSessionToolbar();
    renderContext();
    renderWorkspaces();
    renderTodos();
    renderQuestionDock();
    renderQueuedPrompts();
    if (globalThis.subagentViewActive?.()) renderSubagentBar();
    if (!dashboard.harness) return;
    const opening = state.tab === "chat" && state.selectedSessionId && needsHistory;
    if (opening && !state.historyBusy) {
      if (!state.currentMessages.length && !state.historyLoadErrors.has(state.selectedSessionId)) {
        state.historyPendingSessionId = state.selectedSessionId;
        renderMessages([]);
      }
      await refreshHistory();
    }
    if (state.selectedSessionId && !state.queuedPromptsBySession.has(state.selectedSessionId)) await loadQueue(state.selectedSessionId);
    if (!state.modelCatalog) await loadModels();
    if (state.commandsLoadedSessionId !== state.selectedSessionId) await loadCommands();
    if (!state.workspacesLoaded) await loadWorkspaces();
    if (state.tab === "chat" && !opening) {
      if (!state.selectedSessionId) await refreshHistory();
      else if (!selectedStreamUsable && (!selectedHistoryIsCurrent(selectedSession) || selectedPreviewChanged(selectedSession))) await refreshHistory();
    }
  } finally {
    state.refreshing = false;
  }
}

function startRefreshPass() {
  let tracked;
  tracked = performRefresh().finally(() => {
    if (state.refreshPromise === tracked) state.refreshPromise = null;
  });
  state.refreshPromise = tracked;
  return tracked;
}

async function refresh({ afterCurrent = false } = {}) {
  const active = state.refreshPromise;
  if (!active) return startRefreshPass();
  await active;
  return afterCurrent ? refresh() : state.dashboard;
}

// The banner has two offline shapes: "Harness is down" (Start boots an owned
// instance) and "Harness is up but gated" (Connect pastes the `dsh web:` URL
// from its terminal, Restart replaces it with an owned instance). A gated
// Harness keeps serving the browser from its own cookie while the widget holds
// none — which is exactly the "browser shows everything, widget shows nothing
// new" report — so the banner must say which one it is.
function renderOfflineBanner() {
  const banner = $("#offlineBanner");
  if (!banner) return;
  banner.classList.toggle("show", state.harnessOffline || state.harnessDegraded);
  if (!state.harnessOffline && !state.harnessDegraded) return;
  const label = $("#offlineBannerText");
  const connectRow = $("#harnessConnectRow");
  const connectError = $("#harnessConnectError");
  const connectButton = $("#harnessConnectButton");
  const restartButton = $("#harnessRestartButton");
  const startButton = $("#startHarnessButton");
  const input = $("#harnessLaunchUrlInput");
  const crash = state.harnessOffline ? harnessCrashBanner() : null;
  const onDesktop = Boolean(globalThis.harnessOnDesktop?.());
  const text = state.harnessStarting
    ? (state.harnessStartingLabel || "Launching Harness")
    : onDesktop && state.harnessOffline
      ? (globalThis.desktopHarnessRunning?.() ? "DSH Desktop's Harness is starting…" : "DSH Desktop is not running")
    : crash
      ? crash.text
      : state.harnessNeedsAuth
      ? "Harness is running, but the widget lost access"
      : state.harnessDegraded
        ? "Harness is responding slowly; retrying…"
        : state.harnessStartError || "Harness is offline";
  if (label && label.textContent !== text) label.textContent = text;
  if (label) label.title = crash?.detail || "";
  // The status dot says which kind of offline this is without another word on the card:
  // amber for down, red for a failure, a slow violet pulse while something is under way.
  banner.dataset.tone = state.harnessStarting || state.harnessDegraded || crash?.busy ? "busy"
    : crash || state.harnessStartError ? "error" : "offline";
  // A running gated Harness cannot reveal its process token to a second client.
  // Make the primary action an explicit restart instead of a Start that can only
  // repeat the failed token probe. Keep paste-and-connect for live turns.
  if (startButton && !state.harnessStarting) {
    startButton.textContent = state.harnessNeedsAuth ? "Restart" : (state.harnessDegraded || state.harnessStartError ? "Retry" : "Start");
    startButton.title = state.harnessNeedsAuth
      ? "Stops the running Harness and any active turns, then reconnects"
      : state.harnessDegraded ? "Retry the connection without restarting Harness" : "Start or reconnect to Harness";
    if (crash) {
      startButton.textContent = crash.action;
      startButton.title = "Restart Harness now instead of waiting";
    }
    // DSH Desktop owns its Harness: Deck can only start the app.
    if (onDesktop && state.harnessOffline) {
      startButton.textContent = "Open DSH Desktop";
      startButton.title = "Start DSH Desktop; Deck connects to its Harness when it is up";
    }
    startButton.disabled = Boolean(crash?.busy && !onDesktop);
  }
  const openLogButton = $("#harnessOpenLogButton");
  if (openLogButton) openLogButton.hidden = !crash && !state.harnessStartError;
  if (connectRow) connectRow.hidden = !state.harnessNeedsAuth || Boolean(crash);
  if (connectError) {
    connectError.hidden = !state.harnessConnectError;
    if (state.harnessConnectError && connectError.textContent !== state.harnessConnectError) {
      connectError.textContent = state.harnessConnectError;
    }
  }
  const busy = state.harnessStarting || state.harnessConnectBusy;
  if (connectButton) connectButton.disabled = Boolean(busy);
  if (restartButton) restartButton.disabled = Boolean(busy);
  if (input) input.disabled = Boolean(busy);
}

// What the main process's supervisor says about the widget's own Harness, when it has
// something to add to "offline": it crashed and a restart is pending or running, or it
// kept crashing and restarts stopped. The exit code is the first thing worth knowing.
function harnessCrashBanner() {
  const supervisor = state.harnessSupervisor;
  if (!["scheduled", "restarting", "gave-up"].includes(supervisor?.status)) return null;
  const exit = supervisor.exitText ? ` (${supervisor.exitText})` : "";
  const tail = Array.isArray(supervisor.tail) ? supervisor.tail.filter((line) => line && !line.startsWith("[deck]")) : [];
  const detail = [supervisor.lastError, tail.at(-1)].filter(Boolean).join("\n");
  if (supervisor.status === "gave-up") return { text: `Harness keeps crashing${exit}`, action: "Restart", busy: false, detail };
  if (supervisor.status === "restarting") return { text: `Harness stopped unexpectedly${exit} — restarting…`, action: "Restarting…", busy: true, detail };
  const seconds = Math.max(0, Math.ceil((Number(supervisor.restartAt) - Date.now()) / 1000));
  return { text: `Harness stopped unexpectedly${exit} — restarting in ${seconds}s…`, action: "Restart now", busy: false, detail };
}

function applyHarnessSupervisorState(value) {
  const previous = state.harnessSupervisor?.status || "idle";
  state.harnessSupervisor = value && typeof value === "object" ? value : null;
  const status = state.harnessSupervisor?.status || "idle";
  // The countdown is the only thing that changes while a restart waits.
  clearInterval(state.harnessCrashTimer);
  state.harnessCrashTimer = status === "scheduled" ? setInterval(renderOfflineBanner, 1000) : null;
  renderOfflineBanner();
  if (previous !== "idle" && status === "idle") refresh({ afterCurrent: true }).catch(showError);
}

async function restartHarnessNowFromBanner() {
  if (state.harnessConnectBusy || state.harnessStarting) return;
  state.harnessConnectBusy = true;
  state.harnessConnectError = "";
  renderOfflineBanner();
  try {
    const result = await window.widget.restartHarnessNow();
    // token-required: another Harness took the port; the refresh shows Connect for it.
    if (!result?.ok && result?.reason !== "token-required") {
      throw new Error(result?.error ? `Harness could not be restarted: ${result.error}` : harnessRestartFailure(result));
    }
    await refresh({ afterCurrent: true });
  } catch (error) {
    state.harnessConnectError = String(error?.message || error || "Harness could not be restarted");
  } finally {
    state.harnessConnectBusy = false;
    renderOfflineBanner();
  }
}

async function openHarnessLogFromBanner() {
  const result = await window.widget.openHarnessLog().catch((error) => ({ ok: false, error: error?.message }));
  state.harnessConnectError = result?.ok ? "" : `Could not open the Harness log: ${result?.error || "unknown error"}`;
  renderOfflineBanner();
}

async function startHarnessFromBanner() {
  if (state.harnessStarting) return;
  if (globalThis.harnessOnDesktop?.()) {
    await openDshDesktop();
    return;
  }
  if (state.harnessOffline && harnessCrashBanner()) {
    await restartHarnessNowFromBanner();
    return;
  }
  if (state.harnessDegraded) {
    await refresh({ afterCurrent: true });
    return;
  }
  if (state.harnessNeedsAuth) {
    await restartHarnessFromBanner();
    return;
  }
  state.harnessStarting = true;
  state.harnessStartingLabel = "Launching Harness";
  state.harnessStartError = "";
  state.harnessConnectError = "";
  renderOfflineBanner();
  const button = $("#startHarnessButton");
  const label = $("#offlineBannerText");
  button.disabled = true;
  button.textContent = "Starting…";
  label.textContent = "Launching Harness";
  try {
    const result = await window.widget.startHarness();
    if (!result?.ok) {
      if (result?.reason === "token-required") {
        state.harnessNeedsAuth = true;
        state.harnessStartingLabel = "";
        renderOfflineBanner();
        return;
      }
      const reason = result?.reason === "remote-url"
        ? "Remote Harness cannot be started here"
        : "Harness could not be started";
      throw new Error(reason);
    }
    state.harnessStartingLabel = "Connecting…";
    label.textContent = "Connecting…";
    await refresh({ afterCurrent: true });
    if (!state.dashboard?.harness && !state.harnessDegraded) throw new Error("Harness started but is not responding yet");
  } catch (error) {
    const reason = String(error?.message || "Harness could not be started").replace(/^Error invoking remote method ['"][^'"]+['"]: (?:Error: )?/, "");
    state.harnessStartError = /before the startup timeout/i.test(reason)
      ? "Harness is taking longer than expected. Retry to check again or open the startup log."
      : reason;
    label.textContent = state.harnessStartError;
    button.textContent = "Retry";
  } finally {
    state.harnessStarting = false;
    state.harnessStartingLabel = "";
    button.disabled = false;
    if (state.dashboard?.harness) {
      label.textContent = "Harness is offline";
      button.textContent = "Start";
      $("#offlineBanner").classList.remove("show");
    } else if (button.textContent !== "Retry") {
      button.textContent = "Start";
    }
    renderOfflineBanner();
  }
}

async function connectHarnessWithUrl() {
  if (state.harnessConnectBusy || state.harnessStarting) return;
  const input = $("#harnessLaunchUrlInput");
  const value = input?.value.trim() || "";
  if (!value) {
    state.harnessConnectError = "Paste the dsh web: URL from the Harness terminal first";
    renderOfflineBanner();
    input?.focus();
    return;
  }
  state.harnessConnectBusy = true;
  state.harnessConnectError = "";
  renderOfflineBanner();
  try {
    await window.widget.setHarnessLaunchUrl(value);
    state.harnessConnectError = "";
    await refresh({ afterCurrent: true });
    if (!state.dashboard?.harness) throw new Error("Harness is still not responding");
    // Only now: clearing the field before the dashboard came back left a failed connect with
    // an error, an empty field and nothing to fix, so the dsh web: line had to be copied again.
    if (input) input.value = "";
  } catch (error) {
    state.harnessConnectError = String(error?.message || error || "Harness did not accept that URL");
  } finally {
    state.harnessConnectBusy = false;
    renderOfflineBanner();
  }
  if (state.harnessConnectError) {
    input?.focus();
    input?.select();
  }
}

// Restart used to say "could not be restarted" for every refusal, which gave the user nothing
// to do. Each reason the launcher reports has a next step, so the banner names it.
function harnessRestartFailure(result) {
  const blocker = Array.isArray(result?.blockedBy) ? result.blockedBy.filter(Boolean)[0] : "";
  if (blocker) return `The Harness port is held by ${blocker}, which is not Harness. Close it, then press Start`;
  switch (result?.reason) {
    case "remote-url": return "Remote Harness cannot be restarted here";
    case "restart-unsupported": return "This system cannot stop the running Harness. Stop it in its terminal, then press Start";
    case "restart-failed": return "The running Harness did not stop. Close it in its terminal and try again";
    case "disposed": return "The widget is shutting down";
    default: return "Harness could not be restarted";
  }
}

async function restartHarnessFromBanner() {
  if (state.harnessConnectBusy || state.harnessStarting) return;
  state.harnessConnectBusy = true;
  state.harnessConnectError = "";
  renderOfflineBanner();
  try {
    const result = await window.widget.restartHarness();
    if (!result?.ok) throw new Error(harnessRestartFailure(result));
    await refresh({ afterCurrent: true });
    if (!state.dashboard?.harness) throw new Error("Harness restarted but is not responding yet");
  } catch (error) {
    state.harnessConnectError = String(error?.message || error || "Harness could not be restarted");
  } finally {
    state.harnessConnectBusy = false;
    renderOfflineBanner();
  }
}

async function executeHarnessCommand(line, sessionId = state.selectedSessionId, attachments = [], commandDescriptor = null) {
  if (!sessionId) throw new Error("Select or create a session first");
  const command = String(line || "").trim().split(/\s+/, 1)[0] || "Command";
  const commandName = command.replace(/^\//, "").toLowerCase();
  const descriptor = commandDescriptor || state.commandCatalog.find((item) => item.name.toLowerCase() === commandName);
  const sentImageAttachments = descriptor?.input?.images === true
    ? attachments.filter((item) => item?.kind === "image" && item.mediaType && item.data)
    : [];
  const images = sentImageAttachments.map(({ mediaType, data, name }) => ({ mediaType, data, name }));
  const id = state.nextCommandFeedbackId++;
  setCommandFeedback(sessionId, {
    id,
    avatarMode: "working",
    avatarLabel: "running command",
    activity: { active: true, kind: "tool", label: `Running ${command}`, text: `${line}\nWaiting for Harness…` },
  });
  setAvatar("working", "running command");
  try {
    const value = await window.widget.executeCommand({ sessionId, line, images });
    const result = value?.result;
    // Harness answers nothing at all for a line it did not recognise: nothing ran, so it
    // did not "complete" either.
    const unresolved = !result;
    const failed = unresolved || result.kind === "error";
    const resultText = result?.text || (unresolved ? `Harness did not recognise ${command}` : "Command completed");
    const selectedMode = failed ? null : modeFromCommand(line);
    if (selectedMode) setSessionAgentMode(sessionId, selectedMode);
    const feedback = {
      id,
      avatarMode: failed ? "error" : "done",
      avatarLabel: failed ? "command error" : "command done",
      activity: {
        active: true,
        kind: failed ? "error" : "done",
        label: `${command} ${failed ? "failed" : "complete"}`,
        text: compactText(resultText, 320),
      },
    };
    settleCommandFeedback(sessionId, feedback);
    if (!failed && images.length) {
      const submittedPaths = new Set(sentImageAttachments.map((image) => image.path).filter(Boolean));
      state.pendingAttachments = state.pendingAttachments.filter((attachment) => !submittedPaths.has(attachment.path));
      renderAttachments();
    }
    if (sessionId !== state.selectedSessionId) return result;
    renderMessages([
      ...state.currentMessages,
      { role: "user", text: line },
      { role: failed ? "error" : "command", command: commandName, text: resultText },
    ]);
    setAvatar(feedback.avatarMode, feedback.avatarLabel);
    await refreshHistory();
    return result;
  } catch (error) {
    settleCommandFeedback(sessionId, {
      id,
      avatarMode: "error",
      avatarLabel: "command error",
      activity: { active: true, kind: "error", label: `${command} failed`, text: compactText(error?.message || error, 320) },
    });
    if (sessionId === state.selectedSessionId) setAvatar("error", "command error");
    throw error;
  }
}

async function stopCurrentTurn() {
  const sessionId = state.selectedSessionId;
  if (!sessionId || state.cancelBusySessionId) return false;
  const turnGeneration = state.turnGenerationsBySession.get(sessionId) || 0;
  state.cancelBusySessionId = sessionId;
  syncRunningControls(true);
  const activity = { active: true, kind: "waiting", label: "Stopping", text: "Waiting for Harness to stop the current turn…" };
  if (sessionId === state.selectedSessionId) {
    setActivity(activity);
    setAvatar("waiting", "stopping");
  }
  try {
    await window.widget.cancel(sessionId);
  } catch (error) {
    if (sessionId === state.selectedSessionId) showTransientActivityError(error, "Could not stop");
    await refresh({ afterCurrent: true }).catch(() => {});
    return false;
  }
  try {
    if ((state.turnGenerationsBySession.get(sessionId) || 0) !== turnGeneration) return true;
    state.cancelPendingSessionIds.add(sessionId);
    state.cancelPendingSince.set(sessionId, Date.now());
    if (chatVisual) chatVisual.noteStop(sessionId);
    syncChatVisualState();
    bumpLiveSessionRevision(sessionId);
    state.liveStreamsBySession.delete(sessionId);
    clearLiveTodos(sessionId);
    updateLiveSessionState(sessionId, false, null, "idle");
    if (sessionId === state.selectedSessionId) {
      renderMessages(state.currentMessages);
      setActivity(null);
      if (!state.harnessOffline) setAvatar("idle", "stopped");
    }
    await refresh({ afterCurrent: true }).catch(() => {});
    return true;
  } finally {
    if (state.cancelBusySessionId === sessionId) state.cancelBusySessionId = null;
    if (sessionId === state.selectedSessionId) {
      const session = state.dashboard?.sessions?.find((item) => item.sessionId === sessionId);
      syncRunningControls(Boolean(session?.running));
    }
  }
}

// The preset is the one the preset chip remembers for new chats (preset-picker.js); a blank
// session named by reuseSessionId is re-created in place, as session/create allows.
async function createNewSession({ restore = true, workspaceId = null, cwd = "", agentPreset = globalThis.newChatPresetId?.() || "", reuseSessionId = null } = {}) {
  // Re-creating the open blank chat only swaps its preset: no new chat, so no "new session" notices.
  const inPlace = Boolean(reuseSessionId) && reuseSessionId === state.selectedSessionId;
  setAvatar("waiting", inPlace ? "switching preset" : "creating session");
  // A notice of Deck's own, not a turn's status, so it shows whatever Think is set to.
  setActivity({ active: true, kind: "notice", label: inPlace ? "Preset" : "New session", text: inPlace ? "Switching this chat's preset…" : "Creating a Harness session…" });
  try {
    const result = await window.widget.createSession({
      // A workspace names its folder; without one the chat's own folder keeps a reused chat where it is.
      ...(workspaceId ? { workspaceId } : cwd ? { cwd } : {}),
      ...(agentPreset ? { agentPreset } : {}),
      ...(reuseSessionId ? { sessionId: reuseSessionId } : {}),
    });
    state.selectedSessionId = result.sessionId;
    invalidateSelectedHistoryVersion();
    state.selectedWorkspaceId = workspaceId || null;
    setSessionAgentMode(result.sessionId, "agent");
    state.pendingSelection = null;
    state.automaticModelRoute = false;
    state.modelCatalog = null;
    state.modelLoadState = "idle";
    state.commandCatalog = [];
    state.commandsLoadedSessionId = null;
    await refresh({ afterCurrent: true });
    await Promise.all([loadModels(), loadCommands(), loadWorkspaces()]);
    if (restore) {
      setTab("chat");
      $("#messageInput").focus();
    }
    const reused = result.sessionId === reuseSessionId;
    setAvatar("done", reused ? "preset ready" : "session ready");
    setActivity({ active: true, kind: "done", label: reused ? "Preset ready" : "Session ready", text: reused ? "This chat runs the chosen preset." : "A new Harness session is ready." });
  } catch (error) {
    showError(error);
    setAvatar("error", "session error");
    setActivity({ active: true, kind: "error", label: "Session error", text: String(error?.message || error) });
  }
}

async function switchWorkspace(workspaceId) {
  if (!workspaceId) return;
  setAvatar("waiting", "switching workspace");
  setActivity({ active: true, kind: "notice", label: "Workspace", text: "Opening the selected workspace…" });
  try {
    state.selectedWorkspaceId = workspaceId;
    const result = await window.widget.createSession({ workspaceId, agentPreset: globalThis.newChatPresetId?.() || "" });
    await refresh({ afterCurrent: true });
    await selectSession(result.sessionId, true);
    setAvatar("idle", "workspace ready");
  } catch (error) {
    showError(error);
    setAvatar("error", "workspace error");
  }
}

async function pickAttachments() {
  try {
    addAttachments(await window.widget.pickFiles());
    if (state.pendingAttachments.length && state.windowMode !== "full") {
      setActivity({ active: true, kind: "files", label: "Files ready", text: `${state.pendingAttachments.length} attachment${state.pendingAttachments.length === 1 ? "" : "s"} ready to send.` });
    }
  } catch (error) {
    showTransientActivityError(error, "Attachment failed");
  }
}

let screenshotSendInFlight = false;
async function captureAndSendScreenshot() {
  if (screenshotSendInFlight) return;
  const sessionId = state.selectedSessionId;
  if (!sessionId) { showToast("Select a chat before sending a screenshot", "alert"); return; }
  screenshotSendInFlight = true;
  hopAvatar();
  let pendingSend;
  try {
    const result = await window.widget.captureScreenshot("display-send");
    if (result?.canceled) return;
    if (!result?.ok || !result.prepared?.attachments?.length) throw new Error(result?.error || "Screenshot capture failed");
    const queueingBehindTurn = state.runningSessionIds.has(sessionId);
    const queueRevisionAtSubmit = queueSnapshotRevision(sessionId);
    pendingSend = beginPendingSend(sessionId, "", result.prepared.attachments);
    await window.widget.send({ sessionId, text: "", attachments: result.prepared.attachments, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone });
    if (queueingBehindTurn) trackQueuedPrompt(sessionId, { text: "", attachmentCount: result.prepared.attachments.length, attachments: result.prepared.attachments }, queueRevisionAtSubmit);
    settlePendingSend(pendingSend, queueingBehindTurn ? "queued" : "accepted");
    showToast(queueingBehindTurn ? "Screenshot queued" : "Screenshot sent", "check");
  } catch (error) {
    settlePendingSend(pendingSend, "failed");
    if (pendingSend && state.selectedSessionId === sessionId) {
      state.pendingAttachments = [...state.pendingAttachments, ...pendingSend.attachments.filter(a => !state.pendingAttachments.includes(a))];
      renderAttachments();
    }
    if (state.selectedSessionId === sessionId) showComposerError(error, "Screenshot not sent");
  }
  finally { screenshotSendInFlight = false; }
}

function handleScreenshotResult(result) {
  if (result?.canceled) {
    if (state.currentActivity?.kind === "capture") setActivity(null);
    return false;
  }
  if (!result?.ok) throw new Error(result?.error || `Screen capture unavailable: ${result?.reason || "unknown error"}`);
  addAttachments(result.prepared);
  if (!result.prepared?.attachments?.length) throw new Error("The screenshot could not be prepared as an attachment");
  setTab("chat");
  setActivity({
    active: true,
    kind: "files",
    label: result.kind === "region" ? "Region captured" : "Display captured",
    text: "Screenshot attached above the message field. Review it before sending.",
  });
  $("#messageInput").focus();
  return true;
}

// Deck stays on screen during a display capture now, so it says so at once (and the avatar
// hops) instead of leaving a 3-5 s pause that looks like the click was lost.
function showCaptureProgress(kind) {
  setActivity({ active: true, kind: "capture", label: "Screen capture", text: kind === "region" ? "Select an area · Esc cancels" : "Capturing the current display…" });
  hopAvatar();
}

async function captureScreenshot(kind) {
  closePickers();
  showCaptureProgress(kind);
  try {
    return handleScreenshotResult(await window.widget.captureScreenshot(kind));
  } catch (error) {
    showTransientActivityError(error, "Capture failed");
    return false;
  }
}

async function openCommands({ restore = false } = {}) {
  if (restore && state.windowMode !== "full") await setWindowMode("full");
  setTab("chat");
  const input = $("#messageInput");
  if (!input.value.trim()) input.value = "/";
  resizeMessageInput();
  await loadCommands();
  renderCommands(commandQuery());
  setCommandMenuOpen(true);
  input.focus();
}

function applyGlowIntensity(value) {
  const numeric = Number(value);
  const intensity = Number.isFinite(numeric) ? Math.max(0, Math.min(1, numeric)) : 0.82;
  document.documentElement.style.setProperty("--chat-glow-intensity", String(intensity));
  $("#glowRange").value = String(Math.round(intensity * 100));
  $("#glowValue").textContent = `${Math.round(intensity * 100)}%`;
  return intensity;
}

// The text face (fonts.css); Inter, bundled, unless the settings name another.
function applyFontFamily(value) {
  const select = $("#fontFamilySelect");
  const family = [...select.options].some((option) => option.value === value) ? value : "inter";
  document.body.dataset.font = family;
  select.value = family;
  resizeMessageInput();
  return family;
}

function applyFontScale(value) {
  const numeric = Number(value);
  const scale = Number.isFinite(numeric) ? Math.max(0.85, Math.min(1.35, numeric)) : 1;
  document.documentElement.style.setProperty("--font-scale", String(scale));
  $("#fontScaleRange").value = String(Math.round(scale * 100));
  $("#fontScaleValue").textContent = `${Math.round(scale * 100)}%`;
  resizeMessageInput();
  return scale;
}

let confirmedBackgroundOpacity = 0.9;
let backgroundOpacitySaveSequence = 0;
function applyBackgroundOpacity(value) {
  const numeric = Number(value);
  const opacity = Number.isFinite(numeric) ? Math.max(0, Math.min(1, numeric)) : 0.9;
  document.documentElement.style.setProperty("--panel-background-opacity", String(opacity));
  if ($("#backgroundOpacityRange")) $("#backgroundOpacityRange").value = String(Math.round(opacity * 100));
  if ($("#backgroundOpacityValue")) $("#backgroundOpacityValue").textContent = `${Math.round(opacity * 100)}%`;
  return opacity;
}

let confirmedTextOpacity = 1;
let textOpacitySaveSequence = 0;
function applyTextOpacity(value) {
  const numeric = Number(value);
  const opacity = Number.isFinite(numeric) ? Math.max(0.2, Math.min(1, numeric)) : 1;
  document.documentElement.style.setProperty("--panel-text-opacity", String(opacity));
  if ($("#textOpacityRange")) $("#textOpacityRange").value = String(Math.round(opacity * 100));
  if ($("#textOpacityValue")) $("#textOpacityValue").textContent = `${Math.round(opacity * 100)}%`;
  return opacity;
}

function applyShowThinking(value) {
  state.showThinking = value !== false;
  $("#showThinkingToggle").checked = state.showThinking;
  syncActivityCard();
  // The compact status shows the same live text on a different chrome. Without this the
  // preference did nothing at all while the widget was collapsed, until some unrelated
  // status change happened to repaint it.
  syncCompactStatus();
  return state.showThinking;
}

// Motion is how the widget says what it is doing - the goal rail flows, the pause glyph
// breathes, a running tool group pulses, controls answer a press. One class on <body> takes
// the whole lot off for anyone who would rather have it still.
function applyMotionEffects(value) {
  state.motionEffects = value !== false;
  syncMotionClass();
  return state.motionEffects;
}

function syncMotionClass() {
  const moving = state.motionEffects && !state.performanceMode;
  const toggle = $("#motionEffectsToggle");
  toggle.checked = moving;
  toggle.disabled = state.performanceMode;
  document.body.classList.toggle("motion-off", !moving);
  // Nothing built while motion was off may replay its entrance now that it is back on.
  if (moving) $$("#messages > .enter").forEach((node) => node.classList.remove("enter"));
}

// Solid window and Optimized mode. A transparent window has to be blended by the desktop
// compositor on every frame, and on some machines that stalls every animation in it for a
// tenth of a second at a time; a solid one does not (window-surface.cjs has the numbers).
// The main process owns the window; this side says when the full widget is at rest, which is
// the only time it may be solid, and takes the solid surface back before a fold.
let windowSurfaceState = "clear";
let windowSurfaceTimer = 0;
const solidWindowWanted = () => state.solidWindow || state.performanceMode;

function markWindowSurface(surface) {
  windowSurfaceState = surface === "solid" ? "solid" : "clear";
  document.body.classList.toggle("surface-solid", windowSurfaceState === "solid");
}

function fullWidgetAtRest() {
  const classes = document.body.classList;
  return state.windowMode === "full"
    && !["mode-transition-in", "mode-transition-out", "mode-transition-pending", "first-visible-entry"].some((name) => classes.contains(name));
}

function shellColorHex() {
  const match = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(getComputedStyle($(".widget-shell")).backgroundColor);
  return match ? `#${match.slice(1, 4).map((part) => Number(part).toString(16).padStart(2, "0")).join("")}` : "";
}

// The transitions end on timers of their own, so this looks again until nothing is folding,
// unfolding or making its entrance, and only then asks for the solid surface.
function queueWindowSurfaceSettle() {
  clearTimeout(windowSurfaceTimer);
  if (!solidWindowWanted() || state.windowMode !== "full" || !window.widget.settleWindowSurface) return;
  windowSurfaceTimer = setTimeout(async () => {
    if (!fullWidgetAtRest()) { queueWindowSurfaceSettle(); return; }
    windowSurfaceState = "settling";
    try {
      const surface = await window.widget.settleWindowSurface(shellColorHex());
      // A fold that began while the answer was on its way has already released it.
      if (windowSurfaceState === "settling") markWindowSurface(fullWidgetAtRest() ? surface : "clear");
    } catch { markWindowSurface("clear"); }
  }, 140);
}

async function releaseWindowSurface() {
  clearTimeout(windowSurfaceTimer);
  if (windowSurfaceState === "clear") return;
  markWindowSurface("clear");
  try { await window.widget.releaseWindowSurface(); } catch { /* the main process releases on the mode change as well */ }
  // Two frames, so the window has its alpha back before anything shrinks inside it.
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
}

function applySurfacePreferences() {
  const solid = solidWindowWanted();
  document.body.classList.toggle("solid-window", solid);
  document.body.classList.toggle("performance-mode", state.performanceMode);
  const solidToggle = $("#solidWindowToggle");
  solidToggle.checked = solid;
  solidToggle.disabled = state.performanceMode;
  $("#performanceModeToggle").checked = state.performanceMode;
  // The three sliders say how see-through the widget is; solid, it is not.
  for (const id of ["opacityRange", "backgroundOpacityRange", "textOpacityRange"]) {
    const range = $(`#${id}`);
    if (!range) continue;
    const unavailable = id === "opacityRange" && state.platformPresentation?.opacityAvailable === false;
    range.disabled = solid || unavailable;
    range.title = solid ? "Off while the window is solid" : "";
  }
  syncMotionClass();
  if (solid) queueWindowSurfaceSettle();
  else { clearTimeout(windowSurfaceTimer); markWindowSurface("clear"); }
}

async function setSurfacePreference(key, value) {
  const previous = state[key];
  state[key] = value === true;
  applySurfacePreferences();
  try {
    const result = await (key === "performanceMode" ? window.widget.setPerformanceMode(state[key]) : window.widget.setSolidWindow(state[key]));
    state[key] = result?.[key] === true;
  } catch (error) {
    state[key] = previous;
    showError(error);
  }
  applySurfacePreferences();
  return state[key];
}

function applyCompactAutoExpand(value) {
  state.compactAutoExpand = value === true;
  $("#compactAutoExpandToggle").checked = state.compactAutoExpand;
  const feed = $("#orbFeedButton");
  const feedLabel = state.compactAutoExpand ? "Status on: every message shows. Click for finished replies only" : "Status off: only finished replies show. Click to see every message";
  feed.setAttribute("aria-pressed", String(state.compactAutoExpand));
  feed.title = feedLabel;
  feed.setAttribute("aria-label", feedLabel);
  syncCompactStatus();
  return state.compactAutoExpand;
}

// Pet mode. pet-roamer.cjs in main decides what the pet does and moves the window; this draws
// it (poses and moves are CSS on .pet-body and .pet-act, keyed by data-pet-surface and
// data-pet-action) and tells main what it must not interrupt.
let petHovered = false;
let petContextSignature = "";
let petStrokes = [];
let petHappyUntil = 0;
function applyPetMode(value) {
  state.petMode = value !== false;
  $("#petModeToggle").checked = state.petMode;
  document.body.classList.toggle("pet-mode", state.petMode);
  if (!state.petMode) applyPetState({ surface: null, action: "off" });
  publishPetContext();
  return state.petMode;
}

// The pet's face outranks the mood's while it does something with a face of its own:
// climbing strains, a fall or a hard landing startles it for a moment, a stroke delights it.
let petFaceUntil = 0;
let petFaceTimer = 0;
function petFaceFor(orb) {
  if (!state.petMode || state.windowMode !== "orb") return "";
  if (orb.classList.contains("pet-happy")) return "happy";
  const action = orb.dataset.petAction;
  if (action === "climb") return "effort";
  if (action === "fall" || performance.now() < petFaceUntil) return "surprised";
  if (document.body.classList.contains("orb-notification-question")) return "curious";
  if (action === "sleep") return "sleep";
  return "";
}

function syncPetFace() {
  const orb = $("#orbRestore");
  const image = orb?.querySelector("img[data-avatar]");
  if (!image) return;
  const source = PET_FACES[petFaceFor(orb)] || AVATARS[state.avatarMode] || AVATARS.idle;
  if (!image.src.endsWith(source)) image.src = source;
  orb.style.setProperty("--avatar-mask", `url("${source}")`);
}

// A hard landing splats the slime: it flattens into a puddle, a handful of drops fly out and
// land around it, and over three seconds the drops crawl back and it pulls itself together.
// The harder it hit - the higher the drop, or the faster the throw - the more drops, the
// farther they fly and the flatter the puddle. A short hop down just squashes it.
const PET_SPLAT_MS = 3000;
const PET_SPLAT_MIN_DROP = 120; // px of fall (or the throw that hits as hard)
const PET_SPLAT_FULL_DROP = 640;
let petSplatTimer = 0;
function splatPet({ strength, wall = false }) {
  if (prefersReducedMotion()) return false;
  const orb = $("#orbRestore");
  const k = Math.max(0.12, Math.min(1, strength));
  orb.querySelector(".pet-splat")?.remove();
  const layer = document.createElement("span");
  layer.className = `pet-splat${wall ? " wall" : ""}`;
  layer.setAttribute("aria-hidden", "true");
  orb.append(layer);
  // The drops stay inside the window: room is measured from where they start.
  const box = orb.getBoundingClientRect();
  const right = document.body.classList.contains("side-left") ? -1 : 1;
  const originX = box.left + box.width / 2 + (wall ? right * (38 + 16) : 0);
  const originY = box.top + (wall ? box.height / 2 : box.height * 0.88);
  const room = wall
    ? { before: originY - 6, after: innerHeight - originY - 6, out: right > 0 ? originX - 6 : innerWidth - originX - 6 }
    : { before: originX - 6, after: innerWidth - originX - 6, out: originY - 4 };
  const count = 6 + Math.round(k * 8);
  const reach = 16 + 74 * k;
  for (let index = 0; index < count; index += 1) {
    const piece = document.createElement("span");
    piece.className = "pet-piece";
    const size = 5 + Math.random() * (6 + 6 * k);
    Object.assign(piece.style, { width: `${size}px`, height: `${size}px`, left: `${-size / 2}px`, top: `${-size / 2}px` });
    layer.append(piece);
    // Along the floor (or up and down the wall), farther and higher the harder it hit.
    let along = (-1 + (2 * (index + 0.5)) / count) * reach + (Math.random() - 0.5) * 10 * k;
    const margin = size / 2 + 2; // a whole drop stays inside the window
    along = Math.max(-(room.before - margin), Math.min(room.after - margin, along));
    const lift = Math.max(0, Math.min(room.out - margin, 6 + Math.random() * (10 + 30 * k)));
    const at = (a, b) => (wall ? `translate(${-right * b}px, ${a}px)` : `translate(${a}px, ${-b}px)`);
    // Where it settles over the body while the slime stands back up: the drops swell over it
    // and hide the puddle unfolding, then melt into the finished slime.
    const coverAlong = (Math.random() * 2 - 1) * 18;
    const coverLift = 8 + Math.random() * 30;
    const swell = 1.5 + Math.random() * 0.6 + 0.3 * k;
    piece.animate([
      { transform: `${at(0, 0)} scale(.5)` },
      { offset: 0.07, transform: `${at(along * 0.55, lift)} scale(1)`, easing: "cubic-bezier(.3,.6,.5,1)" },
      { offset: 0.15, transform: `${at(along, 0)} scale(1.25, .7)`, easing: "ease-out" },
      { offset: 0.21, transform: `${at(along, 0)} scale(1)` },
      { offset: 0.46, transform: `${at(along, 0)} scale(1.06, .94)`, easing: "ease-in" },
      { offset: 0.58, transform: `${at(along * 0.25, 0)} scale(.95, 1)`, easing: "ease-out" },
      { offset: 0.7, transform: `${at(coverAlong, coverLift)} scale(${swell})`, easing: "ease-in-out" },
      { offset: 0.82, transform: `${at(coverAlong * 0.6, coverLift * 0.85)} scale(${swell * 0.9})`, opacity: 1 },
      { offset: 0.9, transform: `${at(coverAlong * 0.3, coverLift * 0.6)} scale(.6)`, opacity: 0 },
      { offset: 1, transform: `${at(0, 0)} scale(.3)`, opacity: 0 },
    ], { duration: PET_SPLAT_MS, fill: "both" });
  }
  Object.assign(layer.style, { left: `${originX - box.left}px`, top: `${originY - box.top}px` });
  orb.style.setProperty("--splat-x", String(1.45 + 0.5 * k));
  orb.style.setProperty("--splat-y", String(0.34 - 0.16 * k));
  orb.classList.remove("pet-splatting");
  void orb.offsetWidth;
  orb.classList.add("pet-splatting");
  clearTimeout(petSplatTimer);
  petSplatTimer = setTimeout(() => {
    orb.classList.remove("pet-splatting");
    layer.remove();
    // Done pulling itself together: the landing it came from must not play again.
    if (["land", "splat-wall"].includes(orb.dataset.petAction)) orb.dataset.petAction = orb.dataset.petSurface === "wall" ? "cling" : "rest";
  }, PET_SPLAT_MS + 60);
  return true;
}

function applyPetState(pet) {
  const orb = $("#orbRestore");
  const drop = Number.isFinite(pet?.drop) ? pet.drop : (pet?.impact || 0) * PET_SPLAT_FULL_DROP;
  if (pet?.action === "land" && drop >= PET_SPLAT_MIN_DROP) splatPet({ strength: (drop - PET_SPLAT_MIN_DROP) / (PET_SPLAT_FULL_DROP - PET_SPLAT_MIN_DROP) });
  if (pet?.action === "splat-wall") splatPet({ strength: pet.impact || 0.6, wall: true });
  // Startled for a moment by a hard landing or by being woken.
  if ((pet?.action === "land" && drop >= PET_SPLAT_MIN_DROP) || ["wake", "splat-wall"].includes(pet?.action)) {
    petFaceUntil = performance.now() + 800;
    clearTimeout(petFaceTimer);
    petFaceTimer = setTimeout(syncPetFace, 820);
  }
  orb.dataset.petSurface = pet?.surface || "";
  orb.dataset.petAction = pet?.action || "";
  orb.style.setProperty("--pet-dir", String(pet?.dir || 1));
  if (Number.isFinite(pet?.impact)) orb.style.setProperty("--pet-impact", String(pet.impact));
  document.body.classList.toggle("pet-on-wall", pet?.surface === "wall");
  syncPetFace();
  // A one-off move restarts its animation even when the same move comes twice in a row.
  if (pet?.pulse) {
    const act = orb.querySelector(".pet-act");
    act.style.animation = "none";
    void act.offsetWidth;
    act.style.animation = "";
  }
  schedulePublishCompactHitAreas();
}

function publishPetContext(extra = {}) {
  if (!window.widget.setPetContext || !state.petMode) return;
  const context = {
    hovered: petHovered,
    statusOpen: document.body.classList.contains("orb-has-status") || state.compactHistoryOpen || state.compactReplyOpen,
    busy: !state.harnessOffline && ["working", "waiting"].includes(state.avatarMode),
    attention: Boolean(state.compactErrorUnread || state.compactNotification?.kind === "question" || state.avatarMode === "error"),
    reducedMotion: prefersReducedMotion(),
    dragging: Boolean(compactDrag),
  };
  const signature = JSON.stringify(context);
  if (signature === petContextSignature && !extra.stimulus) return;
  petContextSignature = signature;
  window.widget.setPetContext({ ...context, ...extra });
}

// Stroking the pet: the pointer going back and forth over it three times within a second and
// a half makes it squish happily and wakes it.
function strokePet(event) {
  if (!state.petMode || compactDrag || !event.movementX) return;
  const now = performance.now();
  const direction = Math.sign(event.movementX);
  petStrokes = petStrokes.filter((stroke) => now - stroke.at < 1500);
  if (petStrokes.at(-1)?.direction !== direction) petStrokes.push({ direction, at: now });
  if (petStrokes.length < 4 || now < petHappyUntil) return;
  petStrokes = [];
  petHappyUntil = now + 2500;
  const orb = $("#orbRestore");
  orb.classList.remove("pet-happy");
  void orb.offsetWidth;
  orb.classList.add("pet-happy");
  syncPetFace();
  setTimeout(() => { orb.classList.remove("pet-happy"); syncPetFace(); }, 1400);
  publishPetContext({ stimulus: true });
}

function applyCollapseAfterSend(value) {
  state.collapseAfterSend = value !== false;
  $("#collapseAfterSendToggle").checked = state.collapseAfterSend;
  return state.collapseAfterSend;
}

function renderReturnToAvatarButton() {
  const button = $("#returnToAvatarButton");
  const show = state.windowMode === "full" && Boolean(state.returnToAvatarSessionId) && state.returnToAvatarSessionId === state.selectedSessionId;
  if (button && button.hidden === show) button.hidden = !show;
}

// Back into the avatar from a chat opened out of its recent chats. The arrow returns to the
// panel with that chat addressed; a sent message returns to the bare avatar, where the
// answer arrives as a notification.
async function returnToAvatar({ panel = true } = {}) {
  const sessionId = state.returnToAvatarSessionId;
  state.returnToAvatarSessionId = null;
  renderReturnToAvatarButton();
  await setWindowMode("orb");
  if (panel && sessionId && state.windowMode === "orb") openCompactReply(sessionId);
}

function setAutoStartStatus(text, error = false) {
  const status = $("#autoStartStatus");
  status.textContent = text;
  status.classList.toggle("error", error);
}

function setHotkeyStatus(text, error = false) {
  const status = $("#hotkeyStatus");
  status.textContent = text;
  status.classList.toggle("error", error);
}

function hotkeyDisplayName(accelerator) {
  if (!accelerator) return "Not set";
  const commandKey = /Mac/i.test(navigator.userAgent) ? "Cmd" : "Ctrl";
  return accelerator.replaceAll("CommandOrControl", commandKey).replaceAll("Control", "Ctrl");
}

function renderHotkeys(bindings = state.hotkeys) {
  state.hotkeys = bindings || {};
  $$('[data-hotkey-action]').forEach((input) => {
    const binding = state.hotkeys[input.dataset.hotkeyAction];
    input.value = hotkeyDisplayName(binding?.accelerator);
    input.title = binding?.accelerator || "Not set";
    input.disabled = binding?.enabled === false;
  });
  $$('[data-hotkey-enabled]').forEach((toggle) => {
    const binding = state.hotkeys[toggle.dataset.hotkeyEnabled];
    toggle.checked = binding?.enabled !== false;
  });
  for (const [action, hint, description] of [
    ["captureRegion", "#captureRegionHint", "Select an area"],
    ["captureDisplay", "#captureDisplayHint", "Current monitor"],
    ["captureDisplaySend", "#captureDisplaySendHint", "Current monitor · send immediately"],
  ]) {
    const binding = state.hotkeys[action];
    const shortcut = binding?.enabled !== false && binding?.accelerator ? hotkeyDisplayName(binding.accelerator) : "";
    $(hint).textContent = shortcut ? `${description} · ${shortcut}` : description;
  }
}

function shortcutFromKeyboardEvent(event) {
  if (["Control", "Shift", "Alt", "Meta"].includes(event.key)) return "";
  const aliases = {
    " ": "Space",
    ArrowUp: "Up",
    ArrowDown: "Down",
    ArrowLeft: "Left",
    ArrowRight: "Right",
    "+": "Plus",
  };
  const key = aliases[event.key] || (/^F(?:[1-9]|1\d|2[0-4])$/.test(event.key) ? event.key : /^[a-z0-9]$/i.test(event.key) ? event.key.toUpperCase() : event.key);
  if (!/^(?:Space|Tab|Enter|Escape|Backspace|Delete|Insert|Home|End|PageUp|PageDown|Up|Down|Left|Right|Plus|F(?:[1-9]|1\d|2[0-4])|[A-Z0-9])$/.test(key)) return "";
  const modifiers = [];
  if (event.ctrlKey || event.metaKey) modifiers.push("CommandOrControl");
  if (event.altKey) modifiers.push("Alt");
  if (event.shiftKey) modifiers.push("Shift");
  return [...modifiers, key].join("+");
}

async function updateHotkey(action, binding) {
  const previous = state.hotkeys;
  setHotkeyStatus("Saving…");
  let result;
  try {
    result = await window.widget.setHotkeys({ ...previous, [action]: binding });
  } catch (error) {
    renderHotkeys(previous);
    setHotkeyStatus(String(error?.message || error), true);
    return false;
  }
  if (!result?.ok) {
    renderHotkeys(previous);
    setHotkeyStatus(result?.error?.message || "Shortcut is unavailable", true);
    return false;
  }
  renderHotkeys(result.hotkeys);
  setHotkeyStatus("Saved");
  return true;
}

function applyScreenshotCapabilities(capabilities = {}) {
  state.screenshotCapabilities = capabilities;
  for (const kind of ["region", "display", "display-send"]) {
    const support = capabilities[kind === "display-send" ? "display" : kind] || {};
    const button = $(`#captureMenu [data-capture="${kind}"]`);
    button.disabled = support.available === false;
    button.title = support.available === false ? support.reason || "Unavailable" : "";
  }
  $("#captureButton").disabled = [capabilities.region, capabilities.display].every((support) => support?.available === false);
}

function renderUpdateState(value) {
  if (!value || typeof value !== "object") return;
  state.updateState = value;
  const status = $("#updateStatus");
  const progress = Number(value.progress);
  const latest = value.latestVersion ? `v${value.latestVersion}` : "";
  const labels = {
    idle: "Ready to check",
    checking: "Checking GitHub Releases…",
    current: value.installMode === "manual" ? "Open GitHub Releases to check this build" : "You have the latest version",
    available: value.installMode === "manual" ? `${latest} is available · open release to install` : `${latest} is available`,
    downloading: `Downloading ${Number.isFinite(progress) ? Math.round(progress) : 0}%…`,
    ready: `${latest} is verified and ready`,
    installing: "Installing update and restarting…",
    error: value.error?.message || "Update check failed",
  };
  status.textContent = labels[value.status] || "Ready to check";
  status.classList.toggle("error", value.status === "error");
  status.classList.toggle("ready", ["current", "ready"].includes(value.status));
  $("#updateVersion").textContent = latest && latest !== `v${value.currentVersion}`
    ? `Current v${value.currentVersion} · Latest ${latest}`
    : `Current v${value.currentVersion || state.appVersion || "…"}`;
  $("#updateBadge").hidden = !["available", "downloading", "ready"].includes(value.status);

  const progressBar = $("#updateProgress");
  const progressValue = Number.isFinite(progress) ? Math.max(0, Math.min(100, progress)) : 0;
  progressBar.hidden = !["downloading", "ready", "installing"].includes(value.status);
  progressBar.style.setProperty("--update-progress", `${progressValue}%`);
  progressBar.setAttribute("aria-valuenow", String(Math.round(progressValue)));

  const busy = ["checking", "downloading", "installing"].includes(value.status);
  $("#checkUpdateButton").disabled = busy;
  const installButton = $("#installUpdateButton");
  installButton.hidden = !(value.status === "ready" || (["current", "available"].includes(value.status) && value.installMode === "manual"));
  installButton.disabled = busy;
  installButton.textContent = value.installMode === "manual" ? "Open release" : "Install & restart";
  const headerInstallButton = $("#headerUpdateButton");
  headerInstallButton.hidden = value.status !== "ready";
  headerInstallButton.disabled = busy;
  headerInstallButton.title = latest ? `Install ${latest} and restart` : "Install the verified update and restart";
  scheduleUpdateAutoInstall();
}

// A verified update installs itself once a restart can lose nothing: the widget is a pet or
// an edge strip, nothing is typed, attached or still sending. Waiting for the chip left an
// installed copy days behind, still showing what the update had already fixed.
const UPDATE_AUTO_INSTALL_MS = 30_000;
let updateAutoInstallTimer = null;
function updateInstallLosesNothing() {
  return state.windowMode !== "full" && !$("#messageInput").value.trim() && !state.composerDraftsBySession.size
    && !state.pendingAttachments.length && !state.pendingSendsBySession.size;
}
function scheduleUpdateAutoInstall() {
  const update = state.updateState;
  if (updateAutoInstallTimer || update?.status !== "ready" || update.installMode === "manual" || deckScreenshotMode()) return;
  updateAutoInstallTimer = setTimeout(() => {
    updateAutoInstallTimer = null;
    if (state.updateState?.status !== "ready") return;
    if (updateInstallLosesNothing()) runUpdateAction("install");
    else scheduleUpdateAutoInstall();
  }, UPDATE_AUTO_INSTALL_MS);
}

async function runUpdateAction(action) {
  const methods = {
    check: "checkForUpdates",
    install: "installUpdate",
  };
  const method = methods[action];
  if (!method || typeof window.widget[method] !== "function") return;
  try {
    renderUpdateState(await window.widget[method]());
  } catch (error) {
    renderUpdateState({
      ...(state.updateState || { currentVersion: state.appVersion }),
      status: "error",
      error: { message: String(error?.message || error) },
    });
  }
}

function applyPlatformCapabilities(capabilities) {
  state.platformCapabilities = capabilities || {};
  const presentation = window.platformPresentation.createPlatformPresentation(state.platformCapabilities);
  state.platformPresentation = presentation;
  document.body.classList.toggle("position-unavailable", !presentation.positionAvailable);
  document.body.classList.toggle("edge-interactive-wide", presentation.edgeMode === "interactive-wide");

  $("#autoStartLabel").textContent = presentation.startupLabel;
  const platformStatus = $("#platformStatus");
  platformStatus.textContent = presentation.platformHint;
  platformStatus.hidden = !presentation.platformHint;

  const opacitySetting = $("#opacitySetting");
  const opacityRange = $("#opacityRange");
  const opacityStatus = $("#opacityStatus");
  opacitySetting.classList.toggle("unsupported", !presentation.opacityAvailable);
  opacityRange.disabled = !presentation.opacityAvailable || solidWindowWanted();
  opacityRange.setAttribute("aria-disabled", String(!presentation.opacityAvailable));
  opacityStatus.textContent = presentation.opacityHint;
  opacityStatus.hidden = !presentation.opacityHint;
  if (!presentation.opacityAvailable) $("#opacityValue").textContent = "Unavailable";

  const privateButton = $('#windowLayerSwitch [data-layer="private"]');
  privateButton.disabled = state.platformCapabilities.captureExclusion !== true;
  privateButton.setAttribute("aria-disabled", String(privateButton.disabled));
  privateButton.title = privateButton.disabled ? "Capture exclusion is available on Windows" : "Keep Deck above apps and hide it from supported screen captures (Windows 10 2004 or newer). Some capture methods may ignore this.";
  const gameButton = $('#windowLayerSwitch [data-layer="game"]');
  gameButton.disabled = !presentation.gameLayerAvailable;
  gameButton.setAttribute("aria-disabled", String(!presentation.gameLayerAvailable));
  gameButton.title = presentation.gameLayerAvailable
    ? "Enhanced always-on-top mode. Does not guarantee visibility over exclusive fullscreen games."
    : "Enhanced above-windows mode is unavailable on this platform; Above is used instead";

  document.body.classList.toggle("edge-unavailable", !presentation.edgeAvailable);
  const dockButton = $("#dockButton");
  dockButton.disabled = !presentation.edgeAvailable;
  dockButton.setAttribute("aria-disabled", String(!presentation.edgeAvailable));
  dockButton.title = presentation.dockTitle;
  dockButton.setAttribute("aria-label", presentation.dockTitle);
  if (presentation.platformHint) dockButton.setAttribute("aria-describedby", "platformStatus");
  else dockButton.removeAttribute("aria-describedby");
}

async function updateAutoStartToggle(event) {
  const toggle = event.currentTarget;
  const requested = toggle.checked;
  toggle.disabled = true;
  setAutoStartStatus("Saving…");
  try {
    confirmedAutoStart = Boolean(await window.widget.setAutoStart(requested));
    toggle.checked = confirmedAutoStart;
    setAutoStartStatus(confirmedAutoStart ? "Enabled" : "Disabled");
  } catch {
    toggle.checked = confirmedAutoStart;
    setAutoStartStatus("Could not update startup", true);
  } finally {
    toggle.disabled = false;
  }
}

async function hydratePreferences() {
  const selectionGeneration = state.sessionSelectionGeneration;
  const autoStartToggle = $("#autoStartToggle");
  autoStartToggle.disabled = true;
  setAutoStartStatus("Checking…");
  try {
    const preferences = await window.widget.getPreferences();
    if (state.sessionSelectionGeneration === selectionGeneration && !state.selectedSessionId && preferences.lastSelectedSessionId) {
      state.selectedSessionId = preferences.lastSelectedSessionId;
      state.lastSelectedSessionId = preferences.lastSelectedSessionId;
      state.persistedSessionId = preferences.lastSelectedSessionId;
    }
    syncPressed($$('#windowLayerSwitch button'), preferences.windowLayer || "above", "layer");
    confirmedAutoStart = Boolean(preferences.autoStart);
    autoStartToggle.checked = confirmedAutoStart;
    autoStartToggle.disabled = preferences.autoStartAvailable === false;
    setAutoStartStatus(
      preferences.autoStartAvailable === false ? "Startup setting unavailable" : (confirmedAutoStart ? "Enabled" : "Disabled"),
      preferences.autoStartAvailable === false,
    );
    $("#opacityRange").value = Math.round(preferences.opacity * 100);
    $("#opacityValue").textContent = `${Math.round(preferences.opacity * 100)}%`;
    applyGlowIntensity(preferences.glowIntensity);
    applyFontScale(preferences.fontScale);
    applyFontFamily(preferences.fontFamily);
    confirmedBackgroundOpacity = applyBackgroundOpacity(preferences.backgroundOpacity ?? 0.9);
    confirmedTextOpacity = applyTextOpacity(preferences.textOpacity ?? 1);
    applyShowThinking(preferences.showThinking);
    applyMotionEffects(preferences.motionEffects);
    state.solidWindow = preferences.solidWindow === true;
    state.performanceMode = preferences.performanceMode === true;
    // A renderer that was reloaded finds the window as the last one left it.
    window.widget.releaseWindowSurface?.().catch(() => {});
    applySurfacePreferences();
    window.deckAppearance?.apply(preferences.appearance);
    applyCompactAutoExpand(preferences.compactAutoExpand);
    applyCollapseAfterSend(preferences.collapseAfterSend);
    applyPetMode(preferences.petMode);
    $("#keepGamesInFrontToggle").checked = preferences.keepGamesInFront !== false;
    if (preferences.recentSessionsOpen === false) state.collapsedSessionGroupKeys.add("recent");
    syncPressed($$('#sizeSwitch button'), preferences.size, "size");
    applyPlatformCapabilities(preferences.platformCapabilities);
    applyCompactSide(preferences.compactSide || "right");
    applyWindowMode(preferences.windowMode || "full");
    renderHotkeys(preferences.hotkeys);
    applyScreenshotCapabilities(preferences.screenshotCapabilities);
    if (preferences.hotkeyError) setHotkeyStatus(preferences.hotkeyError.message, true);
  } catch {
    autoStartToggle.checked = confirmedAutoStart;
    autoStartToggle.disabled = true;
    setAutoStartStatus("Could not read startup setting", true);
  }
}

document.querySelectorAll(".tab").forEach((button) => {
  button.addEventListener("click", () => setTab(button.dataset.tab));
  button.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const tabs = $$(".tab");
    const current = tabs.indexOf(event.currentTarget);
    const next = event.key === "Home"
      ? tabs[0]
      : event.key === "End"
        ? tabs[tabs.length - 1]
        : tabs[(current + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
    setTab(next.dataset.tab);
    next.focus();
  });
});
$("#captureButton").addEventListener("click", (event) => { event.stopPropagation(); togglePicker(event.currentTarget); });
$$('#captureMenu [data-capture]').forEach((button) => button.addEventListener("click", () => {
  if (button.dataset.capture === "display-send") { closePickers(); void captureAndSendScreenshot(); }
  else void captureScreenshot(button.dataset.capture);
}));
$("#reasoningButton").addEventListener("click", (event) => {
  event.stopPropagation();
  togglePicker(event.currentTarget);
});
$("#reasoningButton").addEventListener("keydown", (event) => {
  if (event.key !== "ArrowDown") return;
  event.preventDefault();
  togglePicker(event.currentTarget);
});
$("#workspaceButton").addEventListener("click", (event) => { event.stopPropagation(); togglePicker(event.currentTarget); });
$("#modelSearch").addEventListener("input", (event) => renderModelOptions(event.target.value));
$("#modelCloseButton").addEventListener("click", () => closePickers(null, { restoreFocus: true }));
$("#modelMenu").addEventListener("keydown", (event) => {
  if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key) && moveModelOptionFocus(event.key)) {
    event.preventDefault();
    return;
  }
  if (event.key === "Enter" && document.activeElement?.matches("#modelOptions .picker-option")) {
    event.preventDefault();
    document.activeElement.click();
  }
});
document.addEventListener("click", (event) => {
  if (!event.target.closest(".picker")) closePickers();
  if (!event.target.closest("#commandMenu, #commandsButton, #messageInput")) setCommandMenuOpen(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && state.windowMode === "orb" && (state.compactHistoryOpen || state.compactReplyOpen)) {
    event.preventDefault();
    event.stopPropagation();
    if (state.compactReplyOpen) closeCompactReply();
    else toggleCompactHistory();
    return;
  }
  if (trapSettingsFocus(event)) return;
  if (event.key === "Escape") {
    const settingsOpen = $("#settingsPanel").classList.contains("open");
    const pickerOpen = Boolean($(".picker.open"));
    const commandsOpen = $("#commandMenu").classList.contains("open");
    if (settingsOpen) setSettingsOpen(false);
    else if (pickerOpen) closePickers(null, { restoreFocus: true });
    setCommandMenuOpen(false);
    if (settingsOpen || pickerOpen) {
      event.preventDefault();
      event.stopPropagation();
    } else if (!commandsOpen && !$("#returnToAvatarButton").hidden && !$("#messageInput").value.trim()) {
      // Escape from a chat opened out of the avatar goes back to it, unless something is
      // half written in the composer.
      event.preventDefault();
      returnToAvatar().catch(showError);
    }
  }
});
$("#newSessionButton").addEventListener("click", () => createNewSession({ workspaceId: null }));
$("#commandsButton").addEventListener("click", async () => {
  if ($("#commandMenu").classList.contains("open")) setCommandMenuOpen(false);
  else await openCommands();
});
$("#addWorkspaceButton").addEventListener("click", async () => {
  setAvatar("waiting", "choosing workspace");
  try {
    const result = await window.widget.pickWorkspace();
    if (!result) {
      setAvatar("idle");
      return;
    }
    state.workspaces = await window.widget.workspaces();
    state.selectedWorkspaceId = result.workspace.workspaceId;
    renderWorkspaces();
    const session = await window.widget.createSession({ workspaceId: state.selectedWorkspaceId, agentPreset: globalThis.newChatPresetId?.() || "" });
    await refresh({ afterCurrent: true });
    await selectSession(session.sessionId, true);
    setAvatar("idle", "workspace ready");
  } catch (error) {
    showError(error);
    setAvatar("error", "workspace error");
  }
});
$("#attachButton").addEventListener("click", pickAttachments);
// The plane leaves when the message does: one short flight off the corner and back.
function launchSendButton() {
  const button = $("#sendButton");
  button.classList.remove("launch");
  void button.offsetWidth;
  button.classList.add("launch");
  button.addEventListener("animationend", (event) => {
    if (event.animationName === "send-launch") button.classList.remove("launch");
  }, { once: true });
}
$("#chatForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (composerSubmitInFlight) return;
  composerSubmitInFlight = true;
  $("#sendButton").disabled = true;
  $("#sendButton").classList.add("sending");
  launchSendButton();
  const targetSessionId = state.selectedSessionId;
  const input = $("#messageInput");
  const text = input.value.trim();
  // A subagent is written to in plain words: it has no commands or model of its own here,
  // so "/name" is text for it and the picker's model belongs to the parent's chat.
  const toSubagent = globalThis.subagentViewActive?.() === true;
  const submittedSelection = toSubagent ? null : state.pendingSelection;
  await composerPastePreparation;
  if (state.selectedSessionId !== targetSessionId) {
    composerSubmitInFlight = false;
    $("#sendButton").disabled = false;
    $("#sendButton").classList.remove("sending");
    return;
  }
  if (composerPasteFailurePending) {
    composerPasteFailurePending = false;
    composerSubmitInFlight = false;
    $("#sendButton").disabled = false;
    $("#sendButton").classList.remove("sending");
    return;
  }
  if (!text && !state.pendingAttachments.length) {
    composerSubmitInFlight = false;
    $("#sendButton").disabled = false;
    $("#sendButton").classList.remove("sending");
    return;
  }
  const submittedAttachments = [...state.pendingAttachments];
  const queueingBehindTurn = Boolean(targetSessionId && state.runningSessionIds.has(targetSessionId));
  const queueRevisionAtSubmit = queueSnapshotRevision(targetSessionId);
  const attachmentCount = submittedAttachments.length;
  let submittedCommand = false;
  let pendingSend;
  setSettingsOpen(false, { restoreFocus: false });
  setCommandMenuOpen(false);
  closePickers();
  input.value = "";
  resizeMessageInput();
  input.placeholder = toSubagent ? "Message this subagent…" : "Message the agent…";
  renderCommandHint();
  try {
    const slashMatch = toSubagent ? null : /^\/(\S+)/.exec(text);
    if (slashMatch && (state.commandsLoadedSessionId !== targetSessionId
      || !state.commandCatalog.some((command) => command.name.toLowerCase() === slashMatch[1].toLowerCase()))) await loadCommands();
    const commandEntry = slashMatch
      ? state.commandCatalog.find((command) => command.name.toLowerCase() === slashMatch[1].toLowerCase())
      : null;
    if (slashMatch && !commandEntry) {
      throw new Error(state.commandCatalog.length
        ? `/${slashMatch[1]} is unavailable in this session's agent preset. Check the preset's command plugins in Harness.`
        : "Harness commands are unavailable. Try again when Harness is online.");
    }
    // A skill is not a host command. Harness's own composer inserts "/name" and sends it as
    // an ordinary message for the model to act on; commands/execute would reject it.
    if (commandEntry && commandEntry.kind !== "skill") {
      submittedCommand = true;
      // A command can run for a long time - /compact has the model write the summary - and the
      // composer stayed locked until it returned, so nothing could be queued behind it. Harness
      // takes messages meanwhile (a manual compaction holds the agent in maintenance and starts
      // the queued turn when it is done), so a command that is still running after a moment
      // lets the composer go; its result, or its error, still lands in the chat. A quick one
      // keeps the old path, error and restored text included.
      let detached = false;
      rememberSentMessage(targetSessionId, text);
      const running = executeHarnessCommand(text, targetSessionId, submittedAttachments, commandEntry);
      running.catch((error) => {
        if (detached && state.selectedSessionId === targetSessionId) showComposerError(error, "Command failed");
      });
      await Promise.race([running, new Promise((resolve) => setTimeout(resolve, COMMAND_COMPOSER_HOLD_MS))]);
      detached = true;
    } else {
      pendingSend = beginPendingSend(targetSessionId, text, submittedAttachments);
      // The attachments leave with the message, as its text does: the pending bubble shows them
      // while Harness takes the upload, and a failed send puts them back.
      if (submittedAttachments.length) {
        const taken = new Set(submittedAttachments);
        state.pendingAttachments = state.pendingAttachments.filter((attachment) => !taken.has(attachment));
        renderAttachments();
      }
      if (chatVisual && !queueingBehindTurn) chatVisual.noteSendStart(targetSessionId);
      syncChatVisualState();
      if (!queueingBehindTurn) setAvatar("waiting", "sending");
      const result = await window.widget.send({
        sessionId: targetSessionId,
        text,
        selection: submittedSelection,
        attachments: submittedAttachments,
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        // A chat the first message creates starts with the preset the chip remembers.
        ...(targetSessionId ? {} : { agentPreset: globalThis.newChatPresetId?.() || "" }),
      });
      const stillOwnsVisibleSession = state.selectedSessionId === targetSessionId;
      if (chatVisual && targetSessionId && !queueingBehindTurn) chatVisual.noteSendAccepted(targetSessionId);
      if (chatVisual && !targetSessionId) chatVisual.noteCreateSettled(result.sessionId, chatVisual.phaseFor(result.sessionId) === "idle" ? "waiting" : chatVisual.phaseFor(result.sessionId));
      if (stillOwnsVisibleSession) {
        state.selectedSessionId = result.sessionId;
        if (!targetSessionId) setSessionAgentMode(result.sessionId, "agent");
      }
      rememberSentMessage(result.sessionId, text);
      clearComposerError();
      if (queueingBehindTurn) trackQueuedPrompt(result.sessionId, { text, attachmentCount, attachments: submittedAttachments }, queueRevisionAtSubmit);
      settlePendingSend(pendingSend, queueingBehindTurn ? "queued" : "accepted", result.sessionId);
      syncChatVisualState();
      const submittedPaths = new Set(submittedAttachments.map((attachment) => attachment.path));
      state.pendingAttachments = state.pendingAttachments.filter((attachment) => !submittedPaths.has(attachment.path));
      renderAttachments();
      // A chat opened from the avatar's recent chats was opened to say one thing: once it is
      // accepted, the widget folds back into the avatar and the answer arrives there.
      if (state.collapseAfterSend && state.windowMode === "full" && state.returnToAvatarSessionId === result.sessionId) {
        returnToAvatar({ panel: false }).catch(() => {});
      }
      if (stillOwnsVisibleSession) {
        showAcceptedSendState(result.sessionId, queueingBehindTurn);
        await refresh({ afterCurrent: true });
      }
    }
  } catch (error) {
    settlePendingSend(pendingSend, "failed");
    if (chatVisual && !queueingBehindTurn && !submittedCommand) {
      chatVisual.noteSendFailure(targetSessionId);
      if (targetSessionId) chatVisual.noteCompletion(targetSessionId, "error");
      syncChatVisualState();
    }
    if (state.selectedSessionId === targetSessionId) {
      const returned = pendingSend ? submittedAttachments.filter((attachment) => !state.pendingAttachments.includes(attachment)) : [];
      if (returned.length) {
        state.pendingAttachments = [...returned, ...state.pendingAttachments];
        renderAttachments();
      }
      if (!input.value.trim()) input.value = text;
      resizeMessageInput();
      showComposerError(error, submittedCommand ? "Command failed" : "Message not sent");
    }
  } finally {
    composerSubmitInFlight = false;
    $("#sendButton").disabled = false;
    $("#sendButton").classList.remove("sending");
    if (state.selectedSessionId === targetSessionId) input.focus();
  }
});
$("#composerErrorDismiss").addEventListener("click", () => {
  clearComposerError();
  $("#messageInput").focus();
});
$("#messageInput").addEventListener("keydown", (event) => {
  if ($("#commandMenu").classList.contains("open") && !event.shiftKey) {
    const commands = filteredCommands(commandQuery());
    if (["ArrowDown", "ArrowUp"].includes(event.key)) {
      event.preventDefault();
      const direction = event.key === "ArrowDown" ? 1 : -1;
      state.commandSelectionIndex = (state.commandSelectionIndex + direction + commands.length) % Math.max(1, commands.length);
      renderCommands(commandQuery());
      $("#commandMenu .command-row.selected")?.scrollIntoView({ block: "nearest" });
      return;
    }
    if (["Enter", "Tab"].includes(event.key)) {
      const query = commandQuery();
      const exact = state.commandCatalog.find((command) => command.name.toLowerCase() === query);
      if (event.key === "Enter" && exact && !exact.input?.hint) {
        setCommandMenuOpen(false);
      } else {
        event.preventDefault();
        chooseCommand(commands[state.commandSelectionIndex]);
        return;
      }
    }
  }
  // From an empty composer the arrows walk back through what was sent, like a shell.
  if (["ArrowUp", "ArrowDown"].includes(event.key) && !event.shiftKey && !event.altKey && !event.ctrlKey && !event.metaKey
    && !$("#commandMenu").classList.contains("open") && recallComposerHistory(event.key === "ArrowUp" ? -1 : 1)) {
    event.preventDefault();
    return;
  }
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    $("#chatForm").requestSubmit();
  }
});
$("#messageInput").addEventListener("paste", (event) => { handleComposerPaste(event); });
$("#messageInput").addEventListener("input", async (event) => {
  resetComposerRecall();
  resizeMessageInput();
  const slashMode = /^\/[^\s]*$/.test(event.target.value);
  if (!slashMode) {
    setCommandMenuOpen(false);
    if (!event.target.value) event.target.placeholder = "Message the agent…";
    renderCommandHint();
    return;
  }
  if (state.commandsLoadedSessionId !== state.selectedSessionId) await loadCommands();
  renderCommands(commandQuery());
  renderCommandHint();
  setCommandMenuOpen(true);
});
$("#messages").addEventListener("click", (event) => {
  const link = event.target.closest("a[href]");
  if (link) {
    event.preventDefault();
    const file = link.dataset.file || "";
    if (file) viewFile(file);
    else window.widget.openExternal(link.href).catch(() => {});
    return;
  }
  const code = fileRefCode(event.target);
  if (code && !String(getSelection())) viewFile(code.textContent.trim());
});
// Inline code that names a file is marked when the pointer reaches it, not on every render.
$("#messages").addEventListener("pointerover", (event) => { fileRefCode(event.target); });
$("#messages").addEventListener("scroll", () => {
  scheduleMessageMarksUpdate();
  const log = $("#messages");
  const movedUp = log.scrollTop < transcriptLastScrollTop - 0.5;
  transcriptLastScrollTop = log.scrollTop;
  if (!log.clientHeight || log.clientWidth < 250 || state.windowMode !== "full"
      || state.transcriptModeRestore || document.body.classList.contains("mode-transition-in") || document.body.classList.contains("mode-transition-out")) return;
  const nearBottom = messagesNearBottom();
  if (state.scrollLatestAutoScrolling) {
    if (nearBottom) finishScrollLatestAutoScroll();
    return;
  }
  // A mark jump owns the scroll until it settles: a smooth flight that passes near the
  // bottom - or lands on it because skipped rows report remembered sizes - must not
  // re-pin to the bottom halfway there. The hand still wins at once via wheel/pointer/keys.
  if (!activeMessageScrollPin()) {
    // The bottom of the viewport is only the bottom of the conversation when the window
    // actually holds the newest message. Sticking to the foot of a spacer told every later
    // render to scroll to a blank region and call it "following the conversation".
    const ownScroll = transcriptProgrammaticScrollAt && Date.now() - transcriptProgrammaticScrollAt < TRANSCRIPT_PROGRAMMATIC_SCROLL_MS
      && Math.abs(log.scrollTop - transcriptProgrammaticScrollTop) < 1;
    const userScroll = transcriptUserPointerActive || Date.now() < transcriptUserScrollIntentUntil;
    // Only a hand moving up pauses following. A hand moving down towards a foot that grew
    // away from it is still on its way there, not leaving.
    const leaving = nearBottom || (userScroll && movedUp) || !state.messagesStickToBottom;
    if (!ownScroll && leaving) state.messagesStickToBottom = nearBottom && transcriptAtLatest();
    if (state.messagesStickToBottom && !nearBottom && !userScroll) settleTranscriptScroll(log, log.scrollHeight);
    if (state.messagesStickToBottom) state.unseenMessages = 0;
  }
  maybeGrowTranscriptWindow();
  noteTranscriptSeen(log);
  updateScrollLatestButton();
  scheduleTranscriptViewportRepair();
  syncMessageMagnet();
  const root = $("#messages");
  // A resize can also emit scroll before ResizeObserver restores the old row. A scroll that
  // lands where the anchor was last taken is the row observer's own correction: measuring
  // again here would read a card's ease one frame ahead of its observer and take that
  // frame's movement as the new reading position, so a card opening above slid the text.
  if (!transcriptReadingPosition || (transcriptReadingPosition.width === root.clientWidth && !readingPositionIsCurrent(root))) {
    rememberTranscriptReadingPosition(root);
  }
});
// A smooth jump is measured before it flies, and rows that skipped layout can resolve
// to different sizes while it is still in flight - landing it off target. When the
// scroll settles, the pin that started the jump measures again and snaps exactly.
// A hand on the wheel, pointer or keys releases the pin first, so this never fights
// a deliberate scroll; the jump-to-latest glide is guarded the same way.
$("#messages").addEventListener("scrollend", () => {
  if (state.scrollLatestAutoScrolling) return;
  const pin = activeMessageScrollPin();
  if (!pin || state.messagesStickToBottom) return;
  const root = $("#messages");
  const node = root?.querySelector(`[data-vmsg="${pin.msgIndex}"]`);
  if (!root || !node) return;
  // Measure-then-scroll math is computed against remembered row sizes while skipped
  // rows are still resolving theirs, so the smooth flight can land off target with
  // nothing left to correct it. scrollIntoView resolves the real geometry on the way
  // there instead of trusting the estimate. The tolerance guard keeps the correction
  // itself from becoming a new scroll that would re-enter this handler forever.
  const delta = node.getBoundingClientRect().top - root.getBoundingClientRect().top;
  if (Math.abs(delta - MESSAGE_PIN_OFFSET) <= 1.5) return;
  node.scrollIntoView({ block: "start", behavior: "auto" });
  pinTranscriptAncestors();
  root.scrollTop = Math.max(0, root.scrollTop - MESSAGE_PIN_OFFSET);
});
// Scrolling under your own hand releases the pin at once; it only exists to keep a rebuild
// from landing on top of a jump that is still in flight.
// Clicking text in the log leaves focus on <body>: the log is not focusable, so the keys
// that scroll it are delivered to body and never passed through a listener on #messages.
// PageUp, ArrowUp and Home then looked like layout corrections to the scroll handler, and a
// follower was pulled back to the newest line on every press. Keys are heard on the
// document, from the log or from body only - never from the composer or a control.
for (const eventName of ["wheel", "pointerdown", "keydown"]) {
  (eventName === "keydown" ? document : $("#messages")).addEventListener(eventName, (event) => {
    const scrollKey = eventName === "keydown" && ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.key);
    if (eventName === "keydown" && !$("#messages").contains(event.target) && !(scrollKey && event.target === document.body)) return;
    if (eventName === "wheel" || scrollKey) transcriptUserScrollIntentUntil = Date.now() + 1200;
    if (eventName === "pointerdown") transcriptUserPointerActive = true;
    state.transcriptModeRestore = null;
    releaseMessageScrollPin();
    transcriptProgrammaticScrollAt = 0;
    clearTimeout(state.scrollLatestAutoScrollTimer);
    state.scrollLatestAutoScrolling = false;
    if (eventName === "wheel" && event.deltaY < 0) state.messagesStickToBottom = false;
    if (scrollKey && ["ArrowUp", "PageUp", "Home"].includes(event.key)) state.messagesStickToBottom = false;
  }, { passive: true });
}
for (const eventName of ["pointerup", "pointercancel", "blur"]) window.addEventListener(eventName, () => { transcriptUserPointerActive = false; });
// A press on the scrollbar delivers pointerdown but no pointerup, which left every later
// layout correction looking like a hand. Moving with no button down proves it let go.
window.addEventListener("pointermove", event => { if (!event.buttons) transcriptUserPointerActive = false; }, { passive: true });
// The strips around the log ease open and shut, and the window itself is resized by hand
// and by the size presets. Whatever moves the log's edges, a log that was following the end
// of the conversation keeps following it - re-anchored after layout and before paint, so
// there is no frame in which the last line is cut off.
if (typeof ResizeObserver === "function") {
  new ResizeObserver(() => {
    const root = $("#messages");
    scheduleMessageMarksUpdate();
    if (!root.clientHeight || root.clientWidth < 250 || state.windowMode !== "full" || state.scrollLatestAutoScrolling || activeMessageScrollPin()) return;
    // The log's own correction: its scroll event must not grow the window or reconsider
    // following, and the foot of a spacer is not the foot of the conversation.
    if (transcriptFollowing()) settleTranscriptScroll(root, root.scrollHeight);
    else if (transcriptReadingPosition?.sessionId === state.selectedSessionId) {
      restoreTranscriptAnchor(root, transcriptReadingPosition.anchor);
    }
    if (!document.body.classList.contains("mode-transition-in") && !document.body.classList.contains("mode-transition-out")) rememberTranscriptReadingPosition(root);
    scheduleTranscriptViewportRepair();
  }).observe($("#messages"));
}
$("#messageMarks").addEventListener("scroll", drawMessageMarks, { passive: true });
$("#messageMarks").addEventListener("pointerenter", () => { messageMarksPointerInside = true; });
$("#messageMarks").addEventListener("pointerleave", () => {
  messageMarksPointerInside = false;
  scheduleMessageMarksUpdate();
});
$("#messageMarks").addEventListener("focusout", scheduleMessageMarksUpdate);
$("#messageMarks").addEventListener("keydown", event => {
  if (!["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
  const tick = event.target.closest(".message-mark");
  if (!tick || !messageMarkEntries.length) return;
  event.preventDefault();
  const ordinal = Number(tick.dataset.ordinal);
  const next = event.key === "Home" ? 0 : event.key === "End" ? messageMarkEntries.length - 1
    : Math.max(0, Math.min(messageMarkEntries.length - 1, ordinal + (event.key === "ArrowDown" ? 1 : -1)));
  const rail = $("#messageMarks");
  const top = MESSAGE_RAIL_INSET + next * MESSAGE_MARK_SPACING;
  if (top < rail.scrollTop) rail.scrollTop = top;
  else if (top + MESSAGE_MARK_SPACING > rail.scrollTop + rail.clientHeight) rail.scrollTop = top + MESSAGE_MARK_SPACING - rail.clientHeight;
  drawMessageMarks();
  rail.querySelector(`[data-ordinal="${next}"]`)?.focus({ preventScroll: true });
  drawMessageMarks();
});
$("#scrollLatestButton").addEventListener("click", async () => {
  messageMarkSeek = null;
  // The pill can outrun the transcript: refresh first so the jump lands on the
  // messages it promised, not on a window that has since moved on.
  if (transcriptHiddenNewerCount() > 0) {
    try { await refreshHistory(); } catch {}
    jumpToLatestTranscript();
  }
  releaseMessageScrollPin();
  clearTimeout(state.scrollLatestAutoScrollTimer);
  state.scrollLatestAutoScrolling = true;
  state.messagesStickToBottom = true;
  state.unseenMessages = 0;
  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  state.scrollLatestAutoScrollTimer = setTimeout(finishScrollLatestAutoScroll, reduceMotion ? 0 : 900);
  $("#messages").scrollTo({ top: $("#messages").scrollHeight, behavior: reduceMotion ? "auto" : "smooth" });
  updateScrollLatestButton();
});
$("#todoToggle").addEventListener("click", () => {
  const sessionId = state.selectedSessionId;
  if (!sessionId) return;
  if (state.todoExpandedSessionIds.has(sessionId)) state.todoExpandedSessionIds.delete(sessionId);
  else state.todoExpandedSessionIds.add(sessionId);
  renderTodos();
});
// A <details> toggles itself; the extra work is only closing an open editor when the whole
// dock is collapsed, so reopening it never lands mid-edit.
$("#goalDock").addEventListener("toggle", () => {
  if (!$("#goalDock").open && state.goalEditing) { state.goalEditing = false; state.goalSignature = ""; renderGoal(); }
});
$("#goalEdit").addEventListener("click", () => {
  state.goalEditing = true;
  state.goalSignature = "";
  $("#goalDock").open = true;
  renderGoal();
  requestAnimationFrame(() => { const input = $("#goalEditInput"); input.focus(); input.select(); });
});
$("#goalEditCancel").addEventListener("click", () => { state.goalEditing = false; state.goalSignature = ""; renderGoal(); });
$("#goalEditInput").addEventListener("input", () => {
  const input = $("#goalEditInput");
  input.style.height = "auto";
  input.style.height = `${Math.min(input.scrollHeight, QUEUE_EDIT_MAX_HEIGHT)}px`;
});
const saveGoalEdit = () => {
  const text = $("#goalEditInput").value.trim();
  const current = goalFor();
  if (!text) return;
  if (current && text === current.objective) { state.goalEditing = false; state.goalSignature = ""; renderGoal(); return; }
  runGoalCommand(`/goal edit ${text}`);
};
$("#goalEditSave").addEventListener("click", saveGoalEdit);
$("#goalEditInput").addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); saveGoalEdit(); }
  if (event.key === "Escape") { state.goalEditing = false; state.goalSignature = ""; renderGoal(); }
});
// The control sits inside the strip's <summary>, so its press must not also toggle the
// panel: pausing is one press, not one press and a surprise.
$("#goalPauseResume").addEventListener("click", (event) => {
  event.preventDefault();
  event.stopPropagation();
  const goal = goalFor();
  if (!goal || goal.phase === "complete") return;
  if (goal.phase === "paused") runGoalCommand("/goal resume");
  else runGoalCommand("/goal pause", { stopTurn: true });
});
// Clearing the goal is destructive and the projection vanishes with it, so it takes a second
// press. The button says so in between rather than opening a modal over a widget this small.
// The panel's button and the strip's (there without opening the panel) share it.
function confirmGoalDelete(button, labelNode = null) {
  const rest = () => { button.dataset.confirm = ""; if (labelNode) labelNode.hidden = true; button.title = "Delete the goal"; };
  if (button.dataset.confirm !== "1") {
    button.dataset.confirm = "1";
    if (labelNode) labelNode.hidden = false;
    button.title = "Press again to delete the goal";
    clearTimeout(state.goalDeleteConfirmTimer);
    state.goalDeleteConfirmTimer = setTimeout(rest, 3200);
    return;
  }
  clearTimeout(state.goalDeleteConfirmTimer);
  rest();
  runGoalCommand("/goal clear");
}
$("#goalDelete").addEventListener("click", () => confirmGoalDelete($("#goalDelete"), $("#goalDeleteLabel")));
// Inside the strip's <summary>, so the press must not also toggle the panel.
$("#goalStripDelete").addEventListener("click", (event) => {
  event.preventDefault();
  event.stopPropagation();
  confirmGoalDelete(event.currentTarget);
});
$("#cancelButton").addEventListener("click", () => { stopCurrentTurn().catch(showError); });
$("#historyRetryButton").addEventListener("click", () => { retrySelectedHistory().catch(showError); });
$("#historyOpenHarnessButton").addEventListener("click", () => { if (state.selectedSessionId) window.widget.openHarnessSession(state.selectedSessionId).catch(showError); });
$("#historyNewChatButton").addEventListener("click", () => { createNewSession().catch(showError); });
$("#focusChatButton").addEventListener("click", () => setFocusMode(!state.focusMode));
$("#startHarnessButton").addEventListener("click", startHarnessFromBanner);
$("#harnessConnectButton")?.addEventListener("click", connectHarnessWithUrl);
$("#harnessRestartButton")?.addEventListener("click", restartHarnessFromBanner);
$("#harnessOpenLogButton")?.addEventListener("click", openHarnessLogFromBanner);
window.widget.onHarnessSupervisorState(applyHarnessSupervisorState);
window.widget.getHarnessSupervisorState().then(applyHarnessSupervisorState).catch(() => {});
$("#harnessLaunchUrlInput")?.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    connectHarnessWithUrl();
  }
});
$("#openHarnessButton").addEventListener("click", () => window.widget.openHarness());
$("#openSessionButton").addEventListener("click", () => {
  if (state.selectedSessionId) window.widget.openHarnessSession(state.selectedSessionId);
});
$("#dockButton").addEventListener("click", () => setWindowMode("edge"));
$("#collapseHandle").addEventListener("click", (event) => {
  // Pointer taps are resolved by endFullDrag; keyboard activation still works.
  if (event.detail === 0 || state.platformPresentation?.positionAvailable === false) activateBrandTarget(event.currentTarget);
});
$("#orbRestore").addEventListener("click", (event) => { if (suppressCompactClick) event.preventDefault(); else setWindowMode("full"); });
$("#orbHistoryButton").addEventListener("click", toggleCompactHistory);
$("#orbFeedButton").addEventListener("click", () => {
  const toggle = $("#compactAutoExpandToggle");
  toggle.checked = !state.compactAutoExpand;
  toggle.dispatchEvent(new Event("change"));
});
$("#orbDockButton").addEventListener("click", () => { setWindowMode("edge").catch(showError); });
$("#edgeToOrbButton").addEventListener("click", () => { setEdgePointerActive(false); setWindowMode("orb").catch(showError); });
// The recent-replies panel eases open from a 64 px card to its full height, and the click
// rectangles used to be measured during that move. Rows outside the half-grown panel were
// left out, so their clicks went to the window behind the orb: Quick reply on the first
// row did nothing at all. Whatever settles inside the orb now measures it again.
for (const eventName of ["transitionend", "animationend"]) {
  $("#orbMode").addEventListener(eventName, () => {
    if (state.windowMode === "orb") publishCompactHitAreas();
  });
}
// A notification the pointer rests on stays; it resumes its countdown when the pointer leaves.
$("#orbStatus").addEventListener("mouseenter", pauseCompactNotification);
$("#orbStatus").addEventListener("mouseleave", resumeCompactNotification);
// Reply to a reply where it appeared; a question is answered in its chat, where the card is.
$("#orbStatusAction").addEventListener("click", () => {
  const notification = state.compactNotification;
  if (!notification?.sessionId) return;
  if (notification.kind === "question") openCompactSession(notification.sessionId).then(() => questionDockView.focus()).catch(showError);
  else if (notification.kind === "error") openCompactSession(notification.sessionId).catch(showError);
  else openCompactReply(notification.sessionId);
});
// The recent-replies panel is a glance. Once the pointer has been off the avatar and the
// panel for a moment it folds away by itself - unless a reply is being written in it.
const COMPACT_PANEL_LINGER_MS = 1600;
let compactPanelLeaveTimer = null;
function compactPointerInside() {
  return ["#orbStatus", "#orbHistoryButton", "#orbRestore"].some((selector) => $(selector)?.matches(":hover"));
}
function compactComposing() {
  const input = $("#orbReplyInput");
  return Boolean(state.compactReplyBusy || document.activeElement === input || input?.value.trim());
}
function watchCompactPanelPointer() {
  clearTimeout(compactPanelLeaveTimer);
  if (state.windowMode !== "orb" || !state.compactHistoryOpen || compactComposing() || compactPointerInside()) return;
  compactPanelLeaveTimer = setTimeout(() => {
    if (state.windowMode === "orb" && state.compactHistoryOpen && !compactComposing() && !compactPointerInside()) toggleCompactHistory();
  }, COMPACT_PANEL_LINGER_MS);
}
$("#orbMode").addEventListener("pointerout", watchCompactPanelPointer);
$("#orbMode").addEventListener("pointerover", () => { if (compactPointerInside()) clearTimeout(compactPanelLeaveTimer); });
document.documentElement.addEventListener("pointerleave", watchCompactPanelPointer);
// The fade under the last visible row says "there is more"; at the end of the list it goes.
$("#orbSessionList").addEventListener("scroll", (event) => {
  const list = event.currentTarget;
  list.classList.toggle("at-end", list.scrollTop + list.clientHeight >= list.scrollHeight - 2);
}, { passive: true });
$("#orbStatusCard").addEventListener("click", () => {
  openCompactSession(compactPreviewEntry()?.sessionId).catch(showError);
});
$("#orbReplyForm").addEventListener("submit", (event) => {
  event.preventDefault();
  sendCompactReply().catch(() => {});
});
$("#orbReplyInput").addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    $("#orbReplyForm").requestSubmit();
  }
});
$("#edgeMode").addEventListener("click", (event) => {
  if (suppressCompactClick) event.preventDefault();
  else setWindowMode("full");
});
for (const target of [$("#orbMode"), $("#edgeMode")]) {
  target.addEventListener("pointerdown", beginCompactDrag);
  target.addEventListener("pointermove", moveCompactDrag);
  target.addEventListener("pointerup", endCompactDrag);
  target.addEventListener("pointercancel", endCompactDrag);
}
// The element a drag started on is display:none the moment the mode changes under it, and
// a hidden element delivers neither pointerup nor pointercancel. The window still does, so
// it carries the end of any gesture its own element can no longer finish. Both handlers
// ignore a pointerId they do not own, so this never ends someone else's drag.
for (const eventName of ["pointerup", "pointercancel"]) {
  window.addEventListener(eventName, (event) => {
    if (compactDrag) endCompactDrag(event);
    if (fullDrag) endFullDrag(event);
  }, true);
}
document.addEventListener("mousemove", updateEdgePointerHit, true);
document.addEventListener("mouseleave", () => {
  if (!compactDrag) setEdgePointerActive(false);
});
window.addEventListener("blur", () => {
  if (!compactDrag) setEdgePointerActive(false);
});
// Coming to the widget from the keyboard (Alt+Tab, the taskbar, a shortcut) lands in the
// message field, ready to type. A click chooses its own focus, so an activation that arrives
// with a pointer press is left alone; so is a field the user was already typing in, and any
// open menu, settings or question.
let lastPointerDownAt = 0;
document.addEventListener("pointerdown", () => { lastPointerDownAt = performance.now(); }, true);
function focusComposerOnActivation() {
  // A capture run never moves the focus by itself: which of its windows the system happened
  // to activate would decide what the picture shows.
  if (state.windowMode !== "full" || state.tab !== "chat" || document.body.classList.contains("screenshot-static")) return false;
  if (performance.now() - lastPointerDownAt < 400 || !document.hasFocus()) return false;
  if ($("#settingsPanel")?.classList.contains("open") || $(".picker.open") || $("#modelMenu")?.matches(":popover-open")) return false;
  if (!$("#questionDock")?.hidden || $(".deck-confirm") || $(".floating-menu")) return false;
  const active = document.activeElement;
  if (active?.matches?.("input, textarea, select, [contenteditable='true']")) return false;
  const input = $("#messageInput");
  if (!input || input.disabled || !input.offsetParent) return false;
  input.focus({ preventScroll: true });
  return true;
}
window.addEventListener("focus", () => { setTimeout(focusComposerOnActivation, 80); });
// Over a fullscreen game the window does not take the focus when it is clicked, so the game
// stays in front (fullscreen-guard.cjs). Typing needs the keyboard: a press in a text field
// asks the main process for it.
document.addEventListener("pointerdown", (event) => {
  if (document.hasFocus() || event.button !== 0) return;
  if (event.target?.closest?.("textarea, input:not([type='checkbox']):not([type='range']):not([type='button']), [contenteditable='true']")) window.widget.takeKeyboardFocus?.().catch(() => null);
}, true);
$("#keepGamesInFrontToggle").addEventListener("change", async (event) => {
  const toggle = event.currentTarget;
  const requested = toggle.checked;
  try { toggle.checked = await window.widget.setKeepGamesInFront(requested); }
  catch { toggle.checked = !requested; }
});
// In Avatar mode the native resize after the chat button lands a frame or more after the
// click. Rectangles measured before it describe the narrow window, so the close button, now
// elsewhere in a wider one, took no clicks until the pointer left and came back.
window.addEventListener("resize", () => {
  if (state.windowMode === "orb") schedulePublishCompactHitAreas();
  hideChatTooltip();
  resizeMessageInput({ immediate: true });
  resizeCommandMenu();
  syncCrowdedChatState();
  $$(".picker.open").forEach(positionPickerMenu);
});
for (const target of [$(".titlebar"), $("#collapseHandle")]) {
  target.addEventListener("pointerdown", beginFullDrag);
  target.addEventListener("pointermove", moveFullDrag);
  target.addEventListener("pointerup", endFullDrag);
  target.addEventListener("pointercancel", endFullDrag);
}
// Pointer taps are resolved in endFullDrag, because pointer capture on the titlebar
// steals the click. Keyboard activation reports detail 0 and still arrives here.
$("#avatarButton").addEventListener("click", (event) => {
  if (event.detail !== 0 || suppressProjectClick) return;
  setWindowMode("orb");
});
$("#projectLink").addEventListener("click", (event) => {
  if (event.detail !== 0 || suppressProjectClick) return;
  toggleChatList();
});
$("#projectButton").addEventListener("click", () => window.widget.openProject());
$("#settingsButton").addEventListener("click", () => setSettingsOpen(!$("#settingsPanel").classList.contains("open")));
$("#closeSettings").addEventListener("click", () => setSettingsOpen(false));
$("#fontFamilySelect").addEventListener("change", async (event) => {
  const previous = document.body.dataset.font || "inter";
  applyFontFamily(event.currentTarget.value);
  try {
    applyFontFamily(await window.widget.setFontFamily(event.currentTarget.value));
  } catch {
    applyFontFamily(previous);
  }
});
$$('#windowLayerSwitch button').forEach((button) => button.addEventListener("click", async () => {
  if (button.disabled) return;
  const value = await window.widget.setWindowLayer(button.dataset.layer);
  syncPressed($$('#windowLayerSwitch button'), value, "layer");
}));
$("#autoStartToggle").addEventListener("change", updateAutoStartToggle);
$("#solidWindowToggle").addEventListener("change", (event) => { setSurfacePreference("solidWindow", event.currentTarget.checked); });
$("#performanceModeToggle").addEventListener("change", (event) => { setSurfacePreference("performanceMode", event.currentTarget.checked); });
$("#motionEffectsToggle").addEventListener("change", async (event) => {
  const toggle = event.currentTarget;
  const previous = state.motionEffects;
  const requested = applyMotionEffects(toggle.checked);
  toggle.disabled = true;
  try {
    applyMotionEffects(await window.widget.setMotionEffects(requested));
  } catch {
    applyMotionEffects(previous);
  } finally {
    syncMotionClass();
  }
});
$("#showThinkingToggle").addEventListener("change", async (event) => {
  const toggle = event.currentTarget;
  const previous = state.showThinking;
  const requested = applyShowThinking(toggle.checked);
  toggle.disabled = true;
  try {
    applyShowThinking(await window.widget.setShowThinking(requested));
  } catch {
    applyShowThinking(previous);
  } finally {
    toggle.disabled = false;
  }
});
$("#collapseAfterSendToggle").addEventListener("change", async (event) => {
  const toggle = event.currentTarget;
  const previous = state.collapseAfterSend;
  const requested = applyCollapseAfterSend(toggle.checked);
  toggle.disabled = true;
  try {
    applyCollapseAfterSend(await window.widget.setCollapseAfterSend(requested));
  } catch {
    applyCollapseAfterSend(previous);
  } finally {
    toggle.disabled = false;
  }
});
$("#returnToAvatarButton").addEventListener("click", () => returnToAvatar().catch(showError));
$("#petModeToggle").addEventListener("change", async (event) => {
  const toggle = event.currentTarget;
  const previous = state.petMode;
  const requested = applyPetMode(toggle.checked);
  toggle.disabled = true;
  try {
    applyPetMode(await window.widget.setPetMode(requested));
  } catch {
    applyPetMode(previous);
  } finally {
    toggle.disabled = false;
  }
});
window.widget.onPetState?.((pet) => applyPetState(pet));
// DeepSeek Harness: which one Deck follows, its version and its update (harness-panel.js).
// The agent's questions. question-relay.cjs in main held them all along, but nothing here
// ever listened, so every question fell back to "Answer in DSH".
window.widget.onPendingQuestions((list) => applyPendingQuestions(list));
window.widget.onQuestionRelayStatus?.((status) => {
  state.questionRelayStatus = status;
  document.querySelectorAll(".question-handoff-button").forEach(syncQuestionHandoffButton);
});
window.widget.getPendingQuestions().then(applyPendingQuestions).catch(() => {});
// The pointer on the pet or one of its buttons holds it still.
const PET_HOVER_TARGETS = ".orb-avatar, .orb-satellite, .orb-history-button";
function setPetHovered(over) {
  if (over !== petHovered) { petHovered = over; publishPetContext(); }
}
$("#orbMode").addEventListener("pointerover", (event) => setPetHovered(Boolean(event.target.closest?.(PET_HOVER_TARGETS))));
// The pet walked (or fell) out from under a pointer that stayed still. Chromium keeps the old
// :hover until the mouse moves, and the satellites and the stroked face stayed up while it
// walked off; main sees the pointer is off it, and until the mouse moves the hover is void.
window.widget.onCompactPointerAway?.(() => {
  document.body.classList.add("pointer-away");
  setPetHovered(false);
});
document.addEventListener("pointermove", (event) => {
  if (!document.body.classList.contains("pointer-away")) return;
  document.body.classList.remove("pointer-away");
  setPetHovered(Boolean(event.target.closest?.(PET_HOVER_TARGETS)));
}, { passive: true });
$("#orbMode").addEventListener("pointerleave", () => { if (petHovered) { petHovered = false; publishPetContext(); } });
$("#orbRestore").addEventListener("pointermove", strokePet);
$("#compactAutoExpandToggle").addEventListener("change", async (event) => {
  const toggle = event.currentTarget;
  const previous = state.compactAutoExpand;
  const requested = applyCompactAutoExpand(toggle.checked);
  toggle.disabled = true;
  try {
    applyCompactAutoExpand(await window.widget.setCompactAutoExpand(requested));
  } catch {
    applyCompactAutoExpand(previous);
  } finally {
    toggle.disabled = false;
  }
});
$$('[data-hotkey-action]').forEach((input) => {
  input.addEventListener("focus", () => setHotkeyStatus("Press a new combination · Esc cancels"));
  input.addEventListener("keydown", async (event) => {
    // Tab leaves the field. Capturing it bound the Tab key itself as a global shortcut for
    // the whole desktop, and the field's own preventDefault then left the keyboard with no
    // way out of it at all.
    if (event.key === "Tab" && !event.ctrlKey && !event.metaKey && !event.altKey) return;
    event.preventDefault();
    event.stopPropagation();
    if (event.key === "Escape") {
      renderHotkeys();
      setHotkeyStatus("Canceled");
      input.blur();
      return;
    }
    const accelerator = shortcutFromKeyboardEvent(event);
    if (!accelerator) {
      setHotkeyStatus("Include one supported key", true);
      return;
    }
    input.value = accelerator;
    if (await updateHotkey(input.dataset.hotkeyAction, { enabled: true, accelerator })) input.blur();
  });
});
$$('[data-hotkey-enabled]').forEach((toggle) => toggle.addEventListener("change", async () => {
  const action = toggle.dataset.hotkeyEnabled;
  const current = state.hotkeys[action];
  await updateHotkey(action, { enabled: toggle.checked, accelerator: current?.accelerator });
}));
$("#resetHotkeysButton").addEventListener("click", async () => {
  const result = await window.widget.resetHotkeys();
  if (result?.ok) {
    renderHotkeys(result.hotkeys);
    setHotkeyStatus("Defaults restored");
  } else {
    setHotkeyStatus(result?.error?.message || "Could not restore shortcuts", true);
  }
});
$("#opacityRange").addEventListener("input", async (event) => {
  if (event.currentTarget.disabled) return;
  const percent = Number(event.target.value);
  $("#opacityValue").textContent = `${percent}%`;
  await window.widget.setOpacity(percent / 100);
});
$("#glowRange").addEventListener("input", async (event) => {
  const intensity = applyGlowIntensity(Number(event.target.value) / 100);
  await window.widget.setGlowIntensity(intensity);
});
$("#fontScaleRange").addEventListener("input", async (event) => {
  const scale = applyFontScale(Number(event.target.value) / 100);
  try { await window.widget.setFontScale(scale); }
  catch { showToast("Could not save text size", "alert"); }
});
$("#textOpacityRange")?.addEventListener("input", async (event) => {
  const sequence = ++textOpacitySaveSequence;
  const opacity = applyTextOpacity(Number(event.target.value) / 100);
  try {
    await window.widget.setTextOpacity(opacity);
    if (sequence === textOpacitySaveSequence) confirmedTextOpacity = opacity;
  } catch {
    if (sequence === textOpacitySaveSequence) applyTextOpacity(confirmedTextOpacity);
  }
});
$("#backgroundOpacityRange")?.addEventListener("input", async (event) => {
  const sequence = ++backgroundOpacitySaveSequence;
  const opacity = applyBackgroundOpacity(Number(event.target.value) / 100);
  try {
    await window.widget.setBackgroundOpacity(opacity);
    if (sequence === backgroundOpacitySaveSequence) confirmedBackgroundOpacity = opacity;
  } catch {
    if (sequence === backgroundOpacitySaveSequence) applyBackgroundOpacity(confirmedBackgroundOpacity);
  }
});
$$('#sizeSwitch button').forEach((button) => button.addEventListener("click", async () => {
  const value = await window.widget.setSize(button.dataset.size);
  syncPressed($$('#sizeSwitch button'), value, "size");
}));
$("#checkUpdateButton").addEventListener("click", () => runUpdateAction("check"));
$("#installUpdateButton").addEventListener("click", () => runUpdateAction("install"));
$("#headerUpdateButton").addEventListener("click", () => runUpdateAction("install"));

let dragDepth = 0;
// Only files dragged in from outside are something to drop. A drag that began inside the
// widget (text pulled out of the conversation) lit the "drop files" frame over the chat.
const draggingFiles = (event) => [...(event.dataTransfer?.types || [])].includes("Files");
document.addEventListener("dragenter", (event) => {
  event.preventDefault();
  if (!draggingFiles(event)) return;
  dragDepth += 1;
  if (state.tab === "chat") $("#chatPanel").classList.add("dragging");
});
document.addEventListener("dragover", (event) => event.preventDefault());
// Holding a button or a slider for a second turned into a drag of the widget's own pixels:
// the DeepSeek logo in its button, or the label text a slider press had selected. The frame
// that takes files lit up as if that image were being dropped back in. Only the conversation
// and the composer hold text worth dragging into another app.
document.addEventListener("dragstart", (event) => {
  const node = event.target?.nodeType === Node.TEXT_NODE ? event.target.parentElement : event.target;
  if (!node?.closest?.("#messages, #messageInput")) event.preventDefault();
});
document.addEventListener("dragleave", (event) => {
  event.preventDefault();
  if (!draggingFiles(event)) return;
  dragDepth = Math.max(0, dragDepth - 1);
  if (dragDepth === 0) $("#chatPanel").classList.remove("dragging");
});
document.addEventListener("drop", async (event) => {
  event.preventDefault();
  dragDepth = 0;
  $("#chatPanel").classList.remove("dragging");
  if (state.tab !== "chat") return;
  try {
    const paths = [...event.dataTransfer.files].map((file) => window.widget.pathForFile(file)).filter(Boolean);
    addAttachments(await window.widget.prepareFiles(paths));
  } catch (error) {
    showError(error);
    setAvatar("error", "attachment error");
  }
});

window.widget.onWindowMode((mode) => applyAuthoritativeWindowMode(mode));
window.widget.onFirstVisible(playFirstVisibleEntry);
window.widget.onCompactSide((side) => applyCompactSide(side));
window.widget.onQueueUpdate(({ sessionId, items, revision }) => {
  if (!sessionId) return;
  applyQueueSnapshot(sessionId, items, revision);
});
window.widget.onLiveEvent((payload) => { handleLiveEvent(payload).catch(showError); });
window.widget.onHotkeyAction((action) => {
  if (action === "newSession") createNewSession();
  else if (action === "toggleFocusChat") setFocusMode(!state.focusMode);
  else if (action === "captureDisplaySend") void captureAndSendScreenshot();
  else if (action === "captureStarted:display" || action === "captureStarted:region") showCaptureProgress(action.slice(15));
});
window.widget.onHotkeyError((error) => setHotkeyStatus(error?.message || "Shortcut failed", true));
window.widget.onScreenshotCaptured((result) => {
  try { handleScreenshotResult(result); } catch (error) { showError(error); }
});
window.widget.onUpdateState((value) => renderUpdateState(value));
window.widget.onGameBarSelectSession((sessionId) => { selectSession(sessionId, true).catch(showError); });
window.widget.onEdgeBounce(() => {
  const edge = $("#edgeMode");
  edge.classList.remove("bounce");
  void edge.offsetWidth;
  edge.classList.add("bounce");
});
state.preferencesReadyPromise = hydratePreferences();
window.widget.getAppInfo().then((info) => {
  state.appVersion = info.version;
  $("#versionLabel").textContent = `v${info.version}`;
  $("#projectButton").title = `Open NeoXider/neoxider-agent-deck v${info.version} on GitHub`;
  $("#updateVersion").textContent = `Current v${info.version}`;
});
window.widget.getUpdateState().then((value) => renderUpdateState(value)).catch(() => {});

const launchParams = new URLSearchParams(location.search);
const requestedTab = launchParams.get("screenshotTab");
const screenshotFixture = launchParams.get("screenshotFixture");
if (launchParams.get("screenshotStatic")) document.body.classList.add("screenshot-static");
const screenshotBackdrop = launchParams.get("screenshotBackdrop");
if (["black", "white", "checkerboard"].includes(screenshotBackdrop)) document.body.classList.add(`screenshot-backdrop-${screenshotBackdrop}`);
if (requestedTab === "chat") setTab("chat");
setAvatar("idle");
renderNotifications();
renderAttachments();
renderTodos();
renderQueuedPrompts();
resizeMessageInput({ immediate: true });
// A hidden widget still has to notice a finished turn, so polling never stops —
// it just slows down instead of hitting Harness every 2.5s behind a minimized window.
const POLL_INTERVAL_VISIBLE = 2500;
const POLL_INTERVAL_HIDDEN = 10000;

function schedulePolling() {
  if (state.pollTimer) clearInterval(state.pollTimer);
  const interval = document.hidden ? POLL_INTERVAL_HIDDEN : POLL_INTERVAL_VISIBLE;
  state.pollInterval = interval;
  state.pollTimer = setInterval(refresh, interval);
}

if (!screenshotFixture) {
  refresh();
  schedulePolling();
  document.addEventListener("visibilitychange", () => {
    schedulePolling();
    if (!document.hidden) refresh();
  });
}

if (screenshotFixture) {
  setTimeout(async () => {
    if (screenshotFixture === "empty-chat") {
      setTab("chat");
      state.dashboard = { harness: true, sessions: [] };
      state.selectedSessionId = null;
      renderSessions();
      renderSessionToolbar();
      renderContext();
      renderMessages([]);
    } else if (["edge-idle", "edge-hover"].includes(screenshotFixture)) {
      setAvatar("idle", "");
      setActivity(null);
      state.dashboard = { harness: true, sessions: [] };
      if (screenshotFixture === "edge-hover") {
      $("#edgeMode").classList.add("edge-hit-active");
      }
    } else if (["offline", "offline-agents", "focus-offline"].includes(screenshotFixture)) {
      setTab("chat");
      if (screenshotFixture === "focus-offline") setFocusMode(true);
      state.dashboard = { harness: false, sessions: [] };
      state.harnessOffline = true;
      document.body.classList.add("harness-offline");
      state.selectedSessionId = null;
      if (state.focusMode) setFocusMode(false);
      $("#offlineBanner").classList.add("show");
      setAvatar("offline");
      syncCompactStatus();
      renderSessions();
      renderSessionToolbar();
      renderContext();
      renderMessages([]);
      if (screenshotFixture === "offline-agents") setTab("agents");
    } else if (["harness-crash", "harness-crash-gave-up"].includes(screenshotFixture)) {
      setTab("chat");
      state.dashboard = { harness: false, sessions: [] };
      state.harnessOffline = true;
      document.body.classList.add("harness-offline");
      setAvatar("offline");
      renderMessages([]);
      applyHarnessSupervisorState({
        status: screenshotFixture === "harness-crash" ? "scheduled" : "gave-up", exitText: "exit code 0xC0000409",
        restartAt: Date.now() + 9500, lastError: "", tail: ["dsh: fatal uncaught exception: RangeError: Invalid string length", "[deck] Harness exited (code 3221226505)"],
      });
    } else if (screenshotFixture === "engine-crash") {
      setTab("chat");
      state.dashboard = { harness: true, sessions: [{ sessionId: "demo-engine", title: "Parser refactor", running: false, projections: { values: { contextPressure: { projectedTokens: 153489, contextWindow: 262144 } } }, subagents: [] }] };
      state.selectedSessionId = "demo-engine";
      renderSessionToolbar();
      renderContext();
      renderMessages([
        { role: "user", text: "Refactor the parser and keep the public API." },
        { role: "error", seq: 2, text: "the engine stopped unexpectedly (exit code 3221226505); the next request restarts it" },
      ]);
    } else if (screenshotFixture === "overview") {
      setTab("agents");
      state.dashboard = {
        harness: true,
        sessions: [
          { sessionId: "demo-active", title: "NeuralNetLab experiment", running: true, state: "working", projections: { values: { contextPressure: { projectedTokens: 32768, contextWindow: 131072 } } }, subagents: [{ kind: "child", activity: "running" }, { kind: "child", activity: "idle" }] },
          { sessionId: "demo-unity", title: "Unity gameplay pass", running: false, state: "idle", projections: { values: { contextPressure: { projectedTokens: 11800, contextWindow: 65536 } } }, subagents: [] },
          { sessionId: "demo-review", title: "Release verification", running: false, state: "error", projections: { values: {} }, subagents: [{ kind: "child", activity: "idle" }] },
        ],
      };
      state.selectedSessionId = "demo-active";
      renderSessions();
    } else if (["workspace-groups", "workspace-groups-chat"].includes(screenshotFixture)) {
      if (screenshotFixture === "workspace-groups-chat") setTab("chat");
      const workspace = {
        workspaceId: "workspace-neoxider",
        title: "NeoXider Widget",
        path: "C:\\AI\\work\\neoxider-agent-deck",
        sessionIds: ["grouped-active", "grouped-review"],
      };
      state.dashboard = {
        harness: true,
        workspaces: [workspace],
        archivedSessionIds: [],
        sessions: [
          { sessionId: "grouped-active", title: "Compact widget polish", running: true, state: "working", projections: { values: {} }, subagents: [] },
          { sessionId: "grouped-review", title: "Release review", running: false, state: "idle", projections: { values: {} }, subagents: [] },
          { sessionId: "ungrouped-notes", title: "Ungrouped notes", running: false, state: "idle", projections: { values: {} }, subagents: [] },
        ],
      };
      state.workspaces = [workspace];
      state.selectedSessionId = "ungrouped-notes";
      state.modelCatalog = {
        current: { provider: "lmstudio", model: "qwen3.8-27b-unleashed", reasoningEffort: "medium" },
        groups: [{ id: "lmstudio", name: "LM Studio", models: [{ id: "qwen3.8-27b-unleashed", name: "Qwen 3.8 27B", reasoning: { defaultEffort: "medium", efforts: [{ id: "medium", name: "Medium" }] } }] }],
      };
      state.modelLoadState = "ready";
      state.pendingSelection = state.modelCatalog.current;
      renderModels();
      state.collapsedSessionGroupKeys.clear();
      if (screenshotFixture === "workspace-groups") state.collapsedSessionGroupKeys.add("workspace:workspace-neoxider");
      state.sessionListSignature = "";
      renderSessions();
      renderSessionToolbar();
      if (screenshotFixture === "workspace-groups-chat") {
        clearTimeout(state.transientActivityTimer);
        setActivity(null);
        setAvatar("idle", "ready");
        renderMessages([{ role: "assistant", text: "Choose a session or start one inside a Harness workspace." }]);
      } else {
        setTab("agents");
      }
    } else if (["small-chat", "composer-single-line", "composer-multiline", "composer-typing-end"].includes(screenshotFixture)) {
      setTab("chat");
      state.dashboard = { harness: true, sessions: [{ sessionId: "demo-small", title: "Compact chat", running: false, projections: { values: { contextPressure: { projectedTokens: 4200, contextWindow: 65536 } } }, subagents: [] }] };
      state.selectedSessionId = "demo-small";
      renderSessionToolbar();
      renderContext();
      renderMessages([{ role: "assistant", text: "Ready for the next task." }]);
      const input = $("#messageInput");
      input.value = ["composer-multiline", "composer-typing-end"].includes(screenshotFixture)
        ? Array.from({ length: 24 }, (_, index) => `Line ${index + 1}: keep the growing composer readable.`).join("\n")
        : "";
      resizeMessageInput({ immediate: true });
      if (screenshotFixture === "composer-typing-end") {
        // Typing at the end of a long message: the browser follows the caret's line only, short
        // of the bottom padding, and the next resize used to snap the box back a line.
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
        input.scrollTop = input.scrollHeight - input.clientHeight - 7;
        input.value += " The last words typed.";
        input.setSelectionRange(input.value.length, input.value.length);
        resizeMessageInput({ immediate: true });
      }
    } else if (["chat", "focus-chat"].includes(screenshotFixture)) {
      setTab("chat");
      state.dashboard = { harness: true, sessions: [{ sessionId: "demo-chat", title: "Release verification", running: false, projections: { values: { contextPressure: { projectedTokens: 55296, contextWindow: 131072 } } }, subagents: [] }] };
      state.selectedSessionId = "demo-chat";
      renderSessionToolbar();
      renderContext();
      renderMessages([
        { role: "user", text: "Verify the compact widget and summarize the result." },
        { role: "assistant", text: "All checks passed.", html: "<p><strong>All checks passed.</strong></p><ul><li>No clipped controls</li><li>Markdown and tool calls render correctly</li><li>Compact modes snap to screen edges</li></ul>" },
      ]);
      if (screenshotFixture === "focus-chat") setFocusMode(true);
    } else if (["reasoning-deep", "reasoning-peak", "reasoning-qwen-high", "reasoning-qwen-peak", "reasoning-qwen-high-cyberpunk", "reasoning-qwen-peak-cyberpunk"].includes(screenshotFixture)) {
      setTab("chat");
      const qwenFixture = screenshotFixture.startsWith("reasoning-qwen");
      if (screenshotFixture.endsWith("-cyberpunk")) document.body.dataset.design = "cyberpunk";
      const reasoningEffort = qwenFixture ? (screenshotFixture.includes("-high") ? "high" : "xhigh") : (screenshotFixture === "reasoning-deep" ? "xhigh" : "ultra");
      const modelId = qwenFixture ? "qwen3.8-27b-heretic-gsq-rco" : "gpt-6-sol";
      const efforts = qwenFixture
        ? [{ id: "off", name: "Off" }, { id: "medium", name: "Medium" }, { id: "high", name: "High" }, { id: "xhigh", name: "Xhigh" }]
        : [{ id: "low", name: "Low" }, { id: "medium", name: "Medium" }, { id: "high", name: "High" }, { id: "xhigh", name: "Very high" }, { id: "ultra", name: "Ultra" }];
      state.modelCatalog = {
        current: { provider: qwenFixture ? "lmstudio" : "openai", model: modelId, reasoningEffort },
        groups: [{ id: qwenFixture ? "lmstudio" : "openai", name: qwenFixture ? "LM Studio" : "OpenAI", models: [{ id: modelId, name: qwenFixture ? "Qwen 3.8 27B" : "GPT-6 Sol", reasoning: { defaultEffort: "medium", efforts } }] }],
      };
      state.modelLoadState = "ready";
      state.pendingSelection = state.modelCatalog.current;
      renderModels();
      togglePicker($("#reasoningButton"));
    } else if (["model", "model-collapsed", "model-closed", "model-controls-open"].includes(screenshotFixture)) {
      setTab("chat");
      state.modelCatalog = {
        current: { provider: "lmstudio", model: "qwen3.5-9b", reasoningEffort: "medium" },
        groups: [
          { id: "lmstudio", name: "LM Studio", models: [{ id: "qwen3.5-9b", name: "Qwen 3.5 9B", reasoning: { defaultEffort: "medium", efforts: [{ id: "low", name: "Low" }, { id: "medium", name: "Medium" }, { id: "high", name: "High" }] } }, { id: "deepseek-r1", name: "DeepSeek R1 Distill" }] },
          { id: "deepseek", name: "DeepSeek", models: [{ id: "deepseek-chat", name: "DeepSeek Chat" }, { id: "deepseek-reasoner", name: "DeepSeek Reasoner" }] },
          { id: "openai", name: "OpenAI", models: [{ id: "gpt-5.6", name: "GPT-5.6" }, { id: "gpt-5.6-codex", name: "GPT-5.6 Codex" }] },
        ],
      };
      state.modelLoadState = "ready";
      state.pendingSelection = state.modelCatalog.current;
      if (screenshotFixture === "model") for (const group of state.modelCatalog.groups) savedModelProviderExpansion().add(group.id);
      renderModels();
      if (["model", "model-collapsed"].includes(screenshotFixture)) {
        openModelPicker();
      }
    } else if (screenshotFixture === "model-empty") {
      setTab("chat");
      state.modelCatalog = { current: null, groups: [], failures: [] };
      state.modelLoadState = "ready";
      renderModels();
      openModelPicker();
    } else if (screenshotFixture === "model-error") {
      setTab("chat");
      state.modelCatalog = { current: null, groups: [], failures: ["No models loaded"] };
      state.modelLoadState = "error";
      renderModels();
      renderMessages([
        { role: "assistant", text: "400: No models loaded" },
        { role: "error", text: "400: No models loaded" },
      ]);
    } else if (["commands", "focus-commands"].includes(screenshotFixture)) {
      setTab("chat");
      state.dashboard = { harness: true, sessions: [{ sessionId: "demo-commands", title: "Command palette", running: false, projections: { values: { contextPressure: { projectedTokens: 22000, contextWindow: 131072 } } }, subagents: [] }] };
      state.selectedSessionId = "demo-commands";
      state.commandCatalog = [
        { name: "compact", description: "Compact older conversation history" },
        { name: "export", description: "Download this Session log as a ZIP archive" },
        { name: "feedback", description: "Record feedback about this session", input: { hint: "<text>" } },
        { name: "goal", description: "Set or view the goal for a long-running task", input: { hint: "[<objective>|clear|edit <objective>|pause|resume]" } },
        { name: "permission", description: "Switch the permission preset", input: { hint: "<preset>" } },
        { name: "plan", description: "Enter or leave plan mode", input: { hint: "[off|message]" } },
      ];
      renderSessionToolbar();
      renderContext();
      $("#messageInput").value = "/";
      if (screenshotFixture === "focus-commands") setFocusMode(true);
      renderCommands("");
      setCommandMenuOpen(true);
    } else if (screenshotFixture === "crowded-chat") {
      setTab("chat");
      state.dashboard = { harness: true, sessions: [{ sessionId: "demo-crowded", title: "Crowded compact chat", running: true, state: "working", projections: { values: { todos: [
        { content: "Inspect the compact panel", status: "completed" },
        { content: "Verify the combined budget", status: "in_progress" },
        { content: "Capture the final evidence", status: "pending" },
      ] } }, subagents: [] }] };
      state.selectedSessionId = "demo-crowded";
      state.runningSessionIds = new Set(["demo-crowded"]);
      state.showThinking = true;
      $("#showThinkingToggle").checked = true;
      state.todoExpandedSessionIds.add("demo-crowded");
      state.queuedPromptsBySession.set("demo-crowded", [
        { id: "crowded-queue-1", placement: "queued", text: "Run the remaining visual checks.", preview: "Run the remaining visual checks." },
        { id: "crowded-queue-2", placement: "queued", text: "Summarize the compact result.", preview: "Summarize the compact result." },
      ]);
      state.pendingAttachments = [{ kind: "file", name: "compact-evidence.txt", path: "C:\\fixture\\compact-evidence.txt" }];
      renderSessionToolbar();
      renderContext();
      renderTodos();
      renderQueuedPrompts();
      renderAttachments();
      renderMessages(Array.from({ length: 6 }, (_, index) => ({
        role: index % 2 ? "user" : "assistant",
        text: index === 0 ? "Short message remains visible." : `Compact history message ${index + 1}.`,
      })));
      setActivity({ active: true, kind: "thinking", label: "Thinking", text: "Checking the compact layout budget…" });
      state.messagesStickToBottom = false; // This fixture deliberately inspects the first row.
      $("#messages").scrollTop = 0;
    } else if (screenshotFixture === "todo") {
      setTab("chat");
      state.dashboard = { harness: true, sessions: [{ sessionId: "demo-todo", title: "Release verification", running: true, state: "working", projections: { values: { todos: [
        { content: "Inspect the current session", status: "completed" },
        { content: "Verify live streaming and tools", status: "in_progress" },
        { content: "Build the Windows release", status: "pending" },
      ] } }, subagents: [] }] };
      state.selectedSessionId = "demo-todo";
      state.todoExpandedSessionIds.add("demo-todo");
      renderSessionToolbar();
      renderTodos();
      renderMessages([{ role: "assistant", text: "The current plan stays compact above the conversation." }]);
    } else if (screenshotFixture === "goal-result") {
      setTab("chat");
      renderMessages([
        { role: "user", text: "/goal" },
        { role: "command", command: "goal", text: "Status: active\nObjective: Ship the verified NeoXider Agent Deck release\nRounds: 3/4\nActivation: manual" },
      ]);
    } else if (screenshotFixture === "queued-message") {
      setTab("chat");
      state.dashboard = { harness: true, sessions: [{ sessionId: "demo-queue", title: "Long-running agent", running: true, projections: { values: { contextPressure: { projectedTokens: 64120, contextWindow: 131072 } } }, subagents: [] }] };
      state.selectedSessionId = "demo-queue";
      state.runningSessionIds = new Set(["demo-queue"]);
      $("#chatForm").classList.add("has-running");
      $("#cancelButton").hidden = false;
      renderMessages([{ role: "assistant", text: "The current turn is still running…" }]);
      state.queuedPromptsBySession.set("demo-queue", [
        { id: "queue-1", placement: "queued", text: "After this, run the UI verification.", preview: "After this, run the UI verification." },
        { id: "queue-2", placement: "queued", text: "Then summarize only the failures.", preview: "Then summarize only the failures." },
      ]);
      renderQueuedPrompts();
    } else if (["goal-collapsed", "goal-expanded", "goal-paused"].includes(screenshotFixture)) {
      setTab("chat");
      const paused = screenshotFixture === "goal-paused";
      const goal = {
        goal: {
          id: "goal-demo", revision: 12,
          objective: "Reach the checkout flow, apply the launch coupon, and confirm the order total updates before payment. Keep a note of every step that needed a retry.",
          phase: paused ? "paused" : "active",
          maxGoalRounds: 12,
        },
        roundsStarted: 4,
      };
      state.dashboard = { harness: true, sessions: [{ sessionId: "demo-goal", title: "Long-running agent", running: true, state: "working", projections: { values: { goal } }, subagents: [] }] };
      state.selectedSessionId = "demo-goal";
      state.runningSessionIds = new Set(["demo-goal"]);
      renderMessages([{ role: "user", text: "/goal" }, { role: "assistant", text: "Working on the goal." }]);
      renderGoal();
      if (screenshotFixture !== "goal-collapsed") $("#goalDock").open = true;
    } else if (["message-marks", "mark-jump", "message-rail-long", "message-rail-preview"].includes(screenshotFixture)) {
      // A conversation long enough to scroll, so the rail has somewhere to put marks.
      setTab("chat");
      state.dashboard = { harness: true, sessions: [{ sessionId: "demo-marks", title: "Long conversation", running: false, projections: { values: {} }, subagents: [] }] };
      state.selectedSessionId = "demo-marks";
      const history = [];
      const turns = screenshotFixture === "message-rail-long" ? 1200 : 5;
      for (let turn = 1; turn <= turns; turn += 1) {
        history.push({ role: "user", text: `Question ${turn}: what did the last run report?` });
        history.push({ role: "assistant", text: `Answer ${turn}. ${"The agent explains the result at some length so the log has to scroll. ".repeat(3)}` });
      }
      renderMessages(history);
      $("#messages").scrollTop = screenshotFixture === "message-rail-long" ? $("#messages").scrollHeight : 0;
      state.messagesStickToBottom = screenshotFixture === "message-rail-long";
      syncMessageMagnet();
      renderMessageMarks();
      updateScrollLatestButton();
      if (screenshotFixture === "mark-jump") {
        // The reported failure: press a mark, then let the poll rebuild the log right on
        // top of the jump. Without the pin the rebuild restores the offset it captured
        // mid-flight and the press looks like it did nothing.
        // An early message, so the jump is a real move rather than a scroll that clamps
        // at the bottom of the log and proves nothing.
        const target = 1;
        window.__markJump = { target };
        $$("#messageMarks .message-mark")[target].click();
        renderMessages(history);
        paintLiveAssistant();
      }
    } else if (["queued-long", "queued-editing"].includes(screenshotFixture)) {
      // The reported case: a queued background job whose command is far longer than the
      // one-line row, opened so the whole of it can be read.
      const command = "background job pwsh-4 (pwsh: Set-Location D:\\Git\\web-search-neo; npm run build -- --profile release --target win-x64; if ($LASTEXITCODE -eq 0) { npm run verify -- --suite full --reporter json > artifacts/verify.json })";
      setTab("chat");
      state.dashboard = { harness: true, sessions: [{ sessionId: "demo-queue-long", title: "Long-running agent", running: true, projections: { values: {} }, subagents: [] }] };
      state.selectedSessionId = "demo-queue-long";
      state.runningSessionIds = new Set(["demo-queue-long"]);
      $("#chatForm").classList.add("has-running");
      $("#cancelButton").hidden = false;
      renderMessages([{ role: "assistant", text: "The current turn is still running…" }]);
      state.queuedPromptsBySession.set("demo-queue-long", [
        { id: "queue-long-1", placement: "queued", text: command, preview: command },
        { id: "queue-long-2", placement: "queued", text: "Then summarize only the failures.", preview: "Then summarize only the failures." },
      ]);
      if (screenshotFixture === "queued-editing") {
        state.queueEditingId = "queue-long-1";
        state.queueEditingSessionId = "demo-queue-long";
      } else {
        state.queueExpandedId = "queue-long-1";
        state.queueExpandedSessionId = "demo-queue-long";
      }
      renderQueuedPrompts();
    } else if (screenshotFixture === "live-stream") {
      setTab("chat");
      state.dashboard = { harness: true, sessions: [{ sessionId: "demo-live", title: "Streaming response", running: true, state: "working", projections: { values: {} }, subagents: [] }] };
      state.selectedSessionId = "demo-live";
      state.currentMessages = [{ role: "user", text: "Show me the verified result." }];
      state.liveStreamsBySession.set("demo-live", { text: "The response grows inside this assistant bubble while Harness is still generating it…", reasoning: "", lastSeq: 4 });
      setActivity({ active: true, kind: "writing", label: "Writing", text: "The response grows inside this assistant bubble while Harness is still generating it…" });
      renderMessages(state.currentMessages);
    } else if (screenshotFixture === "history-loading") {
      // A session just chosen, its history still on its way: a skeleton, not a wrong claim.
      setTab("chat");
      state.dashboard = { harness: true, sessions: [{ sessionId: "demo-loading", title: "Loading session", running: false, projections: { values: {} }, subagents: [] }] };
      state.selectedSessionId = "demo-loading";
      state.historyPendingSessionId = "demo-loading";
      renderSessionToolbar();
      renderMessages([]);
    } else if (screenshotFixture === "toast") {
      setTab("chat");
      state.selectedSessionId = "demo-toast";
      renderMessages([
        { role: "user", text: "Copy the summary for the release notes." },
        { role: "assistant", text: "Done — the summary is ready to paste.", html: "<p>Done — the summary is ready to paste.</p>" },
      ]);
      showToast("Copied to clipboard", "check", { duration: 60000 });
    } else if (screenshotFixture === "bubble-actions") {
      // Hover cannot be staged in a capture, so the actions are pinned open on one bubble
      // of each kind: copy on the answer, copy and reuse on the question.
      setTab("chat");
      state.selectedSessionId = "demo-actions";
      renderMessages([
        { role: "user", text: "Which suites ran in the last verification pass?" },
        { role: "assistant", text: "Unit, visual and packaged-launch.", html: "<p><strong>Unit</strong>, <strong>visual</strong> and <strong>packaged-launch</strong> — all three passed.</p>" },
      ]);
      $$("#messages .bubble").forEach((bubble) => bubble.classList.add("actions-visible"));
    } else if (screenshotFixture === "live-markdown") {
      // The answer is formatted while it streams: a heading, emphasis and a list arrive as
      // Markdown and are drawn as such, with the caret inside the last line.
      setTab("chat");
      state.dashboard = { harness: true, sessions: [{ sessionId: "demo-live-md", title: "Streaming Markdown", running: true, state: "working", projections: { values: {} }, subagents: [] }] };
      state.selectedSessionId = "demo-live-md";
      state.currentMessages = [{ role: "user", text: "Summarize the verification run." }];
      state.liveStreamsBySession.set("demo-live-md", { text: "### Verification\n\nAll **three** suites passed:\n\n- unit tests\n- visual smoke\n- packaged launch", reasoning: "", lastSeq: 9 });
      setActivity({ active: true, kind: "writing", label: "Writing", text: "All three suites passed" });
      renderMessages(state.currentMessages);
    } else if (screenshotFixture === "composer-recall") {
      // Two messages sent, an empty composer, one press of the up arrow.
      setTab("chat");
      state.selectedSessionId = "demo-recall";
      renderMessages([
        { role: "user", text: "Run the visual suite." },
        { role: "assistant", text: "85 cases passed." },
        { role: "user", text: "Now re-render the cover." },
        { role: "assistant", text: "Cover rendered at 1672 by 941." },
      ]);
      rememberSentMessage("demo-recall", "Run the visual suite.");
      rememberSentMessage("demo-recall", "Now re-render the cover.");
      const input = $("#messageInput");
      input.focus();
      input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true, cancelable: true }));
    } else if (screenshotFixture === "strip-easing") {
      // Motion left on. A log long enough to scroll follows its end; half a second later the
      // plan strip opens under it. The trace records the log's height and its distance from
      // the bottom every time its size changes - the app's own observer runs first, so what
      // is recorded is what the anchor left behind on that frame.
      setTab("chat");
      state.dashboard = { harness: true, sessions: [{ sessionId: "demo-easing", title: "Easing", running: false, projections: { values: {} }, subagents: [] }] };
      state.selectedSessionId = "demo-easing";
      renderSessionToolbar();
      renderMessages(Array.from({ length: 16 }, (_, index) => ({ role: index % 2 ? "assistant" : "user", text: `Message ${index + 1}: the log is long enough to scroll and is following its end.` })));
      const trace = [];
      window.__stripTrace = trace;
      new ResizeObserver(() => {
        const root = $("#messages");
        trace.push({ height: Math.round(root.clientHeight), gap: Math.round(root.scrollHeight - root.scrollTop - root.clientHeight) });
      }).observe($("#messages"));
      setTimeout(() => {
        state.dashboard.sessions[0].projections = { values: { todos: [
          { content: "Inspect the current session", status: "completed" },
          { content: "Verify live streaming and tools", status: "in_progress" },
          { content: "Build the Windows release", status: "pending" },
        ] } };
        state.todoExpandedSessionIds.add("demo-easing");
        renderTodos();
      }, 500);
    } else if (screenshotFixture === "scroll-away") {
      setTab("chat");
      state.selectedSessionId = "demo-scroll";
      const messages = Array.from({ length: 22 }, (_, index) => ({ role: index % 2 ? "assistant" : "user", text: `Earlier message ${index + 1}: scroll position must remain under user control.` }));
      renderMessages(messages);
      state.messagesStickToBottom = false;
      $("#messages").scrollTop = 0;
      state.unseenMessages = 1;
      updateScrollLatestButton();
    } else if (["glow-settings", "design-settings", "design-graphite", "design-midnight", "design-cyberpunk", "design-cave"].includes(screenshotFixture)) {
      setTab("chat");
      applyGlowIntensity(0.82);
      setActivity({ active: true, kind: "writing", label: "Writing", text: "Composing the answer in the mini-chat…" });
      setSettingsOpen(true, { restoreFocus: false });
      if (screenshotFixture !== "glow-settings") requestAnimationFrame(() => {
        window.deckAppearance?.selectTab(1);
        window.deckAppearance?.apply({ theme: screenshotFixture.replace("design-", ""), motion: "fluid", background: screenshotFixture === "design-cyberpunk" ? "cyberpunk" : "none" });
      });
    } else if (["update-ready", "managed-update-available"].includes(screenshotFixture)) {
      setTab("chat");
      renderUpdateState(screenshotFixture === "update-ready"
        ? { status: "ready", currentVersion: "0.9.1", latestVersion: "0.9.2", installMode: "portable-replace", progress: 100 }
        : { status: "available", currentVersion: "0.6.8", latestVersion: "0.6.9", installMode: "managed", progress: 0 });
      setSettingsOpen(true, { restoreFocus: false });
    } else if (["wallpaper-cave", "wallpaper-cyberpunk", "background-wait"].includes(screenshotFixture)) {
      setTab("chat");
      state.selectedSessionId = "demo-wallpaper";
      state.dashboard = { harness: true, sessions: [{ sessionId: "demo-wallpaper", running: false, title: "Design preview" }] };
      window.deckAppearance?.apply({ theme: screenshotFixture === "wallpaper-cyberpunk" ? "cyberpunk" : "midnight", motion: "fluid", background: screenshotFixture === "wallpaper-cyberpunk" ? "cyberpunk" : "cave" });
      renderMessages([{ role: "user", text: "Check the background tasks." }, { role: "assistant", text: "The report is ready. I am waiting for the remaining background task." }]);
      chatVisual?.select(state.selectedSessionId);
      chatVisual?.noteCompletion(state.selectedSessionId, "done");
      chatVisual?.noteJobs(state.selectedSessionId, 1);
      state.backgroundJobsBySession.set(state.selectedSessionId, 1);
      setAvatar("waiting", "Waiting · 1 background");
      syncChatVisualState();
    } else if (screenshotFixture === "hotkey-settings") {
      setTab("chat");
      renderHotkeys({
        showRestore: { enabled: true, accelerator: "CommandOrControl+Alt+Shift+Space" },
        toggleFocusChat: { enabled: true, accelerator: "CommandOrControl+Alt+Shift+F" },
        collapseAvatar: { enabled: true, accelerator: "CommandOrControl+Alt+Shift+A" },
        collapseEdge: { enabled: true, accelerator: "CommandOrControl+Alt+Shift+E" },
        newSession: { enabled: true, accelerator: "CommandOrControl+Alt+Shift+N" },
        openHarness: { enabled: true, accelerator: "CommandOrControl+Alt+Shift+H" },
        captureDisplay: { enabled: true, accelerator: "CommandOrControl+Alt+Shift+D" },
        captureRegion: { enabled: true, accelerator: "CommandOrControl+Alt+Shift+S" },
      });
      setSettingsOpen(true, { restoreFocus: false });
      window.deckAppearance?.selectTab(2);
      $("#hotkeySettings").open = true;
    } else if (screenshotFixture === "capture-menu") {
      setTab("chat");
      applyScreenshotCapabilities({ region: { available: true }, display: { available: true } });
      togglePicker($("#captureButton"));
    } else if (screenshotFixture === "attachments") {
      setTab("chat");
      const paths = (launchParams.get("screenshotFiles") || "").split("|").filter(Boolean);
      if (paths.length) addAttachments(await window.widget.prepareFiles(paths));
      else {
        const previewData = async (video = false) => {
          const mascot = new Image();
          mascot.src = "./assets/avatar-working.png";
          await mascot.decode();
          const canvas = document.createElement("canvas");
          canvas.width = 96;
          canvas.height = 64;
          const context = canvas.getContext("2d");
          const gradient = context.createLinearGradient(0, 0, 96, 64);
          gradient.addColorStop(0, "#102c38");
          gradient.addColorStop(0.55, "#173249");
          gradient.addColorStop(1, "#281d4b");
          context.fillStyle = gradient;
          context.fillRect(0, 0, 96, 64);
          context.fillStyle = "rgba(73,231,198,.14)";
          context.beginPath();
          context.arc(18, 13, 10, 0, Math.PI * 2);
          context.fill();
          context.drawImage(mascot, 27, 4, 42, 52);
          context.strokeStyle = "rgba(73,231,198,.30)";
          context.lineWidth = 1;
          context.beginPath();
          context.moveTo(0, 50);
          context.quadraticCurveTo(25, 42, 48, 51);
          context.quadraticCurveTo(72, 58, 96, 47);
          context.stroke();
          if (video) {
            context.fillStyle = "rgba(4,8,14,.58)";
            context.fillRect(0, 0, 96, 64);
            context.fillStyle = "rgba(255,255,255,.95)";
            context.beginPath();
            context.moveTo(43, 23);
            context.lineTo(43, 43);
            context.lineTo(59, 33);
            context.closePath();
            context.fill();
            context.fillStyle = "rgba(255,255,255,.72)";
            for (let x = 5; x < 94; x += 14) {
              context.fillRect(x, 4, 7, 3);
              context.fillRect(x, 57, 7, 3);
            }
          }
          return canvas.toDataURL("image/png").split(",")[1];
        };
        addAttachments([
          { kind: "image", mediaType: "image/png", data: await previewData(), path: "C:\\demo\\neoxider-agent.png", name: "neoxider-agent.png" },
          { kind: "reference", previewKind: "video", thumbnailData: await previewData(true), thumbnailMediaType: "image/png", path: "C:\\demo\\agent-mode-demo.mp4", name: "agent-mode-demo.mp4" },
          { kind: "reference", previewKind: "file", path: "C:\\demo\\release-notes.md", name: "release-notes.md" },
        ]);
      }
      const image = state.pendingAttachments.find((attachment) => attachment.kind === "image");
      renderMessages([
        { role: "user", text: "Please review these files.", attachments: [
          image ? { kind: "image", mediaType: image.mediaType, data: image.data, name: image.name } : null,
          { kind: "reference", previewKind: "file", name: "release-notes.md" },
        ].filter(Boolean) },
        { role: "user", text: "", attachments: [{ kind: "reference", previewKind: "video", name: "agent-mode-demo.mp4" }] },
      ]);
    } else if (["orb-recent-three", "orb-recent-three-left", "orb-quick-reply", "orb-chat"].includes(screenshotFixture)) {
      state.dashboard = { harness: true, sessions: [
        { sessionId: "demo-build", title: "Build review", updatedAt: Date.now(), running: false, state: "idle", preview: "Windows package passed the final verification.", projections: { values: {} }, subagents: [] },
        { sessionId: "demo-unity", title: "Unity gameplay", updatedAt: Date.now() - 1000, running: false, state: "idle", preview: "Play Mode checks completed successfully.", projections: { values: {} }, subagents: [] },
        { sessionId: "demo-mcp", title: "Capability Hub", updatedAt: Date.now() - 2000, running: true, state: "working", preview: "Dynamic MCP routing is ready for the next call.", projections: { values: {} }, subagents: [] },
      ] };
      state.selectedSessionId = "demo-build";
      state.compactNotification = null;
      state.compactHistoryOpen = true;
      state.compactReplyOpen = false;
      if (screenshotFixture === "orb-recent-three-left") applyCompactSide("left");
      if (screenshotFixture === "orb-quick-reply") openCompactReply("demo-build");
      else if (screenshotFixture === "orb-chat") {
        // The second click on a chat: it shows in the panel, above the message box.
        showOrbChatFixture("demo-build", [
          { role: "user", text: "Package the Windows build and run the final verification." },
          { role: "tool", name: "npm run build:win", status: "completed" },
          { role: "assistant", text: "Windows package passed.", html: "<p>Windows package passed the final verification. <strong>NeoXider-Agent-Deck-setup.exe</strong> is in <code>release/</code>.</p>" },
          { role: "user", text: "Upload it to the draft release." },
          { role: "assistant", text: "Uploaded.", html: "<p>Uploaded: the draft now carries the installer, the portable build and their checksums.</p>" },
        ]);
      } else syncCompactStatus();
    } else if (screenshotFixture === "orb-notification") {
      state.dashboard = { harness: true, sessions: [{ sessionId: "demo-notification", title: "Unity gameplay pass", updatedAt: Date.now(), running: false, state: "idle", preview: "The Play Mode verification finished successfully.", projections: { values: {} }, subagents: [] }] };
      state.selectedSessionId = "demo-notification";
      state.compactReplySessionId = "demo-notification";
      state.compactNotification = { kind: "notification", sessionId: "demo-notification", title: "Unity gameplay pass", text: "The Play Mode verification finished successfully." };
      setAvatar("done", "done");
      syncCompactStatus();
    } else if (screenshotFixture === "edge-working") {
      setAvatar("working", "working");
      setActivity(null);
    } else if (screenshotFixture === "thinking") {
      setTab("chat");
      setAvatar("working", "thinking");
      setActivity({ active: true, kind: "thinking", label: "Thinking", text: "Reviewing the workspace and preparing the next tool call…" });
    } else if (screenshotFixture === "activity-meta") {
      // A turn 21 minutes in with two background tasks running under it — the state the
      // Chat panel used to describe as nothing but a line of reasoning text.
      const started = Date.now() - 1310000;
      setTab("chat");
      state.dashboard = { harness: true, sessions: [{ sessionId: "demo-long", title: "Long turn", running: true, state: "working", runningSince: started, projections: { values: {} }, subagents: [
        { kind: "child", activity: "running" },
        { kind: "child", activity: "running" },
        { kind: "child", activity: "idle" },
      ] }] };
      state.selectedSessionId = "demo-long";
      state.runningSessionIds = new Set(["demo-long"]);
      setAvatar("working", "thinking");
      setActivity({ active: true, kind: "thinking", label: "Thinking", text: "Weighing the remaining branches before the next tool call…" });
    } else if (screenshotFixture === "send-rejected") {
      // The rejection Harness returns for an image the model is not allowed to receive,
      // with the message and its attachment still in the composer where they were left.
      setTab("chat");
      state.dashboard = { harness: true, sessions: [{ sessionId: "demo-rejected", title: "Image message", running: true, state: "working", runningSince: Date.now() - 92000, projections: { values: {} }, subagents: [] }] };
      state.selectedSessionId = "demo-rejected";
      state.runningSessionIds = new Set(["demo-rejected"]);
      state.pendingAttachments = [{ kind: "image", name: "image.png", path: "C:\fixture\image.png" }];
      renderAttachments();
      $("#messageInput").value = "Look at this screenshot and tell me what is wrong.";
      resizeMessageInput();
      showComposerError(new Error("The current model does not support images; switch to a model with vision support."), "Message not sent");
      setAvatar("working", "thinking");
      setActivity({ active: true, kind: "thinking", label: "Thinking", text: "Continuing the turn that was already running…" });
    } else if (screenshotFixture === "thinking-hidden") {
      setTab("chat");
      applyShowThinking(false);
      setAvatar("working", "thinking");
      setActivity({ active: true, kind: "thinking", label: "Thinking", text: "This compact reasoning line stays hidden by preference." });
    } else if (screenshotFixture === "working-hidden") {
      // The reported regression: every tool result clears the activity and this "working"
      // fallback took its place, so the card came back a second after being switched off.
      setTab("chat");
      applyShowThinking(false);
      setAvatar("working", "working");
      setActivity({ active: true, kind: "working", label: "Working", text: "Agent is processing the current turn…" });
    } else if (screenshotFixture === "tool-hidden") {
      setTab("chat");
      applyShowThinking(false);
      setAvatar("working", "using tool");
      setActivity({ active: true, kind: "tool", label: "Using tool", text: "read_file" });
    } else if (screenshotFixture === "orb-collapsed") {
      // Avatar mode with an agent working: the circle stays a circle and the count goes on
      // the expand button instead of a 400 px panel opening over the user's screen.
      applyCompactAutoExpand(false);
      state.dashboard = { harness: true, sessions: [
        { sessionId: "demo-a", title: "Release verification", updatedAt: Date.now(), running: true, state: "working", preview: "Building the installer.", projections: { values: {} }, subagents: [] },
        { sessionId: "demo-b", title: "Docs pass", updatedAt: Date.now() - 900, running: true, state: "working", preview: "Rewriting the changelog.", projections: { values: {} }, subagents: [] },
      ] };
      setAvatar("working", "working");
      setActivity({ active: true, kind: "working", label: "Working", text: "Agent is processing the current turn…" });
      renderSessions();
      syncCompactStatus();
    } else if (screenshotFixture === "orb-auto-expand") {
      applyCompactAutoExpand(true);
      setAvatar("working", "working");
      setActivity({ active: true, kind: "working", label: "Working", text: "Agent is processing the current turn…" });
      // Status on: a message the agent writes slides out beside the avatar (what
      // announceAssistantMessage shows once the window is the avatar; the harness folds it).
      showCompactNotification({ kind: "notification", sessionId: "demo-auto", title: "Agent", text: "Found the failing test; patching the parser now." }, 60000);
      syncCompactStatus();
    } else if (screenshotFixture === "spend-chat") {
      setTab("chat");
      state.dashboard = { harness: true, sessions: [{
        sessionId: "demo-spend",
        title: "Costed session",
        running: false,
        state: "idle",
        projections: { values: {
          contextPressure: { projectedTokens: 24000, contextWindow: 131072 },
          modelSelection: { lastUsed: { provider: "anthropic", model: "claude-opus-5-5", reasoningEffort: "xhigh" } },
          tokenUsage: { uncachedInputTokens: 302, outputTokens: 170791, cacheReadTokens: 45477197, cacheWriteTokens: 480327 },
        } },
        subagents: [],
      }] };
      state.selectedSessionId = "demo-spend";
      renderSessionToolbar();
      renderContext();
      renderMessages([
        { role: "user", text: "Why does this session cost what it does?" },
        { role: "assistant", text: "The chip says what it spent, and the meter tooltip breaks the sum down." },
      ]);
    } else if (["preset-picker", "preset-picker-360"].includes(screenshotFixture)) {
      setTab("chat");
      presetPicker.list = [
        { id: "standard", name: null, description: "", isDefault: true },
        { id: "ptc", name: null, description: "", isDefault: false },
        { id: "neoxiderorchestration", name: "Neoxider Orchestration", description: "Personal orchestration preset", isDefault: false },
        { id: "smart", name: "Smart", description: "Thinks carefully, works like a senior engineer and keeps lasting facts in memory", isDefault: false },
        { id: "stale", name: "Stale preset", description: "", isDefault: false, broken: "tool-subagent-list-agents: never started" },
      ];
      presetPicker.loaded = true;
      state.dashboard = { harness: true, sessions: [{
        sessionId: "demo-preset",
        title: "Careful work",
        running: false,
        state: "idle",
        workspaceId: "demo-workspace",
        projections: { values: {
          agentPreset: "smart",
          contextPressure: { projectedTokens: 24000, contextWindow: 131072 },
          modelSelection: { lastUsed: { provider: "anthropic", model: "claude-opus-5-5", reasoningEffort: "xhigh" } },
          tokenUsage: { uncachedInputTokens: 302, outputTokens: 170791, cacheReadTokens: 45477197, cacheWriteTokens: 480327 },
        } },
        subagents: [],
      }] };
      state.selectedSessionId = "demo-preset";
      renderSessionToolbar();
      renderContext();
      renderPresetButton();
      renderMessages([
        { role: "user", text: "Which preset does this chat run?" },
        { role: "assistant", text: "The chip beside the model says it; pick another to start a new chat with that one." },
      ]);
      if (screenshotFixture === "preset-picker") openPresetMenu();
      // The narrow case opens the model menu instead, whose preset row names the chat's preset.
      else { renderReasoning(); togglePicker($("#reasoningButton")); }
    } else if (screenshotFixture === "spend-agents") {
      setTab("agents");
      const spendNow = Date.now();
      state.dashboard = { harness: true, sessions: [
        // A paid route beside a local Qwen build with a hosted comparison.
        { sessionId: "demo-spend-card", title: "Costed session", updatedAt: spendNow, running: false, state: "idle", projections: { values: {
          contextPressure: { projectedTokens: 24000, contextWindow: 131072 },
          modelSelection: { lastUsed: { provider: "anthropic", model: "claude-opus-5-5" } },
          tokenUsage: { uncachedInputTokens: 302, outputTokens: 170791, cacheReadTokens: 45477197, cacheWriteTokens: 480327 },
        } }, subagents: [] },
        { sessionId: "demo-local-card", title: "Local model", updatedAt: spendNow, running: false, state: "idle", projections: { values: {
          contextPressure: { projectedTokens: 9000, contextWindow: 262144 },
          modelSelection: { lastUsed: { provider: "lmstudio", model: "qwen3.8-27b-heretic-gsq-rco" } },
          tokenUsage: { uncachedInputTokens: 900000, outputTokens: 12000, cacheReadTokens: 0, cacheWriteTokens: 0 },
        } }, subagents: [] },
      ] };
      renderSessions();
    } else if (screenshotFixture === "session-times") {
      setTab("agents");
      const now = Date.now();
      state.dashboard = { harness: true, sessions: [
        // Two background tasks running out of three children: the finished one must not be
        // counted, which is what the old "3 subagents" roster size got wrong.
        { sessionId: "demo-running", title: "Long build", updatedAt: now, running: true, state: "working", runningSince: now - 754000, projections: { values: {} }, subagents: [{ kind: "child", activity: "running" }, { kind: "child", activity: "running" }, { kind: "child", activity: "idle" }] },
        { sessionId: "demo-just-started", title: "Fresh turn", updatedAt: now, running: true, state: "working", runningSince: now - 7000, projections: { values: {} }, subagents: [] },
        { sessionId: "demo-finished", title: "Finished earlier", updatedAt: now - 5000, running: false, state: "idle", lastRunMs: 128000, projections: { values: {} }, subagents: [{ kind: "child", activity: "idle" }] },
      ] };
      renderSessions();
    } else if (screenshotFixture === "writing") {
      setTab("chat");
      setAvatar("working", "writing");
      setActivity({ active: true, kind: "writing", label: "Writing", text: "Composing the answer in the mini-chat…" });
      renderMessages([]);
    } else if (screenshotFixture === "tool") {
      setTab("chat");
      setAvatar("working", "using tool");
      setActivity({ active: true, kind: "tool", label: "Using tool", text: "read_file" });
    } else if (["edge-done", "edge-done-cleanup", "completion-chat"].includes(screenshotFixture)) {
      const completedSession = { sessionId: "demo-complete", title: "Release verification", preview: "The latest session finished.", running: false, state: "idle" };
      state.dashboard = { harness: true, sessions: [completedSession] };
      state.selectedSessionId = completedSession.sessionId;
      notifyCompletion(completedSession);
    } else if (screenshotFixture === "edge-error") {
      const failedSession = { sessionId: "demo-error", title: "Failed verification", preview: "The latest session needs attention.", running: false, state: "error" };
      state.dashboard = { harness: true, sessions: [failedSession] };
      state.selectedSessionId = failedSession.sessionId;
      applyWindowMode("edge");
      signalSessionError(failedSession, "error", "The latest session needs attention.");
    } else if (screenshotFixture === "edge-error-ack") {
      const failedSession = { sessionId: "demo-error-ack", title: "Acknowledged failure", preview: "This failure was opened in full chat.", running: false, state: "error" };
      state.dashboard = { harness: true, sessions: [failedSession] };
      state.selectedSessionId = failedSession.sessionId;
      applyWindowMode("edge");
      signalSessionError(failedSession, "error", "The latest session needs attention.");
      applyWindowMode("full");
      applyWindowMode("edge");
    } else if (screenshotFixture === "edge-error-interrupts-done") {
      const completedSession = { sessionId: "demo-complete-before-error", title: "Earlier completion", preview: "This completion is superseded.", running: false, state: "idle" };
      const failedSession = { sessionId: "demo-new-error", title: "New failure", preview: "The newer error needs attention.", running: false, state: "error" };
      state.dashboard = { harness: true, sessions: [failedSession, completedSession] };
      state.selectedSessionId = failedSession.sessionId;
      applyWindowMode("edge");
      notifyCompletion(completedSession);
      signalSessionError(failedSession, "error", "The newer error needs attention.");
    } else if (screenshotFixture === "markdown-tools") {
      setTab("chat");
      renderMessages([
        { role: "assistant", text: "Result", html: "<h3>Workspace checked</h3><p><strong>Build</strong> is clean and <em>visually verified</em>.</p><blockquote>Accent colors remain readable on the dark surface.</blockquote><pre><code class=\"language-js\"><span class=\"hljs-keyword\">const</span> status = <span class=\"hljs-string\">\"ready\"</span>; <span class=\"hljs-comment\">// verified</span></code></pre>" },
        { role: "tool", name: "read_file", arguments: "{\n  \"path\": \"src/main.cjs\"\n}", result: "Loaded 412 lines", status: "done", durationMs: 184 },
        { role: "tool", name: "run_tests", arguments: "{\n  \"suite\": \"widget\"\n}", result: "18 tests passed", status: "done", durationMs: 1260, nested: true },
      ]);
    } else if (["question-wait", "question-wait-group"].includes(screenshotFixture)) {
      setTab("chat");
      renderMessages([
        { role: "assistant", text: "Please answer the question in Harness. Queued messages wait until your answer is received." },
        ...(screenshotFixture === "question-wait-group" ? [{ role: "tool", name: "read", callId: "question-read", status: "completed", result: "Ready" }] : []),
        { role: "tool", name: "ask_user_question", callId: "question-wait", status: "running", arguments: '{"questions":[{"header":"Service","question":"Which service do you mean?"}]}' },
      ]);
    } else if (["question-dock", "question-dock-360", "question-dock-folded"].includes(screenshotFixture)) {
      // The agent stopped on two questions; Deck holds them (question-relay.cjs) and the
      // dock above the composer answers them.
      setTab("chat");
      const sessionId = state.selectedSessionId || "demo-question";
      state.selectedSessionId = sessionId;
      renderMessages([
        { role: "user", text: "Ship the release notes." },
        { role: "tool", name: "ask_user_question", callId: "question-dock", status: "running", arguments: '{"questions":[{"id":"channel","question":"Where should the notes go?"}]}' },
      ]);
      applyPendingQuestions([{ eventId: "demo-event", sessionId, callId: "question-dock", receivedAt: Date.now(), questions: [
        { id: "channel", header: "Channel", question: "Where should the release notes go?", detail: "", multiSelect: false, options: [
          { label: "GitHub release (Recommended)", description: "Published with the installers, where the update check looks." },
          { label: "CHANGELOG only", description: "Kept in the repository; nothing is published." },
        ] },
        { id: "platforms", header: "Platforms", question: "Which builds should it mention?", detail: "", multiSelect: true, options: [
          { label: "Windows", description: "" }, { label: "macOS", description: "" }, { label: "Linux", description: "" },
        ] },
      ] }]);
      if (screenshotFixture === "question-dock-folded") $("#questionDock .question-fold")?.click();
    } else if (screenshotFixture === "question-orb") {
      state.dashboard = { harness: true, sessions: [{ sessionId: "demo-ask", title: "Release notes", updatedAt: Date.now(), running: true, state: "working", preview: "", projections: { values: {} }, subagents: [] }] };
      state.selectedSessionId = "demo-ask";
      applyPendingQuestions([{ eventId: "demo-orb-event", sessionId: "demo-ask", callId: "c1", receivedAt: Date.now(), questions: [{ id: "q", header: "", question: "Where should the release notes go?", detail: "", multiSelect: false, options: [] }] }]);
      // Held long enough for the capture; a real one leaves after twelve seconds.
      showCompactNotification({ kind: "question", sessionId: "demo-ask", title: "Release notes is asking", text: "Where should the release notes go?" }, 60000);
      setAvatar("waiting", "question");
    } else if (["agents-recent", "session-menu", "session-delete-confirm"].includes(screenshotFixture)) {
      // Agents in 1.1: newest first, a pinned chat on top of its group, Recent above the groups.
      setTab("agents");
      const now = Date.now();
      const idle = { running: false, state: "idle", projections: { values: {} }, subagents: [] };
      const workspace = { workspaceId: "ws-deck", title: "Agent Deck", path: "D:\\Git\\neoxider-agent-deck", sessionIds: ["s-release", "s-pet", "s-mini", "s-docs"] };
      const game = { workspaceId: "ws-game", title: "Slime Merge", path: "D:\\Games\\slime-merge", sessionIds: ["s-shop", "s-levels", "s-ads"] };
      state.dashboard = {
        harness: true,
        workspaces: [workspace, game],
        archivedSessionIds: [],
        pinnedSessionIds: ["s-docs"],
        sessions: [
          { ...idle, sessionId: "s-release", title: "Release 1.1 checklist", updatedAt: now - 20_000, running: true, runningSince: now - 95_000, state: "working" },
          { ...idle, sessionId: "s-pet", title: "Pet physics pass", updatedAt: now - 4 * 60_000, lastRunMs: 212_000 },
          { ...idle, sessionId: "s-mini", title: "Mini chat layout", updatedAt: now - 38 * 60_000, lastRunMs: 64_000 },
          { ...idle, sessionId: "s-docs", title: "Docs screenshots", updatedAt: now - 3 * 3600_000 },
          { ...idle, sessionId: "s-notes", title: "Scratch notes", updatedAt: now - 26 * 3600_000 },
          { ...idle, sessionId: "s-ideas", title: "Ideas backlog", updatedAt: now - 3 * 86400_000 },
          { ...idle, sessionId: "s-shop", title: "Shop balance tweaks", updatedAt: now - 9 * 60_000, lastRunMs: 31_000 },
          { ...idle, sessionId: "s-levels", title: "Level 12 layout", updatedAt: now - 5 * 3600_000 },
          { ...idle, sessionId: "s-ads", title: "Rewarded ads check", updatedAt: now - 2 * 86400_000, state: "error" },
          { ...idle, sessionId: "s-trailer", title: "Trailer script", updatedAt: now - 6 * 86400_000 },
        ],
      };
      state.workspaces = [workspace, game];
      state.selectedSessionId = "s-release";
      state.collapsedSessionGroupKeys.clear();
      state.sessionListSignature = "";
      renderSessions();
      renderSessionToolbar();
      renderHarnessTarget({ preference: "auto", kind: "web", webRunning: true, desktop: { installed: true, running: false, canOpen: true } });
      if (screenshotFixture !== "agents-recent") requestAnimationFrame(() => {
        const card = document.querySelector('#sessions .session-group:not(.recent-session-group) .session-card[data-session-id="s-pet"]');
        // The list scrolls; scrollIntoView would also scroll the clipped shell around it.
        const list = $("#sessions");
        list.scrollTop += card.getBoundingClientRect().top - list.getBoundingClientRect().top - list.clientHeight / 3;
        openSessionMenu("s-pet", card.querySelector(".session-menu-button"), { confirmDelete: screenshotFixture === "session-delete-confirm" });
      });
    } else if (["subagents-panel", "subagent-chat", "subagent-chat-once"].includes(screenshotFixture)) {
      // What works under a chat: its subagents (each one a chat of its own) and its jobs.
      setTab("chat");
      const now = Date.now();
      const child = (fields) => ({ kind: "child", parentSessionId: "deck-parent", activity: "idle", outcome: "", runningSince: null, workedMs: null, depth: 1, childCount: 0, ...fields });
      const used = (sessionId, provider, model, [input, output, cacheRead, cacheWrite]) => ({ sessionId, model: { provider, model }, tokenUsage: { uncachedInputTokens: input, outputTokens: output, cacheReadTokens: cacheRead, cacheWriteTokens: cacheWrite } });
      const subagentSpend = {
        ipc: used("deck-ipc", "anthropic", "claude-sonnet-5-5", [4_200, 18_400, 812_000, 41_000]),
        preload: used("deck-preload", "anthropic", "claude-sonnet-5-5", [1_000, 5_000, 100_000, 10_000]),
        notes: used("deck-notes", "anthropic", "claude-haiku-5-5", [2_000, 30_000, 400_000, 20_000]),
        shots: used("deck-shots", "custom", "unlisted-model", [5, 5, 0, 0]),
      };
      state.dashboard = { harness: true, sessions: [{
        sessionId: "deck-parent", title: "Ship Deck 1.1", updatedAt: now, running: true, runningSince: now - 262_000, state: "working", preview: "",
        projections: { values: {
          contextPressure: { projectedTokens: 61_440, contextWindow: 200_000 },
          modelSelection: { lastUsed: { provider: "anthropic", model: "claude-sonnet-5-5" } },
          tokenUsage: { uncachedInputTokens: 10_000, outputTokens: 50_000, cacheReadTokens: 1_000_000, cacheWriteTokens: 100_000 },
        } },
        // What its subagents used, every level down (HarnessApi.dashboard); one has no list price.
        subagentUsage: [subagentSpend.ipc, subagentSpend.preload, subagentSpend.notes, subagentSpend.shots],
        subagents: [
          // subagent-chat-once: the same child started one-shot, which takes no messages.
          child({ sessionId: "deck-ipc", title: "Audit the IPC handlers", activity: "running", runningSince: now - 75_000, childCount: 1, mode: screenshotFixture === "subagent-chat-once" ? "one-shot" : "continuable" }),
          child({ sessionId: "deck-preload", parentSessionId: "deck-ipc", title: "Check what preload exposes", outcome: "done", workedMs: 42_000, depth: 2 }),
          child({ sessionId: "deck-notes", title: "Write the changelog", outcome: "done", workedMs: 128_000 }),
          child({ sessionId: "deck-shots", title: "Refresh docs screenshots", outcome: "failed", workedMs: 19_000 }),
        ],
      }],
      // The open child's own list row, which the Agents list leaves out (HarnessApi.dashboard).
      subagentSession: {
        sessionId: "deck-ipc", title: "Audit the IPC handlers", updatedAt: now, running: true, origin: "subagent", parentSessionId: "deck-parent", projections: { values: {
          contextPressure: { projectedTokens: 38_900, contextWindow: 200_000 },
          modelSelection: { lastUsed: { provider: "anthropic", model: "claude-sonnet-5-5", reasoningEffort: "high" } },
          tokenUsage: { uncachedInputTokens: 4_200, outputTokens: 18_400, cacheReadTokens: 812_000, cacheWriteTokens: 41_000 },
        } },
        subagentUsage: [subagentSpend.preload],
      } };
      tasksState.jobsBySession.set("deck-parent", [
        { id: "job-ui", kind: "shell", label: "npm run test:ui", status: "running", startedAt: now - 48_000, progress: "case 84 of 168", detail: "" },
        { id: "job-audit", kind: "shell", label: "npm audit --audit-level=high", status: "completed", startedAt: now - 140_000, finishedAt: now - 131_000, progress: "", detail: "exit 0" },
      ]);
      tasksState.expandedJobId = "job-ui";
      tasksState.outputs.set("job-ui", { output: "✓ chat 420x560\n✓ overview 420x560\n✓ workspace-groups 360x500\n✓ agents-recent 360x560\n✓ subagents-panel 420x560\n… case 84 of 168" });
      state.selectedSessionId = "deck-parent";
      renderSessionToolbar();
      renderContext();
      renderMessages([
        { role: "user", text: "Ship 1.1: audit IPC, write the changelog and refresh the screenshots in parallel." },
        { role: "assistant", text: "Three subagents are on it; the visual suite runs in the background." },
      ]);
      if (screenshotFixture === "subagents-panel") openTasksPanel();
      else {
        tasksState.subagentView = { childId: "deck-ipc", rootId: "deck-parent", title: "Audit the IPC handlers", rootTitle: "Ship Deck 1.1" };
        document.body.classList.add("viewing-subagent");
        state.selectedSessionId = "deck-ipc";
        renderSubagentBar();
        renderContext();
        renderMessages([
          { role: "user", text: "Audit every IPC channel the renderer can reach. Report anything that takes unchecked input." },
          { role: "tool", callId: "sub-read", name: "read", arguments: '{"path":"src/ipc-deck-handlers.cjs"}', result: "Read complete", status: "completed", durationMs: 31 },
          { role: "assistant", text: "Every session id goes through requireSessionId; job ids are coerced to strings. Checking preload next." },
        ]);
      }
    } else if (["harness-settings", "harness-update-chip"].includes(screenshotFixture)) {
      // Which Harness Deck follows, and a stable Harness release waiting to be installed.
      setTab("chat");
      renderHarnessTarget({ preference: "auto", kind: "web", webRunning: true, desktop: { installed: true, running: true, canOpen: true }, desktopUpdate: null });
      renderHarnessRuntime({ installed: "0.2.0", running: "0.2.0", latest: "0.2.1", updateAvailable: true, ready: "", installing: "", error: "", channel: "stable" });
      if (screenshotFixture === "harness-settings") {
        setSettingsOpen(true, { restoreFocus: false });
        requestAnimationFrame(() => {
          const panel = $("#settingsPanel");
          panel.scrollTop += $("#harnessRuntimeSettings").getBoundingClientRect().top - panel.getBoundingClientRect().top - 60;
        });
      }
    } else if (["context-stats", "context-stats-local"].includes(screenshotFixture)) {
      // The context meter's card: what this chat has spent and used. The local variant runs a
      // Qwen3.8 Flash build in LM Studio, priced as that model, whose long note once broke the amount.
      setTab("chat");
      const now = Date.now();
      const local = screenshotFixture === "context-stats-local";
      state.dashboard = { harness: true, sessions: [{
        sessionId: "stats-demo", title: "Release verification", updatedAt: now - 40_000, createdAt: now - 3 * 3600_000, running: false, state: "idle", lastRunMs: 412_000,
        backgroundJobCount: 1,
        projections: { values: {
          contextPressure: { projectedTokens: 88_400, contextWindow: 200_000 },
          contextBreakdown: { systemTokens: 6_800, toolsTokens: 14_200, messageTokens: 67_400 },
          modelSelection: { lastUsed: local
            ? { provider: "lmstudio", model: "qwen3.8-flash-next-iq3_xxs-262k", reasoningEffort: "xhigh" }
            : { provider: "anthropic", model: "claude-opus-5-5", reasoningEffort: "high" } },
          tokenUsage: local
            ? { uncachedInputTokens: 28_695_631, outputTokens: 2_061_409, cacheReadTokens: 161_761_750, cacheWriteTokens: 0 }
            : { uncachedInputTokens: 18_420, outputTokens: 96_310, cacheReadTokens: 6_412_000, cacheWriteTokens: 214_800 },
        } },
        subagents: [{ kind: "child", sessionId: "stats-child", title: "Docs", activity: "idle" }],
      }] };
      state.selectedSessionId = "stats-demo";
      renderSessionToolbar();
      renderContext();
      renderMessages([
        { role: "user", text: "Run the release checks." },
        { role: "tool", callId: "stats-t1", name: "bash", arguments: '{"command":"npm test"}', result: "1011 passed", status: "completed", durationMs: 48_000 },
        { role: "tool", callId: "stats-t2", name: "bash", arguments: '{"command":"npm audit"}', result: "found 0 vulnerabilities", status: "completed", durationMs: 9_000 },
        { role: "assistant", text: "Unit tests and audit are clean." },
        { role: "user", text: "And the visual suite?" },
        { role: "tool", callId: "stats-t3", name: "bash", arguments: '{"command":"npm run test:ui"}', result: "1 failed", status: "completed", isError: true, durationMs: 210_000 },
        { role: "assistant", text: "One case failed on a slow frame and passed on retry." },
      ]);
      requestAnimationFrame(() => showChatTooltip($("#contextMeter")));
    } else if (screenshotFixture === "mixed-tools") {
      setTab("chat");
      renderMessages([
        { role: "assistant", text: "Most checks completed; one optional write was denied." },
        { role: "tool", callId: "tool-ok", name: "read", arguments: "{\"path\":\"README.md\"}", result: "Read complete", status: "completed", durationMs: 84 },
        { role: "tool", callId: "tool-failed", name: "write", arguments: "{\"path\":\"protected.md\"}", result: "Permission denied", status: "completed", isError: true, durationMs: 21 },
      ]);
    }
  }, 700);
}

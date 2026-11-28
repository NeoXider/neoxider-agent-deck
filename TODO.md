# Product backlog

This backlog records planned work only. Items are not part of the current release until their acceptance checks pass.

## Compaction divider shows a wrong "after" size (open)

- Symptom (2026-11-28): `/compact` in a Claude Sonnet 5.5 chat showed `Context ≈ 732k → 352k` ("Compacted 1015 history items (~384299 tokens)"). The session journal holds the provider's own usage: the last request before the compaction was 732,128 tokens, the first request after it 56,277 (the next one 56,576). The real context fell to ~56k; the divider claimed 352k, so a working compaction looked like a failed one.
- Why: the tracker in `src/context-compaction.cjs` (still in HEAD and in the shipped build) takes `beforeTokens` from the last provider usage sample (real tokens, 732,128) and computes `afterTokens = before − shadowedTokenCount + summary estimate`. `shadowedTokenCount` is Harness's heuristic price of the replaced range (384,299 here), which on this chat runs 1.5–1.8× below the provider's count (the real removed amount was ~676k). 732,128 − 384,299 + ~4.2k summary ≈ 352k. The divider subtracts a heuristic count from a provider count, so the result matches neither.
- Impact: nobody can tell from the chat whether a compaction worked, and compaction thresholds were tuned against numbers that were wrong. The same mixed-unit class was first noted on 2026-11-20 (see `~/.dsh/AGENTS.md`); the Deck side of it was never shipped.
- State of the working tree: uncommitted changes drop `src/context-compaction.cjs` and label the divider `Fragment` with only the replaced fragment → summary size (`src/history-model.cjs`, `countScope: "fragment"`). That is honest, but it never shows how large the context really is.
- Fix: take both numbers from the provider. `before` = input + cacheRead + cacheWrite of the last `assistant/message` before the checkpoint; `after` = the same sum on the first `assistant/message` after it. Show `Context 732k → 56k`. Until that first reply arrives, show only the fragment label or `Context 732k → …`; never subtract a heuristic count from a provider count.
- Acceptance: a test built from the numbers above (732,128 → 56,277) gives that label; a compaction without a later reply keeps the fragment label; the divider updates in place when the reply lands (extend `scripts/compaction-smoke.cjs`); the live context meter is unchanged.

## Model picker: favourites and recent models (open)

- Request (owner, 2026-11-28): the model picker should have a Favourites group (star a model, unstar it) and an extra Recent group with the last used models, above the provider groups.
- Why: the picker lists every provider and model; switching back and forth between the same few models means searching or scrolling each time.
- Acceptance: starring persists across restarts (preferences file, atomic write like the other settings); Recent holds the last N distinct models actually selected, newest first, without duplicating a favourite inside Recent; both groups follow the search filter and keyboard navigation; a removed or unavailable model is hidden rather than shown as a broken row.

## Composer: paste long text as a collapsed block (open)

- Request (owner, 2026-11-28): pasted text should land like in OpenCode, as a compact chip such as `[Pasted 120 lines]` instead of a wall of text in the input.
- Why: a long paste (logs, stack traces, diffs) fills the composer, hides what was typed around it and makes editing the message hard.
- Acceptance: a paste above a threshold (for example more than 10 lines or 2,000 characters) becomes a chip with the line count; the chip can be expanded, edited or removed; the full text is sent to the agent unchanged and the transcript shows it in full; short pastes stay inline; the queue Edit flow and Reuse keep the full text.

## Chat cost is repriced at the current model when the model changes (bug, open)

- Symptom (2026-11-28): a long chat run on Claude Sonnet 5.5 showed `~$64.43`; after switching the same chat to Claude Opus 5.5 the header jumped to `~$118.13` within a few steps. The earlier Sonnet requests were not re-run, yet their cost changed.
- Why: `sessionSpend` in `src/renderer/model-pricing.js` takes the price of `modelSelection.lastUsed` (or `next`) and multiplies the whole session `tokenUsage` total by it. The total has no per-model split, so every token the chat ever used is priced at the model selected now. Switching to a dearer model inflates the past, switching to a cheaper one (or a free or local model) hides it. Subagents are already priced per model in `treeSpend`; the chat's own tokens are not.
- Fix: price each provider request at the model that served it. Every `assistant/message` in the session log carries its own `usage` and `source` (provider and model); sum `usageSpend(usage, priceFor(provider, model))` per request, or keep a per-model running total that a model change never revises. Fall back to the current flat total only for old histories without per-request usage, and mark that figure as approximate.
- Acceptance: a test with a history of N requests on model A followed by M on model B gives A-price x A-tokens + B-price x B-tokens; switching the model without sending anything leaves the shown cost unchanged; a free or local model added later adds 0 and does not zero the earlier spend; the tooltip breakdown lists the models used.

## Shipped in 1.3.3

- Image previews and full-size images work on DSH 0.2.2: every attachment read sends the whole durable reference, with the id-only shape kept for 0.2.1; pinned by test/attachment-reference.test.cjs and the queued-attachments smoke.
- Providers and their models read apart in the model picker (header band with a count badge, models indented on a rail).
- Copy and Reuse beside your own message stay reachable: the gutter belongs to the button row and hiding waits; pinned by a real-pointer case in `npm run test:input`.

## 0.7.1 release preparation

- Implemented selected-session API-wait, thinking, writing, tool and outcome lighting, with separate aggregate compact notifications.
- Implemented independent persisted background opacity, animated colour fields, unified mode colours, and reduced-motion behaviour.
- Implemented an explicit Harness-offline presentation that preserves the visible conversation and keeps Start available.
- Fixed repeated timer/count DOM writes and the session-switch race during attachment preparation; focused behavioural checks accompany both.
- Final visual captures, packaged build verification, publication and installed-update acceptance remain release gates; historical model receipts below do not certify those steps.

## Shipped in 0.5.0

- Region and full-display capture with reviewable PNG attachments, cancellation, cleanup, and configurable hotkeys.
- Rebindable shortcuts for show/collapse, new session, and both capture modes.
- Three-session Avatar switcher with exact-session open and inline quick reply.

## Shipped in 0.6.0

- Authenticated native BridgeHost and UWP Xbox Game Bar companion protocol for pinned fullscreen status and exact-session actions.
- Quiet background update download with digest verification and a header install action only when the release is ready.
- Bounded renderer recovery plus downgrade-safe persistence for settings and independent Full, Avatar, and Edge positions.

## Shipped in 0.6.1

- Compact 2×2 composer controls that preserve the 50 px resting input height.
- Rebindable Focus Chat and Open Harness shortcuts.

## Shipped in 0.6.2

- Retried atomic preference writes after transient file-lock failures without discarding the latest settings.
- Cleared stale working state after temporary Harness history failures once the authoritative session state was idle.
- Applied Desktop window layer consistently across Full, Avatar, and Edge modes.
- Added chat-first navigation, state-aware Agents, Focus Chat, a searchable model picker, native slash commands, structured goals, live TODOs, and compact mixed-status tool groups.
- Added authoritative queue Edit/Delete/Send-now behavior with durable steering handoff and no duplicate or ghost requests.
- Added streamed reasoning plus a growing Markdown answer bubble, respectful manual scrolling, and a jump-to-latest action.
- Added compact screen capture, eight rebindable hotkeys, persistent glow/opacity/layer/autostart settings, and independent Full/Orb/Edge placement.
- Added three-session Orb history and reply, exact-session notifications, smoother completion/error states, and reduced-motion-safe mode transitions.
- Fixed the Orb recent-session race so clicking a message reliably restores Full and opens that exact session.
- Added 360 px minimum layouts, smaller horizontal attachment previews, a one-line composer that grows to one third, and current README screenshots/cover.

## Shipped in 0.6.3

- Split live multi-tool turns into named per-call cards and reduced live thinking to one compact line.
- Coalesced drag moves to the display frame rate and polished the Full/Orb/Edge transition spring.
- Repaired background update staging, restart recovery, checksum publication, and legacy Start-at-login cleanup.

## Shipped in 0.6.4

- Mirrored exact Harness `Workspaces` and `Ungrouped` session groups in Agents and Chat, including compact collapse and create-in-group actions; covered by grouping and compact visual regressions.
- Kept jump-to-latest visible whenever manual scroll is away from the bottom; covered by renderer and interaction regressions.
- Restored the compact two-by-two composer with `/` above the paperclip and bounded single-line geometry; covered by contract and visual layout regressions.
- Suppressed the transient stale red Edge state during compact transitions; covered by interaction and Edge-state visual regressions.
- Added a persistent Show live Think preference whose compact overlay preserves the conversation viewport; covered by persistence, IPC, interaction, and visual regressions.
- Loaded complete Harness history through backward pagination with cached sequence deduplication; covered by 160-to-161-message API and renderer regressions.
- Locked Edge dragging to the physical display side, moved compact drag tracking to the native cursor, and added hover/drop spring feedback plus distinct idle and working palettes.
- Preserved workspace/archive projections through transient refresh failures and kept acknowledged command failures from returning to compact error state.
- Added native `Ctrl+V` file/image preparation, content-deduplicated clipboard bitmaps, and compact sent image/file/video previews, including attachment-only messages.
- Made a successful queued-message checkmark leave edit mode even across an authoritative snapshot race, while failed saves remain open for retry.

## Shipped in 0.6.5

- Restored the ability to move the Edge line to the opposite screen edge: the side now follows the pointer instead of x being frozen for the drag, so crossing the middle of the display moves the line across and another monitor is reachable; covered by geometry and IPC regressions.
- Removed the Avatar-mode jump when quick reply opens by waiting for the native orb resize before easing the panel in, with a bounded fallback so a hung IPC cannot leave the orb blank; covered by renderer and visual regressions.

## Shipped in 0.6.6

- Merged Harness skills into the `/` menu from `skill.list`, badged as `skill` and sent as prompts rather than host commands; covered by API and contract regressions.
- Added live elapsed turn time and last-turn duration to session cards and the session picker, derived from turn events so it survives a restart; covered by activity, API and visual regressions.
- Made Avatar mode collapsed by default with a working-agent count on its expand button, plus an opt-in **Expand avatar on activity** preference; covered by persistence, contract and two new visual regressions.
- Stopped a single unhealthy dashboard poll from clearing the selected session and its transcript, remembered the user's choice across the outage, and dropped the shared dashboard cache whenever the session set changes; covered by contract and controller regressions.
- Made session enrichment degrade per session instead of taking the whole dashboard offline, and stopped an empty history answer from blanking and caching over a conversation; covered by API regressions.
- Widened the live-activity preference from `thinking` to the whole live-status strip, made it repaint compact chrome, and gave the overlay its own opaque layer; covered by contract, two visual regressions and the input regression.
- Forwarded the mouse through the transparent parts of both compact windows, restricted Avatar dragging to the circle, and moved side snapping and clamping onto the visible element so it can reach both screen edges; covered by geometry, hit-tracker and visual regressions.

## Shipped in 0.6.7

- Replaced the `N subagents` roster size on session cards with a badge counting only the background tasks running right now, hidden entirely at zero; covered by contract and visual regressions.

## Shipped in 0.6.8

- Previewed a queued file attachment by its name instead of its absolute path, while keeping the full path in the editable text; verified live against Harness with the new `npm run queue-smoke` and covered by queue-view regressions.

## Shipped in 0.9.2

- Published the 0.9.1 work after aligning the large-chat release smoke with the corrected jump-to-latest label; covered by the smoke itself, which now also checks that only arrivals are counted.

## Shipped in 0.9.1 (tagged, not published)

- Kept the Edge line under the pointer with a grab offset and a committed side crossing; covered by geometry and IPC regressions.
- Republished the avatar hit rectangles on a dock side flip and after the entry animation settles, clipped to the window; covered by contract and IPC regressions.
- Replaced the release teleport with an eased flight that applies the side first, in a new tested compact-glide module.
- Released stranded drag origins on mode changes, renderer reloads and window-level pointer ends; covered by contract regressions.
- Kept the mode-transition fade across the IPC, honoured Motion effects in transitions and entrances, and stopped internal resizes from swallowing avatar presses.
- Grew the virtualized transcript towards the newest message, counted only real arrivals on the pill, gated growth on user scrolls, and committed the render signature after the DOM; covered by transcript and contract regressions.
- Fixed the gated-Harness connect flow (pasted URL verified, token key, stale banner token, shared cookie mint) and made restart, process reaping, follow channels, pagination and cache eviction honest; covered by launcher, transport, remote-mux, API and IPC regressions.
- Added process guards, same-origin checks for saved launch URLs, a tested update-service factory, bare-key hotkey refusal and a legible version badge.

## Shipped in 0.7.0

- Reconciled the transcript by key so a poll, a tool result or a new message patches only what changed, with the streaming bubble adopted by the message it becomes; covered by contract regressions and the chat, live-stream and writing visual cases.
- Formatted the streaming answer through the shared Markdown sanitizer over a new `render-markdown` channel, with the caret inside the last line; covered by IPC, contract and the `live-markdown` visual case.
- Eased every strip around the log open and shut while a ResizeObserver keeps a following log anchored, and opened tool cards, the activity card and the goal panel as drawers; covered by contract regressions and platform-feature probes in the visual suite.
- Added copy and reuse actions on messages with toast feedback, per-session composer drafts, arrow-key recall of sent messages, and a loading skeleton for a freshly chosen session; covered by contract regressions and the `bubble-actions`, `toast`, `composer-recall` and `history-loading` visual cases.
- Added the aurora, sliding tab plate, send launch, context-ring gradient and alarm, session-card sweep and settings stagger, all under the existing `Motion effects` switch; covered by a contract regression.

## Shipped in 0.6.18

- Moved pause/resume onto the goal strip as a bare glyph, stripped the frames off the panel's controls, thickened the rounds rail and tightened the container, queue rows and tool headers; covered by contract regressions and the goal, queue and tool visual cases.
- Added motion effects across the state-carrying surfaces with a persisted `Motion effects` setting that takes them all off; covered by a contract regression and the settings visual case.
- Pinned the device scale for screenshot runs so the visual suite renders identically on any display, which unblocked every case below 423 pixels and the cover renderer; fixed the 360x360 crowded layout that pushed the composer off the panel, and corrected two expectations that had gone stale while their cases could not run.

## Shipped in 0.6.17

- Cut the goal strip down to an 18px frameless line with a 6px flowing rounds rail, and gave its controls the space the frame had been taking - a wide labelled Pause/Resume and 29px actions.
- Compacted the queued-message rows and the tool call and tool group headers, which were spending most of their height on padding; the queue editor still grows to a ceiling and scrolls.

## Shipped in 0.6.16

- Moved the goal to a hairline strip under the composer, clear of the activity card that used to shove it around, and cut the collapsed state down to the orb, the round rail and the counter, with the objective on the tooltip and in the pencil; covered by a contract regression and the three goal visual cases.
- Made a message mark hold the scroll through the repaints that used to throw it away, widened the tick's hit area, and moved the jump-to-latest pill off the rail it was covering; covered by a contract regression and the new `mark-jump` visual case.

## Shipped in 0.6.15

- Added a persistent goal dock above the chat, collapsible to a line and expanding to the objective with edit/pause-resume/delete controls driven by `/goal` subcommands; covered by a contract regression and three visual cases.
- Made message marks resolve the live bubble by index at click time so they no longer go stale against the dashboard poll, and replaced the CSS scroll-snap magnet (which pulled the view off the top of the log) with a guarded JS pull; covered by contract and visual regressions.

## Shipped in 0.6.14

- Added a scroll rail marking the caller's own messages with click-to-jump, and a proximity scroll magnet that settles on them while the log is not following a running turn; covered by a contract regression and the `message-marks` visual case.

## Shipped in 0.6.13

- Made a queued prompt openable and editable in full inside the queue dock — wrapped untruncated text and a growing textarea instead of a clipped 8px line and a single-line input; covered by a contract regression and the `queued-long` and `queued-editing` visual cases.

## Shipped in 0.6.12

- Gave the composer its own persistent failure surface so a rejected send keeps Harness's reason on screen instead of losing it to the 3.2s transient timer and the 2.5s dashboard poll; covered by a contract regression and the `send-rejected` visual case.

## Shipped in 0.6.11

- Brought elapsed turn time and the running background-task count into the Chat activity block, reusing the session-card helpers and the shared one-second tick; covered by a contract regression and the `activity-meta` visual case.

## Shipped in 0.6.10

- Folded the live Think strip into the one activity block above the chat, so reasoning no longer covers the top row of a scrolled conversation and keeps its expander; covered by contract regressions and a new `thinking-scrolled-chat` visual case that fails on the old floating layout.

## Shipped in 0.6.9

- Made the portable build remove its own previous `%TEMP%` extractions on launch, including pre-rename ones, with the running directory, look-alike directories and directories held by another copy all excluded; covered by eleven regressions against a fake disk.

## Known gaps at 0.6.7

- **The animation and accessibility audit did not complete.** Three attempts stalled on
  infrastructure, so the CSS animation system had no systematic review this cycle — only the
  surfaces touched by these fixes. Worth re-running before the next release. The open
  questions were: transitions declared on elements that are toggled with `display:none` and
  therefore snap; `infinite` animations on always-present nodes; the same property animated
  by two rules with different durations, so the timing depends on cascade order; and contrast
  on the 8–9 px muted greys.
- **`forgetSession` is dead code.** `harness-api.cjs` exposes it and nothing in `src/` calls
  it, so `fullAccessSessions`, `sessionStateCache` and `historyCache` retain archived and
  deleted sessions for the life of the process. Harmless at current sizes, but it is a leak
  with a name that promises otherwise.
- **Sessions ranked past 18 are never enriched**, so they carry an empty preview and a
  default `idle` state — losing a real `error` — and `recentReplySessions` skips them
  entirely, so such a session can never reach the Avatar reply list even when it is the most
  recently updated one.

## Known gaps at 0.6.5

Recorded rather than quietly dropped. None of these block the release; all of them are
things a reader of the verification folder would otherwise have to infer.

- **No multi-tool parity receipt on Qwen 3.8 27B.** Two attempts failed for infrastructure
  reasons and both are kept: `qwen3.8-27b-multi-tool-parity-v064-failed-load.json` records
  LM Studio returning `Engine protocol startup was aborted`, and a later retry found the
  GPU already committed to another model with 683 MB free. The multi-tool path *is*
  verified live on Ling 3.0 Tiny (`ling-3.0-tiny-multi-tool-parity-v064.json` — 3/3 tool
  calls, 3/3 results, clean turn end), and the 27B has a passing dynamic-MCP receipt
  (`qwen3.8-27b-dynamic-mcp-v064.json`). What is missing is only the 27B *multi-tool*
  receipt. Re-run `npm run parity-smoke` once the 27B can be loaded.
  - Practical note: LM Studio defaults to 111 parallel slots and sizes a per-slot cache,
    which can claim the whole 24 GB card and is what blocked the retry. Load with
    `--parallel 1`.
  - Qwen 3.5 4B MTP was tried as a stand-in and is **not a substitute**: **one run in three
    passed**. The passing run made the expected three calls and emitted the completion
    marker. The other two looped on `grep` — one to the 100-call cap, one stopping at 79,
    so it is not merely a cap artifact — and neither emitted the marker. The recorded
    receipt is one of the failures, `qwen3.5-4b-mtp-multi-tool-parity-v064-no-marker.json`.
    Tool *parity* held in every run — calls and results matched exactly, zero errors,
    `runningAfterTurn` false, no lingering activity — so the widget's transport and live
    rendering are fine and the instability is the 4B model's planning. Re-running until one
    came back green would have been cherry-picking.
- **Live update flow has not been walked end to end by a human on this machine.** Staging,
  digest verification and restart survival are covered by
  `test/update-orchestrator.test.cjs` and `test/portable-update-stage.test.cjs`, and
  `scripts/verify-release-artifacts.cjs` checks the published payload on both sides of
  checksum creation — but pressing Update on an installed build and watching it restart is
  still a manual step.
- **The portable build reuses its temp extraction directory.** A relaunch after replacing
  the exe can silently keep running the previous build; confirming a version means checking
  the unpacked `app.asar`, not the file timestamps. *Partly addressed in 0.6.9*: the app now
  deletes previous extractions on launch, so they no longer accumulate — but the stub still
  reuses a directory within a single version, so the version check above still applies.

## Epic: Overlay quality

### Feature: Overlay diagnostics

- **Purpose:** make Game mode verifiable without guessing.
- **Behavior:** an optional diagnostics row reports requested layer, effective always-on-top state, current display, window mode and whether the target foreground window is exclusive fullscreen, borderless or ordinary.
- **Acceptance:** diagnostics contain no session text, file paths or model prompts and can be copied as a small support receipt.

### Feature: Reproducible fullscreen overlay smoke

- **Purpose:** replace subjective “it looks visible” checks with a repeatable borderless-game receipt.
- **Behavior:** sample foreground ownership, game/widget bounds, visibility, cloaking and z-order for 15 seconds while taking three monitor captures. Produce a compact JSON summary and hashes for the evidence files.
- **Acceptance:** the game remains foreground for at least 95% of the passive phase; the widget remains visible, uncloaked and above the game in at least 95% of samples; any disappearance longer than 250 ms fails the run. Exclusive fullscreen is reported as a capability probe, not silently treated as borderless.

### Feature: Per-game overlay profiles

- **Purpose:** remember layer, opacity, size and compact position for selected game executables.
- **Behavior:** profiles are opt-in and local; unmatched apps use the global defaults.
- **Acceptance:** changing the foreground game switches only presentation settings and never changes the selected Harness session or permission preset.

## Epic: Compact productivity

### Feature: Voice input after Harness audio support

- **Purpose:** record a short voice prompt directly into the composer when the installed Harness message schema exposes a supported audio content block.
- **Current gate:** Harness 0.1.1-rc.2 exposes text, image and file-reference content but no audio input block, so 0.6.4 intentionally does not record or silently transcribe microphone data through an unrelated provider.
- **Acceptance:** recording is opt-in, visibly bounded, reviewable before send, cancellable without leaving a file, and covered by the same attachment/privacy limits as images.

### Feature: Quiet notifications

- **Purpose:** temporarily mute completion slides and sounds while keeping state changes and unread replies.
- **Acceptance:** supports a timed mute and an until-enabled-again mode, survives restart, and remains visible in compact mode.

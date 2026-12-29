# Changelog

All notable changes to NeoXider Agent Deck are documented here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.4.4] - 2026-12-29

- Target DeepSeek Harness 0.4.0-rc.1 for fallback launches and compatibility checks. The acceptance test verifies that automatic compaction produces a checkpoint and that the conversation continues after manual compaction.
- Resize the composer to fit the draft up to its height limit. A single line stays compact after folding and reopening the widget.
- Remove the live characters-per-second counter from the thinking strip.

## [1.4.3] - 2026-12-20

- Restore the conversation on startup even if a live stream connects before the first history read. Retry a transient empty snapshot and keep the loading indicator visible until the initial conversation arrives.

## [1.4.2] - 2026-12-20

- Keep the question navigator visible even when the chat fits in the window or the latest page contains only agent activity.
- Use the Harness turn outline to show earlier questions before their messages load. Select a tick to load the relevant history and jump to the question.
- Keep the right gutter clear of chat bubbles and omit autonomous turns and slash commands from question counts.

## [1.4.1] - 2026-12-20

- Avoid writing the speed indicator's visibility attribute on unchanged polls. The Windows input regression caught this before 1.4.0 was published.

## [1.4.0] - 2026-12-20

### Added

- Show live characters per second, completed reply throughput in tokens per second and time to the first response block when timing data is available.
- Include GPT-6 and DeepSeek catalog rates and account for long requests at their own tier.

### Fixed

- Support DSH 0.3 authentication, model catalogs, image reads and background job acknowledgements. Wait for a busy persistent worker before submitting the next program for that agent.
- Keep the conversation visible through long runs of tools. Read older pages until the transcript fills the window and load tool details on demand.
- Match DSH retry accounting. Keep local model comparisons out of API totals and retain token counts for routes without a known price.
- Reuse unchanged idle session previews, reduce work during streaming and keep the original prompt prefix when compacting a local session on the same model.
- Make the collapsed widget controls reachable by keyboard.

## [1.3.5] - 2026-12-09

### Fixed

- **A healthy Harness start was reported as failed.** Deck gave Harness 30 seconds to print its launch URL, but DSH 0.2.2 with MCP plugins takes 35 to 40 seconds, and 85 seconds on the first start after a Node upgrade. Start and Restart then showed "did not become ready before the startup timeout" or "Harness is running, but the widget lost access" while Harness was a few seconds from ready. Deck now waits up to three minutes. A Harness that exits early still fails at once, and the error of a timed-out Restart no longer stays on the banner once Harness answers.
- **The chat jumped while you read older messages.** When a row above the one being read changed height on its own (an Inter font subset loading the first time its characters show, a tool card easing open or shut), the text moved by that much: 298px for a grown row, 33px for an opening card. The log now keeps the row being read in place. Regression checks in `npm test` and `npm run test:stability` cover it.
- **A long compaction through device access was cut off.** The device-access proxy waited at most 15 seconds for Harness's response headers, and a compaction can take longer. The wait is now unbounded; a dead Harness still surfaces as an error.
## [1.3.4] - 2026-12-02

### Fixed

- **The chat menu (...) on Agents opened the chat instead of the menu.** Every button shrinks a little while pressed, and that press style replaced the transform that centred the menu button on its card. The button jumped 13px down under the pointer, the release landed on the card, and the card's click opened the chat. The button is now centred without a transform. A real-pointer test in `npm run test:input` covers it.
- **The Undo toast covered the next menu.** After one chat was archived or deleted, its Undo toast stayed on top of the menu opened next, and a click meant for Delete hit Undo. Menus now sit above toasts.
- **The Edge and avatar badge counted notifications, not agents.** One chat finishing ten turns in a row added ten, so the badge read 27 for a handful of agents. It now counts the agents that stopped (finished or failed) while the widget was folded. An agent that starts again leaves the count, and opening the widget clears it.
- **The compaction divider showed a wrong size after compacting.** It took the size before from the provider (732k) and then subtracted Harness's heuristic price of the replaced range (384k), so a compaction that brought the context to 56k read `732k → 352k`. Both numbers now come from the provider: the last request before the compaction and the first one after it. Until that first reply lands, the divider shows only the replaced fragment, and it updates in place when the reply arrives.
- **A chat's cost was repriced at the model selected now.** Every token the chat had ever used was multiplied by the current model's price, so switching a Sonnet chat to Opus made `~$64` jump to `~$118`, and switching to a local model hid the spend. Deck now keeps each chat's tokens split by the model that served them. A loaded history prices its requests exactly from the log. Each dashboard poll adds the growth of the total to the model that served the latest request, so switching the model with nothing sent changes nothing. The tooltip lists every model and its share. Usage older than what Deck has seen or loaded is priced at the most likely model and marked as assumed.

### Added

- **Rename and Archive in the chat menu.** Rename edits the title right in the menu (DSH `session/rename`). Archive hides the chat at once with Undo, and asks first when the chat is working, because archiving stops it.

### Security

- `npm audit` reported new advisories in the build tooling only: cross-spawn (critical, Windows batch-file command injection) and node-tar (high, symlink escapes and parser bugs in every 7.x). cross-spawn moved to 7.1.2 within range. `tar` is pinned to 8.0.5 through `overrides`, since `electron-builder` still asks for `^7.5.7`. Packaging was checked with it. Nothing in the app itself changed.

## [1.3.3] - 2026-11-18

### Fixed

- **Image previews and full-size images on DSH 0.2.2.** A sent or queued image showed only an `image` chip, and clicking it failed with `wire field "request..."`. DSH 0.2.2 reads an image from its whole durable reference (`attachmentId`, `mediaType`, `bytes`, `width`, `height`) instead of looking the id up in the session, and Deck still sent the id alone. Deck now carries the reference from the history and queue blocks to every read (thumbnails, the queue strip, the full-size view and the viewer window) and falls back to the id for a 0.2.1 Harness.
- **Copy and Reuse beside your own message vanished on the way to them.** The buttons sit to the left of your bubble with a 6px gap, and crossing that gap ended the bubble's hover, so the buttons disappeared before the pointer reached them. The gap is now part of the button row, and the row waits a moment, still clickable, after the pointer leaves.

### Changed

- **Providers and models read apart in the model picker.** A provider is now a header band with its model count in a badge, and its models are indented on a rail beneath it; before both were rows of nearly the same size and colour, and a provider named like its only model could not be told from it.

### Security

- `npm audit` reported GHSA-fc5q-39xc-vjpf (picomatch ReDoS, high) with no patched picomatch yet. It reached Deck only through the build tooling (`electron-builder` → `@electron/rebuild` → `node-gyp` 12 → `tinyglobby`). Deck has no native modules for node-gyp to build, so `node-gyp` is pinned to 11.1.0, which does not use picomatch. Nothing in the app itself changed.

## [1.3.2] - 2026-11-13

### Fixed

- **The queue on DSH 0.2.2.** DSH 0.2.2 sends every projection an event changed in one frame (`changes: [{ key, val }]`), and Deck only read the 0.2.1 frame with one `key` and `value`. So after connecting Deck never saw the queue change: a message queued behind a running turn vanished from the queue dock a second after it was sent, and one sent with Send now stayed listed in the dock instead of moving to the transcript as steering. Deck reads both shapes now.

### Note

- Send now hands the message to the agent's next step, which is how DSH steering works: the agent reads it when its current model call or tool call ends, not in the middle of one. A long thinking step still has to finish first.

## [1.3.1] - 2026-11-11

### Added

- **Solid window** (Settings, and Ctrl+K). The full widget becomes a solid rectangle while it rests: nothing in the panel is see-through and the corners are square. One switch instead of three opacity sliders, which keep their values for when it is turned off again. The avatar and the edge line keep their look, and the window takes its transparency back for a fold and returns to solid about a second after it has unfolded.
- **Optimized mode** (Settings, and Ctrl+K). The solid window with every animation and transition off, whatever the Motion effects switch says; switching it off gives both back as they were.

### Fixed

- **Jerky animation in a transparent window on Windows.** 1.3.0 took the endless animations off the main thread, and on the machine it was measured on the widget still stuttered, in every animation, with nothing running on the page at all. A trace of the GPU process showed why: a transparent window (and any window with a native opacity under 100%) has to be blended into the desktop by the Windows compositor, and there that blending stalled inside `Present` for 100-500 ms at a time. One dot moving in the real widget window: 57-96 frames a second with 18-42 pauses over 25 ms in six seconds. The same window made solid: 121-144 frames a second with 0-9 pauses. That is what Solid window is for. The earlier measurements missed it because they were taken in an opaque test window.
- **Fewer and shorter pauses while the window is transparent.** On Windows Deck now asks Chromium for a waitable swap chain, so a frame the compositor is slow to take no longer blocks the GPU process: 8-17 pauses instead of 18-42 in the same test, none longer than 105 ms where they used to reach 500 ms. `AGENT_DECK_PLAIN_SWAP_CHAIN=1` turns it off.

### Known

- A fold to the avatar or the edge, and the unfold back, still play in a transparent window, so on a machine with this problem they can still stutter. Optimized mode has no fold animation to stutter.

## [1.3.0] - 2026-11-11

### Added

- **Go to a chat or run an action: Ctrl+K.** A switcher over the widget lists the chats (with what each is doing) and the common actions; typing filters both, the arrows move, Enter opens. A chat opened this way is ready to type into.
- **Find in the open chat: Ctrl+F.** Matches are highlighted in place, the bar counts them, Enter walks back through the chat and Shift+Enter comes forward. It searches what you and the agent wrote, across the whole loaded history, not only the part on screen.
- **Ctrl+Tab and Ctrl+Shift+Tab step through chats.**
- **The header names the open chat.** The title bar shows the chat's title instead of the product name, and a click on it goes to the list of chats and back. The window carries the same name, so Alt+Tab and the taskbar say which chat is open. The version and the GitHub link live in Settings → Updates.
- **Alt+Tab lands in the message field.** Switching to Deck from the keyboard puts the cursor where you type, unless a menu, Settings or a question is open or you were already in another field.
- **Keep fullscreen games in front** (Windows, on by default). While a fullscreen game or presentation holds the screen, clicking Deck no longer takes the focus from it, so a game that minimises when it loses focus stays up while you use the buttons, scroll or switch chats. Clicking a text field, or a Deck shortcut, still takes the keyboard on purpose.

### Changed

- **Endless animations no longer run on the main thread.** The light on the activity row, the sweep on a working chat's card, the goal's flow, the loading skeleton, the question pulse, the update chips, the edge line's colours, the rim light round the composer and the window, and the effort chip's wash and rim were all animated by repainting (a moving background, a shadow, a gradient angle), which restyled the page on every frame for as long as an agent worked: 14-26% of the main thread at 144 Hz. Each is now a layer of its own that the compositor moves, and the page does no work for them at rest: 0.1-0.3%. They look the same.
- **A change of agent state no longer restyles the conversation.** The colours of the state light were inherited from the page's root, so every switch between thinking, tools and writing restyled every message on every frame of a 0.9 s fade: 70-90% of the main thread on a long chat, about once a second while an agent works. The light now belongs to the few elements that draw with it; a switch costs 2-4 ms instead of 15-28 ms. In the streaming benchmark (13 chats streaming over a 2,400-message chat) the worst frame went from 117 ms to 33 ms and long tasks from 16 to none.
- **The activity row stays where it is.** With "Show live activity" on, the row above the chat used to appear with a turn's first thought and leave when the turn ended, and the conversation under it moved both times. It now keeps its place: between turns it rests on the chat's last thought or says the chat is idle, and a turn that has not reasoned yet says so. Windows 420 px tall or shorter give the resting row up for the conversation.
- **Closer text.** Lines in the conversation sit at 1.42 instead of 1.55, with paragraphs, list items and headings drawn in to match.

### Fixed

- **A thought from the previous turn is never shown as the current one.** A turn that opened with a tool call could show the last turn's reasoning under "Thinking".

## [1.2.18] - 2026-11-10

### Fixed

- **The context meter no longer drops out from time to time.** DeepSeek Harness 0.2.2 forgets a chat's context window whenever a request names a model whose window it does not know, and counts a reply that reported no usage (a stopped or failed attempt) as an empty context. Deck took either answer at its word, so the ring fell to 0% or went blank until the next good request. It now keeps the last real figure until a real one replaces it; a compaction still lowers it.
- **Usage is read wherever Harness puts it.** A reply can carry its token usage in its stream instead of on the message itself, and a failed attempt carries it only there. Deck now reads both, the way Harness's own meter does, so the ring moves with every request.

### Changed

- **Context figures survive a Deck restart.** The per-chat figures (token counts and window sizes only, never chat text) are kept in Deck's data folder, so the ring and the `ctx` percentages in the Agents list are there right after an update instead of appearing chat by chat as each one is opened.

## [1.2.17] - 2026-11-08

### Fixed

- **A background `run_code` no longer leaves a chat that Harness refuses to open.** A script that went to the background keeps calling tools after its turn ended, and DeepSeek Harness 0.2.2 writes each of those calls into the chat's log; a log with such a call between turns fails to load as "tool/ptc-dispatch is outside an open turn". Deck's background-code integration now holds those entries and writes them as the next turn opens, so the log stays valid. A chat already damaged this way still has to be repaired once.

## [1.2.16] - 2026-11-08

### Fixed

- **The context meter and the context card work again on DeepSeek Harness 0.2.2.** Harness no longer puts how full a chat's context is into its chat list, so the meter sat at 0% and the card had no figure. Deck now takes it from the snapshot it already opens when it reads a chat, keeps it moving from each reply's token usage and each request's context window as they stream, and hands it to the chat the way the list used to.


## [1.2.15] - 2026-11-07

### Fixed

- **Picking a preset no longer leaves a new chat behind.** In an empty chat the pick already switched that chat in place, but Deck announced it as "New session" as though a chat had been made; it now says the preset was switched. The chat is re-created under its own folder, so a chat outside any workspace is reused by Harness instead of risking a copy in the default folder.
- **A pick from a chat that has messages takes over an empty chat before opening a new one.** A started chat keeps its preset, so the pick needs another chat. Deck used to mint a new one every time and leave the old empty chats piling up in Harness. It now reuses the newest empty chat of the same folder that is not running and has no queued message, and opens a new chat only when there is none.

## [1.2.14] - 2026-11-07

### Fixed

- **A `run_code` that goes to the background finishes again.** Deck's DSH integration hands a `run_code` call that runs longer than 1.5 seconds to a background job. On DeepSeek Harness 0.2.2 every such job failed in two ways, and the agent saw a hub search or any other slow work in a program fail:
  - Harness freezes a call once its answer is delivered, and for a job that answer is the "running in the background" note. When the program ended, Harness wrote to the frozen call and the job failed with "Cannot assign to read only property 'signal'", losing the result.
  - Harness closes a step's tools when the step ends, so every tool the program called after the hand-off failed as `unknown tool`. A program now keeps the tools its step admitted, minus any since removed.
- **A tool call the model writes as text with a name that is no tool goes back to the model as an error.** Before, the turn ended on the written call, like `<function=tools>` in place of `tools.job_output(...)` inside `run_code`. The call is now refused before it runs or asks for approval, with the declared tools the model most likely meant. In code mode the error says that other tools are called as `tools.NAME(...)` inside a `run_code` program. After three such errors in a row the text is left as it is, so a model that keeps writing them cannot loop. Names like `tools.read` now also resolve to the tool they name.

### Added

- `npm run test:dsh-integrations -- --entry <dsh/lib/bin.js>` runs the DSH integrations in a headless Harness with an isolated home and a scripted model, for checking them after a Harness upgrade.

## [1.2.13] - 2026-11-07

### Added

- **The model menu names the agent preset too.** Under "Choose model", a "Preset" row names the preset and opens the preset list.
- **The font is a list with six faces:** Inter (bundled, the default), System UI, Verdana, Tahoma, Calibri and Arial. Each one shows in its own face in the list.
- **A goal can be deleted from its strip.** The trash beside the round counter takes two presses, like the one in the open panel, which was the only place delete lived.

### Fixed

- **Copying works.** Every copy button said "Could not copy", both the one for a whole answer and the one on each code block. They wrote through the page's clipboard API, which needs a permission Deck denies its renderer, and a focused window. The main process now writes the text, and reading the clipboard stays closed.
- **An answer's copy button sits under the answer.** It used to float beside its first line. The row lives in the room already left under an answer, so the answer grows no taller.
- **The preset chip appears when Deck starts before Harness.** The first roster request came back empty while Harness was still starting, and Deck took that for "no presets" for good. An empty roster is now asked again every 15 seconds.
- **A long model name no longer pushes the preset chip into spend.** The middle of the chat heading keeps the room it needs, and the model name shortens with an ellipsis.
- **The goal strip tells a running goal from one that only looks active.** DeepSeek Harness 0.2.2 keeps whether a goal runs on its own outside the goal state it publishes, and every agent starts with it off. So after a Harness restart, or once a chat is opened again, a goal whose phase says "active" ran no rounds, and the strip offered a Pause that did nothing. Deck now reads that switch for the open chat's goal (`goals/get`). Such a goal shows as stopped, with a Start that resumes it.
- **Pause also stops the round under way.** Harness's pause only holds back the next round, so the agent kept working, sometimes for minutes, after the strip said Paused.

## [1.2.12] - 2026-11-07

1.2.11 was tagged but never published. Its Windows build ran the transcript stability check, which caught the new preset chip rewriting its own attributes on every unchanged poll. The chip now writes only what changed, and the open menu redraws only when the roster or the chat's preset does. Everything in 1.2.11 ships here.

## [1.2.11] - 2026-11-07

1.2.10 was tagged but never published: GitHub gave its macOS arm64 build no runner. Everything in it ships here.

### Added

- **An agent preset chip beside the model.** It names the preset the open chat runs, as Harness records it, and opens the roster with each preset's description. Harness's default is marked, and a preset Harness cannot compose is shown disabled with the reason. A preset is fixed when a chat is created, so a pick opens a new chat with that preset in the same workspace. A blank chat takes the preset in place. With no chat open, the pick waits for the first message. Deck remembers the pick, and "+" starts with it too. On a narrow window the chip keeps its icon only, and the name moves to the tooltip and the menu.
- **A font setting, and a new default face.** Settings → Font offers three faces:
  - **Inter**, the new default. It is bundled, so it reads the same offline and on every machine. Its tall lowercase stays legible at 11–12 px, with Inter's tailed l and serifed I, so "Il1" never reads as three strokes.
  - **System**, the face the widget used before.
  - **Verdana**, whose wide letters were drawn for small screen sizes.

  Inter is licensed under the SIL Open Font License (`src/renderer/assets/fonts/Inter-OFL.txt`).
- **Integration `dsh-tool-call-recovery`.** It runs the tool calls a local model wrote as text. Strata and llama-server turn `<tool_call>` text into a call only when the function name is declared. Qwen-family models often write the names they were trained on, such as `read_file` or `run_shell_command`, or an MCP-style name for a native tool, and such a call came back as message text that never ran.

  When a reply has no tool call and its text ends in written calls, each call is matched to a declared tool and run as a real call:
  - by its exact name;
  - by a segment of an MCP-style name;
  - by a known alias (`read_file` is `read`, `run_shell_command` is `pwsh` or `bash`);
  - by a unique word prefix.

  Argument names are fitted to the tool's schema the same way. Quoted examples, cut-off calls and names that do not resolve are left alone, and no alias tool is added to the prompt.
- **Integration `dsh-memory`.** It gives a preset memory that lasts across sessions:
  - one Markdown file per fact in `~/.dsh/memory`, with an index derived from them;
  - the index reaches the model as runtime context, within a byte budget;
  - `memory_save`, `memory_read`, `memory_search` and `memory_delete`, and a prompt section on what is worth keeping and what never is.

  It needs no database, network access or third-party code.

### Fixed

- **The `dsh-background-code` integration works on DSH 0.2.2.** DSH 0.2.2 gives every PTC executor its own `run_code` transport and no longer has `ctx.tools.requirePtcTransport()`, so the plugin failed to load and long `run_code` calls stayed in the foreground. It now listens on the shared `tools/execute` waterfall, and a finished job reports the program's value rather than the whole tool result.

## [1.2.10] - 2026-10-28

1.2.9 was tagged but never published: a timing test failed on the macOS Intel build. Everything in it ships here.

### Fixed

- A long message shows its end as you type it. The message box held a whole number of lines counting its paddings, so a part of a line always showed cut at its foot, and typing at the end let the next resize snap it back a line: the words just typed sat half hidden. It now holds whole lines between its paddings, follows the end while you type there, and a line scrolled into a padding fades instead of showing cut.
- The Stop button comes back after a stop while a goal goes on. A stopped chat was shown idle until Harness listed it idle, and a goal starts its next round at once, so Harness never did: when that round's start did not reach Deck, the chat stayed idle on screen for good while the agent worked round after round, with no Stop. A stop now holds the chat idle for six seconds at most.
- A test of the remote-access proxy's header timeout allowed 30 ms, which a loaded macOS runner sometimes needed just to deliver the headers; it failed the 1.2.9 build. It allows 250 ms now.

## [1.2.9] - 2026-10-28

### Added

- The agent's question can be folded away for now. A chevron in its head folds the card into one line - "The agent is asking" and the question in short - so the chat under it can be read and written to while the answer waits; the line or the chevron opens it again, as it was left, typed answers included. A folded question stays folded across polls and when its chat is opened again, a new question comes open, and "Answer below" in the chat or a question notification opens it.

### Fixed

- The newest release is the one installed copies are offered. Two releases tagged minutes apart could finish building in either order, and the one that published last took GitHub's Latest, which the update check reads: v1.2.7 took it from v1.2.8. A release now publishes without taking Latest, and Latest then goes to the newest version.

## [1.2.8] - 2026-10-28

### Fixed

- The amount in the context card stays on one line. A long note beside it - "spent at list prices · as Qwen3.8 Flash" for a local build - squeezed it, and ~$7.86 broke into ~$7.8 and a 6 under it. The note wraps now, the amount does not.

## [1.2.7] - 2026-10-28

### Fixed

- A chat's spend counts what its subagents spent. Harness counts a session's tokens from its own log, and every subagent is a session of its own, so the chip, the context card and the chat's card in Agents showed the chat alone, however much its subagents did. Each subagent, every level down, is now priced at its own model's list price and added in: the chip shows the total, its tooltip and the context card split it into this chat, its subagents and the total, and a subagent without a list price is named as such rather than guessed.
- The full chat opened from the avatar's recent chats folds back into the avatar after a send again, and its heading offers the way back (Settings: "Back to the avatar after sending", on by default). 1.2.6 opened it from the arrow without either.

### Removed

- The small chat window that grew up out of the avatar's panel. Since 1.2.6 a second click shows the chat inside the panel and the arrow opens the full chat, so nothing opened it any more; its module, its window mode in the main process and its placement rules are gone.

## [1.2.6] - 2026-10-28

### Changed

- A second click on a chat in the avatar's recent chats opens it right in the panel: the chat's newest messages, formatted, with its tool calls as one-line chips, above the same message box. You read the answer and reply without the widget unfolding, and after a send the panel stays on the chat: your message shows at once and the answer arrives in it. Its head has the way back to the list, the chat's name and how it is doing, and the full chat. The panel grows around the slime to 420x360 for it and stays on the screen whole, so a slime parked on the taskbar keeps its message box in sight. It used to open a separate small window.
- The arrow beside a recent chat opens the full chat. It opened the same small window as the second click.

## [1.2.5] - 2026-10-28

### Changed

- The Thinking card stays up for the rest of the turn. It came only while the model reasoned, so it vanished and came back with every switch between thinking and calling tools, and the chat under it jumped each time. The turn's latest thought now stays on it, a shade quieter, while the model acts on it or writes its answer; it goes when the turn ends or another chat opens. Show thinking is on by default, as before.
- A local build of a listed model is priced as that model: `qwen3.8-flash-next-iq3_xxs-262k` in LM Studio costs what the same tokens cost on Qwen3.8 Flash, at Alibaba's list prices. It used to say **free**, which hid what a session was worth. The spend, its tooltip and the context card say it runs locally and which model priced it; a local model with no listed original is still free. Qwen3.8 Flash, Omni Flash, 27B, Max, Max Prime and 2.4T-A95B are priced, hosted or local.

### Fixed

- A subagent's chat shows its tokens, context and spend. Its context meter read "unavailable" and its spend and model were nowhere: Deck looked the open chat up in the Agents list, which leaves subagents out, so nothing was found. The subagent's own session row now comes with the poll; its bar shows context and spend (`19% · ~$0.38`) and, hovered, the same card as the context meter: model, tokens, cache and time. A subagent that ran once, which has no message box and so no meter, shows it too.

## [1.2.4] - 2026-10-28

### Fixed

- Deck finds a new release even on a computer that sleeps. It looked again six hours after each check on a timer, and timers count only the time the machine is awake, so a Deck left running across nights could go days without looking: one that had been up for two days had missed four releases. It now checks every two hours by the wall clock, within ten minutes of waking, and a check or download that never settles no longer holds back every later one.

## [1.2.3] - 2026-10-28

### Fixed

- Messages can be written and queued while `/compact` runs. The message box waited for any Harness command to return before it took the next message, and a manual compaction - the model writing the summary - can take a minute. Harness accepts messages meanwhile and starts the queued turn once the compaction is done, so a command still running after a moment now lets the message box go; its result, or its error, still lands in the chat.

## [1.2.2] - 2026-10-28

### Changed

- The Thinking card comes only while the model is thinking. With Think on it used to stay up for the whole turn and relabel itself - Waiting, Using tool, Working, Writing - so a model that was not thinking still had a think block on screen. Those states show in the avatar, the rim light and the tool cards; Deck's own notices (an error, a capture, files ready, a new session) still use the card.
- Subagents and background jobs list the newest answers first: the ones at work on top, then the one that answered last. Finished subagents used to follow the order they were started in, so one that had just answered could sit under ones that finished long before. DSH does not record when a subagent answered, so Deck notes the poll on which it stopped, and places one that finished before Deck saw it at its last prompt plus the time it worked.
- A model running on your own machine shows as **free** in the chat's spend, its context card and its card in Agents, with its tokens still counted. A quantised build (Q1, IQ3_XXS, Q4_K_M, F16, a .gguf) or a local runtime's provider (LM Studio, Ollama, llama.cpp, vLLM and the like) counts as local; it used to say there was no list price, as if its spend were unknown.

### Fixed

- A compaction shows where it happened again. DeepSeek Harness 0.2.1 marks the message a compaction leaves in the conversation `compact-checkpoint`; Deck knew only the older marker, so every compaction a current Harness made, automatic or `/compact`, was dropped and only older ones of the same chat kept their divider.

## [1.2.1] - 2026-10-28

### Changed

- **Smooth with many chats streaming at once.** With thirteen chats streaming over a 2,400-message conversation, Deck spends about 0.4 s of eight seconds in long tasks instead of 2.1 s, and the slowest frames halve from 100 ms to 50 ms (`npm run test:scale`):
  - A streaming answer is formatted a block at a time. The finished blocks are formatted once and stay; only the block still being written is formatted again on each update. Before, the whole answer went through Markdown and was laid out again several times a second, up to 60,000 characters at a time.
  - The conversation no longer sizes the panel by its own content. Every streamed word made the panel measure the whole transcript again, 14–30 ms of layout per update on a long chat; it is about 2 ms now.
  - The Thinking line no longer re-anchors the conversation on every reasoning chunk, only when it appears, goes or changes height.
  - A running chat whose live stream spoke within the last few seconds is not re-read on every poll. Each read made DSH decode the chat's log, so twenty agents at work cost twenty decodes every 2.5 seconds on top of their own streams.
- **A four-minute release gate.** `npm run test:gate` runs every suite and reports each one's time and what to rerun. The visual suite runs on a pool of workers (7.5 minutes down to about 2.5) and collects every failure instead of stopping at the first; failures are retried once, alone, at the end, and `node scripts/ui-visual-smoke.cjs --failed` reruns only them.

## [1.2.0] - 2026-10-28

### Added

- **Write to a subagent.** A subagent's chat has a message box when its parent started it continuable: the message goes to the subagent through its parent, queued for its next turn, with images if you attach them. Stop in that chat stops the subagent the way its parent would. A one-shot subagent, which ran once and answers to its parent alone, keeps a note saying so instead.
- **Claude theme.** Deck takes the Claude Code app's colours: warm slate surfaces, ivory text, the clay accent with kraft beside it and the blue focus ring, flat like the app, with one colour per state at the rim, the avatar and the edge strip. It is the default, and every install moves to it once; the other themes stay under **Settings → Appearance**.

### Changed

- The subagents chip sits under the Thinking line and counts working/total for each kind: `Subagents 2/29 · Jobs 1/3`.

### Security

- Electron 44.10.0, with its fixes for permission checks attributed to the wrong origin, SameSite cookies in windows opened from links and the compromised eMudhra intermediate certificates. The build tools' undici and fast-uri are on their patched releases.

### Fixed

- Thinking no longer blinks in a subagent's chat, and the conversation under it no longer jumps. The session list leaves subagents out, so every poll took the open subagent for a stopped chat and put Thinking away until the next live frame brought it back; the open subagent's state now comes from its parent's list of subagents.
- Scrolling through long answers holds still:
  - A long answer that arrives no longer swings up and down. Its arrival spring scaled it from the top corner, so a line far down a 16,000 px answer moved by up to 440 px for half a second; a row taller than the log now arrives without the spring.
  - Reading inside an answer that is still being written no longer throws you about 10,000 px away the moment it finishes. The finished message now takes over the live bubble you are reading.
  - The text no longer shakes while the Thinking line or another strip eases in above it. Re-anchoring divided by the log's rounded height, so an anchor far up a long answer came back 15–35 px off on every frame, and the error added up.
  - PageUp, the up arrow and Home scroll up instead of being pulled back to the newest line. Keys pressed after clicking the conversation's text reached the page rather than the log, and the log took the scroll they caused for a layout correction.
  - One very tall answer no longer inflates the size guessed for unloaded messages, so the scrollbar thumb stops jumping and dragging it lands where it points.

## [1.1.3] - 2026-10-23

### Fixed

- A subagent's chat opens again. DeepSeek Harness 0.2.1 reads a subagent's log only under its parent's address and refused the plain session address Deck asked with, so every subagent opened on "History could not be loaded" and its live stream never started. Deck now asks for a subagent's history, older pages, live stream and model under its parent.

## [1.1.2] - 2026-10-23

### Changed

- A verified update installs itself, silently, once Deck sits as the avatar or the edge strip with nothing typed in any chat, nothing attached and nothing still sending. Before, a downloaded update waited for the chip, and an installed copy could stay days behind, still showing what the update had already fixed.
- **Ctrl+Alt+Shift+Space** toggles: pressed while the full widget is in front it collapses back to the avatar or strip it came from. While the full widget sits behind another app, the shortcut brings it forward instead.

### Fixed

- Pressing the show shortcut again and again no longer makes the widget taller each time. At a fractional display scale (125 %, 150 %, 175 %) a full window whose edge fell between two device pixels grew by a pixel or two whenever its bounds were applied; the full window is now placed on the device-pixel grid.

## [1.1.1] - 2026-10-22

### Changed

- An offline Harness says nothing beside the avatar any more, not even the notification 1.1.0 showed for a few seconds: the avatar stays a plain pet in its muted offline look, walking and falling as usual. Hovering it says Harness is offline; the banner in the full widget starts it.

## [1.1.0] - 2026-10-21

### Added

- **Follow DSH Desktop.** Deck can follow the Harness inside the DSH Desktop app as well as its own `dsh web`. **Settings → DeepSeek Harness** picks Auto (whichever is running), DSH or DSH Desktop, and the chip above the Agents list says which one Deck shows and switches it. DSH Desktop is found through its own log; Deck never starts, restarts or stops it, but offers to open the app when it is not running, and says when a newer DSH Desktop is out.
- **One-press Harness updates.** Deck follows DeepSeek Harness's stable releases. A new one is announced once, as a toast in the widget or a notification beside the avatar, and stays as a **DSH x.y.z** chip in the title bar. Pressing it installs the release next to the running Harness and restarts onto it, after saying how many agents the restart would stop.
- **Subagents and background jobs.** The chip above the conversation counts the open chat's subagents and jobs and opens a panel with all of them: each subagent with its state and time, nested under the one that started it, and each job with its output. A working subagent or a running job can be stopped from there, and a subagent opens as a chat of its own, read-only, with the way back to its parent above it.
- **Pin and delete chats.** Every card in Agents has a menu (also on right-click): pin it to the top of its group, open it in Harness, or delete it. Delete works like Delete in DSH: the chat goes to Harness's archive, a working one is stopped first, and **Undo** brings it back.
- **A viewer window.** Click an image in the chat or in the message box, a file an agent attached, a link to a file, or a file path an agent writes in code (`docs/plan.md`, `src/app.js:42`) and it opens in a window of its own: an image to zoom and pan, Markdown to read or see as source, code with highlighting and line numbers at the line named, plain text, and for anything else Open with the default app and Show in folder. Relative paths are found in the chat's folder; links inside a document open next to it. The window follows the widget's layer, so it is above everything when the widget is and out of screen captures with the private overlay.
- **What a chat has cost, on hover.** Hover the context meter for the open chat's spend and its cost per turn, how full the context is and what fills it (system prompt, tools, messages), the number of turns, replies and tool calls, input, output and cache tokens with their prices and the cache hit rate, how long the last turn took, and when the chat started.
- A DSH plugin, `integrations/dsh-agent-deck`, that opens the widget from a Harness session and reports whether it is installed, running, and following the Harness that installed it, along with its mode (chat, avatar or hinge) and window layer.
- What the open session has spent, in the chat heading beside the model chip and on its card in Agents. Harness reports tokens but never money, so Deck prices the session's own totals with the list rates from the model catalog it ships. A model with no list rate, such as a local one, shows no figure rather than a guess.

### Changed

- **Chats open at once.** A chat opens on its newest messages, and older ones load as you scroll up to them. Every open used to read the whole transcript from Harness: a chat of 6,400 messages took 7 s to open and almost 5 s to refresh, and now takes 0.2 s and 0.1 s. A chat opened before paints immediately when you return to it, and hovering one in Agents reads it ahead of the click. Image previews are fetched once instead of on every refresh, and a long running chat is polled with a short read instead of 120 messages every 2.5 s.
- **Screenshots in a tenth of the time.** A display capture took 0.7-1.8 s just to read the screen, because Chromium's DirectX capturer only delivers its first frame on its next refresh; Deck now captures through GDI, about 120 ms with the PNG. A region is captured the moment it is picked, and the selection overlay is kept out of the shot.
- A sent message takes its attachments with it: they leave the message box at once instead of waiting there for Harness to accept the upload, and come back if the send fails.
- Agents reads like DSH's own sidebar: newest activity first in every group, pinned chats on top, and with a long list a **Recent** group above the others. Cards slide to their new places instead of jumping.
- A chat opened from the avatar's recent chats takes the panel's place: a small window that grows up out of the panel, its message box where the panel's was, with nothing in it but the way back, the chat and the message box. One press opens it in the full widget.
- An offline Harness no longer stands beside the avatar for as long as it is down. The avatar says so once in a notification that leaves on its own and whose button starts Harness, then goes on being a pet in its muted offline look. The card used to hold the pet still, mid-fall included.
- The composer only offers to send when there is something to send: with no text and no attachments the send button is gone and the input takes its width, instead of sitting there as a button that refuses.

### Fixed

- markdown-it 15.0.3 and sanitize-html 2.18.1, for a quadratic-time parse in markdown-it and sanitizer bypasses in sanitize-html.
- The subagents chip never appeared on current DSH, which no longer answers `subagent/list`. Subagents are now read from the session list Deck already fetches.
- A Harness install that ran out of disk space left a half runtime that the next restart would have picked as the newest. An install now carries a marker until npm succeeds, is removed when it fails, is refused up front when the drive is too full, and old runtimes beyond the newest two are cleaned up.
- Smoke runs no longer pile up Chromium profiles in the temp folder; one machine had collected 6.9 GB of them.
- The goal strip follows what Harness did. Pausing or resuming used to leave the strip offering the same press for up to a second, because the refresh straight after the command was served a dashboard read before it ran; the command now drops that snapshot, and the strip holds the outcome until a newer one arrives.
- A goal command Harness refuses, or does not recognise, no longer shows a "Goal paused" toast or "Command completed" in the log, and an edit stays open instead of losing its text.
- A blocked goal shows as blocked and offers Resume instead of a Pause Harness would refuse, and a finished goal drops the pause control.

## [1.0.1] - 2026-10-16

### Added

- Three new faces for the pet, drawn from the classic slime: it sleeps with its eyes shut, looks curious with one brow up while an agent waits on your answer, and blushes when stroked.

- Throw the pet. Grab it and fling it: it flies with the pointer's speed under gravity, bounces off the top of the screen, and hits its wall or the taskbar. Thrown hard at the wall it splats against it and pulls itself together clinging there; thrown softly it just takes hold.

### Changed

- The splat follows the hit: a short hop down only squashes the pet, and the higher the fall or the harder the throw, the more drops fly, the farther and higher they go and the flatter the puddle. The drops stay inside the window, gather over the puddle while it stands back up and melt into the finished slime, so the squashed picture is never seen unfolding.
- The z's of a sleeping pet float up on their own; hearts, ? and ! keep their bubble, now above the pet's outer shoulder, clear of its buttons.

### Fixed

- A splat no longer ends with the landing squash playing a second time.
- No ring around the pet. The keyboard focus ring traced the button's box, which stays put while the slime clings to the wall, splats or hops, so a lone circle hung beside it; focus brightens the slime's own bloom instead.
- A pet that walks or falls out from under a pointer that stays still no longer looks hovered: its buttons and stroked face stayed up while it walked off, because the page only re-reads hover when the mouse moves. Main now tells it the pointer is off the pet.

## [1.0.0] - 2026-10-16

The avatar is a desktop pet now, which felt like reason enough for a 1.0.

### Added

- Pet mode, on by default. The folded avatar is a slime that lives on the desktop, built the way the classic desktop pets are (Shimeji, eSheep, oneko): a small state machine picks each next move by weight from what its surface allows, gravity is real, and it rests far more than it moves. It clings to its screen edge and inches up and down it, drops to the taskbar and lands with a squash, hops along the taskbar, sits, looks around, scoots, climbs back home, and naps with z's after a minute and a half of quiet. Stroking it (the pointer back and forth over it) makes it squish happily with a heart. It holds still while the pointer is on it, a notification or the panel is open, an agent is working or waiting on you, a drag is under way or motion is reduced; it nudges you with a ? or ! when an agent asks or fails. It never wanders past the middle of the screen, so the panel always opens toward the room. Settings: "Pet mode".
- The slime's glow is its own silhouette in the state colours, instead of a ring and a disc around it.
- Put the pet down anywhere. Let go of it in the open and it drops to the taskbar right where it was let go; only near a screen side does it take hold of that edge. The side its panel opens toward follows the half of the screen it was put down in.
- A hard landing splats it: it flattens into a puddle, throws a handful of drops around, and over three seconds the drops crawl back and it pulls itself together.
- The glow shows the agents at work: it breathes faster and brighter while one works, and when a turn ends it flares warm yellow twice and settles back.
- The pet has faces of its own from the classic slime set: it strains while it climbs, is startled by a fall, a hard landing or being woken, and laughs when stroked.
- Three small buttons around the avatar on hover: recent chats, status (the eye) and fold into the screen edge. Hovering the hinge brings a little slime out above it that turns the hinge back into the avatar; the hinge window takes the pointer over it once the line has been reached, and leaves that corner to the desktop otherwise.
- Status, the eye beside the chat button and the setting "Every message beside the avatar": on, each message the agent writes slides out beside the avatar for a few seconds; off, only the finished reply. Tool calls and thinking never show there.
- A chat opened from the avatar's recent chats opens in a small window (380x540) right beside the slime instead of the full widget, and does not change where the full widget opens next time.
- DeepSeek Harness is installed and kept up to date (Settings: "DeepSeek Harness"). With none on the machine, Deck installs the stable runtime with npm; with one installed, it checks npm every few hours for a newer release on the same channel (alpha stays alpha), installs it in its own directory next to the running one, and starts it the next time Harness starts. Harness is never restarted on its own: "Restart Harness" switches when you choose.

### Fixed

- The agent's questions are answered in Deck for real. The relay that receives them from Harness worked since 0.10.1, but the window never listened to it, so every question fell back to "Answer in DSH". A card still waiting on a question Deck does not hold now asks for a fresh question stream, and Harness hands every pending question to it.
- Unfolding from the avatar no longer shows the whole widget for a frame before it grows out of the slime, and starts within a few milliseconds instead of stalling for 70 ms: the fold's cleanup took off the class that keeps the widget hidden, and the fold's anchor and dock-side values were inherited custom properties on the body, which restyled the whole conversation at the start of every fold and unfold and on each of its first frames. The unfold is also faster (0.42 s on a spring) and the avatar steps aside in 0.1 s.
- Opening a chat from the avatar no longer stutters: the unfold waits, hidden, for the chosen chat to be drawn (a moment at most) instead of drawing it in the middle of the animation.
- The chat heading with the way back to the avatar laid the model picker into a 36 px column.
- The title-bar slime's hops are no longer clipped at the top of its row.
- The toast timer and the avatar's lean during a drag no longer restyle the whole document on every change.
- Deck kept a live stream open for every session in the list (79 sockets on one machine), and Harness decoded each session's whole log to open it. Only running sessions, sessions with a child at work, sessions touched in the last ten minutes and the open chat are streamed now; an idle one starts streaming the moment it runs.

### Changed

- The avatar's count of running agents on the chat button is gone; the button's turning ring already says it, and two numbers side by side read as noise. The avatar keeps the count of new replies.
- Avatar mode no longer keeps a standing "Thinking" or "Using tool" card beside the slime; see Status above.
- The README introduces the pet.

## [0.11.1] - 2026-10-16

### Added

- Chats that DSH cannot read are marked "unreadable" in Agents instead of looking idle. Their saved log is refused as corrupt by Harness; nothing was deleted, and the badge's tooltip says so.

### Changed

- A whole-display screenshot keeps Deck on screen. On Windows Deck is left out of the captured pixels instead of being hidden for the three to five seconds Windows takes to hand over the screen, so the widget says "Capturing the current display…" at once and the avatar hops; a capture shortcut does the same. Picking a region still hides Deck, so what lies under it can be selected.

## [0.11.0] - 2026-10-16

### Added

- Back to the avatar after sending. In Avatar mode's recent chats the first click on a chat addresses the message box to it and a second click opens it in the full widget. A chat opened that way folds back into the avatar once its message is accepted, and the answer arrives there as a notification (Settings: "Back to the avatar after sending", on by default). With it off, an arrow in the chat heading returns to the avatar's panel.
- Text opacity, a setting of its own beside background opacity, 100% by default and never below 20%. Menus, the settings panel and tooltips keep solid text.
- The title-bar slime is the avatar. Folding, it crouches, hops out of the title bar and lands where the avatar appears, or dives flat into the screen edge; unfolding, it hops back to its place. It also hops once for every new tool call and every finished answer.
- Arrivals in the conversation: a new tool call, a run of calls that gains one, and an answer that has just finished get one pass of light around their edge and a small spring in size.
- Carrying the avatar lifts it off the desktop: it grows a little and leans into the pull, then lands with a squash, a stretch and a ring of light. The edge line swells and brightens while it is carried and throws a halo when it is set down.
- Escape in a chat opened from the avatar goes back to the avatar, unless something is half written in the composer.

### Fixed

- Harness no longer grinds at two cores behind "Harness is responding slowly; retrying". DSH refuses some stored session logs as corrupt (for example "tool/ptc-dispatch is outside an open turn"), but only after decoding the whole log, and Deck reopened the live stream of every such session each 1.5 seconds, for good. DSH spent its time decoding the same tens of megabytes over and over, and listing sessions took 30 seconds. A stream now has to deliver something before its backoff starts over, a refused session is asked for again only every ten minutes or when it changes, and the session list stops re-reading a refused log on every poll.
- The avatar no longer creeps right and down while it is held still. At 125% display scaling Electron grew the window by a pixel on every move, and every move made Chromium report the pointer again. The compact window now restates its size on each move and skips moves that change nothing.
- Unfolding from the edge no longer appears already half open. The unfold starts once the grown window has painted, and the widget is scaled as one layer instead of repainted at every size.
- Holding a button or a slider no longer starts dragging the widget's own pictures or label text: the DeepSeek logo in its button lit the "drop files" frame as if it were being dropped back in. The frame now lights up only for files dragged in from outside.
- The title-bar slime's aura is no longer cut off in a straight line.

### Changed

- Folds move like a window on a Mac: the widget shrinks into the avatar, or into the middle of its screen edge, and grows back out on a spring, instead of being wiped away by a mask.
- Buttons sink on press and spring back; menus, the settings panel and toasts open on a spring.
- The avatar's notification is 196 px wide instead of 256, and its recent-chats panel 252 px instead of 316.

## [0.10.1] - 2026-10-15

### Added

- Answer the agent's questions in Deck. When the agent stops on `ask_user_question`, the question appears above the message box: options as rows with their explanation (the recommended one marked), a field for your own answer, Answer and Skip. Several questions in one batch are answered together. Deck takes the question from Harness's own event stream, the same one the browser uses, so whichever answers first wins and the other drops its card; questions asked before Deck connected arrive when it does. The tool card's button reads "Answer below", a chat waiting on a question shows a QUESTION badge in Agents, and in Avatar or Edge mode a question arrives as a notification. Tool approvals on the same stream are left to the browser.

### Fixed

- Quick reply in Avatar mode works on every row, and the close button works right after opening the panel. The panel's click areas were measured while it was still easing open and before the window had grown, so parts of it passed their clicks to the window behind; they are measured again after every move and resize.
- The avatar no longer sulks on every collapse. Old failed sessions found on startup are no longer raised as unread (only failures from the last ten minutes are), opening the widget acknowledges every pending failure instead of only the selected chat's, and a chat that is working right now outranks an older failure elsewhere when the widget collapses.
- The conversation no longer blinks out and back in half a second after the widget first appears.

### Changed

- Avatar mode is one quiet object. At rest it is the slime and its ring; the chat button is a small satellite on the avatar's rim that appears on hover, while the panel is open, or while agents work (it carries their count). New replies, questions and failures arrive as notifications beside the avatar that leave on their own (6, 12 and 8 seconds), hold while the pointer is on them, show the time left along their foot, and carry one action: reply, answer or open.
- The recent-chats panel sits against the avatar and always has a message box under the list. Each row shows the chat's slime, name, how long ago and its last line; clicking a row addresses the message box to it, and its arrow opens the chat. Up to eight chats scroll; the panel folds away when the pointer leaves it, unless something is being written.
- Background opacity is the opacity of everything but the text: bubbles, cards, docks and the message box fade with the panel. Menus, the settings panel and tooltips stay solid so they read over the conversation.
- Folding and unfolding the widget. Collapsing into the avatar draws the panel into a shrinking circle with a lit edge that lands where the avatar appears; the avatar arrives with a squash-and-stretch, a ring of light and a burst of sparks. Opening it again blooms the panel out of the avatar's position. Collapsing to the edge slides the panel into the screen edge behind a line of light, and the edge line arrives as a drop of light that splashes into a line; opening slides the panel back out. The first paint opens out of the slime in the title bar. Subtle movement keeps the folds and drops the sparks, ring and streak; Motion effects off or reduced motion still switch instantly.
- A compact Agents list: rows are 44 px instead of 66, with a smaller avatar, and the IDLE badge is gone (the meta line already says idle); working, error and question keep a smaller badge.

## [0.10.0] - 2026-10-15

### Fixed

- Never leave a blank band in the conversation. When a virtual spacer reaches the viewport — after arrivals, a resize, a folded tool card, a mode change or a long streaming answer — the rows that belong there are materialized at once, keeping the row being read in place. A per-row resize observer keeps this true while answers and images grow.
- Keep following the newest message unless you scroll up by hand. Layout-only scrolls, live-answer paints and short tool-heavy windows no longer drop following; a reader within a row of the bottom keeps receiving arrivals. The jump pill counts only messages that arrived below the reading position, and the jump lands on the latest message.
- Stop killing Harness on quit. An owned Harness that outlived Deck died on its first console write after Deck closed its output pipe; its output now goes to a spool file instead of a pipe.

### Added

- Harness supervision: an owned Harness that stops unexpectedly is restarted with backoff (1 s, 3 s, 10 s, then 30 s) and the banner says why — "Harness stopped unexpectedly (exit code …) — restarting in Xs…" with **Restart now** and **Open log**. After five crashes within ten minutes automatic restarts stop and the banner offers Restart and Open log. A Harness that Deck does not own is never killed.
- Harness log: the owned Harness's output is kept in `logs/harness.log` under the app's data folder (rotated at 2 MB, three files, timestamped), with launch tokens, bearer values and provider keys redacted. Each crash records its exit code and the last 40 lines.
- Model engine crash explanations: provider errors such as "the engine stopped unexpectedly (exit code 3221226505)" are shown as a readable card — which engine failed, the Windows status in hex (here `0xC0000409`, a native abort), that Deck and Harness are still running — with Retry and, for a large context, a hint to compact. The original message stays available under Details.

### Changed

- A calm redesign on solid surfaces. The panel uses quiet dark surfaces with thin borders and soft shadows instead of glows, and reads as solid from a background opacity of 0.9 up, so the window behind no longer bleeds through. The new-session, Harness and model row sits on the panel, so message text never shows under it. Header buttons have at least 28 px hit areas.
- Conversation typography: assistant replies are unboxed 14 px prose with proper headings, lists, quotes and tables; code blocks get a language label and a copy button; your messages are right-aligned bubbles; tool runs are compact one-line rows with a status icon that open and close smoothly.
- The Harness offline and crash card puts a long message on its own line above its actions and colour-codes its dot (amber offline, red failure, a violet pulse while restarting). Engine-crash and error cards share the app's Details disclosure.
- Motion: 120–240 ms ease-out throughout. Up to three arrivals rise in turn, a catch-up batch simply appears; menus grow from their button; disclosures, the jump pill, toasts and the loading skeleton ease. Everything stands still with Motion effects off or reduced motion.
- The two top reasoning efforts got new effects. The penultimate one drifts a slow liquid shimmer through the fill bar with a soft breathing glow and an occasional sheen. The highest runs a theme-aware two-colour flow with a crisp light sweep and twinkling sparks, light travels around the chip's border, and switching into it fires a short burst of light from the slider handle. Lower efforts are unchanged; chip text stays readable in every theme.
- An owned Harness started from the installed runtime gets a V8 heap limit of a quarter of RAM between 4 and 8 GB, unless `NODE_OPTIONS` already sets one.
- Refreshed README screenshots and cover.

### Fixed (layout)

- The live activity row no longer loses half its width to an empty time/agents counter, and the Harness status card no longer clips its own buttons in a short window.

## [0.9.23] - 2026-10-14

### Fixed

- Recover a spacer-only transcript viewport after programmatic layout/anchor changes, including unchanged history renders and full-mode restoration. The coalesced check only materializes rows when no real transcript row intersects the viewport; ordinary scrollback retains its reading position.
- Add a deterministic regression for upper/lower blank virtual gaps and connection-error visibility, alongside real-history read-only checks and existing resize, attachments and compaction coverage.

## [0.9.22] - 2026-10-13

### Fixed

- Transfer accepted queued sends to their editable queue rows instead of retaining a duplicate transcript receipt. Queue-before-ack races suppress one matching preview per new queue item, preserving deliberate identical submissions and chat isolation.
- Keep queued screenshot ownership based on submit-time state and retire its temporary receipt after the queue handoff. Queue edit, delete and Send now no longer leave the old outgoing copy behind.

### Added

- Mark running user-question tools as waiting for a human answer, with a session-bound action to answer in Harness. This explains why queued messages are not admitted yet without fabricating an answer or bypassing the question.

## [0.9.21] - 2026-10-11

### Fixed

- Keep following the latest message during layout-only scroll events, including delayed image or answer growth. Only user scrolling pauses following; scrollback and explicit question jumps remain respected.
- Lazily render small referenced-image thumbnails with bounded concurrency and caching. Full-image preview and model inputs retain their originals; detached transcript rows release observation handles.

### Added

- An opt-in, separately labelled paid OpenRouter route for Muse Spark 1.3 Contributor with vision, its actual effort levels, explicit per-million pricing, and contributor data-use disclosure. It does not change the current/default route or credentials and performs no paid test inference.

## [0.9.20] - 2026-10-11

### Changed

- Theme-coloured outlined user messages, wider conversation bubbles with a reserved navigation gutter, and calmer compact Markdown spacing.
- Upper grip supports dragging; an unmoved click collapses, and cancelling a gesture performs no click action.
- Model endpoints start collapsed, preserve disclosure state, and expand temporarily during search. Vision models have a distinct theme tint and a leading eye in the OpenRouter catalog.
- OpenRouter free models use a dated Artificial Analysis intelligence ordering where comparable scores exist; unscored models and the dynamic router are identified separately.

### Fixed

- Render outgoing messages immediately with explicit sending/accepted/queued/failed receipts; reconcile confirmed history without duplicating repeated messages and retain failed screenshot attachments in the composer.
- Reject stale or transient empty history responses and keep programmatic scrolling from silently disabling latest-message following.
- Explain text-only image refusals and provider rate limits without enabling paid fallbacks or dropping original diagnostics.

## [0.9.19] - 2026-10-11

### Fixed

- Keep short messages fully visible in compact windows with expanded tasks. Copy/reuse controls reserve text space inside the first lines rather than adding an invisible footer; wide bubbles and the user-message tail are unchanged.
- Includes all 0.9.18 changes below. The 0.9.18 release was blocked by full Windows visual acceptance and was not published.

## [0.9.18] - 2026-10-11

### Changed

- Both speakers use almost the full conversation width. User messages have a small right offset and a pointed tail; copy/reuse actions stay inside bubbles instead of clipping outside them.
- The whole model chip opens the reasoning slider. A separate Choose model action opens the catalog without removing effort animations.
- Private overlay stays visible while capturing; protected windows skip hide/restore and its settle delay. Screenshot attachments keep lossless, full-resolution PNG bytes in memory instead of writing, rereading and deleting a temporary file.

### Fixed

- Recognize unloaded models and failed engine startup as model errors, independently of Harness connection state, with recovery actions and original diagnostics.
- Add an explicit local LFM 2.5 VL 3B configuration with vision, a 32K context, no invented thinking levels, and an 8K output budget. Local Mercury configurations retain history headroom instead of reserving their entire window for output.
- Migrate unsupported persona workspace placeholders in both profile overrides and separately installed user presets for DSH 0.2.1. Preserve supported provider/model variables and keep backups.
- Add an opt-in OpenRouter free-model setup for Web and Desktop profiles. Verify zero-priced catalog entries, exclude non-chat safety classifiers, retain credential references outside the repository, and disable only direct DeepSeek model adapters without removing history.

## [0.9.17] - 2026-10-07

### Changed

- Removed the Agent settings disclosure and duplicate model control. The model name opens the model dialog directly, while the effort badge keeps its existing slider and animations.
- Conversation navigation follows Harness: evenly spaced neutral question ticks, a theme-coloured current-turn marker, hover previews, keyboard navigation, and an independently scrolling virtualized rail with access to every question.

### Fixed

- Allow manual compaction to finish local inference instead of cancelling it after 30 seconds. Add an explicit profile repair that pins local summary routes and disables the conflicting billion-context fetch interceptor while retaining its installed files and conversation history.
- Isolate every local compaction request from the worker persona and tools, including short checkpoints; reject tool-calling summaries instead of replacing conversation facts with a resumed-task response.
- Show output-token cutoffs in saved history and immediately on the live stream, keep their partial answer, and offer a draft-preserving Continue action. Retain the provider's actual error detail in live terminal frames and mark cutoffs as requiring attention rather than successful completion.
- Added local Harness helpers for explicit LM Studio reply budgets and version-matched, image-safe staged compaction across Standard, PTC and Minimal presets. The local profiles use a 70K output ceiling with earlier context recovery; stored conversation and attachment originals are retained.
- Preserve the actual DSH session-load error rather than replacing it with a generic closed-channel message. Failed history remains visible with Retry, Open Harness and New chat actions; corrupt sessions are not retried continuously or silently replaced. Coalesce model loads and bound their wait so failed history cannot leave the model selector loading forever.
- Allow slow Harness session listings to complete, retain the chat during temporary dashboard failures, and distinguish lost authorization from a stopped host. Start reconnects to a running host using its saved launch URL and invalidates old connection state; startup errors remain visible for retry.
- Restoring the edge widget keeps its selected chat instead of switching to another session's background notification. Restoring the same chat also retains its reading position; explicit notification and recent-session selection still work.
- The selected chat is persisted immediately rather than through the shared preference debounce, so a quick restart restores the latest choice.
- The highest-effort model chip uses a sparse, faded pixel ribbon instead of an all-over grid, keeping the model name and effort badge readable without changing the slider fill animation.
- Update source-map-js to 1.2.2 to resolve the high-severity source-map denial-of-service advisory.

## [0.9.16] - 2026-10-03

### Changed

- The reasoning menu and slider keep the same geometry at every effort level. Each model's penultimate effort has sharp twinkling stars, and the highest retains its smooth animated fill with a theme-coloured pixel wave on the model chip. The handle and fill level do not animate.
- Automatic Harness installation uses DSH 0.2.0-rc.2.
- Updated Markdown rendering and the desktop build downloader; dependency audit reports no known vulnerabilities.

### Fixed

- Read the modern Harness inbox projections so queued messages have durable identifiers and edit, remove, send-now and reconnect work correctly.
- Recover the current streamed response when reconnecting and reset its text on each new model attempt instead of combining retries.
- Preserve an in-flight response during send-now steering, which DSH applies at the next agent step.
- Reject failed channel opens instead of leaving the widget waiting indefinitely.
- Use modern Harness live status even when the history tail still ends at the previous turn.
- Protect queued image attachments from the text-only Harness editor. They can still be sent or removed; changing their caption requires reattaching the image.

### Added

- An opt-in end-to-end Harness acceptance check with a separate home, deterministic model server, real queue/stream/reconnect APIs, and optional compaction verification.

## [0.9.15] - 2026-09-29

### Changed

- The two highest reasoning efforts for each model use theme-aware animations: bright stars for the penultimate effort and a pixel wave for the highest. The slider handle and fill level stay fixed during animation.
- Agent and Plan buttons no longer duplicate the `/plan` commands in the model controls.

### Fixed

- Updated vulnerable transitive dependencies used by the desktop build.

## [0.9.14] - 2026-09-28

### Added

- Widget settings now include a persistent text-size control from 85% to 135%.

### Fixed

- The widget keeps its own selected chat when the Harness dashboard switches chats or briefly omits the selected session, and restores that chat after reconnecting or restarting.

## [0.9.13] - 2026-09-28

### Changed

- Model and reasoning effort share one compact picker instead of two separate buttons.
- The penultimate effort has a restrained blue animation; the highest keeps a vivid violet animation across themes.
- Screen capture actions show their configured keyboard shortcuts in the menu.

### Added

- The capture menu can take a full display screenshot and send it immediately to the selected chat.

## [0.9.12] - 2026-09-28

### Changed

- The model picker uses a compact, continuously scrolling list with clearer selection and more visible choices in short windows.
- The next-to-highest reasoning effort uses a calmer blue treatment; the highest keeps a vivid purple animation.

### Fixed

- Queue edits preserve image and file attachments, including messages with no caption.
- Sent and queued attachment cards show durable files and image previews, with an image viewer and on-demand original loading.
- Queue preview refreshes preserve unsaved editor text, caret and focus.
- Model selection uses the addressed session instead of the host-wide default, and opening the picker refreshes the full catalog.
- Cached models remain selectable while the catalog refreshes or is temporarily unavailable.
- The selected model name remains visible while the catalog refreshes.
- Reasoning particles twinkle in place instead of moving back and forth.

## [0.9.11] - 2026-09-21

### Changed

- Cleaner theme and background galleries with compact image cards, selected checkmarks and explicit expand/collapse arrows.
- Balanced movement controls and a styled image file chooser.

## [0.9.10] - 2026-09-21

### Added

- A combined model and reasoning chip with model selection, discrete effort slider, theme colours and distinct animated treatments for the two highest supported levels.
- **Private overlay**, a fourth Windows layer that stays above ordinary windows and requests capture exclusion. Unsupported capture methods and exclusive fullscreen are not guaranteed.
- Pixel checks for continuous activity borders and native Windows capture-protection checks.
- A full-chat collapse handle and clearer screen capture controls.

### Fixed

- The always-on-top heartbeat preserves Private overlay instead of silently clearing Windows capture exclusion. Confirmed with OBS display capture.
- Centred circular composer buttons and consistent layer-setting cards.

### Changed

- A compact README with four current screenshots: Chat, Sessions, Avatar and Hinge.
- Circular composer controls, compact message bubbles, consistent main-surface curvature, a more visible goal progress rail and an uninterrupted base under animated borders.

## [0.9.8] - 2026-09-21

### Added

- Always-visible reasoning control beside model setup, with a discrete supported-level slider and Auto reset.
- Instant screenshot-and-send shortcut (Ctrl+Alt+Shift+Enter), excluding Deck and preserving the draft, window mode and foreground focus.
- Cave and Cyberpunk themes, expandable background previews, background override, independent image opacity (30% default), saved design profiles and a separate Shortcuts tab.
- Background-task waiting indication and renderer performance regression checks with retained-heap and allocation sampling.

### Fixed

- Composer resizing no longer collapses the visible input on every keystroke; one reusable offscreen measurement field avoids transcript relayout and coalesces rapid input.
- Interrupted compact-window glides no longer snap to obsolete targets; avatar positions use actual window height during pending status expansion, and pointer release cannot finish a drag twice.
- Theme and background preview panels stay expanded while selecting; saved profile options are not rebuilt on every settings update.
- Compact goal footer, consistent rounded controls and a continuous active border beneath the animated highlight.
- Queued message edits retain their text through IPC.

## [0.9.6] - 2026-09-20

### Added

- **Appearance settings.** Aurora, Graphite and Midnight designs with saved live previews, Fluid/Subtle motion and grouped transparency and glow controls.

### Changed

- **Simpler chat toolbar.** Session switching lives in Agents; the duplicate dropdown is removed, leaving more room for model setup.
- **Smoother feedback.** Softer presses, consistent panel easing and a sliding settings selector; activity cards no longer collapse into a clipped strip.

### Fixed

- **Readable send errors.** Error details wrap and scroll without being squeezed away; command hints match the Harness goal syntax.
- **Device access recovery.** Pending pairing requests can resume and desktop approval is visible; safe browser landing navigation no longer fails origin validation.

## [0.9.5] - 2026-09-20

### Added

- **Device approval for Wi-Fi access.** An opt-in endpoint on port 3099 lets phones request access with a matching code and an Allow/Deny dialog on the computer. Upstream credentials stay inside Deck; disabling access or restarting Deck revokes device sessions.

### Fixed

- **Authenticated desktop opening.** Tray and hotkey actions preserve the same-origin Harness launch URL instead of opening an unauthenticated root page.
- **Full-context compaction counts.** Dividers include retained context and cached prompt tokens using a provider usage anchor. Incomplete history explicitly labels fragment-only estimates rather than presenting the summary as the entire remaining context.

## [0.9.4] - 2026-09-20

### Fixed

- **Large live conversations render after loading.** An empty loading state no longer leaves the transcript with zero rendered rows or counts the entire existing history as new. The regression check exercises the normal renderer against a real Harness session.
- **Reading position survives compact modes.** Switching between the full widget, avatar and edge handle restores the current reading position after the native window and composer finish resizing. Following the latest message remains stable through these transitions.
- **Tooltips stay above the widget.** Message rail and input hints use the browser's top layer, stay within the window, and dismiss on scrolling, Escape or loss of their target.

## [0.9.3] - 2026-09-20

### Fixed

- **Long chats stay visible while scrolling.** History loads at the edges of rendered messages, and dragging the scrollbar into unloaded history immediately materializes the destination. Refreshes preserve the visible message instead of an obsolete pixel offset. Rows use their actual layout size, and idle snapping no longer moves the reader's position.
- **Attachments remain visible above the composer.** The preview strip cannot shrink into a thin line when the prompt grows or the window is small. Its entrance fades without squeezing its height. Refreshes preserve previews, horizontal scrolling and keyboard focus, and repeated removals target the correct file.

### Added

- **Context compaction markers.** A subtle divider shows where a completed compaction occurred, with before/after token estimates when recorded history supports them. The approximate label and tooltip identify estimates of the replaced context and its summary; missing data never produces invented counts.
- **Renderer regression coverage.** Automated Chromium checks exercise 10,000-message scrolling, arrivals while reading, attachment layout with motion on/off, and compaction marker placement.

## [0.9.2] - 2026-09-16

### Fixed

- **The 0.9.1 release could not be built.** 0.9.1 stopped the jump-to-latest pill from calling history you had already read "new", but the large-chat smoke that gates every release still expected the old label after scrolling up, so the Windows build failed and 0.9.1 was never published. The smoke now checks the corrected behaviour: history you scrolled away from reads **Latest**, and only answers that arrive while you are away are counted as new. Everything listed under 0.9.1 ships in this release.

- **The visual suite no longer waits out cases that already finished.** Each case is a separate Electron launch, and with its output piped back to the runner a case on Windows intermittently stayed alive after quitting, with its screenshot already on disk, until the 20-second timeout. It happened in most runs while a real Harness was up, and in 0.9.0 as much as now; the same launch writing to a file never hung, so the runner now does that. The widget itself is not affected: a normal launch has no pipes.

## [0.9.1] - 2026-09-16

### Fixed

- **Dragging the Edge line no longer throws it away from the pointer.** Every move applied the absolute cursor position where a grab offset was meant, so the window re-centred itself on the cursor: grab the line anywhere but its exact middle and it jumped up to 38 pixels on the first move, then kept that gap for the whole gesture. The docked side also flipped on the bare midline of the display, so near the middle the line teleported the full screen width and back on the smallest wobble. The line now stays where it was taken hold of, and a side change needs a committed crossing rather than a touch.

- **The avatar stopped answering the mouse after being dragged to the other side of the screen.** Flipping the docked side moves every control about 44 pixels inside the orb window, and nothing re-measured the rectangles the click tracker owns. It kept testing the cursor against the old side, so the visible circle forwarded its clicks to the desktop while an empty region beside it swallowed them, with no way back except a global shortcut. The rectangles are republished on a side change, and again once the entry animation has settled, because the first measurement used to bake that animation's own transform into them. Published rectangles are also clipped to the window, so a control laid out a pixel past its edge no longer claims the desktop beside it.

- **Releasing the avatar no longer teleports it.** A drop away from an edge snapped the window there in a single frame, up to ~950 pixels, and the circle then slid another 44 pixels inside the window once the new side arrived. The window now flies to the edge over a few eased frames, the side is applied before the flight starts, and a new drag or a mode change stops a flight in progress without leaving the window misplaced.

- **Full mode reopened at a stale position for the rest of the session.** A drag interrupted by a mode change never delivers its pointerup, because the element it started on is hidden by then. The main process cleared the drag origin only on that message, and while an origin is stranded it stops recording every later move and resize. A stranded compact origin was worse still: the orb could never resize again and its whole transparent window kept eating clicks. Both origins are now released on a mode change and on a renderer reload, and the window itself ends a gesture its element can no longer finish.

- **The collapse and restore animation no longer flickers.** The fade was cleared by its own timer before the mode change was even sent, so the old mode came back at full opacity for at least one painted frame, and for as many frames as the main process took to answer, immediately before the window snapped to its new size. It now comes off only once the new mode is on screen. With **Motion effects** off the transition no longer blocks for its full duration with nothing to show for it, and message entrances no longer pile up to replay all at once when motion is switched back on.

- **A press on the avatar could do nothing at all.** The main process announces the window mode after every internal resize, including the orb's own status panel, and the renderer treated each of those as an authoritative answer that outranked the request it was still making. Only a real mode change counts now.

- **The chat could look dead in a long conversation.** The virtualized window only ever grew backwards, so after a few chunks of scrollback the newest messages sat below it behind a spacer. Scrolling back down landed on the foot of that spacer: a blank region where arrivals never appeared, with no way out but the jump-to-latest pill. The window now grows towards the newest message as well, holding the reading position against a row that survives the grow, and the log only counts itself as following the conversation when it actually holds the newest message. Growth also answers the hand only: the scroll a grow makes to restore the reading position no longer triggers the next grow, which could walk the whole history to the top in one burst.

- **The jump-to-latest pill counted old messages as new.** Scrolling up a long history, or jumping to an early message, labelled every unloaded row below as "new". It now counts only what arrived while you were away from the newest message, and says **Latest** otherwise.

- **One failed render no longer freezes the chat.** The transcript committed its render signature before building the DOM, so a single throw left it half-built and every later render matched the signature and returned without repairing it.

- **Connecting to a token-gated Harness works.** The Connect action verified the launch URL that was already stored rather than the one just pasted: on a first connect nothing is stored, so the check could never pass, and with a working URL stored any typo "passed" against the old cookie and was then written over the working one. The link it built also carried the token under `launchToken`, while Harness reads `token`. A captured banner token from an earlier launch outranked the preference everywhere and was never cleared, so a URL the user had just proved changed nothing; it is now dropped on connect and whenever the launch that printed it dies. The pasted URL stays in the field until the connection is proven. After a restart every surface minted its own cookie at once; they now share one exchange.

- **Restart Harness no longer reports a restart it did not make.** Off Windows the widget cannot stop a Harness it did not start, and on Windows a failed kill was swallowed, yet in both cases the still-running old instance answered the readiness check and the banner reported success. Restart now waits for the port to free up and otherwise says why it could not proceed and what to do next, including when the port is held by something that is not Harness. The port lookup runs off the main thread, works on a localized Windows, and only stops a node or dsh process.

- **Start no longer leaves stray processes behind.** Killing a launch stopped only its command shell, leaving the npx and node processes running, and every Start press against a locked Harness spawned another probe just to relearn the same answer. Whole process trees are stopped now, the answer is reused for half a minute, and launches that never became ready are reaped when the widget quits. A Harness the widget started and that is serving your sessions is left running on quit.

- **A closed session no longer keeps a live socket.** Untracking a session while its follow channel was still opening leaked that socket, which kept publishing events for a session the widget no longer showed. An error thrown while handling one of those events no longer escapes into the socket callback either.

- **Long histories load reliably.** A history snapshot without a usable cursor made pagination fail with "made no progress" for any conversation over 80 messages; it now serves what it has.

- **A widget left running for days stays lean.** Per-session caches in the main process and per-session bookkeeping in the renderer are released once a session leaves the dashboard. Drafts and sent-message history are kept, since they are your own text. The legacy event socket is only opened against a Harness that speaks it, instead of retrying forever against a token-gated one.

- **An answer that finished while the stream was disconnected now appears.** The poll re-reads history when a session's preview no longer matches the answer that was loaded.

- **A launch URL read back from settings is checked.** The saved URL has to be an http(s) address for this Harness, and opening Harness goes through the same protocol check as every other external link, so a value planted in the settings file cannot be handed to the operating system shell.

- **The main process survives a stray exception.** An uncaught exception or unhandled rejection used to end the app with no window and no message; it is logged instead.

- **Jumping to one of your own messages threw an error every time.** A variable renamed in 0.9.0 left two references to the old name on the settle path, so the correction that lands the jump exactly never ran. The rail's screen-reader labels also count all your messages, not just the sampled ticks.

- **A global shortcut can no longer be bound to a key the desktop needs.** The shortcut field captured every keypress, so pressing Tab to leave it bound Tab itself for the whole machine, and the field's own handling then left no way out of it by keyboard. Tab now leaves the field, and Enter, Space, Escape, Backspace and the arrows need a modifier like every printable key.

- **The version badge is readable.** At 6 to 7 pixels "v0.9.0" rendered as a blob in which the leading zero and its dot disappeared, so the widget looked like version 9. It uses a larger size with tabular figures at every width.

## [0.9.0] - 2026-09-16

### Fixed

- Reconnect a foreign token-gated Harness instead of going stale. A Harness started outside the widget answers the browser from its own cookie while the widget holds none, so the browser showed every new message and the widget showed none. The offline banner now tells the two states apart: a running but locked Harness offers **Connect** for pasting the `dsh web:` launch URL (verified before it is saved, remembered across restarts) and an explicit **Restart** into an owned instance. Pressing **Start** no longer kills a foreign Harness with live turns to steal its port.
- Retire a live stream the dashboard reports as idle. A dropped `turn/end` frame used to leave the stream active forever, and an active stream suppresses history refreshes, freezing the chat on the old transcript. A stream silent for two poll intervals while its session is idle is retired so the transcript catches up; finished remote assistant messages also invalidate history on arrival.
- A late `turn/end` follow-up can no longer render into the wrong session. The 90 ms authoritative refresh now bails when the session changed while it waited, instead of painting another chat's history over the one on screen.

### Changed

- The transcript is a Telegram-style window, not pages. The Older/Newer/Latest buttons are gone: scrolling up materializes older messages above the reading position, rows far from the viewport unload back into spacers that keep the scrollbar honest, and the jump-to-latest pill counts the messages that arrived below. Tool runs are never cut by the window boundary, and message marks address the whole history by index. Composer typing in a 10,000-message chat dropped from ~490 ms to ~100 ms per the large-chat smoke.

### Verification

- Add regression coverage for the launch-URL connect flow, the needs-auth offline state, the stale-stream retirement, the cross-session turn/end guard, and the bounded transcript window with scroll-up growth and pill return. Re-run the full suite: 659 unit tests, 102 visual scenarios, native input, large-chat, motion, and the high-severity audit.

## [0.8.0] - 2026-09-15

### Added

- The Harness readiness probe accepts the token-gated browser index as up. Newer Harness versions answer `GET /` with HTTP 401 and a fixed auth body until the browser completes the launch-token exchange; the widget used to wait out the full startup timeout against such a host.
- Owned Harness launches capture the printed browser URL, launch token included. Opening Harness or one of its sessions from the widget uses the captured URL, so the browser lands authenticated on the first visit instead of the 401 page.

## [0.7.5] - 2026-09-13

### Added

- Restore the last opened chat across app restarts, offline startup and Harness reconnection. A deleted chat falls back after two successful session-list responses; a new user choice wins over late responses.
- Show the exact subagent total and running count in chat, including Focus mode. The counter opens the session in Harness; child activity refreshes independently of the parent session.

### Fixed

- Long conversations render in bounded pages of 80 messages. Older/Newer/Latest controls keep the full loaded history accessible without accumulating thousands of DOM nodes. Unchanged updates preserve existing bubbles and skip unnecessary layout work.
- Parse, sanitize and highlight Markdown in a background worker with a bounded cache. Unchanged history skips repeat formatting and transfer; large code blocks retain their text while avoiding expensive highlighting.
- Load and process Harness history in a separate worker so large event logs cannot freeze window input. On a 5,031-message live conversation, the measured main-loop delay dropped from 3,523 ms to 33 ms.
- Coalesce bursts of tool events into one pending history refresh instead of building an unbounded queue of slow reads. Overlapping requests cannot mark an unseen revision as already displayed.
- Streaming answers continue updating beyond 60,000 characters using a bounded live preview; the complete answer remains in the final history.
- Bounded transcript pages use actual row heights so refreshes and message jumps preserve the reading position and keep the header in place.
- Goal expand/collapse arrows follow the panel direction: up to expand and down to collapse.
- Goal, Setup and tool panels animate smoothly in both directions, including quick reversals. Compact resizing ignores stale acknowledgments, and mode entry avoids overshooting its final size.
- Windows uses the product icon and taskbar identity for the main window, capture overlay and relaunch entries, including development and portable launches.

### Verification

- Add regression coverage for 100,000-message history paging, real Electron rendering and typing with 10,000 messages, saved-chat recovery, subagent refreshes and disclosure motion. Packaged Windows startup also verifies both background workers.

## [0.7.4] - 2026-09-11

### Fixed

- **In-app updates can be published again.** The release validation job aborted at the `npm audit --audit-level=high` gate because of a high-severity advisory in the `js-yaml` build dependency, so every release attempt from 0.6.10 onward either failed or had to be re-cut by hand. The dependency is patched, and 0.7.4 is the first successful release after 0.7.2. This release also carries the 0.7.3 change: the native "Restore widget" tooltip no longer appears over a running game when the pointer rests on the Edge line or the Orb.

## [0.7.3] - 2026-09-10

### Fixed

- **No more "Restore widget" tooltip over the game.** Resting the pointer on the Edge line or the Orb popped a native tooltip on top of whatever was running underneath — an explanation for a handle whose meaning is the handle itself. Both keep their label for assistive technology only.

## [0.7.2] - 2026-09-07

### Fixed

- Windows Start at login correctly reads back an enabled startup entry when the executable path contains spaces. The readback query now uses the quoted path expected by Electron, preserving the existing startup target and saved settings.
- Visual CI fixtures explicitly select normal or reduced motion instead of inheriting the runner's Windows accessibility setting. Production still respects the user's reduced-motion preference; animation and layout assertions remain enforced.
- The enhanced window layer now uses the English label **Always on top+** and an English tooltip throughout Settings. The saved `game` value and native behavior are unchanged.

## [0.7.1] - 2026-09-07

### Added

- The selected chat now has its own activity light, visible in Focus mode as well as the full window. Waiting for the API starts before the send returns; streamed reasoning, writing, tools and completion have distinct phases. Background agents keep their compact notifications without lighting an idle selected chat.
- Animated background colour fields have a separate **Background opacity** setting, saved independently of window opacity and activity glow. Motion effects and reduced-motion preferences keep the same information in a still presentation.
- **Harness offline** has its own muted presentation across the avatar, chat and compact modes. It keeps the conversation visible and the Start action available instead of presenting a disconnected backend as a model error.

### Changed

- Renamed the desktop layer previously labelled Game to **Always on top+** and added a tooltip explaining that exclusive fullscreen can cover it. Saved preferences and native layer behaviour are unchanged; the Xbox Game Bar companion remains a separate integration.
- Unified state colours across the header avatar, chat, Orb and Edge, with more visible activity light and tighter compact alignment.
- Updated the cover composition and visual checks for the new presentation and opacity controls.

### Fixed

- Unchanged polling no longer rewrites timer text, background-task counts or semantic state attributes; ongoing animations keep their progress.
- Active stream state wins over stale dashboard activity. A genuinely newer turn can supersede a previous completion, while a late poll cannot erase it.
- Reconnecting after a missed turn-end reloads the authoritative history instead of retaining a stuck writing state. A delayed send acknowledgment also preserves any stream phase that has already arrived.
- Switching sessions while clipboard attachments are preparing cancels that submission without sending another session's draft or clearing it.
- Clipboard preparation is bound to the originating session, including an A → B → A switch. Deliberately switching sessions clears reviewed composer attachment references with a notice; source files and text drafts remain intact.

## [0.7.0] - 2026-09-02

### Fixed

- **The log is no longer rebuilt on every change.** Each poll while a tool ran, each result that landed, each message that arrived threw the whole transcript away and built it again. Every bubble was a new node: entry animations replayed on bubbles that had been there for minutes, images reloaded, an open tool card had to be re-found by key, and a text selection had to be captured and re-resolved by character offset. The transcript is keyed now — a block whose content did not change keeps the very node it had, and only what is new or different is built, patched into place around everything else. Nothing that did not change moves.

- **The finished answer no longer reflows.** The bubble that streamed the answer was plain text, and the finished message came back from history as Markdown, so every turn ended with a minute's worth of reading being re-set into headings, lists and code — and for one frame drawn twice, as the stream and the message it had become. The answer is formatted *while it streams*, through the same sanitizer that renders history, one request in flight at a time and only the newest text allowed to land; the caret sits inside the last line rather than under it. When the message lands, the bubble that streamed it simply becomes it.

- **The strips around the log no longer pop.** The activity card above the conversation and the plan, queue, attachments, command palette, error and goal strips below it appeared and vanished in one frame, and the log jumped by their height each time. Each one now eases its height open and shut, and a log that was following the conversation keeps following it on every frame of the move — re-anchored after layout and before paint, so there is no frame in which the last line is cut off. The same anchor holds through a window resize and the size presets.

- **Choosing a session no longer claims it is empty.** Between the pick and the history arriving, the log said "Write a message to start this session" — a wrong claim for a moment, then a jump when the real messages landed. It shows three quiet placeholder bubbles now, and the empty state only once Harness has actually said so.

### Added

- **Copy and reuse on every message.** Hover or focus a bubble and a column of glyphs appears beside it, in the room its width limit leaves, never over the text: **Copy** on every message, and on your own also **Reuse**, which puts the message back in the composer to be sent again or changed. A one-line toast over the foot of the log confirms it — the same toast now answers a goal paused, resumed or cleared and a queued message sent now, edited or removed.

- **The composer remembers.** Half-written text follows its session: switch away and back through the picker and it is where you left it. From an empty composer the **arrow keys** walk back through what was sent in that session, the way a shell recalls its history — only from an empty composer, so a message being written keeps its arrows, and only from the first or last line of a recalled message, so a multi-line recall can still be edited with the keyboard.

- **More of the interface answers you, and the switch still takes all of it off.** A slow aurora in the widget's own colours drifts behind everything, follows the glow slider and brightens a little while the agent works; the active tab is one plate that slides rather than two that swap; the plane leaves the Send button with the message; the context ring is drawn in both accent colours and beats when it turns critical; a working session card carries a slow sweep of light and every card lifts under the pointer; a new message slides into the log; tool cards, the activity card and the goal panel open like drawers rather than snapping; settings rows arrive one after another. All of it is animation or transition, and **Settings → Motion effects** turns both off wholesale — the widget stays the same, simply still.

## [0.6.18] - 2026-08-31

### Changed

- **Pause and resume moved onto the goal strip, as the glyph alone.** It was a 26-pixel button behind a click, inside the opened panel, wearing more frame than glyph. It is now the first thing on the strip itself — always one press away, no ring, no plate, no label: two bars while the goal runs, a play arrow while it is paused, and the press does not also open the panel. The panel's own Edit and Delete lost their frames the same way, so the icon is what you see and the box is only what you press.

- **The strip is smaller and the bar inside it is bigger.** The rail that carries the round count is the part worth seeing, so it is three times its old thickness, while the container around it — height, padding, gaps — is down to 16 pixels of strip.

- **A queued row starts where its text starts, and a tool card is one line of box.** The queue position was a badge in a circle that ate the left edge of every row; it is a plain number now, and the row is tighter around it. Collapsed tool calls and tool groups each lost four pixels of header and some padding, which is several lines of conversation back over a long turn.

### Added

- **Motion, and a switch to turn it off.** The widget says what it is doing with movement: the goal rail flows while the loop runs and goes still and amber when it is paused, the pause glyph breathes, a running tool group pulses on its own icon, the composer answers focus, and controls answer a press. All of it sits on surfaces that carry state and never under the text, so nothing moves while you read. **Settings → Motion effects** takes the whole lot off in one click and persists like every other preference; the jump-to-message pulse keeps a still form of itself, because that one is a signal rather than decoration.

### Fixed

- **A third of the visual suite could only ever run on a 100%-scaled display.** A case asks for an exact window size and is compared against exact pixels, but on a scaled display the window came back wider than it asked for and the capture came back magnified, so every case below 423 pixels — and the cover renderer — aborted before it could assert anything. The device scale is pinned for captures now (the widget itself still follows the display), and with the suite actually running end to end it immediately paid for itself: it caught a real clipping bug and two expectations that had gone stale unnoticed.

- **At 360x360 with everything open, the composer was pushed off the bottom edge.** With the activity card, the plan, the queue and attachments all showing, the stack stood six pixels taller than the panel. The gaps between those strips pay for it — each already carries its own border — so the log keeps its floor and no control shrinks.

- **Two smoke expectations that had quietly gone stale** while their cases could not run: a queued row has carried four actions since the expand chevron landed in 0.6.13, not three, and the 360-wide update case was still asserting a version from 0.6.9.

- **The contract tests no longer depend on how the tree was checked out.** `core.autocrlf` hands the sources back with CRLF on a fresh clone, and several assertions match across a line break, so they failed on a clean checkout and passed only after an edit rewrote the file. They normalize line endings on read now.

## [0.6.17] - 2026-08-31

### Changed

- **The goal strip spends its space on the bar, not on a frame.** It is 18 pixels now, with no border or box of its own, and the rounds rail is three times thicker — a real bar rather than a hairline. The fill flows while the goal runs, a slow gradient that says the loop is alive without moving anything on screen, and it stops dead and turns amber the moment the goal is paused. A goal with no round cap flows along the whole rail instead of leaving an empty one. The chevron is a control you can hit, and inside the panel the pencil and the trash are 29 pixels with the glyph filling them — while **Pause/Resume**, the one control pressed mid-run, is wide and says which it is.

- **Queued rows and tool headers were mostly padding.** A queued message is one line of text and three buttons in a 34-pixel row; it is 28 now, and its actions 24. A tool header is one line too — the single call drops from 36 pixels to 29 and the group header from 39 to 31 — so a turn full of tool calls shows more of itself in the same log. Nothing about opening them changed: a queued row still prints its command whole, and its editor still grows with the text to a ceiling and then scrolls.

## [0.6.16] - 2026-08-31

### Changed

- **The goal is a hairline strip under the composer.** Above the chat it was in the wrong place twice over. Collapsed, it still printed the objective — which is the expanded view of a one-line dock, not the collapsed one. And it sat directly under the activity block, which appears, grows and disappears on every turn, so the goal was shoved up and down the whole time you were reading.

  It now lives below the input, where nothing above it can move it. Collapsed it is 20 pixels carrying no text at all: the orb, a rail of rounds against the goal's cap, and the counter — the objective itself is on the tooltip. Opening it lifts a panel with the objective, the round count and the controls, while the strip stays welded to the bottom edge, so the line you press never moves under your cursor. The full text is read and rewritten behind the pencil, where an editor has the room for it. Pausing turns the orb and the rail amber and swaps the glyph to a pause, so the state reads without a word on the strip.

### Fixed

- **Pressing a mark on the scroll rail often did nothing.** Every repaint of the log writes back the scroll offset it captured before rebuilding — and while the agent is answering, the live stream repaints on every poll. A press captured mid-jump was therefore restored to where the jump started, and writing `scrollTop` also cancels a smooth scroll in flight, so the further the target, the more reliably the press was thrown away. A press now pins the message it asked for: for a short window the repaints re-resolve that message and land on it instead of on a stale offset, and the pin lets go the moment you scroll for yourself. The pulse that says "this one" is re-applied by index too, so a repaint landing mid-flash no longer swallows it.

- **The jump-to-latest pill covered the last marks on the rail.** It is drawn above the rail and overlapped its bottom ~34 pixels, so presses meant for the last few messages hit "Latest" and went to the end of the log instead. The pill now steps aside whenever the rail has marks.

- **A 3-pixel tick was a 3-pixel target.** The mark is still drawn as a 3-pixel tick, but the button now carries 11 pixels of transparent hit area around it, so the press lands where the hover tooltip promised.

## [0.6.15] - 2026-08-31

### Added

- **The goal has its own dock above the chat.** It lived only as a `/goal` card inline in the log, so it scrolled off and was "not always visible". It is a live projection, so it now sits in a persistent strip above the conversation: collapsed to one line — the objective, an active/paused chip, a chevron — and expanded to the full objective with the round count and the same controls a queued message has: **Edit** (an inline growing editor), **Pause/Resume**, and **Delete**. Every control is a `/goal` subcommand over the command path — edit, pause, resume, clear — so Harness stays the one owner of goal state. Delete takes a second press to confirm, since clearing the goal removes the projection with it.

### Fixed

- **The message marks did not always scroll when clicked.** Each mark held a reference to its bubble, but the 2.5-second dashboard poll rebuilds the whole message log, so moments later that bubble was a detached node and `scrollIntoView` on it did nothing. A mark now stores its message's index and resolves the live bubble at click time, so it cannot go stale. This is also what made a mark feel like it pointed at a tool call: it pointed at nothing.

- **The scroll magnet pulled the view off the top of the log (regression in 0.6.14).** The magnet was CSS `scroll-snap`, and proximity snap pulled the scroll down to the first user message even at the very top, hiding the agent's opening reply, and it fought a deliberate drag. It is a guarded JS pull now: it eases a user message flush only once the scroll settles with one already close to the top, never at the top itself, never while the log follows a running turn, and only within a small pull distance — so ordinary scrolling is untouched.

### Note

- Verified that no tool calls are counted as message marks: the marks are exactly the `.bubble.user` elements, and the history parser only ever gives `role: "user"` to real user messages and typed slash commands — checked against a live 76-message session where every mark was a genuine message.

## [0.6.14] - 2026-08-31

### Added

- **Your own messages are marked on the scroll rail, and the scroll settles on them.** Getting back to what you asked meant dragging through everything the agent said in between, and in a long turn that is most of the log. A rail beside the scrollbar now carries one mark per message you wrote; clicking it jumps there and pulses the bubble, because the rail lands you in the middle of a conversation where one bubble looks like another.

  Marks are placed against `scrollHeight`, so a mark means what the scrollbar next to it means rather than approximating it, and the rail sits in the gutter beside the scrollbar instead of over it — dragging the scrollbar still works, and no mark covers a bubble.

  The magnet is `scroll-snap-type: y proximity` on your messages: free scrolling is unchanged and the pull only happens when the scroll ends near one of them. It is deliberately off while the log is pinned to a running turn, where content grows under the scroller on every repaint and snapping would fight it — it comes on once you have scrolled away to read, which is when landing squarely on your own message is the thing you were trying to do.

## [0.6.13] - 2026-08-31

### Changed

- **A queued message can be read and corrected in full.** A queued prompt is regularly a background job whose shell command runs several times longer than the row that held it — one 8px line, cut with an ellipsis, and the pencil opened a single-line input over the same text. Neither could show the command, let alone let anyone correct it.

  A row now opens: the text prints whole, wrapped, a size up, selectable, with its own line breaks kept. Editing is a textarea that grows with its content to a ceiling and then scrolls, so a pasted script cannot push the composer off the panel; Enter still saves and Shift+Enter is the newline, matching the composer.

  The room comes from the queue dock, which already sits between the conversation and the composer and takes it back the moment the row closes. Nothing is placed in the conversation and nothing floats over it — an overlay was exactly what 0.6.10 removed. The visual case asserts the opened text is neither clipped nor ellipsised and that the dock never reaches the composer.

## [0.6.12] - 2026-08-30

### Fixed

- **A rejected message never said why it was rejected.** A failed send wrote its reason into the shared activity block on a 3.2 second timer, and while a turn was running the 2.5 second dashboard poll overwrote that block with the turn's own status sooner still. So the message and its attachments stayed in the composer, the send button went back to normal, and nothing on screen said what had happened — the reported symptom was simply "it does not send".

  The composer has its own failure surface now, directly above it, carrying the reason Harness gave. Nothing polls it: it stays until the user dismisses it, until a send gets through, or until they leave the session whose composer content it belongs to. The reason wraps to two lines rather than ellipsising, because a message cut off at "switch to a mo…" is the same as no message; two lines is the ceiling so a long failure cannot push the composer off screen. The avatar is deliberately not turned red — a running turn is not in error because a send was rejected.

  The orb's quick reply already had a persistent feedback field of its own; this brings the main composer level with it.

### Notes

- Harness, not the widget, decides that a model cannot accept images. The widget sends image content as `{ type: "image", mediaType, data, name }`, the same shape Harness uses in its own history blocks, and the model catalog Harness returns carries only `id`, `name` and `reasoning` — no vision capability to check or act on. When Harness answers "The current model does not support images", the widget's job is to show that verdict rather than swallow it, which is what this release does.

## [0.6.11] - 2026-08-30

### Added

- **Chat says how long the turn has been running, and what is running under it.** Elapsed turn time and the count of active background tasks were built for the session cards in Agents, so the panel a user actually watches during a turn could report neither: a model twenty minutes into a long turn looked exactly like one that had just started, and subagents working underneath it were invisible unless you switched tabs. Both now sit in the live activity block, beside the reasoning line.

  They reuse the card helpers rather than a second implementation, so "background task" keeps one definition — children running *right now*, not the roster — and the clock joins the single one-second tick shared by the whole app instead of adding another. The clock is written straight into its node and stays out of the block's render signature, so a value that changes every second cannot rebuild the block every second. It also updates ahead of the unchanged-signature early return, because a turn whose label never changes still has to advance its clock and notice background tasks starting and finishing.

### Fixed

- `sessionAgentState` assumed it would always be handed a real session and read `.state` off it directly. Chat can be open with no session selected, so the new clock could call it with nothing; it is null-safe now. Every other caller holds a session from the dashboard list and is unaffected.

## [0.6.10] - 2026-08-30

### Fixed

- **The live Think status covered the top of the conversation.** Reasoning was the one activity kind that did not use the status card above the chat: it got a strip of its own, absolutely positioned inside the message wrapper, and the room for it was reserved with `padding-top` on the scroll container. That padding belongs to the scrolled content, so it slid away with the first message — from then on the strip was painted over whatever row happened to be at the top of the log, and the widget showed two blocks of text stacked in the same place. Making the strip opaque in 0.6.9 only made the covering solid.

  There is one activity block now. Thinking renders in the same card as working, tool and writing, in normal flow above the chat, so it cannot reach the conversation at all — and it keeps the expander the strip had to hide, so the full reasoning text is one click away. **Show live activity** in settings still switches the whole block off.

## [0.6.9] - 2026-08-29

### Fixed

- **The portable build never cleaned up after itself.** It unpacks into a fresh `%TEMP%` directory on every launch and left the previous one behind forever — on one machine that had reached 27 GB across 75 directories, roughly 100–350 MB per release kept indefinitely with nothing in the product ever looking at them again. The launcher stub is electron-builder's and cannot be changed, so the app it starts now collects them, including directories left by the pre-rename `DeepSeek Harness Widget` build.

  The whole risk is deleting the wrong directory, so the rules are narrow and each one is asserted: a candidate must sit directly in the temp root, carry an executable named for this product, *and* carry `resources/app.asar`; the directory the running process was unpacked into is never a candidate; a directory still held by another running copy is skipped and collected on a later launch; and each launch removes a bounded number so startup cannot stall.

## [0.6.8] - 2026-08-29

### Fixed

- **A queued document filled its row with an absolute path.** A file attachment travels to Harness as an `@C:\Users\…\report.pdf` reference inside the message text, so a message queued behind a running turn spent its whole one-line row on a path and was still cut off before the file name — the only part worth reading. The preview now shows the name; the editable text keeps the real path, because saving a shortened one would hand Harness a reference it cannot resolve.

### Internal

- Added `npm run queue-smoke`, which drives a real Harness end to end: it opens a turn, sends text, an image-only message and a document behind it, and reads the queue off the same event multiplexer the widget listens on, through the same two functions the widget renders from. Queuing an attachment crosses four places where it could be lost — the prompt encoder, the multiplexer, `queue-view.cjs` and the placement filter in `stream-publisher.cjs` — and no unit test spans them.

## [0.6.7] - 2026-08-29

### Changed

- **Background tasks are a count of what is running, not a roster size.** A session card spelled out `2 subagents` — the number of children Harness had ever started under it, finished ones included — which spent most of a narrow card's width on something that was often no longer true. It is now one badge showing how many background tasks are working right now, and nothing at all when none are. The count feeds the render signature, so a task starting or finishing repaints the list; `counts()`, a helper that computed the same thing and was called from nowhere, has been removed.

## [0.6.6] - 2026-08-29

### Added

- **Harness skills in the `/` menu.** Harness feeds its own slash menu from two sources; the widget read only `commands/list`, so a skill installed in the workspace appeared in Harness and was missing here. The catalog now merges `skill.list` as well, badges each entry as `skill`, refuses to let a skill shadow a host command of the same name, and marks skills the model cannot start itself as *User only*. Picking one inserts `/name ` and sends it as an ordinary prompt, because a skill is invoked by the model rather than executed by the host — routing it through `commands/execute` would be rejected as an unknown command. A Harness build without the skill plugin answers "not found" and still returns its commands.
- **Elapsed turn time in the session list.** Every session card and picker entry shows how long the agent has been on the current turn, ticking once a second, and how long the last completed turn took. The value is derived from the turn's own `turn/start` and `turn/end` events rather than timed in the widget, so it is already correct for a session that was running before the widget opened and survives a restart. The clock is written straight into the node and deliberately kept out of every render signature, so it cannot rebuild the list once a second, and the interval stops when nothing is running.
- **Expand avatar on activity** — a settings toggle, off by default, that restores the previous behaviour of opening the status panel by itself.

### Changed

- **Avatar mode is collapsed until you open it.** Activity, a finished turn and even an offline Harness used to widen the orb to 400 px on their own, putting a panel over the screen without being asked. The collapsed orb is now a circle plus an expand button carrying a count of the agents currently working; the panel opens on request.
- **Show live Think became Show live activity**, and now governs the whole live-status strip rather than the single word "thinking".

### Fixed

- **The session and its conversation disappeared on their own.** A single unhealthy dashboard poll — a Harness restart, an 8 s RPC timeout, a laptop waking up — answers `{harness:false, sessions:[]}`, and that was treated as authoritative: the selection was dropped, the chat re-rendered empty, and the next healthy poll re-selected whichever session happened to be running. A one-second blip left the user reading a different conversation, with no way back. A session is now only given up on after a *healthy* dashboard has failed to mention it twice in a row, auto-selection never runs against an offline dashboard, and the previous choice is remembered so recovery restores it instead of guessing.
- **A newly created session could become unreachable.** Creating a session and refreshing immediately hit the one-second shared dashboard cache and was served the snapshot from before it existed; because a blank, unselected session is hidden from every group, it then vanished from the UI entirely. Anything that changes the session set now drops that cache first.
- **One malformed session took the whole dashboard offline.** Only the two enrichment RPCs were guarded, so a throw from any of the history readers rejected the shared `Promise.all` and produced the empty payload above — every session on screen disappeared at once. Enrichment is now per session and degrades alone, carrying the reason.
- **An empty history answer could blank a conversation and cache the blank.** When the newest page reported no more data its contents replaced the cached transcript outright, so a restart that answered with nothing wiped the chat and stored the empty result as complete. The cache is now a floor against emptiness specifically; `/compact` still legitimately shrinks a history.
- **Turning off live Think left "Working" above the conversation.** Only `kind === "thinking"` was gated. Every tool result clears the activity and a `working` fallback takes its place, so the card came back a second after being switched off. The preference now covers thinking, writing, tool and working, and flipping it repaints the compact chrome too — previously it did nothing at all while the widget was collapsed.
- **The live Think overlay blended into the chat.** It inherited the activity card's translucent gradient, so the conversation showed straight through it. It now floats on its own opaque layer with a border, shadow and blur, and eases in from the top edge.
- **The avatar occupied a huge invisible click target.** A 172 × 128 transparent window — up to 460 × 158 with the panel open — sat over the desktop for a 68 px circle, swallowing clicks and starting a drag anywhere inside it. Both compact windows now forward the mouse through their empty space: the renderer measures its live controls and only those rectangles take input. Avatar mode is dragged by the circle alone.
- **The avatar jumped sideways after a drag, and could leave the screen.** The docked side was decided from the window's centre, but with the panel open the circle sits up to 300 px away from it — so a drag that plainly ended on one side snapped back to the other. Placement is now measured on the visible element throughout: the side follows the circle, clamping uses the live window size instead of the size captured when the drag began, and the transparent margin may hang off the screen while the visible part may not.
- **The avatar and the edge line could not reach the top or bottom of the screen.** Clamping the whole window to the work area stopped the visible circle 30 px short at each end and the line 28 px short. Both can now be parked flush against either edge.

### Internal

- Compact placement moved out of `applyWindowMode` into `compact-window.cjs`, so the orb and edge branches share one set of rules; `session-activity.cjs` now owns turn and activity derivation, keeping `harness-api.cjs` a transport.
- Six tests that could not fail were replaced rather than deleted: the fire-and-forget sender guard now observes the absence of effects instead of the absence of a throw (seven of eight handlers complete without throwing anyway); two `doesNotMatch` guards were measured against character budgets their functions had already outgrown; the show-acknowledgement ordering check passed on a missing needle; the preference round-trip built its expectation with the same normalizer it was testing; and the release-artifact loop silently swapped one assertion for an unrelated one.

## [0.6.5] - 2026-08-29

### Fixed

- **The Edge line could not be moved to the other side of the screen.** The 0.6.4 fix for cumulative rightward drift froze the window's horizontal position for the whole drag, which stopped the drift but also meant the line could only ever slide up and down the side it started on. Edge drags now follow the pointer: the line stays flush against a screen edge while the side is re-derived from the cursor on every move, so crossing the middle of the display moves it across immediately, and dragging onto another monitor lands it there. Because the position is derived from the pointer rather than accumulated, the drift has nothing to build up from.
- **Pressing the chat button in Avatar mode made the interface jump.** Opening quick reply resizes the native orb window from 172 px to 460 px in the main process, but the DOM had already switched to the wide layout — so for a few frames it was laid out inside the narrow window and then snapped. The panel now waits for the resize to be acknowledged and eases in at the correct size, with a bounded fallback so a hung or stubbed IPC shows the panel anyway instead of leaving a blank orb.

## [0.6.4] - 2026-08-28

### Added

- Agents and Chat now mirror exact Harness `Workspaces` membership plus `Ungrouped`, with one-line collapsible group headings and a compact action to create a session inside any group.
- Settings now persist a **Show live Think** toggle; disabling it hides the reasoning overlay without hiding writing or tool status.
- `Ctrl+V` now adds copied files and pathless clipboard images to the existing reviewable attachment strip; sent user bubbles retain tiny safe image previews or compact file/video chips.

### Changed

- The compact composer keeps its actions in two vertical pairs, places `/` above the paperclip, and trims the Send button's vertical footprint without narrowing the message field.
- Idle Edge keeps a calm cyan-green shimmer, while active work switches to a faster green-yellow energy pass; hover and drag release use a bounded spring and bloom.
- The full-chat mascot aura is wider and brighter while remaining circular and inside its 44 px hit target.

### Fixed

- The jump-to-latest control remains visible whenever the user has scrolled away from the bottom, even when no unseen message has arrived yet.
- Compact transitions no longer expose a transient stale red Edge state before returning to the neutral cyan-green line.
- Appearing, streaming, and disappearing Think text no longer changes the conversation viewport or its manual scroll position.
- Long sessions now follow Harness `hasMore` / `beforeSeq` pagination to the first event instead of silently stopping at the latest 80 messages; older pages are cached and deduplicated by sequence.
- Avatar and Edge drag use the native desktop cursor, and Edge remains locked to its physical screen side, eliminating cumulative rightward drift and off-screen movement.
- A transient workspace refresh no longer drops folders or resurrects archived sessions, and viewed command errors no longer repaint the compact handle red.
- Saving a queued-message edit now always closes the editor after success, including when a newer authoritative queue snapshot arrives during the request; failed saves remain editable for retry.
- The IPC parity check matched `invoke` and `send` but not `sendSync`, so it reported the privileged `register-selected-file` channel as orphaned while the preload was calling it — a blind spot on precisely the synchronous channels that check exists to watch.
- The release-artifact test built an absolute temp path, which passed on Windows and turned the platform matrix red on macOS and Linux: simulated POSIX rules do not treat a drive letter as absolute, so the verifier resolved `C:\repo\C:\Users\...`. The test now uses a working-directory-relative path that resolves identically under both rule sets. `verifyReleaseArtifacts` was correct and is unchanged.
- The first-visible input regression asserted that an entry animation always plays, which failed the Windows release runner because it reports `prefers-reduced-motion: reduce` and `playFirstVisibleEntry` correctly declines to animate. The check now reads the reduced-motion state from the same page and only requires an animation where one is meant to happen; the invariant it exists for — that nothing animates before the native show acknowledgement — is asserted unconditionally and held on CI all along.

## [0.6.3] - 2026-08-28

### Changed

- Thinking is now a single collapsed one-line hint while the growing Markdown answer remains the primary live surface.
- Edge, Orb, and Full transitions use a softer GPU-friendly spring with staged Full-mode content entry.
- High-frequency Full and compact dragging is coalesced to one native window move per animation frame.

### Fixed

- Live Harness tool calls and results refresh into separate named cards as they happen instead of growing one ambiguous assistant bubble across multiple tools.
- Mixed tool groups keep only the failed row red and summarize the successful and failed tools independently.
- Manual and scheduled update checks now share one background check/download pipeline; a verified portable update survives restart and appears as **Update** only when its exact version, size, and SHA-256 match the live release.
- The release checksum manifest no longer hashes itself and is verified before publication.
- Enabling Start at login removes a competing legacy widget entry after the current NeoXider target has been verified, preventing an old build from returning after reboot.

## [0.6.2] - 2026-08-28

### Added

- Chat-first navigation with a state-aware Agents page, one-tap Focus Chat, a searchable Harness model picker, and a complete empty-session state.
- Native Harness slash-command palette above the composer, structured `/goal` output, `/plan` image forwarding, and compact live TODO rendering.
- Authoritative one-line queue cards with Edit, Delete, and Send now actions; Send now interrupts the previous live bubble without duplicating the request.
- Live growing assistant Markdown bubbles, ephemeral streamed reasoning, grouped tool activity, per-tool mixed-success states, syntax highlighting, and a jump-to-latest control that respects manual scrolling.
- Three-session Orb history with exact-session open and inline reply, animated session notifications, and distinct smooth state palettes for Orb and Edge modes.
- Screen-region and display capture with reviewed attachment previews plus eight configurable, persistent global shortcuts.
- Adjustable chat glow, independent persisted Full/Orb/Edge positions, a 360 px minimum layout, and an isolated user-data override for repeatable interactive acceptance runs.

### Changed

- The compact composer is one line by default, grows only to one third of the chat, then scrolls; context and expand controls form one vertical pair while attachment and command controls form the other.
- Attachment previews are smaller and horizontal, Send is more compact, the full-size avatar no longer sits on a rectangular plate, and the titlebar drag surface no longer selects text or steals control clicks.
- Settings, command, queue, TODO, model, update, offline, and compact-mode transitions now use the same reduced-motion-safe spring language.
- README previews and the cover now show the current Full, Focus, Orb, and Edge experience.

### Fixed

- Transient settings-file locks retain the latest preferences and retry the atomic write instead of silently losing the change.
- A temporary Harness history failure no longer leaves a finished session cached as working.
- Desktop window layer now stays below ordinary windows in Full, Avatar, and Edge modes.
- Start at login, opacity, glow, hotkeys, window layer, size, and all per-mode bounds survive restart without resetting one another.
- Stable polling no longer rebuilds unchanged DOM, moves the window, changes focus, forces chat scroll, or causes the periodic UI twitch.
- Completed turns clear Stop and live activity from authoritative turn events; a late cancel response cannot hide a newer running turn.
- Steering handoff is retired by its durable Harness message id, so a late queue RPC cannot resurrect a ghost bubble.
- Opening a non-selected recent Orb session now completes the Full transition before loading its history, so the compact resize acknowledgement cannot cancel the restore animation.
- Live TODO state survives consecutive stale dashboard polls while newer projection fields remain intact.
- A failed tool colors only that tool; a mixed tool group remains a mixed warning instead of falsely marking every call failed.
- Slash commands are validated against the live catalog, unknown commands never leak into a model prompt, and successfully submitted images are removed by exact path only.
- Widget-created and widget-prompted sessions consistently enforce exact `danger-full-access` without exposing unsafe permission alternatives.
- Offline state is shown once with a guarded Start action, and intentional tray Quit cannot be mistaken for a crash and restarted.

## [0.6.1] - 2026-08-27

### Added

- Rebindable global shortcuts for toggling Focus Chat and opening DeepSeek Harness.

### Fixed

- The four compact composer controls are a space-saving 2×2 grid again instead of stretching across the input row.
- The restored two-row controls stay within the same 50 px resting composer height at 360–420 px window widths.

## [0.6.0] - 2026-08-27

### Added

- A native Windows BridgeHost and UWP Xbox Game Bar companion contract for pinned fullscreen status, acknowledge, exact-session open, and Full-access quick reply.
- Strict versioned JSONL framing, exact AppContainer authentication, bounded queues, reconnect generations, and redacted three-session snapshots.
- A compact header **Update** action that appears only after a release has been fully downloaded and verified.

### Changed

- Supported builds now check and stage stable updates quietly in the background; installation and restart always remain user-triggered.
- Windows packages include the trimmed self-contained BridgeHost and verify its exact packaged path during launch smoke.
- Game Bar state and the desktop renderer share one coalesced dashboard read instead of running duplicate polling loops.
- README screenshots and cover now show the current full, compact, edge, update, and empty-session context states.

### Fixed

- The context ring remains visible at `0%` before any Harness session exists.
- Renderer recovery is bounded across crashes, failed loads, and unresponsive windows without resurrecting an intentional tray quit.
- Settings from a newer schema, autostart intent, opacity, glow, size, layer, hotkeys, and independent Full/Avatar/Edge positions survive restart without downgrade loss.
- Windows BridgeHost resolution now uses Windows path semantics even when the cross-platform suite runs on macOS or Linux.

## [0.5.2] - 2026-08-27

### Fixed

- The one-command Windows installer explicitly loads `System.Net.Http`, so it works in a clean Windows PowerShell 5.1 process.
- Successful HTTP response objects and their temporary signed download addresses no longer leak into installer output.

## [0.5.1] - 2026-08-27

### Fixed

- Portable Windows installs now migrate an enabled current-name startup entry to the new executable path even when Electron omits that raw Registry entry from `launchItems`.
- Packaged builds no longer load the source-only screenshot harness during normal startup, and Windows packaging now fails unless the finished application reaches a ready renderer.

## [0.5.0] - 2026-08-27

### Added

- Region and full-display screenshot capture with reviewable chat attachments.
- Six configurable global hotkeys with conflict validation, disable/reset controls, and persistence.
- Managed installer/AppImage updates plus a digest-verified atomic updater for Windows portable builds.
- A Start Harness action in the single offline banner and exact-session Harness deep links.
- Empty-session context now remains as a calm accessible `0%` ring instead of leaving a visual hole.

### Changed

- Chat is the first surface; compact Avatar mode exposes the three latest session replies and inline reply actions.
- Header, composer, model picker, settings, Markdown palette, tool groups, attachment previews, and Edge/Avatar glow were tightened for 360–420 px layouts.
- Full, Avatar, and Edge positions, opacity, glow, size, layer, hotkeys, and autostart are restored independently across restarts.
- Release publication now uses a least-privilege draft gate and verifies the complete cross-platform artifact set before making a release public.

### Fixed

- Session switching can no longer apply stale history, model, command, queue, send, or streaming results to another chat.
- A completed turn can no longer delete the first streamed fragment of the next queued turn.
- Background work and errors no longer leak glow or status into the selected idle session.
- Auxiliary capture/attachment errors no longer replace visible chat history.
- Manual scroll position, live-bubble identity, autostart opt-out, compact drag resize, and tray quit remain stable.
- Portable update headers and response bodies are bounded, partial staging files are cleaned safely, and installer downloads enforce a cancellable deadline, exact size, SHA-256, and recoverable rollback.
- Windows autostart follows an enabled current-name portable entry when the launcher is moved to a new stable path.

## [0.4.3] - 2026-08-26

### Fixed

- **The Windows batch fallback path was built with the running platform's rules.**
  `legacyBatchPath` describes a Windows desktop but used the native path module, so
  resolving it from POSIX produced a path that never matched and two launcher tests
  failed on every macOS and Linux runner.
- **`npm run test:platforms` was giving false confidence.** It overrode
  `process.platform` only, but the path module chooses its win32 or posix rules from
  the real OS when it is first loaded — so a simulated Linux run still resolved
  Windows-style paths and passed tests that fail on a real Linux runner. The hook now
  substitutes the path module as well. Verified by reintroducing the defect: the
  simulation reports exactly the two failures CI reported, and goes green once fixed.
- **macOS packaging tried to publish during the build.** Every platform build now uses
  `--publish never`; CI creates deterministic artifacts and the release step owns all
  GitHub publication.
- **Linux `.deb` packaging lacked maintainer metadata.** The public NeoXider GitHub
  noreply address is now supplied as the package maintainer, so both AppImage and `.deb`
  artifacts can be produced in CI.

## 0.4.2 - 2026-08-26

### Fixed

- **The test suite could never pass on macOS or Linux, so CI was red on those
  platforms for every release so far.** `resolveInstalledDshEntry` takes the target
  platform as an argument and branched on it when choosing a Windows root, but then
  built the candidate paths with the *native* path module. Resolving a Windows layout
  from POSIX produced mixed separators and never matched. Paths are now built for the
  platform that was asked for.

### Added

- `npm run test:platforms` runs the whole suite three times, once pretending to be each
  supported platform. The launcher takes its platform as an argument, so a bug there is
  invisible on the developer's own OS — which is exactly how this one survived several
  releases while CI was failing.

## 0.4.1 - 2026-08-26

Closes the remaining findings from the reliability audit.

### Fixed

- **The dashboard refetched the subagent roster for every session on every poll.**
  Session history was already cached against `updatedAt`, but `subagent.list` was not,
  so an eighteen-session deck issued eighteen extra requests every 2.5 seconds with
  nothing to show for them. The roster is now cached alongside history, and a failed
  lookup sets a `degraded` flag instead of being silently swallowed.
- **Starting Harness could hold the IPC call for twice the advertised timeout.** The
  readiness wait and the legacy fallback each got their own full 30 second budget, so a
  failed launch blocked `start-harness` for up to a minute with no answer. One deadline
  now covers the whole operation.
- **Autostart on Linux did nothing and said so.** Electron's login-item API is a no-op
  there, so the control reported itself unavailable even though Linux builds ship. It
  now writes a freedesktop `.desktop` entry under `$XDG_CONFIG_HOME/autostart`, falling
  back to `~/.config`, and never calls the unsupported Electron API.

## 0.4.0 - 2026-08-26

A reliability pass over the main process. Every item below was verified against the
running code before it was changed, and the whole set is covered by new tests.

### Fixed

- **Live events died silently on a half-open connection.** The queue/event socket had
  no liveness detection, so a laptop sleep or a VPN switch left a socket that never
  fires `onclose`. It stayed non-null forever, the reconnect guard returned early on
  every retry, and queue and streaming updates stopped for the rest of the session —
  while HTTP polling kept the rest of the interface looking healthy. A silence
  watchdog now closes a mute socket, and reconnects back off from 1.5s to 30s instead
  of hammering an offline Harness forever.
- **Attachments froze the whole application.** Files were read and base64-encoded
  synchronously on the single-threaded main process: up to twelve 8 MB files stalled
  the window, tray and every IPC handler for seconds. Preparation is now asynchronous.
- **One bad file discarded the whole selection.** Attachment preparation used
  `Promise.all`, so a single unreadable or oversized file rejected the entire batch and
  the user got nothing back with no indication of which file failed. Each file is now
  reported separately: the good ones attach and the failures are named.
- **`Start with Windows` aside, launching Harness could not work on macOS or Linux.**
  The fallback spawned bare `npx`, but an app started from Finder, a `.desktop`
  launcher or systemd inherits a minimal PATH without nvm or homebrew. The fallback now
  goes through a login shell, mirroring what the Windows branch already did with `cmd.exe`.
- **Full access was renegotiated on every message.** An extra command RPC with a 30s
  timeout ran before each prompt, doubling perceived send latency, even though the
  permission is a property of the session. It is now negotiated once per session.
- **A renderer payload could retarget a call at another session.** `session.selectModel`
  spread the renderer-supplied selection after the session id, so `selection.sessionId`
  silently overwrote the real one. The id is now authoritative and validated.
- **Settings written by a newer build were silently destroyed.** The schema version was
  written but never read, and unknown keys are discarded on normalisation, so running an
  older build once wiped the newer build's settings. A newer file is now detected and
  copied aside instead of being overwritten.
- **The widget was never re-clamped when the display layout changed.** Unplugging a
  monitor or changing resolution could leave it off-screen until the next mode switch.

### Removed

- Four IPC channels that nothing called (`set-always-on-top`, `window-bounds`,
  `move-compact-window`, `snap-compact-window`) along with their preload bridges. A test
  now fails if a bridged channel loses its handler, or if a handler loses every caller.

## 0.3.2 - 2026-08-26

### Added

- One offline status banner with a guarded **Start** action that prefers the installed
  official DeepSeek Harness runtime and opens the live Web service without leaving the
  widget.
- Real screenshot-based README cover showing the current Full, Avatar and Edge modes.
- Platform-aware settings presentation and automated Windows, macOS, Linux X11 and
  Wayland fixtures.

### Changed

- The compact toolbar always names the active model, unavailable context no longer
  consumes composer width, and the live answer uses a growing bubble with a subtle caret.
- Avatar and Edge glow are softer and transition without expanding the draggable hit area.
- Tabs and selected switch groups expose keyboard and screen-reader state; placeholders
  now meet WCAG AA contrast.

### Fixed

- Offline state is no longer repeated in the title and session list. Agents and Focus
  modes retain the single actionable banner.
- Linux and Wayland no longer expose opacity, Game, Edge or positioning controls that the
  current desktop cannot perform; Linux X11 labels its wider interactive Edge behavior.
- A timed-out Harness launch is retained and re-probed, so Retry cannot spawn a duplicate
  owned process. Definite launch failures still use the bounded Windows batch fallback.

## 0.3.1 - 2026-08-26

### Fixed

- **Clicking the avatar did not collapse the widget to the orb.** The brand area
  captures the pointer so it can be dragged, and pointer capture retargets the
  follow-up click to the capturing element — so the click never reached the avatar
  button's own handler. Taps are now resolved where the gesture started, and
  keyboard activation still works. Reproduced and verified with real mouse input
  through `npm run test:input`.
- **Releasing the collapsed edge handle after a drag reopened the widget.** The
  guard that suppresses the click after a drag was armed only after awaiting an IPC
  round trip, while the click event fires synchronously right after `pointerup` —
  so every drag release fell through and restored the full window. The guard is now
  set before any await.

### Added

- `npm run test:input` — a physical-input regression that drives real mouse events
  against the compact-mode gestures, which synthetic `click()` calls cannot reproduce.

## 0.3.0 - 2026-08-26

The project is renamed from **DeepSeek Harness Widget** to **NeoXider Agent Deck**,
and this release closes the security, accessibility and resilience findings from a
full audit of the main process, the renderer and the UI.

### Changed

- **Renamed to NeoXider Agent Deck.** Product name, application id
  (`dev.neoxider.agentdeck`), user-data directory, release artifact names and the
  repository moved to the new identity. Existing installs are migrated
  automatically: the previous settings directory and the old Windows autostart
  entries are detected and carried over, so upgrading keeps window placement,
  opacity, glow and autostart.
- Portable builds are now published as `NeoXider-Agent-Deck-<version>-windows-x64-portable.exe`.

### Added

- **Content Security Policy.** The renderer runs under
  `default-src 'none'` with no `unsafe-inline` and no `unsafe-eval`. Only local
  scripts and styles load, attachment thumbnails are limited to `data:` images, and
  the renderer cannot open a network connection of its own.
- **Navigation containment.** `setWindowOpenHandler` denies every attempt to spawn a
  second Electron window, `will-navigate` refuses to replace the widget with remote
  content, and `will-attach-webview` is blocked. Links from model output are
  re-parsed and protocol-checked before they are handed to the system browser.
- **Renderer crash recovery.** A frameless transparent window that lost its renderer
  used to remain on screen as a dead shape that could only be removed from the task
  manager. The renderer is now reloaded automatically, and after three failed
  recoveries the app exits cleanly instead of looping.
- **A visible focus ring on every keyboard-reachable control.** Tabs, mode
  switches, queue actions, command rows, size and layer switches and picker options
  previously signalled focus only with a faint background tint, or suppressed the
  outline entirely.
- **The conversation is exposed to assistive technology** as an ARIA log region, so
  screen readers announce incoming replies.

### Fixed

- **A failed settings write can no longer kill the application.** Preferences are
  saved from a timer, from the window close handler and from `before-quit`; a
  transient `EPERM` from a virus scanner or a sync client holding the file in
  `%APPDATA%` surfaced as an uncaught exception in the main process. Writes are now
  guarded and logged.
- **Settings are no longer deleted before being replaced.** The save path removed the
  destination file before renaming the temporary file over it, leaving a window in
  which a crash lost all settings. `renameSync` already replaces the destination
  atomically on every supported platform, so the delete is gone.
- **A losing second instance stops immediately.** Without a `return` after
  `app.quit()` the second process kept executing the whole module and could still
  register IPC handlers and build a window, tray and socket before the queued quit
  landed.
- **Opacity and glow sliders no longer rewrite the settings file on every tick.**
  Both now use the same debounced write as window resize and move, instead of a full
  synchronous rewrite per input event.
- **Five interface colours failed WCAG AA** against the widget surface — inactive
  tabs (4.47:1), empty states (4.07:1), empty picker text (4.47:1), picker option
  hints (4.48:1) and tool-call timestamps (3.98:1). All dimmed labels now use a
  single token that holds at least 5.8:1 on every surface.
- **Polling backs off while the widget is hidden.** The dashboard was refreshed every
  2.5 seconds even behind a minimized window; hidden polling now runs at 10 seconds
  and refreshes immediately when the widget becomes visible again.
- The tray icon is destroyed on quit instead of being left as a ghost in the
  notification area, `agent-complete` no longer writes to a destroyed window, and
  macOS dock activation handles a destroyed-but-not-null window.

## 0.2.4 - 2026-08-25

- Click-through edge glow: only the visible edge line accepts input, so the wider
  transparent halo no longer blocks clicks in applications underneath.
- Smooth easing between idle, thinking, writing, tool, waiting, error and done
  palettes for the collapsed avatar.

## [0.2.3] - 2026-08-25

- Focus Chat mode, jump-to-latest control and respectful scrolling.
- Live answer bubble: streamed assistant text grows inside the real chat bubble.

## [0.2.2] - 2026-08-25

- Authoritative Harness queue with Edit, Delete and Send now actions.
- Attachment previews for images and video without shifting the composer.

## [0.2.1] - 2026-08-25

- Chat-first navigation, searchable provider/model picker and reasoning control.
- Collapsed tool-call groups with input, result, timing and error state.

## [0.2.0] - 2026-08-25

- Draggable compact modes with edge magnetisation and per-mode placement memory.
- Three window layers: Desktop, Above and Game.

## [0.1.0] - 2026-08-25

- First release: animated desktop companion for DeepSeek Harness sessions and chat.

[0.6.4]: https://github.com/NeoXider/neoxider-agent-deck/releases/tag/v0.6.4
[0.6.3]: https://github.com/NeoXider/neoxider-agent-deck/releases/tag/v0.6.3
[0.6.2]: https://github.com/NeoXider/neoxider-agent-deck/releases/tag/v0.6.2
[0.6.1]: https://github.com/NeoXider/neoxider-agent-deck/releases/tag/v0.6.1
[0.6.0]: https://github.com/NeoXider/neoxider-agent-deck/releases/tag/v0.6.0
[0.5.2]: https://github.com/NeoXider/neoxider-agent-deck/releases/tag/v0.5.2
[0.5.1]: https://github.com/NeoXider/neoxider-agent-deck/releases/tag/v0.5.1
[0.5.0]: https://github.com/NeoXider/neoxider-agent-deck/releases/tag/v0.5.0
[0.4.3]: https://github.com/NeoXider/neoxider-agent-deck/releases/tag/v0.4.3
[0.2.3]: https://github.com/NeoXider/neoxider-agent-deck/releases/tag/v0.2.3
[0.2.2]: https://github.com/NeoXider/neoxider-agent-deck/releases/tag/v0.2.2
[0.2.1]: https://github.com/NeoXider/neoxider-agent-deck/releases/tag/v0.2.1
[0.2.0]: https://github.com/NeoXider/neoxider-agent-deck/releases/tag/v0.2.0
[0.1.0]: https://github.com/NeoXider/neoxider-agent-deck/releases/tag/v0.1.0

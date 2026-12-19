// The screenshot and layout-audit harness used by scripts/ui-visual-smoke.cjs.
//
// Test-only machinery: it stages a fixture, measures every visible surface against the
// viewport, and writes a PNG plus a JSON audit. It used to sit inside createWindow(),
// where ~190 lines of QA code ran through production window setup guarded only by an
// environment variable. It runs only when WIDGET_SCREENSHOT_PATH is set.
//
// The two accessors exist because main.cjs owns that state and mutates it: the drag
// trace array is reassigned as it is trimmed, so a snapshot would go stale, and the
// compact side has to be written back where the window manager reads it.
const { mkdirSync, writeFileSync } = require("node:fs");
const path = require("node:path");

function attachScreenshotHarness({
  window,
  app,
  applyWindowMode,
  screenshotPath,
  getDragTrace = () => [],
  setCompactSide = () => {},
}) {
  window.webContents.once("did-finish-load", () => {
    const requestedDelay = Number(process.env.WIDGET_SCREENSHOT_DELAY);
    const captureDelay = Number.isFinite(requestedDelay) && requestedDelay >= 1200 ? requestedDelay : 5000;
    const requestedMode = process.env.WIDGET_SCREENSHOT_MODE;
    const requestedSide = process.env.WIDGET_SCREENSHOT_SIDE;
    if (["orb", "edge"].includes(requestedMode)) {
      setTimeout(() => {
        if (["left", "right"].includes(requestedSide)) setCompactSide(requestedSide);
        applyWindowMode(requestedMode);
      }, Math.min(3500, captureDelay - 650));
    }
    setTimeout(async () => {
      const auditPath = process.env.WIDGET_UI_AUDIT_PATH;
      if (process.env.WIDGET_SCREENSHOT_FONT_SCALE) {
        const scale = Number(process.env.WIDGET_SCREENSHOT_FONT_SCALE);
        await window.webContents.executeJavaScript(`applyFontScale(${JSON.stringify(scale)})`);
      }
      // A case about one theme's own machinery (the aurora drift) names that theme; every
      // other case shows the default one.
      if (process.env.WIDGET_SCREENSHOT_DESIGN) {
        await window.webContents.executeJavaScript(`window.deckAppearance?.apply({ theme: ${JSON.stringify(process.env.WIDGET_SCREENSHOT_DESIGN)}, motion: 'fluid' })`);
      }
      if (process.env.WIDGET_SCREENSHOT_CHAT_PHASE) {
        const phase = process.env.WIDGET_SCREENSHOT_CHAT_PHASE;
        if (!["idle", "waiting", "thinking", "writing", "tool", "offline"].includes(phase)) throw new Error("Invalid visual phase");
        await window.webContents.executeJavaScript(`(() => {
          const id = state.selectedSessionId;
          chatVisual.select(id);
          chatVisual.noteStop(id);
          if (${JSON.stringify(phase)} !== 'idle') chatVisual.noteSendStart(id);
          if (['thinking', 'writing', 'tool'].includes(${JSON.stringify(phase)})) chatVisual.noteStream(id, ${JSON.stringify(phase)});
          if (${JSON.stringify(phase)} === 'offline') { state.harnessOffline = true; setAvatar('offline', 'Offline'); }
          syncChatVisualState();
          applyBackgroundOpacity(${JSON.stringify(Number(process.env.WIDGET_SCREENSHOT_BACKGROUND_OPACITY ?? .9))});
        })()`);
        await new Promise(resolve => setTimeout(resolve, 1100));
      }
      if (process.env.WIDGET_SCREENSHOT_FIXTURE === "strip-easing") {
        await window.webContents.executeJavaScript(`(async () => {
          const dock = document.querySelector('#todoDock');
          const log = document.querySelector('#messages');
          const frame = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          dock.hidden = true;
          await frame();
          dock.getAnimations().forEach(animation => animation.finish());
          await frame();
          dock.hidden = false;
          getComputedStyle(dock).height;
          const animations = dock.getAnimations().filter(animation => animation.transitionProperty === 'height');
          if (!animations.length) throw new Error('TODO reveal has no height transition');
          const animation = animations[0];
          animation.pause();
          const duration = animation.effect.getComputedTiming().duration;
          const trace = [];
          for (const fraction of [0, .2, .4, .6, .8, 1]) {
            animation.currentTime = duration * fraction;
            await frame();
            // The gap is how much further the log could still scroll, asked of the browser itself.
            // scrollHeight, scrollTop and clientHeight are each rounded to whole pixels, so their
            // difference reads 1-2px on a log pinned to its true, fractional maximum.
            const pinnedTop = log.scrollTop;
            log.scrollTop = log.scrollHeight;
            const slack = log.scrollTop - pinnedTop;
            log.scrollTop = pinnedTop;
            trace.push({ height: log.clientHeight, gap: Math.round(slack), top: pinnedTop, scroll: log.scrollHeight, stick: state.messagesStickToBottom, following: transcriptFollowing(), gliding: Boolean(state.scrollLatestAutoScrolling), pinned: Boolean(activeMessageScrollPin()), restoring: Boolean(state.transcriptModeRestore) });
          }
          animation.finish();
          window.__stripTrace = trace;
        })()`);
      }
      if (process.env.WIDGET_SCREENSHOT_FIXTURE === "message-rail-preview") {
        await window.webContents.executeJavaScript(`showChatTooltip(document.querySelector('#messageMarks [data-ordinal="1"]'))`);
      }
      if (process.env.WIDGET_SCREENSHOT_FIXTURE === "message-rail-long") {
        await window.webContents.executeJavaScript(`(async () => {
          const rail = document.querySelector('#messageMarks');
          const log = document.querySelector('#messages');
          const frame = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          const checks = {};
          syncMessageMarksPosition();
          checks.latest = Number(rail.querySelector('[aria-current="true"]')?.dataset.ordinal) === 1199;
          const before = log.scrollTop;
          rail.dispatchEvent(new PointerEvent('pointerenter'));
          rail.scrollTop = 0;
          drawMessageMarks();
          await frame();
          checks.independent = Math.abs(log.scrollTop - before) <= 1;
          checks.hoverStable = rail.scrollTop === 0;
          const first = rail.querySelector('[data-ordinal="0"]');
          showChatTooltip(first);
          checks.preview = document.querySelector('#chatTooltip')?.textContent.includes('Question 1 of 1200');
          first.focus({ preventScroll: true });
          first.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
          checks.endKey = document.activeElement?.dataset.ordinal === '1199';
          document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
          checks.homeKey = document.activeElement?.dataset.ordinal === '0';
          document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
          checks.arrowKey = document.activeElement?.dataset.ordinal === '1';
          document.activeElement.blur();
          rail.scrollTop = 407 * MESSAGE_MARK_SPACING;
          drawMessageMarks();
          const target = rail.querySelector('[data-ordinal="407"]');
          checks.unsampled = target?.dataset.msgIndex === '814';
          checks.unloaded = target?.classList.contains('unloaded');
          target.click();
          renderMessages(state.currentMessages);
          await new Promise(resolve => setTimeout(resolve, 800));
          syncMessageMarksPosition();
          const node = log.querySelector('[data-vmsg="814"]');
          checks.jump = !!node && Math.abs(node.getBoundingClientRect().top - log.getBoundingClientRect().top - MESSAGE_PIN_OFFSET) <= 2;
          checks.bounded = log.querySelectorAll('[data-vmsg]').length <= TRANSCRIPT_WINDOW_MAX;
          checks.active = rail.querySelector('[aria-current="true"]')?.dataset.ordinal === '407';
          releaseMessageScrollPin();
          const later = log.querySelector('[data-vmsg="818"]');
          log.scrollTop += later.getBoundingClientRect().top - log.getBoundingClientRect().top - MESSAGE_PIN_OFFSET;
          await frame();
          syncMessageMarksPosition();
          checks.readingActive = messageMarkActive === 409;
          rail.dispatchEvent(new PointerEvent('pointerleave'));
          await frame();
          const active = rail.querySelector('[aria-current="true"]')?.getBoundingClientRect();
          const bounds = rail.getBoundingClientRect();
          checks.follow = !!active && active.top >= bounds.top && active.bottom <= bounds.bottom;
          // A narrow resize must preserve the message and recompute the rail window.
          rememberTranscriptReadingPosition(log);
          const anchor = captureTranscriptAnchor(log);
          document.querySelector('.widget-shell').style.width = '350px';
          await frame();
          checks.resize = captureTranscriptAnchor(log)?.key === anchor?.key;
          checks.count = rail.dataset.turnCount === '1200' && rail.querySelectorAll('.message-mark').length < 60;
          window.__messageRailChecks = checks;
        })()`);
      }
      let audit = null;
      if (auditPath) {
        audit = await window.webContents.executeJavaScript(`(() => {
          const selectors = ['.widget-shell','.titlebar','.tabs','.panel.active','.chat-heading','.agent-controls','.activity-card.has-activity','.messages','.model-setup-card','.model-picker-status','.tool-group','.tool-call','.todo-dock.has-items','.queue-dock.has-items','.attachment-bar.has-items','.session-spend:not([hidden])','.command-menu.open','.scroll-latest:not([hidden])','.composer','.picker.open .picker-menu','.settings-panel.open','.orb-mode','.orb-status','.orb-session-row','.orb-reply-form','.orb-history-button','.edge-mode','.floating-menu','.tasks-panel:not([hidden])','.subagent-bar:not([hidden])','.deck-confirm:not([hidden])','.chat-tooltip.stats-card'];
          const boxes = selectors.flatMap((selector) => [...document.querySelectorAll(selector)].map((element) => {
            const rect = element.getBoundingClientRect();
            const visible = rect.width > 0 && rect.height > 0 && getComputedStyle(element).display !== 'none';
            return { selector, visible, left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom, width: rect.width, height: rect.height };
          })).filter((item) => item.visible);
          const tolerance = 1;
          const offenders = boxes.filter((box) => box.left < -tolerance || box.top < -tolerance || box.right > innerWidth + tolerance || box.bottom > innerHeight + tolerance);
          const semantic = {
            fontScale: Number(getComputedStyle(document.documentElement).getPropertyValue('--font-scale')),
            bubbleFontPx: parseFloat(getComputedStyle(document.querySelector('.bubble') || document.body).fontSize),
            toolGroups: document.querySelectorAll('.tool-group').length,
            toolCalls: document.querySelectorAll('.tool-call').length,
            questionHandoffVisible: Array.from(document.querySelectorAll('.question-handoff-button')).some(button => button.getBoundingClientRect().width > 0 && button.getBoundingClientRect().height > 0),
            questionDockVisible: (() => { const dock = document.querySelector('#questionDock'); const rect = dock?.getBoundingClientRect(); return Boolean(dock && !dock.hidden && rect.height > 40 && rect.bottom <= innerHeight + 1); })(),
            questionDockOptions: document.querySelectorAll('#questionDock .question-option').length,
            questionDockFolded: Boolean(document.querySelector('#questionDock.collapsed')),
            questionDockHeight: Math.round(document.querySelector('#questionDock')?.getBoundingClientRect().height || 0),
            questionDockPeek: (() => { const peek = document.querySelector('#questionDock .question-peek'); return peek && peek.getBoundingClientRect().width > 0 ? peek.textContent : ''; })(),
            questionOptionsShown: [...document.querySelectorAll('#questionDock .question-option')].filter((node) => node.getBoundingClientRect().height > 0).length,
            questionHandoffText: document.querySelector('.question-handoff-button')?.textContent || '',
            questionWaitVisible: Array.from(document.querySelectorAll('.tool-identity small, .tool-group-identity small')).some(label => label.textContent.includes('waiting for your answer') && label.getBoundingClientRect().height > 0),
            historicalReasoning: document.querySelectorAll('.reasoning-bubble').length,
            markdownLists: document.querySelectorAll('#messages ul, #messages ol').length,
            footer: document.querySelectorAll('footer').length,
            titlebarTabs: document.querySelectorAll('.titlebar > .tabs').length,
            titlebarOverlap: (() => {
              const brand = document.querySelector('.titlebar > .brand')?.getBoundingClientRect();
              const tabs = document.querySelector('.titlebar > .tabs')?.getBoundingClientRect();
              const actions = document.querySelector('.titlebar > .window-actions')?.getBoundingClientRect();
              return Boolean(brand && tabs && actions && (brand.right > tabs.left + 1 || tabs.right > actions.left + 1));
            })(),
            titlebarTop: Math.round(document.querySelector('.titlebar')?.getBoundingClientRect().top || 0),
            // The horizontal overlap check cannot see a header whose top half is cut
            // off: every header child must sit vertically inside the titlebar, and the
            // titlebar itself must start inside the viewport.
            headerTopClipped: (() => {
              const bar = document.querySelector('.titlebar')?.getBoundingClientRect();
              if (!bar || bar.top < -1) return true;
              const parts = [...document.querySelectorAll('.titlebar > .brand, .titlebar > .tabs, .titlebar > .window-actions, #avatarButton, #projectLink, #headerUpdateButton')];
              return parts.some((part) => {
                if (part.hidden) return false;
                const rect = part.getBoundingClientRect();
                if (rect.width < 1 || rect.height < 1) return false;
                return rect.top < bar.top - 1 || rect.bottom > bar.bottom + 1;
              });
            })(),
            setupInToolbar: document.querySelector('.reasoning-picker')?.parentElement?.classList.contains('chat-heading') || false,
            focusMode: document.body.classList.contains('focus-chat'),
            focusChromeHidden: ['.titlebar','.chat-heading','.activity-card','.settings-panel'].every((selector) => getComputedStyle(document.querySelector(selector)).display === 'none'),
            commandRows: document.querySelectorAll('.command-row').length,
            firstFourCommands: [...document.querySelectorAll('.command-row .command-name')].slice(0, 4).map((item) => item.textContent).join(','),
            commandAboveComposer: !document.querySelector('.command-menu.open') || document.querySelector('.command-menu.open').getBoundingClientRect().bottom <= document.querySelector('.composer').getBoundingClientRect().top + 1,
            commandFitsWidth: !document.querySelector('.command-menu.open') || document.querySelector('.command-menu.open').scrollWidth <= document.querySelector('.command-menu.open').clientWidth + 1,
            queueRows: document.querySelectorAll('.queue-row').length,
            queueActions: document.querySelectorAll('.queue-action').length,
            queueSingleLine: [...document.querySelectorAll('.queue-row')].every((row) => row.getBoundingClientRect().height <= 40),
            queueAboveComposer: !document.querySelector('.queue-dock.has-items') || document.querySelector('.queue-dock.has-items').getBoundingClientRect().bottom <= document.querySelector('.composer').getBoundingClientRect().top + 1,
            todoRows: document.querySelectorAll('.todo-row').length,
            todoExpanded: document.querySelector('#todoToggle')?.getAttribute('aria-expanded') === 'true',
            todoAboveComposer: !document.querySelector('.todo-dock.has-items') || document.querySelector('.todo-dock.has-items').getBoundingClientRect().bottom <= document.querySelector('.composer').getBoundingClientRect().top + 1,
            partialToolGroups: document.querySelectorAll('.tool-group.partial-failure:not(.failed)').length,
            goalResultCards: document.querySelectorAll('.goal-result').length,
            attachmentChips: document.querySelectorAll('.attachment-chip').length,
            attachmentImages: document.querySelectorAll('.attachment-preview img').length,
            attachmentVideoThumbnails: document.querySelectorAll('.attachment-chip[data-attachment-kind="video"] .attachment-preview img').length,
            attachmentFallbackIcons: document.querySelectorAll('.attachment-chip[data-attachment-kind="file"] .attachment-preview .ui-icon').length,
            sentAttachmentChips: document.querySelectorAll('.message-attachment').length,
            sentAttachmentImages: document.querySelectorAll('.message-attachment-preview img').length,
            attachmentOnlyBubbles: document.querySelectorAll('.bubble.user.has-attachments.attachment-only').length,
            sentAttachmentMaxWidth: (() => {
              const widths = [...document.querySelectorAll('.message-attachment')].map((item) => item.getBoundingClientRect().width);
              return widths.length ? Math.round(Math.max(...widths)) : 0;
            })(),
            sentAttachmentsWithinBubbles: [...document.querySelectorAll('.bubble.user.has-attachments')].every((bubble) => {
              const bubbleRect = bubble.getBoundingClientRect();
              return [...bubble.querySelectorAll('.message-attachment')].every((item) => {
                const rect = item.getBoundingClientRect();
                return rect.left >= bubbleRect.left - 1 && rect.right <= bubbleRect.right + 1;
              });
            }),
            attachmentPreviewMinWidth: (() => {
              const widths = [...document.querySelectorAll('.attachment-preview')].map((preview) => preview.getBoundingClientRect().width);
              return widths.length ? Math.round(Math.min(...widths)) : 0;
            })(),
            attachmentPreviewMinHeight: (() => {
              const heights = [...document.querySelectorAll('.attachment-preview')].map((preview) => preview.getBoundingClientRect().height);
              return heights.length ? Math.round(Math.min(...heights)) : 0;
            })(),
            attachmentRemoveActions: [...document.querySelectorAll('.attachment-remove')].filter((button) => button.textContent.trim() === 'Remove' && button.getAttribute('aria-label')?.startsWith('Remove ')).length,
            attachmentAccessibleGroups: [...document.querySelectorAll('.attachment-chip[role="group"]')].filter((card) => /attachment$/.test(card.getAttribute('aria-label') || '')).length,
            attachmentHorizontalScroll: (() => {
              const list = document.querySelector('.attachment-list');
              return Boolean(list && list.scrollWidth > list.clientWidth + 1 && getComputedStyle(list).overflowX === 'auto');
            })(),
            attachmentBarHeight: Math.round(document.querySelector('.attachment-bar.has-items')?.getBoundingClientRect().height || 0),
            attachmentMessageSpace: Math.round(document.querySelector('.messages')?.getBoundingClientRect().height || 0),
            attachmentListWithinBar: (() => {
              const list = document.querySelector('.attachment-list');
              const bar = document.querySelector('.attachment-bar.has-items');
              if (!list || !bar) return true;
              const listRect = list.getBoundingClientRect();
              const barRect = bar.getBoundingClientRect();
              return listRect.left >= barRect.left - 1 && listRect.right <= barRect.right + 1 && listRect.top >= barRect.top - 1 && listRect.bottom <= barRect.bottom + 1;
            })(),
            attachmentsAboveComposer: !document.querySelector('.attachment-bar.has-items') || document.querySelector('.attachment-bar.has-items').getBoundingClientRect().bottom <= document.querySelector('.composer').getBoundingClientRect().top + 1,
            liveBubbles: document.querySelectorAll('.live-assistant').length,
             offlineBanners: document.querySelectorAll('.offline-banner.show').length,
             startHarnessButtons: document.querySelectorAll('#offlineBanner.show #startHarnessButton').length,
             startHarnessText: document.querySelector('#startHarnessButton')?.textContent?.trim() || '',
             startHarnessButtonVisible: (() => {
               const button = document.querySelector('#startHarnessButton');
               const rect = button?.getBoundingClientRect();
               const style = button && getComputedStyle(button);
               return Boolean(rect && rect.width > 0 && rect.height > 0 && style.display !== 'none' && style.visibility === 'visible' && Number(style.opacity) > 0);
             })(),
             startHarnessButtonDisabled: Boolean(document.querySelector('#startHarnessButton')?.disabled),
             startHarnessTextPainted: (() => {
               const style = getComputedStyle(document.querySelector('#startHarnessButton'));
               const alpha = (color) => {
                 if (!color || color === 'transparent') return 0;
                 return color.endsWith(', 0)') ? 0 : 1;
               };
               return Number(style.opacity) > 0 && alpha(style.color) > 0 && alpha(style.webkitTextFillColor || style.color) > 0;
             })(),
             startHarnessTextWidth: (() => {
               const button = document.querySelector('#startHarnessButton');
               const range = document.createRange();
               range.selectNodeContents(button);
               return Math.round(range.getBoundingClientRect().width * 100) / 100;
             })(),
             startHarnessButtonRect: (() => {
               const rect = document.querySelector('#startHarnessButton').getBoundingClientRect();
               return { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
             })(),
             headerStateText: document.querySelector('#avatarState')?.textContent || '',
            scrollLatestVisible: Boolean(document.querySelector('.scroll-latest:not([hidden])')),
            glowControl: document.querySelectorAll('#glowRange').length,
            glowIntensity: getComputedStyle(document.documentElement).getPropertyValue('--chat-glow-intensity').trim(),
            showThinkingChecked: Boolean(document.querySelector('#showThinkingToggle')?.checked),
            motionEffectsChecked: Boolean(document.querySelector('#motionEffectsToggle')?.checked),
            motionOff: document.body.classList.contains('motion-off'),
            activityCardVisible: (document.querySelector('#activityCard.has-activity:not([hidden])')?.getBoundingClientRect().height || 0) > 0,
            composerErrorVisible: Boolean(document.querySelector('#composerError:not([hidden])')),
            queueRowsExpanded: document.querySelectorAll('.queue-row.expanded').length,
            messageMarkCount: document.querySelectorAll('#messageMarks .message-mark').length,
            goalDockVisible: Boolean(document.querySelector('#goalDock:not([hidden])')),
            goalDockOpen: Boolean(document.querySelector('#goalDock[open]')),
            goalChevronPointsUp: new DOMMatrix(getComputedStyle(document.querySelector('.goal-chevron')).transform).a < 0,
            goalPhase: document.querySelector('#goalPhase')?.textContent || '',
            goalPauseAction: document.querySelector('#goalPauseResume')?.getAttribute('aria-label') || '',
            // Pause and resume lives on the strip itself, as the glyph alone.
            goalStripPauseSize: (() => {
              const rect = document.querySelector('#goalSummary #goalPauseResume')?.getBoundingClientRect();
              return rect ? Math.round(Math.min(rect.width, rect.height)) : 0;
            })(),
            goalStripPauseGlyph: document.querySelector('#goalPauseIcon')?.getAttribute('href') || '',
            goalActionCount: document.querySelectorAll('#goalDock[open] .goal-dock-actions .goal-dock-action').length,
            // The activity card grows and vanishes above the log, so the goal sits under the
            // composer where nothing above it can shove it around.
            goalDockBelowComposer: (() => {
              const dock = document.querySelector('#goalDock:not([hidden])')?.getBoundingClientRect();
              const composer = document.querySelector('#chatForm')?.getBoundingClientRect();
              if (!dock || !composer) return false;
              return dock.top >= composer.bottom - 1;
            })(),
            // column-reverse welds the strip to the bottom edge: opening the panel must not
            // move the line the user clicks.
            goalStripPinnedToBottom: (() => {
              const dock = document.querySelector('#goalDock:not([hidden])')?.getBoundingClientRect();
              const strip = document.querySelector('#goalSummary')?.getBoundingClientRect();
              if (!dock || !strip) return false;
              return Math.abs(dock.bottom - strip.bottom) <= 2;
            })(),
            goalStripHeight: Math.round(document.querySelector('#goalSummary')?.getBoundingClientRect().height || 0),
            // Collapsed the strip is a hairline with no objective text on it.
            goalStripTextFree: (() => {
              const strip = document.querySelector('#goalSummary');
              if (!strip) return false;
              const objective = document.querySelector('#goalObjective')?.textContent?.trim() || '';
              const text = strip.textContent.replace(/\s+/g, '');
              return objective.length > 0 && !text.includes(objective.slice(0, 12).replace(/\s+/g, ''));
            })(),
            goalTrackHeight: Math.round(document.querySelector('.goal-track')?.getBoundingClientRect().height || 0),
            // The glyph, not the frame, is what these controls spend their space on.
            goalActionMinSize: (() => {
              const sizes = [...document.querySelectorAll('#goalDock[open] .goal-dock-actions .goal-dock-action')]
                .map((button) => Math.round(button.getBoundingClientRect().height));
              return sizes.length ? Math.min(...sizes) : 0;
            })(),
            goalPauseWidth: Math.round(document.querySelector('#goalDock[open] #goalPauseResume')?.getBoundingClientRect().width || 0),
            goalTrackFill: document.querySelector('#goalTrackFill')?.style.width || '',
            goalRounds: document.querySelector('#goalRounds')?.textContent || '',
            messageMarkHitHeight: Math.round(document.querySelector('#messageMarks .message-mark')?.getBoundingClientRect().height || 0),
            messageRailTurnCount: Number(document.querySelector('#messageMarks')?.dataset.turnCount || 0),
            messageMarksActiveCount: document.querySelectorAll('#messageMarks [aria-current="true"]').length,
            messageRailInteractions: !!window.__messageRailChecks && Object.values(window.__messageRailChecks).every(Boolean),
            messageRailChecks: window.__messageRailChecks || null,
            messageRailPreview: document.querySelector('#chatTooltip.message-mark-preview')?.textContent.includes('Question 2 of 5') || false,
            messageMarksNonOverlapping: (() => {
              const rects = [...document.querySelectorAll('#messageMarks .message-mark')].map(tick => tick.getBoundingClientRect());
              return rects.length > 0 && rects.every((rect, i) => i === 0 || rect.top >= rects[i - 1].bottom - .5);
            })(),
            // The jump-to-latest pill used to sit on top of the last marks and eat their presses.
            messageMarksClearOfLatest: (() => {
              const pill = document.querySelector('.scroll-latest:not([hidden])')?.getBoundingClientRect();
              const marks = [...document.querySelectorAll('#messageMarks .message-mark')];
              if (!marks.length) return false;
              if (!pill) return true;
              return marks.every((mark) => {
                const rect = mark.getBoundingClientRect();
                return rect.right <= pill.left + 1 || rect.left >= pill.right - 1 || rect.bottom <= pill.top + 1 || rect.top >= pill.bottom - 1;
              });
            })(),
            // A press has to survive the repaint that lands on top of it: the log is rebuilt
            // on every poll, and the offset it restores was captured mid-jump.
            markJumpAligned: (() => {
              const root = document.querySelector('#messages');
              const ordinal = window.__markJump?.target;
              if (!root || ordinal === undefined) return false;
              // Marks address the full history by message index and expand the window
              // first, so the jump target is resolved the same way the click did.
              const mark = document.querySelectorAll('#messageMarks .message-mark')[ordinal];
              const node = mark && root.querySelector('[data-vmsg="' + mark.dataset.msgIndex + '"]');
              if (!node) return false;
              return Math.abs(node.getBoundingClientRect().top - root.getBoundingClientRect().top) <= 10;
            })(),
            markJumpFlashed: document.querySelectorAll('#messages .bubble.mark-target').length,
            messageMarksMagnet: (document.querySelector('#messages')?.className || '').includes('magnet'),
            // The rail sits in the gutter beside the scrollbar, never over a bubble.
            messageMarksClearOfBubbles: (() => {
              const rail = document.querySelector('#messageMarks.has-marks')?.getBoundingClientRect();
              if (!rail) return false;
              return [...document.querySelectorAll('#messages .bubble')]
                .every((bubble) => bubble.getBoundingClientRect().right <= rail.left + 1);
            })(),
            // A mark's position has to mean what the scrollbar beside it means.
            messageMarksAllResolve: (() => {
              const root = document.querySelector('#messages');
              const marks = [...document.querySelectorAll('#messageMarks .message-mark')];
              if (!root || !marks.length) return false;
              return marks.every((mark) => root.querySelector('[data-vmsg="' + mark.dataset.msgIndex + '"]') instanceof Element);
            })(),
            messageMarksOrdered: (() => {
              const tops = [...document.querySelectorAll('#messageMarks .message-mark')]
                .map((mark) => parseFloat(mark.style.top));
              return tops.length > 1 && tops.every((top, i) => i === 0 || top > tops[i - 1]);
            })(),
            queueEditorTag: document.querySelector('.queue-edit-input')?.tagName || '',
            queueEditorLines: (() => {
              const node = document.querySelector('.queue-edit-input');
              if (!node) return 0;
              return Math.round(node.getBoundingClientRect().height / parseFloat(getComputedStyle(node).lineHeight));
            })(),
            queueExpandedFullText: document.querySelector('.queue-row.expanded .queue-preview')?.textContent || '',
            // Opened text is shown whole: nothing clipped by the box, and no ellipsis.
            queueExpandedNotClipped: (() => {
              const node = document.querySelector('.queue-row.expanded .queue-preview');
              if (!node) return false;
              const style = getComputedStyle(node);
              return style.textOverflow !== 'ellipsis' && style.whiteSpace !== 'nowrap' && node.scrollWidth <= node.clientWidth + 1;
            })(),
            queueExpandedFontPx: Math.round(parseFloat(getComputedStyle(document.querySelector('.queue-row.expanded .queue-preview') || document.body).fontSize)),
            // It may take room from the log while open, but it must never reach the composer.
            queueDockAboveComposer: (() => {
              const dock = document.querySelector('#queueDock.has-items')?.getBoundingClientRect();
              const form = document.querySelector('#chatForm')?.getBoundingClientRect();
              const panel = document.querySelector('#chatPanel')?.getBoundingClientRect();
              if (!dock || !form || !panel) return false;
              return dock.bottom <= form.top + 1 && dock.top >= panel.top - 1;
            })(),
            composerErrorText: document.querySelector('#composerErrorText')?.textContent || '',
            composerErrorDismissable: Boolean(document.querySelector('#composerError:not([hidden]) #composerErrorDismiss')),
            composerErrorUnclipped: (() => {
              const box = document.querySelector('#composerError:not([hidden])');
              const detail = box?.querySelector('small');
              if (!box || !detail) return false;
              const rect = box.getBoundingClientRect();
              const text = detail.getBoundingClientRect();
              return rect.height >= box.scrollHeight && text.top >= rect.top && text.bottom <= rect.bottom;
            })(),
            // The failure has to outlive the activity block beside it: that block is
            // rewritten by the dashboard poll, and this one must not be.
            composerErrorAboveComposer: (() => {
              const error = document.querySelector('#composerError:not([hidden])')?.getBoundingClientRect();
              const form = document.querySelector('#chatForm')?.getBoundingClientRect();
              const panel = document.querySelector('#chatPanel')?.getBoundingClientRect();
              if (!error || !form || !panel) return false;
              return error.bottom <= form.top + 1 && error.left >= panel.left - 1 && error.right <= panel.right + 1;
            })(),
            // A live clock cannot be asserted exactly — it ticks between render and read —
            // so this is its shape, the same way the session-card clocks are checked.
            activityElapsedRaw: document.querySelector('#activityTime')?.textContent || '',
            activityElapsedWellFormed: /^(\\d+h \\d{2}m|\\d+m \\d{2}s|\\d+s)$/.test(document.querySelector('#activityTime')?.textContent || ''),
            activityElapsedMinutes: Number((document.querySelector('#activityTime')?.textContent || '').match(/^(\\d+)m/)?.[1] || 0),
            activityElapsedRunning: Boolean(document.querySelector('#activityTime.running')),
            activityBackgroundCount: document.querySelector('#activityBackground.visible b')?.textContent || '',
            // The numbers must not push the block wider than the panel, and the preview is
            // what gives way when the row runs out of room.
            activityMetaWithinCard: (() => {
              const meta = document.querySelector('#activityCard:not([hidden]) .activity-meta')?.getBoundingClientRect();
              const card = document.querySelector('#activityCard:not([hidden])')?.getBoundingClientRect();
              if (!meta || !card) return false;
              return meta.left >= card.left - 1 && meta.right <= card.right + 1;
            })(),
            // The live Think block sits above the chat log and never over it. Its predecessor
            // reserved room with padding-top on the scroll container, so the reserved gap
            // scrolled away and left the block covering the first visible message.
            thinkingClearOfMessages: (() => {
              const activity = document.querySelector('#activityCard.thinking-activity:not([hidden])')?.getBoundingClientRect();
              const messages = document.querySelector('#messages')?.getBoundingClientRect();
              if (!activity || !messages) return false;
              return activity.bottom <= messages.top + 1;
            })(),
            crowdedChat: document.body.classList.contains('chat-crowded'),
            messageViewportHeight: Math.round(document.querySelector('#messages')?.getBoundingClientRect().height || 0),
            messageViewportScrollable: (() => {
              const messages = document.querySelector('#messages');
              return Boolean(messages && messages.scrollHeight > messages.clientHeight + 1);
            })(),
            crowdedSurfacesWithinPanel: (() => {
              const panel = document.querySelector('#chatPanel')?.getBoundingClientRect();
              if (!panel) return false;
              return ['#activityCard:not([hidden])', '#todoDock:not([hidden])', '#queueDock.has-items', '#attachmentBar.has-items', '#chatForm']
                .map((selector) => document.querySelector(selector)?.getBoundingClientRect())
                .filter(Boolean)
                .every((rect) => rect.left >= panel.left - 1 && rect.right <= panel.right + 1 && rect.top >= panel.top - 1 && rect.bottom <= panel.bottom + 1);
            })(),
            windowLayerOptions: document.querySelectorAll('#windowLayerSwitch [data-layer]').length,
            agentWorking: document.querySelectorAll('.session-card.state-working').length,
            agentIdle: document.querySelectorAll('.session-card.state-idle').length,
            agentError: document.querySelectorAll('.session-card.state-error').length,
            sessionGroups: document.querySelectorAll('#sessions > .session-group').length,
            recentSessionCards: document.querySelectorAll('#sessions > .recent-session-group .session-card').length,
            pinnedSessionCards: document.querySelectorAll('#sessions > .session-group:not(.recent-session-group) .session-card.pinned').length,
            firstGroupedSession: document.querySelector('#sessions > .session-group:not(.recent-session-group) .session-card')?.dataset.sessionId || '',
            harnessSourceLabel: document.querySelector('#harnessSourceLabel')?.textContent || '',
            floatingMenuItems: document.querySelectorAll('.floating-menu:not(.leaving) .floating-menu-item').length,
            floatingMenuConfirming: Boolean(document.querySelector('.floating-menu.confirming:not(.leaving)')),
            tasksPanelOpen: (() => { const panel = document.querySelector('#tasksPanel'); return Boolean(panel && !panel.hidden && panel.getBoundingClientRect().height > 40); })(),
            taskRows: document.querySelectorAll('#tasksPanel .task-row').length,
            jobOutputVisible: Boolean(document.querySelector('#tasksPanel .job-output')),
            subagentBarVisible: (() => { const bar = document.querySelector('#subagentBar'); return Boolean(bar && !bar.hidden && bar.getBoundingClientRect().height > 20); })(),
            subagentComposerHidden: getComputedStyle(document.querySelector('#chatForm')).display === 'none',
            subagentUsageText: (() => { const usage = document.querySelector('#subagentUsage'); return usage && !usage.hidden && usage.getBoundingClientRect().width > 0 ? usage.textContent : ''; })(),
            titlebarVisible: getComputedStyle(document.querySelector('.titlebar')).display !== 'none',
            harnessUpdateChipVisible: (() => { const chip = document.querySelector('#harnessUpdateChip'); return Boolean(chip && !chip.hidden && chip.getBoundingClientRect().width > 0); })(),
            harnessUpdateChipText: document.querySelector('#harnessUpdateChip')?.textContent || '',
            harnessTargetOptions: document.querySelectorAll('#harnessTargetSwitch [data-target]').length,
            updateHarnessButtonText: document.querySelector('#updateHarnessButton:not([hidden])')?.textContent || '',
            statsCardVisible: Boolean(document.querySelector('.chat-tooltip.stats-card:popover-open')),
            statsCardSections: document.querySelectorAll('.chat-tooltip.stats-card .stats-section').length,
            statsCardSpend: document.querySelector('.chat-tooltip.stats-card .stats-hero b')?.textContent || '',
            statsCardFoot: document.querySelector('.chat-tooltip.stats-card .stats-foot')?.textContent || '',
            statsCardSpendLines: document.querySelector('.chat-tooltip.stats-card .stats-hero b')?.getClientRects().length || 0,
            sessionPickerGroups: document.querySelectorAll('#sessionOptions > .picker-session-group').length,
            chatSessionPickerAbsent: !document.querySelector('#sessionButton, #sessionMenu, #sessionOptions'),
            agentCollapsedSessionGroups: document.querySelectorAll('#sessions > .session-group.collapsed').length,
            pickerCollapsedSessionGroups: document.querySelectorAll('#sessionOptions > .picker-session-group.collapsed').length,
            agentSessionGroupAddButtons: document.querySelectorAll('#sessions .session-group-add').length,
            pickerSessionGroupAddButtons: document.querySelectorAll('#sessionOptions .session-group-add').length,
            sessionGroupHeadersSingleLine: (() => {
              const headings = [...document.querySelectorAll('.session-group-heading')].filter((heading) => {
                const rect = heading.getBoundingClientRect();
                return rect.width > 0 && rect.height > 0;
              });
              return headings.length > 0 && headings.every((heading) => {
                const rect = heading.getBoundingClientRect();
                return rect.height <= 28 && heading.scrollWidth <= heading.clientWidth + 1;
              });
            })(),
            uniqueSessionCards: (() => {
              const ids = [...document.querySelectorAll('#sessions .session-card[data-session-id]')].map((card) => card.dataset.sessionId);
              return ids.length === new Set(ids).size;
            })(),
            uniquePickerSessions: (() => {
              const ids = [...document.querySelectorAll('#sessionOptions .picker-session-group .picker-option[data-option-key]')].map((option) => option.dataset.optionKey);
              return ids.length === new Set(ids).size;
            })(),
            orbUtilityButtons: document.querySelectorAll('#orbMode > button:not(#orbRestore):not(#orbStatus)').length,
            orbNotification: document.body.classList.contains('orb-has-notification'),
            orbHasStatus: document.body.classList.contains('orb-has-status'),
            orbStatusShadow: getComputedStyle(document.querySelector('#orbStatus')).boxShadow,
            orbReplyShadow: getComputedStyle(document.querySelector('#orbHistoryButton')).boxShadow,
            orbRecentRows: document.querySelectorAll('.orb-session-row').length,
            orbRecentUniqueSessions: new Set([...document.querySelectorAll('.orb-session-row .orb-session-open')].map((button) => button.getAttribute('aria-label'))).size,
            orbHistoryOpen: document.body.classList.contains('orb-history-open'),
            orbQuickReplyOpen: document.body.classList.contains('orb-reply-open'),
            orbReplyTarget: document.querySelector('#orbReplyTitle')?.textContent || '',
            orbStatusLabel: document.querySelector('#orbStatusLabel')?.textContent || '',
            orbStatusText: document.querySelector('#orbStatusText')?.textContent || '',
            // A visible counter per session, and its values. A roster size counted children
            // that had already finished, so the idle-only session must show nothing at all.
            sessionBackgroundBadges: document.querySelectorAll('#sessions .session-background.visible').length,
            sessionBackgroundCounts: [...document.querySelectorAll('#sessions .session-background.visible b')].map((node) => node.textContent).join('|'),
            sessionElapsedRunning: document.querySelectorAll('#sessions .session-time.running').length,
            sessionElapsedWellFormed: [...document.querySelectorAll('#sessions .session-time')]
              .map((node) => node.textContent)
              .filter(Boolean)
              // Double-escaped on purpose. This whole block is a template literal, so an
              // unrecognised escape loses its backslash before the page sees it — the first
              // version compiled to a regex matching nothing and failed on correct output.
              .every((text) => /^(\\d+h \\d{2}m|\\d+m \\d{2}s|\\d+s)$/.test(text)),
            sessionElapsedLastRun: document.querySelector('#sessions .session-time:not(.running)')?.textContent || '',
            // The clock sits on the meta line; a wrap here would push every card taller.
            sessionMetaSingleLine: [...document.querySelectorAll('#sessions .session-meta')]
              .every((meta) => meta.getBoundingClientRect().height <= 16),
            orbHasStatus: document.body.classList.contains('orb-has-status'),
            // Measured, not inferred from a class: the collapsed panel is width:0, and a
            // regression that leaves it laid out would still carry the class.
            orbStatusWidth: Math.round(document.querySelector('#orbStatus')?.getBoundingClientRect().width || 0),
            orbPanelCountVisible: Boolean(document.querySelector('#orbPanelCount')?.classList.contains('visible')),
            orbPanelCount: document.querySelector('#orbPanelCount')?.textContent || '',
            // Every rectangle of the orb window that still takes the mouse. Anything beyond
            // these forwards clicks to whatever is behind the widget.
            orbInteractiveArea: ['#orbRestore', '#orbHistoryButton', '#orbStatus'].reduce((total, selector) => {
              const element = document.querySelector(selector);
              const rect = element && !element.hidden && element.offsetParent ? element.getBoundingClientRect() : null;
              return total + (rect && rect.width >= 1 && rect.height >= 1 ? Math.round(rect.width * rect.height) : 0);
            }, 0),
            orbReplyInputVisible: (() => {
              const input = document.querySelector('#orbReplyInput');
              const rect = input?.getBoundingClientRect();
              return Boolean(rect && rect.width > 0 && rect.height > 0 && !input.closest('[hidden]'));
            })(),
            orbChatVisible: (() => { const chat = document.querySelector('#orbChat'); return Boolean(chat && !chat.hidden && chat.getBoundingClientRect().height > 60); })(),
            orbChatMessages: document.querySelectorAll('#orbChatLog .orb-chat-message, #orbChatLog .orb-chat-tool').length,
            orbChatTitle: document.querySelector('#orbChatTitle')?.textContent || '',
            orbChatAboveReply: (() => {
              const log = document.querySelector('#orbChatLog')?.getBoundingClientRect();
              const form = document.querySelector('#orbReplyForm')?.getBoundingClientRect();
              return Boolean(log && form && log.height > 80 && log.bottom <= form.top + 1);
            })(),
            orbPanelClipped: (() => {
              const panel = document.querySelector('#orbStatus');
              const rect = panel?.getBoundingClientRect();
              return Boolean(rect && (rect.left < -1 || rect.top < -1 || rect.right > innerWidth + 1 || rect.bottom > innerHeight + 1));
            })(),
            compactSide: document.body.classList.contains('side-left') ? 'left' : 'right',
            compactErrorUnread: document.body.classList.contains('compact-error-unread'),
            completionCelebration: document.body.classList.contains('completion-celebration'),
            fullSuccessGlowVisible: (() => {
              const style = getComputedStyle(document.querySelector('.widget-shell'), '::after');
              return document.body.classList.contains('completion-celebration') && Number(style.opacity) > 0;
            })(),
            edgeHitActive: document.querySelector('#edgeMode')?.classList.contains('edge-hit-active') || false,
            edgeLineWidth: Math.round(document.querySelector('.edge-line')?.getBoundingClientRect().width || 0),
            edgeHaloOpacity: getComputedStyle(document.querySelector('.edge-line'), '::before').opacity,
            edgePrimary: getComputedStyle(document.body).getPropertyValue('--edge-primary').trim(),
            edgeState: document.body.classList.contains('activity-thinking') ? 'thinking'
              : document.body.classList.contains('activity-writing') ? 'writing'
                : document.body.classList.contains('activity-tool') ? 'tool'
                  : document.body.classList.contains('state-error') ? 'error'
                    : document.body.classList.contains('state-done') ? 'done'
                      : document.body.classList.contains('state-waiting') ? 'waiting'
                        : document.body.classList.contains('state-working') ? 'working' : 'idle',
            brandUserSelect: getComputedStyle(document.querySelector('.brand')).userSelect,
            titlebarNativeDragDisabled: getComputedStyle(document.querySelector('.titlebar')).getPropertyValue('-webkit-app-region') !== 'drag',
            avatarHitWidth: Math.round(document.querySelector('#avatarButton').getBoundingClientRect().width),
            avatarHitHeight: Math.round(document.querySelector('#avatarButton').getBoundingClientRect().height),
            avatarPlateTransparent: getComputedStyle(document.querySelector('.avatar-shell')).backgroundColor === 'rgba(0, 0, 0, 0)',
            avatarAuraCircular: getComputedStyle(document.querySelector('.avatar-shell')).borderRadius === '50%'
              && getComputedStyle(document.querySelector('.avatar-shell'), '::before').borderRadius === '50%',
            avatarAuraContained: ['top','right','bottom','left'].every((side) => parseFloat(getComputedStyle(document.querySelector('.avatar-shell'), '::before')[side]) >= 0),
            avatarAuraRadial: getComputedStyle(document.querySelector('.avatar-shell'), '::before').backgroundImage.includes('radial-gradient'),
            composerUtilitiesStacked: (() => {
              const attach = document.querySelector('#attachButton').getBoundingClientRect();
              const commands = document.querySelector('#commandsButton').getBoundingClientRect();
              return Math.abs((attach.left + attach.right - commands.left - commands.right) / 2) <= 1 && commands.bottom <= attach.top + 1;
            })(),
            composerViewStacked: (() => {
              const focus = document.querySelector('#focusChatButton').getBoundingClientRect();
              const context = document.querySelector('#contextMeter').getBoundingClientRect();
              return Math.abs((focus.left + focus.right - context.left - context.right) / 2) <= 1 && focus.bottom <= context.top + 1;
            })(),
            composerRestingHeight: Math.round(document.querySelector('.composer').getBoundingClientRect().height),
            sendUtilityCenterDelta: (() => {
              const send = document.querySelector('#sendButton').getBoundingClientRect();
              const utilities = document.querySelector('.composer-utility-stack').getBoundingClientRect();
              return Math.round(Math.abs((send.top + send.bottom - utilities.top - utilities.bottom) / 2));
            })(),
            contextRingSize: Math.round(document.querySelector('#contextMeter svg').getBoundingClientRect().width),
            contextUnavailable: document.querySelector('#contextMeter').classList.contains('unavailable'),
            contextValue: document.querySelector('#contextValue')?.textContent || '',
            contextTitle: document.querySelector('#contextMeter')?.title || '',
            // The Harness never reports money, so the chip and the tooltip are the whole
            // surface: what the session spent, and which model's list price it came from.
            sessionSpendAmount: document.querySelector('#sessionSpend')?.hidden ? '' : document.querySelector('#sessionSpend')?.textContent || '',
            sessionSpendTitle: document.querySelector('#sessionSpend')?.title || '',
            sessionSpendWidth: Math.round(document.querySelector('#sessionSpend')?.getBoundingClientRect().width || 0),
            // The preset chip shares the heading's middle with spend and must never run into it
            // or into the model chip.
            presetButtonText: document.querySelector('#presetButton')?.hidden ? '' : document.querySelector('#presetButtonText')?.textContent || '',
            presetButtonLabelShown: (() => {
              const label = document.querySelector('#presetButtonText');
              return Boolean(label && getComputedStyle(label).display !== 'none' && label.getBoundingClientRect().width > 0);
            })(),
            presetChipClear: (() => {
              const chip = document.querySelector('#presetButton')?.getBoundingClientRect();
              if (!chip || !chip.width) return false;
              const spend = document.querySelector('#sessionSpend');
              const model = document.querySelector('#reasoningButton').getBoundingClientRect();
              const spendRect = spend && !spend.hidden ? spend.getBoundingClientRect() : null;
              return chip.right <= (spendRect ? spendRect.left : model.left) + 0.5 && chip.right <= model.left + 0.5;
            })(),
            presetMenuOpen: Boolean(document.querySelector('.preset-picker.open')),
            reasoningPresetLabel: (() => {
              const row = document.querySelector('#reasoningPresetChoice');
              return row && !row.hidden && row.getBoundingClientRect().height > 0 ? row.querySelector('b')?.textContent || '' : '';
            })(),
            fontSelectValue: document.querySelector('#fontFamilySelect')?.value || '',
            presetOptions: document.querySelectorAll('#presetOptions .preset-option').length,
            presetSelected: document.querySelector('#presetOptions .preset-option[aria-selected="true"] b')?.textContent || '',
            presetDisabled: document.querySelectorAll('#presetOptions .preset-option:disabled').length,
            presetMenuInView: (() => {
              const menu = document.querySelector('.preset-picker.open .picker-menu')?.getBoundingClientRect();
              return Boolean(menu && menu.left >= 0 && menu.right <= innerWidth + 0.5 && menu.bottom <= innerHeight + 0.5);
            })(),
            sessionMetaSpendCount: [...document.querySelectorAll('#sessions .session-meta-text')]
              .filter((node) => node.textContent.includes('~$')).length,
            sessionMetaFreeCount: [...document.querySelectorAll('#sessions .session-meta-text')]
              .filter((node) => node.textContent.endsWith(' · free')).length,
            contextVisible: (() => {
              const rect = document.querySelector('#contextMeter')?.getBoundingClientRect();
              return Boolean(rect && rect.width > 0 && rect.height > 0);
            })(),
            settingsOpen: document.querySelector('#settingsPanel')?.classList.contains('open') || false,
            appearanceVisible: Boolean(document.querySelector('#settings-design:not([hidden])')),
            designTheme: document.body.dataset.design,
            designChoices: document.querySelectorAll('[data-theme-choice]').length,
            updateStatus: document.querySelector('#updateStatus')?.textContent || '',
            updateBadgeVisible: !document.querySelector('#updateBadge')?.hidden,
            updateInstallVisible: !document.querySelector('#installUpdateButton')?.hidden,
            headerUpdateVisible: !document.querySelector('#headerUpdateButton')?.hidden,
            headerProductVisible: (() => {
              const product = document.querySelector('.product-name')?.getBoundingClientRect();
              const project = document.querySelector('#projectLink')?.getBoundingClientRect();
              return Boolean(product && project && product.width > 0 && product.left >= project.left - 1 && product.right <= project.right + 1);
            })(),
            headerVersionVisible: (() => {
              const version = document.querySelector('#versionLabel')?.getBoundingClientRect();
              const project = document.querySelector('#projectLink')?.getBoundingClientRect();
              return Boolean(version && project && version.width >= 20 && version.left >= project.left - 1 && version.right <= project.right + 1);
            })(),
            headerUpdateUnclipped: (() => {
              const update = document.querySelector('#headerUpdateButton')?.getBoundingClientRect();
              const titlebar = document.querySelector('.titlebar')?.getBoundingClientRect();
              return Boolean(update && titlebar && update.width > 0 && update.left >= titlebar.left - 1 && update.right <= titlebar.right + 1);
            })(),
            updateProgress: document.querySelector('#updateProgress')?.getAttribute('aria-valuenow') || '',
            hotkeySettingsOpen: Boolean(document.querySelector('#hotkeySettings')?.open),
            hotkeyRows: document.querySelectorAll('.hotkey-row').length,
            captureMenuOpen: document.querySelector('.capture-picker')?.classList.contains('open') || false,
            captureRows: document.querySelectorAll('#captureMenu [data-capture]').length,
            composerTextareaWidth: Math.round(document.querySelector('#messageInput').getBoundingClientRect().width),
            composerInputHeight: Math.round(document.querySelector('#messageInput').getBoundingClientRect().height),
            composerInputAtEnd: (() => { const input = document.querySelector('#messageInput'); return input.scrollTop + input.clientHeight >= input.scrollHeight - 1; })(),
            composerHeight: Math.round(document.querySelector('#chatForm').getBoundingClientRect().height),
            composerUtilityHeight: Math.round(document.querySelector('.composer-utility-stack').getBoundingClientRect().height),
            composerInputScrollable: document.querySelector('#messageInput').scrollHeight > document.querySelector('#messageInput').clientHeight + 1,
            composerInputMaxDelta: Math.round(Math.abs(document.querySelector('#messageInput').getBoundingClientRect().height - innerHeight / 3) * 100) / 100,
            conversationBubbles: document.querySelectorAll('#messages .bubble').length,
            shortMessageVisible: (() => {
              const bubble = document.querySelector('#messages .bubble');
              const viewport = document.querySelector('#messages');
              if (!bubble || !viewport) return false;
              const bubbleRect = bubble.getBoundingClientRect();
              const viewportRect = viewport.getBoundingClientRect();
              return bubbleRect.width > 0 && bubbleRect.height > 0 && bubbleRect.top >= viewportRect.top - 1 && bubbleRect.bottom <= viewportRect.bottom + 1;
            })(),
            sendWidth: Math.round(document.querySelector('#sendButton').getBoundingClientRect().width),
            sendHeight: Math.round(document.querySelector('#sendButton').getBoundingClientRect().height),
            sendDisplay: getComputedStyle(document.querySelector('#sendButton')).display,
            composerEmpty: document.querySelector('#chatForm')?.classList.contains('composer-empty') || false,
            modelControlLabel: document.querySelector('#reasoningButton')?.getAttribute('aria-label')?.split(':')[0] || '',
            modelControlText: document.querySelector('#reasoningButton')?.dataset.modelLabel || '',
            agentControlsOpen: document.querySelector('#agentControls')?.open || false,
            agentControlsAbsent: !document.querySelector('#agentControls, .agent-controls, .reasoning-setup'),
            agentPlanSwitchCount: document.querySelectorAll('#modeSwitch, .mode-option').length,
            reasoningButtonIntensity: document.querySelector('#reasoningButton')?.dataset.intensity || '',
            reasoningTrackIntensity: document.querySelector('.reasoning-track')?.dataset.intensity || '',
            reasoningMenuIntensity: document.querySelector('#reasoningMenu')?.dataset.intensity || '',
            reasoningTitle: document.querySelector('.reasoning-heading strong')?.textContent || '',
            reasoningEffortCount: document.querySelectorAll('.reasoning-dots i').length,
            compactModelOverlay: document.querySelector('.model-picker')?.classList.contains('compact-overlay') || false,
            modelProviderStates: [...document.querySelectorAll('.model-provider-group')].map(d => ({id:d.dataset.provider,open:d.open})),
            visibleModelRows: [...document.querySelectorAll('#modelOptions .picker-option[data-model-option]')].filter((option) => {
              if (option.closest('.model-provider-group')?.open === false) return false;
              const optionRect = option.getBoundingClientRect();
              const viewportRect = document.querySelector('#modelOptions')?.getBoundingClientRect();
              return viewportRect && optionRect.height > 0 && optionRect.top >= viewportRect.top - 1 && optionRect.bottom <= viewportRect.bottom + 1;
            }).length,
            selectedModelVisible: (() => {
              const selected = document.querySelector('#modelOptions .picker-option[data-model-option][aria-selected="true"]');
              const viewport = document.querySelector('#modelOptions');
              if (!selected || !viewport) return false;
              const selectedRect = selected.getBoundingClientRect();
              const viewportRect = viewport.getBoundingClientRect();
              return selectedRect.top >= viewportRect.top - 1 && selectedRect.bottom <= viewportRect.bottom + 1;
            })(),
            modelComposerUnobscured: (() => {
              const menu = document.querySelector('.model-picker.open .model-menu')?.getBoundingClientRect();
              const composer = document.querySelector('.composer')?.getBoundingClientRect();
              return Boolean(menu && composer && menu.bottom <= composer.top - 1);
            })(),
            closedModelLabel: document.querySelector('#reasoningModelName')?.textContent || '',
            closedModelVisible: (() => {
              const label = document.querySelector('#reasoningModelName')?.getBoundingClientRect();
              const summary = document.querySelector('#reasoningButton')?.getBoundingClientRect();
              return Boolean(label && summary && label.width > 0 && label.left >= summary.left && label.right <= summary.right);
            })(),
            closedModelUnclipped: (() => {
              const label = document.querySelector('#reasoningModelName');
              return Boolean(label && label.clientWidth > 0 && label.scrollWidth <= label.clientWidth + 1);
            })(),
            modelPickerActions: document.querySelectorAll('.model-picker-actions button').length,
            modelSetupCards: document.querySelectorAll('.model-setup-card').length,
            modelSetupActions: document.querySelectorAll('.model-setup-actions button').length,
            autoStartHydrated: !document.querySelector('#autoStartToggle').disabled,
            autoStartStatus: document.querySelector('#autoStartStatus').textContent,
            offlineSessionText: document.querySelector('#sessions .empty-state')?.textContent || '',
            liveCaretDisplay: getComputedStyle(document.querySelector('.live-assistant .live-caret') || document.body).display,
            // The streaming answer is formatted as it arrives, with the caret inside its last line.
            liveBubbleFormatted: Boolean(document.querySelector('.live-assistant[data-formatted]')),
            liveBubbleHeadings: document.querySelectorAll('.live-assistant h3').length,
            liveBubbleListItems: document.querySelectorAll('.live-assistant li').length,
            liveCaretInLastLine: Boolean(document.querySelector('.live-assistant li:last-child > .live-caret, .live-assistant p:last-child > .live-caret')),
            // A session whose history is still on its way shows placeholders, not a wrong claim.
            skeletonRows: document.querySelectorAll('.transcript-skeleton .skeleton-bubble').length,
            emptyStateText: document.querySelector('#messages .empty-state')?.textContent || '',
            toastVisible: Boolean(document.querySelector('#toastStack .toast:not(.leaving)')),
            toastText: document.querySelector('#toastStack .toast span')?.textContent || '',
            bubbleActionGroups: document.querySelectorAll('#messages .bubble-actions').length,
            bubbleCopyActions: document.querySelectorAll('#messages .bubble-action.copy').length,
            bubbleReuseActions: document.querySelectorAll('#messages .bubble-action.reuse').length,
            // An answer keeps its actions in a row under its text; a user bubble keeps them in
            // the gutter it leaves on its left. Either way they stay inside the log and never
            // sit on top of the message they act on.
            bubbleActionsPlaced: (() => {
              const pinned = [...document.querySelectorAll('#messages .bubble.actions-visible')];
              if (!pinned.length) return false;
              const log = document.querySelector('#messages').getBoundingClientRect();
              return pinned.every((bubble) => {
                const box = bubble.getBoundingClientRect();
                const buttons = [...bubble.querySelectorAll('.bubble-action')].map((button) => button.getBoundingClientRect());
                const inLog = (rect) => rect.left >= log.left - 1 && rect.right <= log.right + 1;
                if (bubble.classList.contains('user')) {
                  return buttons.length > 0 && buttons.every((rect) => inLog(rect) && rect.right <= box.left && rect.bottom <= box.bottom + 1 && rect.top >= box.top - 24);
                }
                // An answer's row sits under all of its text.
                const textBottom = Math.max(0, ...[...bubble.children].filter((child) => !child.classList.contains('bubble-actions')).map((child) => child.getBoundingClientRect().bottom));
                return buttons.length > 0 && buttons.every((rect) => inLog(rect) && rect.left >= box.left - 6 && rect.right <= box.right && (rect.top + rect.bottom) / 2 >= textBottom);
              });
            })(),
            composerValue: document.querySelector('#messageInput')?.value || '',
            // The strip-easing fixture records the log on every frame a strip moves it.
            stripTrace: window.__stripTrace || null,
            stripTraceSteps: new Set((window.__stripTrace || []).map(step => step.height)).size,
            stripTraceMaxGap: Math.max(0, ...(window.__stripTrace || []).map((step) => step.gap)),
            stripTraceShrunk: (() => {
              const trace = window.__stripTrace || [];
              return trace.length > 1 && trace[0].height > trace[trace.length - 1].height;
            })(),
            messagesAtBottom: (() => {
              const log = document.querySelector('#messages');
              return Boolean(log) && log.scrollHeight - log.scrollTop - log.clientHeight <= 1;
            })(),
            tabPillIndex: getComputedStyle(document.querySelector('.tabs')).getPropertyValue('--tab-index').trim() || '0',
            auroraLayer: getComputedStyle(document.querySelector('.widget-shell'), '::before').content !== 'none',
            chatVisualPhase: document.body.dataset.chatState || 'idle',
            panelBackgroundOpacity: Number(getComputedStyle(document.documentElement).getPropertyValue('--panel-background-opacity')),
            chatLightEnergy: Number(getComputedStyle(document.querySelector('.widget-shell')).getPropertyValue('--chat-light-energy')),
            chatBloomAnimation: getComputedStyle(document.querySelector('.widget-shell'), '::after').animationName,
            auroraAnimation: getComputedStyle(document.querySelector('.widget-shell'), '::before').animationName,
            auroraOpacity: Number(getComputedStyle(document.querySelector('.widget-shell'), '::before').opacity),
            reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
            offlineAvatar: document.querySelector('#avatarShell')?.classList.contains('offline') || false,
            offlineBody: document.body.classList.contains('state-offline'),
            // The easing strips and drawer reveals lean on three platform features; a runtime
            // without them would pop instead of ease, silently.
            cssHeightInterpolation: CSS.supports('interpolate-size', 'allow-keywords'),
            cssDetailsContent: CSS.supports('selector(::details-content)'),
            cssStartingStyle: typeof CSSStartingStyleRule !== 'undefined',
            contextCenterDelta: (() => {
              const meter = document.querySelector('#contextMeter').getBoundingClientRect();
              const value = document.querySelector('#contextValue').getBoundingClientRect();
              return Math.round(Math.max(
                Math.abs((meter.left + meter.right - value.left - value.right) / 2),
                Math.abs((meter.top + meter.bottom - value.top - value.bottom) / 2),
              ) * 100) / 100;
            })(),
          };
          return { viewport: { width: innerWidth, height: innerHeight }, scroll: { width: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight }, boxes, offenders, semantic };
        })()`);
        audit.compactDragTrace = getDragTrace();
        audit.windowBounds = window.getBounds();
      }
      const image = await window.webContents.capturePage();
      if (auditPath) {
        const rect = audit.semantic.startHarnessButtonRect;
        let brightPixels = 0;
        if (rect?.width > 0 && rect?.height > 0) {
          const size = image.getSize();
          const x = Math.max(0, Math.min(size.width - 1, Math.floor(rect.x)));
          const y = Math.max(0, Math.min(size.height - 1, Math.floor(rect.y)));
          const width = Math.max(1, Math.min(size.width - x, Math.ceil(rect.width)));
          const height = Math.max(1, Math.min(size.height - y, Math.ceil(rect.height)));
          const bitmap = image.crop({ x, y, width, height }).toBitmap();
          for (let offset = 0; offset + 3 < bitmap.length; offset += 4) {
            if (bitmap[offset] >= 205 && bitmap[offset + 1] >= 205 && bitmap[offset + 2] >= 205 && bitmap[offset + 3] >= 205) brightPixels += 1;
          }
        }
        audit.semantic.startHarnessBrightPixels = brightPixels;
        mkdirSync(path.dirname(auditPath), { recursive: true });
        writeFileSync(auditPath, `${JSON.stringify(audit, null, 2)}\n`, "utf8");
      }
      mkdirSync(path.dirname(screenshotPath), { recursive: true });
      writeFileSync(screenshotPath, image.toPNG());
      app.isQuitting = true;
      app.quit();
    }, captureDelay);
  });
}

module.exports = { attachScreenshotHarness };

const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");

const read = (file) => readFileSync(path.join(__dirname, "../src/renderer", file), "utf8");
const html = read("index.html");
const css = read("styles.css");

test("Tab reaches avatar actions after restore, even when the pointer is away", () => {
  const orb = html.match(/<section id="orbMode"[^>]*>([\s\S]*?)<\/section>/)[1];
  const buttons = [...orb.matchAll(/<button id="(orbRestore|orbHistoryButton|orbFeedButton|orbDockButton)"[^>]*>/g)];
  assert.equal(buttons.length, 4);
  assert.equal(buttons[0][1], "orbRestore");
  for (const [tag] of buttons) assert.doesNotMatch(tag, /tabindex="-1"|\bdisabled\b/);
  for (const action of [".orb-history-button", ".orb-satellite"]) {
    const selector = ".mode-orb .orb-mode:has(> button:focus-visible) " + action;
    assert.ok(css.includes(selector));
    assert.match(css.split(selector)[1].split("}")[0], /opacity:1;\s*visibility:visible/);
  }
});

test("Tab from the focused edge reveals its adjacent avatar switch", () => {
  assert.match(html, /<button id="edgeMode"[^>]*>[\s\S]*?<\/button>\s*<button id="edgeToOrbButton"/);
  assert.match(css, /\.mode-edge \.edge-mode:focus-visible \+ \.edge-to-orb[^{]*\{[^}]*opacity:1;\s*visibility:visible/);
});
